import test from "node:test";
import assert from "node:assert/strict";

import {
  analyzeCorporateSolTreasuries,
  analyzeNarrativeRotation,
  analyzeLaunchpadSurvival,
  generateEditorialStories,
} from "../src/analytics.mjs";
import { renderTreasuryEmbedSvg, renderNarrativesEmbedSvg, renderPulseEmbedSvg } from "../src/embeds.mjs";
import { buildFullSolanaPulse, buildDigestMemoText, buildVerifiedDigestAttestationTx } from "../src/engine.mjs";
import { renderHomeHtml } from "../src/ui.mjs";
import worker from "../src/worker.mjs";

test("1. Corporate SOL treasury analyzer computes exact underwater cost-basis & HHI without false profit on undisclosed entries", () => {
  const sample = {
    total_holdings: 1000,
    total_value_usd: 75000,
    market_cap_dominance: 3.1,
    companies: [
      { name: "Firm A", symbol: "FA.US", country: "US", total_holdings: 600, total_entry_value_usd: 0, total_current_value_usd: 45000, percentage_of_total_supply: 1.8 },
      { name: "Firm B", symbol: "FB.US", country: "US", total_holdings: 400, total_entry_value_usd: 60000, total_current_value_usd: 30000, percentage_of_total_supply: 1.3 },
    ],
  };
  const out = analyzeCorporateSolTreasuries(sample, 75);
  assert.equal(out.top1SharePct, 60);
  assert.equal(out.hhi, 5200);
  assert.equal(out.concentrationGrade, "HIGHLY_CONCENTRATED");
  assert.equal(out.disclosedCohort.companyCount, 1);
  assert.equal(out.disclosedCohort.underwaterCount, 1);
  assert.equal(out.companies[0].status, "UNDISCLOSED_COST");
  assert.equal(out.companies[1].avgEntryPriceUsd, 150);
  assert.equal(out.companies[1].unrealizedPnlPct, -50);
  assert.equal(out.companies[1].rallyToBreakevenPct, 100);
});

test("2. Narrative rotation, launchpad survival & editorial stories produce strictly grounded output", () => {
  const coins = [
    { id: "solana", symbol: "sol", name: "Solana", current_price: 75, market_cap: 40e9, total_volume: 2e9, price_change_percentage_24h: 2, price_change_percentage_7d_in_currency: 5, sparkline_in_7d: { price: [70, 72, 75] } },
    { id: "jupiter", symbol: "jup", name: "Jupiter", current_price: 0.25, market_cap: 500e6, total_volume: 50e6, price_change_percentage_24h: 4, price_change_percentage_7d_in_currency: 12 },
    { id: "bonk", symbol: "bonk", name: "Bonk", current_price: 0.00002, market_cap: 1e9, total_volume: 200e6, price_change_percentage_24h: -3, price_change_percentage_7d_in_currency: -8 },
  ];
  const narr = analyzeNarrativeRotation(coins, { data: { total_market_cap: { usd: 2e12 } } });
  assert.equal(narr.leaderNarrative.id, "defi-dex");
  assert.equal(narr.solGlobalSharePct, 2);

  const surv = analyzeLaunchpadSurvival(
    [{ address: "p1", dexName: "Raydium", reserveUsd: 40000, volume24hUsd: 80000, buys24h: 50, sells24h: 40 }],
    [{ address: "p2", dexName: "PumpSwap", reserveUsd: 8000, volume24hUsd: 5000, buys24h: 10, sells24h: 0 }]
  );
  assert.equal(surv.sampledPools, 2);
  assert.equal(surv.overallSurvival25kPct, 50);
  assert.equal(surv.overallTwoSidedPct, 50);

  const treasury = analyzeCorporateSolTreasuries({ total_holdings: 1000, total_value_usd: 75000, market_cap_dominance: 3.1, companies: [] }, 75);
  const stories = generateEditorialStories({ treasury, narratives: narr, survival: surv, solanaNet: { avgNonVoteTps: 1500, epoch: 1102, epochProgressPct: 80, absoluteSlot: 476000000 } });
  assert.equal(stories.xThread.length, 5);
  assert.ok(stories.markdownBrief.toLowerCase().includes("data provided by [coingecko]"));
});

test("3. Live SVG Embeds & UI inline JS script compile cleanly with CoinGecko attribution", () => {
  const treasury = analyzeCorporateSolTreasuries({ total_holdings: 1000, total_value_usd: 75000, market_cap_dominance: 3.1, companies: [{ name: "Upexi", symbol: "UPXI.US", country: "US", total_holdings: 1000, total_entry_value_usd: 150000, total_current_value_usd: 75000, percentage_of_total_supply: 0.3 }] }, 75);
  const narr = analyzeNarrativeRotation([{ id: "solana", symbol: "sol", name: "Solana", current_price: 75, market_cap: 40e9, total_volume: 2e9, price_change_percentage_7d_in_currency: 4, sparkline_in_7d: { price: [70, 73, 75] } }]);
  const svg1 = renderTreasuryEmbedSvg({ treasury, updatedAt: "2026-12-02T03:00:00Z" });
  const svg2 = renderNarrativesEmbedSvg({ narratives: narr, updatedAt: "2026-12-02T03:00:00Z" });
  const svg3 = renderPulseEmbedSvg({ narratives: narr, treasury, solanaNet: { avgNonVoteTps: 1600, epoch: 1102, epochProgressPct: 81 }, updatedAt: "2026-12-02T03:00:00Z" });
  for (const s of [svg1, svg2, svg3]) {
    assert.ok(s.startsWith("<?xml") && s.includes("</svg>"));
    assert.ok(s.includes("Data provided by CoinGecko"));
  }

  const html = renderHomeHtml({ origin: "https://solpulse-desk.tranduybaocloud2026.workers.dev", apiTier: "coingecko-pro" });
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(m && m[1].length > 500);
  assert.doesNotThrow(() => new Function(m[1]), "UI inline JS must parse with zero syntax errors");
});

test("4. End-to-end live CoinGecko + Solana Mainnet RPC Telemetry + SHA-256 Mainnet Blink Simulation pass", async () => {
  const pulse = await buildFullSolanaPulse({ origin: "https://solpulse-desk.tranduybaocloud2026.workers.dev" });
  assert.ok(pulse.treasury.companyCount >= 10, `Expected >=10 public SOL treasury companies, got ${pulse.treasury.companyCount}`);
  assert.ok(pulse.narratives.activeSectors.length >= 4, "Expected >=4 Solana narratives");
  assert.ok(pulse.solanaNet.online && pulse.solanaNet.epoch > 500, "Expected live Solana Mainnet epoch");
  assert.equal(pulse.digestSha256.length, 64);

  const memo = buildDigestMemoText(pulse);
  const sim = await buildVerifiedDigestAttestationTx({
    feePayerBase58: "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg",
    memoText: memo,
    simulate: true,
  });
  assert.equal(sim.simulation.err, null, "Live Mainnet SHA-256 digest SPL Memo v2 must simulate with err: null");
  assert.ok(sim.simulation.logs.some((l) => l.includes("SOLPULSE_DIGEST_V1")));

  const hRes = await worker.fetch(new Request("https://solpulse-desk.test/health"));
  assert.equal(hRes.status, 200);
  const aRes = await worker.fetch(new Request("https://solpulse-desk.test/actions.json"));
  assert.equal(aRes.status, 200);
  assert.equal(aRes.headers.get("X-Action-Version"), "2.1.3");
});
