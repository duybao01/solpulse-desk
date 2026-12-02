/**
 * Live Solana Mainnet Network Telemetry (`getEpochInfo`, `getRecentPerformanceSamples`) +
 * Cryptographic SHA-256 Digest Provenance + Pure-JS Solana Actions / Blinks v2.1.3 SPL Memo v2 Serializer.
 * Zero Node-only dependencies — runs identically on Node 24 and Cloudflare Workers.
 */

export const SOLANA_MAINNET_RPC = "https://solana-rpc.publicnode.com";
export const SOLANA_MAINNET_FALLBACK_RPC = "https://api.mainnet-beta.solana.com";
export const SPL_MEMO_PROGRAM_V2 = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";

const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const BASE58_MAP = new Map([...BASE58_ALPHABET].map((ch, idx) => [ch, idx]));

let telemetryCache = { value: null, expiresAt: 0 };

export function decodeBase58(str) {
  const s = String(str || "").trim();
  if (!s) throw new Error("Empty Base58 input");
  const bytes = [];
  for (const ch of s) {
    const val = BASE58_MAP.get(ch);
    if (val === undefined) throw new Error(`Invalid Base58 character: ${ch}`);
    let carry = val;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  for (let k = 0; k < s.length && s[k] === "1"; k++) bytes.push(0);
  return new Uint8Array(bytes.reverse());
}

export function isValidSolanaAddress(address) {
  const s = String(address || "").trim();
  if (s.length < 32 || s.length > 44) return false;
  try {
    return decodeBase58(s).length === 32;
  } catch {
    return false;
  }
}

export function bytesToBase64(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = "";
  for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
  return btoa(bin);
}

export async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text || ""));
  const hashBuf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hashBuf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function solanaRpc(method, params = [], env = {}) {
  const primary = env.SOLANA_MAINNET_RPC || SOLANA_MAINNET_RPC;
  const attempts = [
    { url: primary, delayMs: 0 },
    { url: primary, delayMs: 450 },
    { url: primary, delayMs: 1100 },
    { url: SOLANA_MAINNET_FALLBACK_RPC, delayMs: 0 },
  ];

  let lastErr = null;
  for (const att of attempts) {
    if (att.delayMs > 0) await new Promise((r) => setTimeout(r, att.delayMs));
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(att.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`Solana RPC HTTP ${res.status} (${att.url})`);
      const json = await res.json();
      if (json.error) throw new Error(`Solana RPC error: ${json.error.message || JSON.stringify(json.error)}`);
      return json.result;
    } catch (err) {
      lastErr = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr || new Error("Solana RPC unavailable");
}

/**
 * Fetch real-time Solana Mainnet Epoch, Slot, Lifetime TXs & 5-minute Non-Vote TPS.
 */
export async function fetchSolanaNetworkTelemetry(env = {}) {
  if (telemetryCache.value && Date.now() < telemetryCache.expiresAt) {
    return telemetryCache.value;
  }
  try {
    const [epochInfo, perfSamples] = await Promise.all([
      solanaRpc("getEpochInfo", [], env),
      solanaRpc("getRecentPerformanceSamples", [5], env),
    ]);

    const samples = Array.isArray(perfSamples) ? perfSamples : [];
    const tpsList = samples
      .filter((s) => Number(s.samplePeriodSecs) > 0)
      .map((s) => {
        const secs = Number(s.samplePeriodSecs);
        const nonVote = Number(s.numNonVoteTransactions ?? s.numTransactions) || 0;
        const total = Number(s.numTransactions) || nonVote;
        return { nonVoteTps: nonVote / secs, totalTps: total / secs, slot: s.slot };
      });

    const avgNonVoteTps = tpsList.length
      ? Math.round(tpsList.reduce((a, b) => a + b.nonVoteTps, 0) / tpsList.length)
      : 0;
    const latestNonVoteTps = tpsList[0] ? Math.round(tpsList[0].nonVoteTps) : avgNonVoteTps;

    const slotIdx = Number(epochInfo?.slotIndex) || 0;
    const slotsInEpoch = Number(epochInfo?.slotsInEpoch) || 432000;
    const epochProgressPct = Number(((slotIdx / slotsInEpoch) * 100).toFixed(1));

    const out = {
      online: true,
      network: "solana-mainnet-beta",
      epoch: Number(epochInfo?.epoch) || null,
      absoluteSlot: Number(epochInfo?.absoluteSlot) || null,
      blockHeight: Number(epochInfo?.blockHeight) || null,
      epochProgressPct,
      lifetimeTransactions: Number(epochInfo?.transactionCount) || null,
      latestNonVoteTps,
      avgNonVoteTps,
      sampleCount: tpsList.length,
    };
    telemetryCache = { value: out, expiresAt: Date.now() + 90_000 };
    return out;
  } catch (err) {
    return {
      online: false,
      network: "solana-mainnet-beta",
      error: err?.message || "RPC telemetry unavailable",
      epoch: null,
      absoluteSlot: null,
      epochProgressPct: null,
      avgNonVoteTps: null,
    };
  }
}

function encodeCompactU16(val) {
  const out = [];
  let rem = val;
  for (;;) {
    let elem = rem & 0x7f;
    rem >>= 7;
    if (rem === 0) {
      out.push(elem);
      break;
    }
    elem |= 0x80;
    out.push(elem);
  }
  return out;
}

export function buildUnsignedMemoTransaction({ feePayerBase58, recentBlockhashBase58, memoText }) {
  const feePayer = decodeBase58(feePayerBase58);
  const memoProgram = decodeBase58(SPL_MEMO_PROGRAM_V2);
  const blockhash = decodeBase58(recentBlockhashBase58);
  if (feePayer.length !== 32) throw new Error("Invalid feePayer pubkey");
  if (blockhash.length !== 32) throw new Error("Invalid recentBlockhash");

  const memoBytes = new TextEncoder().encode(String(memoText || "SOLPULSE_DIGEST_V1").slice(0, 260));
  const msg = [1, 0, 1, ...encodeCompactU16(2), ...feePayer, ...memoProgram, ...blockhash, ...encodeCompactU16(1), 1, ...encodeCompactU16(1), 0, ...encodeCompactU16(memoBytes.length), ...memoBytes];
  const tx = new Uint8Array(1 + 64 + msg.length);
  tx[0] = 1;
  tx.set(msg, 65);

  return {
    transactionBase64: bytesToBase64(tx),
    memoText: String(memoText || "").slice(0, 260),
    memoProgram: SPL_MEMO_PROGRAM_V2,
    byteLength: tx.length,
  };
}

export async function buildVerifiedDigestAttestationTx({ feePayerBase58, memoText, simulate = false, env = {} }) {
  const bhRes = await solanaRpc("getLatestBlockhash", [{ commitment: "finalized" }], env);
  const recentBlockhash = bhRes?.value?.blockhash;
  if (!recentBlockhash) throw new Error("Failed to fetch Solana Mainnet latest blockhash");

  const tx = buildUnsignedMemoTransaction({ feePayerBase58, recentBlockhashBase58: recentBlockhash, memoText });

  let simulation = null;
  if (simulate) {
    const simRes = await solanaRpc(
      "simulateTransaction",
      [tx.transactionBase64, { encoding: "base64", sigVerify: false, replaceRecentBlockhash: true }],
      env
    );
    simulation = {
      err: simRes?.value?.err ?? null,
      unitsConsumed: simRes?.value?.unitsConsumed ?? null,
      logs: simRes?.value?.logs ?? [],
    };
  }

  return {
    network: "solana-mainnet-beta",
    recentBlockhash,
    ...tx,
    simulation,
  };
}
