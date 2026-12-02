/**
 * SolPulse Desk Orchestration Engine:
 * Fuses 5 live CoinGecko endpoints with live Solana Mainnet RPC telemetry
 * and cryptographic SHA-256 digest provenance.
 */

import { fetchAllCoinGeckoPulseData } from "./coingecko.mjs";
import { fetchSolanaNetworkTelemetry, sha256Hex, buildVerifiedDigestAttestationTx } from "./solana.mjs";
import {
  analyzeCorporateSolTreasuries,
  analyzeNarrativeRotation,
  analyzeLaunchpadSurvival,
  generateEditorialStories,
} from "./analytics.mjs";

export async function buildFullSolanaPulse({ origin = "", env = {} } = {}) {
  const [cg, solanaNet] = await Promise.all([
    fetchAllCoinGeckoPulseData(env),
    fetchSolanaNetworkTelemetry(env),
  ]);

  const narratives = analyzeNarrativeRotation(cg.marketsRaw, cg.globalRaw);
  const liveSolPrice = narratives.solCoin?.priceUsd || 0;
  const treasury = analyzeCorporateSolTreasuries(cg.treasuryRaw, liveSolPrice);
  const survival = analyzeLaunchpadSurvival(cg.newPools, cg.trendingPools);
  const editorial = generateEditorialStories({ treasury, narratives, survival, solanaNet, origin });
  const digestSha256 = await sha256Hex(editorial.markdownBrief);

  return {
    updatedAt: new Date().toISOString(),
    apiTier: cg.apiTier,
    sources: cg.sources,
    attribution: cg.attribution,
    digestSha256,
    digestShortHash: digestSha256.slice(0, 16),
    solanaNet,
    treasury,
    narratives,
    survival,
    editorial,
    embedUrls: {
      treasurySvg: `${origin || ""}/embed/treasury.svg`,
      narrativesSvg: `${origin || ""}/embed/narratives.svg`,
      pulseSvg: `${origin || ""}/embed/pulse.svg`,
    },
  };
}

export function buildDigestMemoText(pulse) {
  const lead = (pulse.narratives.leaderNarrative?.id || "defi").slice(0, 14);
  const corpSolM = (pulse.treasury.totalHoldingsSol / 1e6).toFixed(2);
  const tps = pulse.solanaNet?.avgNonVoteTps || 0;
  const solP = (pulse.narratives.solCoin?.priceUsd || pulse.treasury.impliedSolPriceUsd || 0).toFixed(2);
  return `SOLPULSE_DIGEST_V1|date=${pulse.editorial.date}|sha256=${pulse.digestShortHash}|sol=$${solP}|tps=${tps}|corp=${corpSolM}M|lead=${lead}|src=CoinGecko+SolanaRPC`;
}

export { buildVerifiedDigestAttestationTx };
