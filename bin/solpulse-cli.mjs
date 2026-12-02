#!/usr/bin/env node
/**
 * SolPulse Desk — Standalone Zero-Dependency Editorial & Research CLI.
 * Usage:
 *   node bin/solpulse-cli.mjs brief
 *   node bin/solpulse-cli.mjs thread
 *   node bin/solpulse-cli.mjs blink
 */

import { buildFullSolanaPulse, buildDigestMemoText, buildVerifiedDigestAttestationTx } from "../src/engine.mjs";

const env = {
  COINGECKO_API_KEY: process.env.COINGECKO_API_KEY || "",
  COINGECKO_DEMO_API_KEY: process.env.COINGECKO_DEMO_API_KEY || "",
  SOLANA_MAINNET_RPC: process.env.SOLANA_MAINNET_RPC || "https://solana-rpc.publicnode.com",
};

async function main() {
  const cmd = process.argv[2] || "brief";
  const pulse = await buildFullSolanaPulse({ origin: "https://solpulse-desk.tranduybaocloud2026.workers.dev", env });

  if (cmd === "brief") {
    console.log(pulse.editorial.markdownBrief);
    console.log(`\nSHA-256 Digest: ${pulse.digestSha256}`);
    return;
  }

  if (cmd === "thread") {
    console.log(pulse.editorial.xThread.join("\n\n---\n\n"));
    return;
  }

  if (cmd === "blink") {
    const memoText = buildDigestMemoText(pulse);
    const tx = await buildVerifiedDigestAttestationTx({
      feePayerBase58: "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg",
      memoText,
      simulate: true,
      env,
    });
    console.log(JSON.stringify({ ok: tx.simulation?.err === null, digestSha256: pulse.digestSha256, memoText, unitsConsumed: tx.simulation?.unitsConsumed, logs: tx.simulation?.logs }, null, 2));
    return;
  }

  console.error("Usage: node bin/solpulse-cli.mjs [brief|thread|blink]");
  process.exit(1);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
