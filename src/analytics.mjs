/**
 * SolPulse Desk — Pure Quantitative Data-Story & Editorial Insight Engine.
 * Zero external dependencies — deterministic, auditable, zero hallucinated numbers.
 */

export function round(v, d = 2) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  const f = 10 ** d;
  return Math.round(n * f) / f;
}

export function fmtUsdCompact(v) {
  const n = Number(v) || 0;
  const abs = Math.abs(n);
  const s = n < 0 ? "-" : "";
  if (abs >= 1e9) return `${s}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${s}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${s}$${(abs / 1e3).toFixed(1)}K`;
  return `${s}$${abs.toFixed(2)}`;
}

// Curated Solana narrative classifier (falls back cleanly to keyword rules + "Ecosystem & Other")
const NARRATIVE_RULES = [
  {
    id: "stablecoins-rwa",
    name: "Payments, Stablecoins & RWA",
    color: "#38bdf8",
    symbols: new Set(["usdt", "usdc", "pyusd", "usds", "usde", "fdusd", "eurc", "ondo", "usdy", "ousg", "mpx", "susde", "usdg", "rlusd"]),
  },
  {
    id: "defi-dex",
    name: "DeFi, DEXs & Lending",
    color: "#10b981",
    symbols: new Set(["jup", "ray", "orca", "kmno", "drift", "mnde", "srm", "step", "slnd", "saros", "mplx", "cloud", "hubble", "parcl", "prcl", "meteora", "met", "tulip", "fida", "solend", "hxro"]),
  },
  {
    id: "infra-lst",
    name: "Infra, Oracles & Staking",
    color: "#a78bfa",
    symbols: new Set(["sol", "jto", "pyth", "w", "msol", "jitosol", "bnsol", "bsol", "tnsr", "sns", "link", "grt", "zeus", "jlp", "stsol", "inf", "laine", "vsol", "dsol"]),
  },
  {
    id: "depin-compute",
    name: "DePIN & Compute",
    color: "#f59e0b",
    symbols: new Set(["render", "rndr", "hnt", "mobile", "iot", "io", "nos", "grass", "honey", "shdw", "geod", "helium", "dimo", "roam", "up", "aethir", "ath", "natix", "pkt"]),
  },
  {
    id: "ai-agents",
    name: "AI & Autonomous Agents",
    color: "#ec4899",
    symbols: new Set(["ai16z", "elizaos", "virtual", "fartcoin", "griffain", "arc", "zerebro", "swarms", "goat", "act", "pippin", "alch", "ai", "ava", "aixbt", "buzz", "max", "send"]),
  },
  {
    id: "memecoins",
    name: "Memecoins & Culture",
    color: "#fb7185",
    symbols: new Set(["bonk", "wif", "popcat", "pengu", "mew", "bome", "pnut", "trump", "melania", "moodeng", "spx", "giga", "ponke", "myro", "wen", "slerf", "michi", "billy", "fwog", "chillguy", "vine", "dog", "pepe", "floki", "mother"]),
  },
];

export function classifyNarrative(coin) {
  const sym = String(coin?.symbol || "").toLowerCase().trim();
  const id = String(coin?.id || "").toLowerCase();
  const name = String(coin?.name || "").toLowerCase();

  for (const rule of NARRATIVE_RULES) {
    if (rule.symbols.has(sym)) return rule;
  }
  if (name.includes("usd") || name.includes("eur") || name.includes("treasury") || name.includes("dollar")) {
    return NARRATIVE_RULES[0];
  }
  if (name.includes("staked sol") || id.includes("staked-sol") || name.includes("oracle") || name.includes("bridge")) {
    return NARRATIVE_RULES[2];
  }
  if (name.includes("ai ") || name.includes("agent") || id.includes("ai-")) {
    return NARRATIVE_RULES[4];
  }
  if (name.includes("dog") || name.includes("cat") || name.includes("pepe") || name.includes("inu") || name.includes("meme") || name.includes("wif")) {
    return NARRATIVE_RULES[5];
  }
  return { id: "ecosystem-other", name: "Solana Ecosystem & Apps", color: "#94a3b8" };
}

/**
 * Analyze CoinGecko `/companies/public_treasury/solana` into original corporate concentration,
 * disclosed cost-basis underwater stress, and breakeven rally metrics.
 */
export function analyzeCorporateSolTreasuries(rawTreasury, liveSolPriceUsd = 0) {
  const companiesRaw = Array.isArray(rawTreasury?.companies) ? rawTreasury.companies : [];
  const totalHoldings = Number(rawTreasury?.total_holdings) || companiesRaw.reduce((s, c) => s + (Number(c.total_holdings) || 0), 0);
  const totalValueUsd = Number(rawTreasury?.total_value_usd) || 0;
  const impliedSpot = liveSolPriceUsd > 0 ? liveSolPriceUsd : totalHoldings > 0 ? totalValueUsd / totalHoldings : 0;
  const dominancePct = Number(rawTreasury?.market_cap_dominance) || 0;

  let hhi = 0;
  let disclosedCount = 0;
  let disclosedEntryUsd = 0;
  let disclosedCurrentUsd = 0;
  let disclosedHoldingsSol = 0;
  let underwaterCount = 0;

  const companies = companiesRaw
    .map((c) => {
      const sol = Number(c.total_holdings) || 0;
      const curVal = Number(c.total_current_value_usd) || sol * impliedSpot;
      const entryVal = Number(c.total_entry_value_usd) || 0;
      const hasDisclosedCost = entryVal > 0 && sol > 0;
      const shareOfCorpPct = totalHoldings > 0 ? (sol / totalHoldings) * 100 : 0;
      hhi += shareOfCorpPct * shareOfCorpPct;

      let avgEntryPrice = null;
      let unrealizedPnlUsd = null;
      let unrealizedPnlPct = null;
      let rallyToBreakevenPct = null;
      let cushionToCostPct = null;
      let status = "UNDISCLOSED_COST";

      if (hasDisclosedCost) {
        disclosedCount++;
        disclosedEntryUsd += entryVal;
        disclosedCurrentUsd += curVal;
        disclosedHoldingsSol += sol;
        avgEntryPrice = entryVal / sol;
        unrealizedPnlUsd = curVal - entryVal;
        unrealizedPnlPct = (unrealizedPnlUsd / entryVal) * 100;
        if (curVal < entryVal) {
          underwaterCount++;
          rallyToBreakevenPct = ((entryVal - curVal) / Math.max(1, curVal)) * 100;
          cushionToCostPct = -((entryVal - curVal) / entryVal) * 100;
          status = unrealizedPnlPct <= -50 ? "DEEP_UNDERWATER" : "UNDERWATER";
        } else {
          rallyToBreakevenPct = 0;
          cushionToCostPct = ((curVal - entryVal) / Math.max(1, curVal)) * 100;
          status = "IN_PROFIT";
        }
      }

      return {
        name: c.name || "Unknown",
        symbol: c.symbol || "",
        country: c.country || "",
        holdingsSol: round(sol, 2),
        currentValueUsd: round(curVal, 2),
        entryValueUsd: hasDisclosedCost ? round(entryVal, 2) : null,
        hasDisclosedCost,
        avgEntryPriceUsd: avgEntryPrice !== null ? round(avgEntryPrice, 2) : null,
        unrealizedPnlUsd: unrealizedPnlUsd !== null ? round(unrealizedPnlUsd, 2) : null,
        unrealizedPnlPct: unrealizedPnlPct !== null ? round(unrealizedPnlPct, 1) : null,
        rallyToBreakevenPct: rallyToBreakevenPct !== null ? round(rallyToBreakevenPct, 1) : null,
        cushionToCostPct: cushionToCostPct !== null ? round(cushionToCostPct, 1) : null,
        supplyPct: round(Number(c.percentage_of_total_supply) || 0, 3),
        shareOfCorpPct: round(shareOfCorpPct, 1),
        status,
      };
    })
    .sort((a, b) => b.holdingsSol - a.holdingsSol);

  const top1SharePct = companies[0]?.shareOfCorpPct || 0;
  const top3SharePct = round(companies.slice(0, 3).reduce((s, c) => s + c.shareOfCorpPct, 0), 1);
  const disclosedAvgEntryUsd = disclosedHoldingsSol > 0 ? round(disclosedEntryUsd / disclosedHoldingsSol, 2) : null;
  const disclosedNetPnlUsd = disclosedCount > 0 ? round(disclosedCurrentUsd - disclosedEntryUsd, 2) : null;
  const disclosedNetPnlPct = disclosedEntryUsd > 0 ? round(((disclosedCurrentUsd - disclosedEntryUsd) / disclosedEntryUsd) * 100, 1) : null;
  const hhiRounded = Math.round(hhi);
  const concentrationGrade = hhiRounded >= 2500 ? "HIGHLY_CONCENTRATED" : hhiRounded >= 1500 ? "MODERATELY_CONCENTRATED" : "DIVERSIFIED";

  return {
    companyCount: companies.length,
    totalHoldingsSol: round(totalHoldings, 2),
    totalValueUsd: round(totalValueUsd, 2),
    impliedSolPriceUsd: round(impliedSpot, 2),
    marketCapDominancePct: round(dominancePct, 2),
    top1Company: companies[0]?.name || null,
    top1SharePct,
    top3SharePct,
    hhi: hhiRounded,
    concentrationGrade,
    disclosedCohort: {
      companyCount: disclosedCount,
      underwaterCount,
      holdingsSol: round(disclosedHoldingsSol, 2),
      totalEntryUsd: round(disclosedEntryUsd, 2),
      totalCurrentUsd: round(disclosedCurrentUsd, 2),
      weightedAvgEntryUsd: disclosedAvgEntryUsd,
      netUnrealizedPnlUsd: disclosedNetPnlUsd,
      netUnrealizedPnlPct: disclosedNetPnlPct,
    },
    companies,
  };
}

/**
 * Compute Solana Narrative Rotation across 6 real sectors using CoinGecko `/coins/markets?category=solana-ecosystem`.
 */
export function analyzeNarrativeRotation(coins = [], globalData = null) {
  const buckets = new Map();
  let solCoin = null;
  let totalNonStableMcap = 0;
  let totalNonStableVol = 0;

  for (const c of coins || []) {
    const mcap = Number(c.market_cap) || 0;
    const vol = Number(c.total_volume) || 0;
    const ch24 = Number(c.price_change_percentage_24h_in_currency ?? c.price_change_percentage_24h) || 0;
    const ch7 = Number(c.price_change_percentage_7d_in_currency) || 0;
    if (String(c.id || "") === "solana" || String(c.symbol || "").toLowerCase() === "sol") {
      solCoin = {
        id: c.id,
        symbol: "SOL",
        name: c.name,
        priceUsd: Number(c.current_price) || 0,
        marketCapUsd: mcap,
        volume24hUsd: vol,
        change24hPct: round(ch24, 2),
        change7dPct: round(ch7, 2),
        sparkline7d: Array.isArray(c.sparkline_in_7d?.price) ? c.sparkline_in_7d.price : [],
      };
    }

    const rule = classifyNarrative(c);
    if (rule.id !== "stablecoins-rwa") {
      totalNonStableMcap += mcap;
      totalNonStableVol += vol;
    }

    if (!buckets.has(rule.id)) {
      buckets.set(rule.id, {
        id: rule.id,
        name: rule.name,
        color: rule.color,
        isStableBucket: rule.id === "stablecoins-rwa",
        coinCount: 0,
        advancing7d: 0,
        marketCapUsd: 0,
        volume24hUsd: 0,
        weightedCh24Num: 0,
        weightedCh7Num: 0,
        tokens: [],
      });
    }

    const b = buckets.get(rule.id);
    b.coinCount++;
    if (ch7 > 0) b.advancing7d++;
    b.marketCapUsd += mcap;
    b.volume24hUsd += vol;
    b.weightedCh24Num += ch24 * mcap;
    b.weightedCh7Num += ch7 * mcap;
    b.tokens.push({
      id: c.id,
      symbol: String(c.symbol || "").toUpperCase(),
      name: c.name,
      priceUsd: Number(c.current_price) || 0,
      marketCapUsd: mcap,
      volume24hUsd: vol,
      change24hPct: round(ch24, 2),
      change7dPct: round(ch7, 2),
      sparkline7d: Array.isArray(c.sparkline_in_7d?.price) ? c.sparkline_in_7d.price : [],
    });
  }

  const sectors = [...buckets.values()]
    .filter((b) => b.coinCount > 0 && b.marketCapUsd > 0)
    .map((b) => {
      const ch24W = b.marketCapUsd > 0 ? b.weightedCh24Num / b.marketCapUsd : 0;
      const ch7W = b.marketCapUsd > 0 ? b.weightedCh7Num / b.marketCapUsd : 0;
      const velocityPct = b.marketCapUsd > 0 ? (b.volume24hUsd / b.marketCapUsd) * 100 : 0;
      const breadth7dPct = (b.advancing7d / b.coinCount) * 100;
      const by7d = [...b.tokens].sort((x, y) => y.change7dPct - x.change7dPct);
      return {
        id: b.id,
        name: b.name,
        color: b.color,
        isStableBucket: b.isStableBucket,
        coinCount: b.coinCount,
        marketCapUsd: round(b.marketCapUsd, 0),
        volume24hUsd: round(b.volume24hUsd, 0),
        shareOfNonStablePct: !b.isStableBucket && totalNonStableMcap > 0 ? round((b.marketCapUsd / totalNonStableMcap) * 100, 1) : null,
        weightedChange24hPct: round(ch24W, 2),
        weightedChange7dPct: round(ch7W, 2),
        velocityPct: round(velocityPct, 2),
        breadth7dPct: round(breadth7dPct, 0),
        topGainer: by7d[0] ? { symbol: by7d[0].symbol, change7dPct: by7d[0].change7dPct, priceUsd: by7d[0].priceUsd } : null,
        topLaggard: by7d[by7d.length - 1] ? { symbol: by7d[by7d.length - 1].symbol, change7dPct: by7d[by7d.length - 1].change7dPct } : null,
        topTokens: b.tokens.slice(0, 5),
      };
    });

  // Rank active (non-stable) sectors by 7D cap-weighted rotation
  const activeSectors = sectors.filter((s) => !s.isStableBucket).sort((a, b) => b.weightedChange7dPct - a.weightedChange7dPct);
  const stableSector = sectors.find((s) => s.isStableBucket) || null;
  const globalMcapUsd = Number(globalData?.data?.total_market_cap?.usd) || 0;
  const solGlobalSharePct = globalMcapUsd > 0 && solCoin?.marketCapUsd > 0 ? round((solCoin.marketCapUsd / globalMcapUsd) * 100, 2) : null;

  // Top 7D movers across non-stable Solana ecosystem
  const allActiveTokens = activeSectors.flatMap((s) => s.topTokens);
  const uniqueTokens = [...new Map(allActiveTokens.map((t) => [t.id, t])).values()];
  const topGainers7d = [...uniqueTokens].sort((a, b) => b.change7dPct - a.change7dPct).slice(0, 5);
  const topLosers7d = [...uniqueTokens].sort((a, b) => a.change7dPct - b.change7dPct).slice(0, 5);

  return {
    solCoin,
    globalCryptoMcapUsd: round(globalMcapUsd, 0),
    solGlobalSharePct,
    activeMarketCapUsd: round(totalNonStableMcap, 0),
    activeVolume24hUsd: round(totalNonStableVol, 0),
    leaderNarrative: activeSectors[0] || null,
    laggardNarrative: activeSectors[activeSectors.length - 1] || null,
    activeSectors,
    stableSector,
    topGainers7d,
    topLosers7d,
  };
}

/**
 * Analyze live Solana newly launched & trending DEX pools grouped by launchpad / DEX venue
 * to measure liquidity survival (>= $25K reserve) and two-sided orderflow health.
 */
export function analyzeLaunchpadSurvival(newPools = [], trendingPools = []) {
  const combined = [
    ...(newPools || []).map((p) => ({ ...p, cohort: "new" })),
    ...(trendingPools || []).map((p) => ({ ...p, cohort: "trending" })),
  ];
  const dedup = [...new Map(combined.map((p) => [p.address, p])).values()];

  const byDex = new Map();
  let totalSurviving25k = 0;
  let totalTwoSided = 0;

  for (const p of dedup) {
    const dex = p.dexName || p.dexId || "Other DEX";
    const reserve = Number(p.reserveUsd) || 0;
    const vol24 = Number(p.volume24hUsd) || 0;
    const buys = Number(p.buys24h) || 0;
    const sells = Number(p.sells24h) || 0;
    const survives25k = reserve >= 25_000;
    const twoSided = buys > 0 && sells > 0;

    if (survives25k) totalSurviving25k++;
    if (twoSided) totalTwoSided++;

    if (!byDex.has(dex)) {
      byDex.set(dex, {
        dexName: dex,
        poolCount: 0,
        newPoolCount: 0,
        surviving25k: 0,
        twoSided: 0,
        reserves: [],
        totalVolume24hUsd: 0,
      });
    }
    const g = byDex.get(dex);
    g.poolCount++;
    if (p.cohort === "new") g.newPoolCount++;
    if (survives25k) g.surviving25k++;
    if (twoSided) g.twoSided++;
    g.reserves.push(reserve);
    g.totalVolume24hUsd += vol24;
  }

  const venues = [...byDex.values()]
    .map((g) => {
      g.reserves.sort((a, b) => a - b);
      const medianReserveUsd = g.reserves[Math.floor(g.reserves.length / 2)] || 0;
      const survivalRatePct = g.poolCount > 0 ? (g.surviving25k / g.poolCount) * 100 : 0;
      const twoSidedRatePct = g.poolCount > 0 ? (g.twoSided / g.poolCount) * 100 : 0;
      return {
        dexName: g.dexName,
        poolCount: g.poolCount,
        newPoolCount: g.newPoolCount,
        survivalRatePct: round(survivalRatePct, 1),
        twoSidedRatePct: round(twoSidedRatePct, 1),
        medianReserveUsd: round(medianReserveUsd, 0),
        totalVolume24hUsd: round(g.totalVolume24hUsd, 0),
      };
    })
    .sort((a, b) => b.poolCount - a.poolCount || b.totalVolume24hUsd - a.totalVolume24hUsd);

  return {
    sampledPools: dedup.length,
    newPoolsCount: (newPools || []).length,
    trendingPoolsCount: (trendingPools || []).length,
    overallSurvival25kPct: dedup.length ? round((totalSurviving25k / dedup.length) * 100, 1) : 0,
    overallTwoSidedPct: dedup.length ? round((totalTwoSided / dedup.length) * 100, 1) : 0,
    venues: venues.slice(0, 8),
  };
}

/**
 * Deterministic Editorial Daily Research Brief (Markdown) + 5-Post X Thread
 * strictly grounded in live CoinGecko + Solana RPC numbers (zero hallucination).
 */
export function generateEditorialStories({ treasury, narratives, survival, solanaNet, origin = "" }) {
  const dateStr = new Date().toISOString().slice(0, 10);
  const sol = narratives.solCoin || { priceUsd: treasury.impliedSolPriceUsd, change24hPct: 0, change7dPct: 0, marketCapUsd: 0 };
  const dc = treasury.disclosedCohort;
  const lead = narratives.leaderNarrative;
  const lag = narratives.laggardNarrative;
  const topCorp = treasury.companies[0];
  const deepestUnderwater = treasury.companies
    .filter((c) => c.hasDisclosedCost && c.unrealizedPnlPct !== null)
    .sort((a, b) => a.unrealizedPnlPct - b.unrealizedPnlPct)[0];

  const mcapPerTps = solanaNet?.avgNonVoteTps > 0 && sol.marketCapUsd > 0 ? round(sol.marketCapUsd / solanaNet.avgNonVoteTps, 0) : null;

  const headline = topCorp && deepestUnderwater
    ? `Solana Pulse (${dateStr}): ${treasury.companyCount} Public Treasuries Hold ${fmtUsdCompact(treasury.totalValueUsd)} SOL (${treasury.marketCapDominancePct}% Supply) While ${lead?.name || "DeFi"} Leads 7D Rotation`
    : `Solana Pulse (${dateStr}): Live Narrative Rotation, Corporate SOL Balance Sheets & DEX Survival Study`;

  const xThread = [
    `1/5 📊 Daily Solana Pulse (${dateStr}) — Data provided by @coingecko + live Solana Mainnet RPC:\n\n• SOL: $${sol.priceUsd.toFixed(2)} (${sol.change24hPct >= 0 ? "+" : ""}${sol.change24hPct}% 24h | ${sol.change7dPct >= 0 ? "+" : ""}${sol.change7dPct}% 7d)\n• Mainnet Throughput: ${solanaNet?.avgNonVoteTps?.toLocaleString("en-US") || "—"} live non-vote TPS (Epoch #${solanaNet?.epoch || "—"})\n• Public SOL Treasuries: ${treasury.companyCount} companies holding ${(treasury.totalHoldingsSol / 1e6).toFixed(2)}M SOL (${fmtUsdCompact(treasury.totalValueUsd)}, ${treasury.marketCapDominancePct}% of supply)`,
    `2/5 🏦 Corporate SOL Treasury Risk Alert:\n\n• Top holder ${topCorp?.name || "Top Corp"} (${topCorp?.symbol || ""}) alone controls ${treasury.top1SharePct}% of all corporate SOL (${treasury.top3SharePct}% across Top 3; HHI ${treasury.hhi}).\n${deepestUnderwater ? `• Among ${dc.companyCount} companies with disclosed cost basis, weighted avg entry is $${dc.weightedAvgEntryUsd}/SOL (${dc.netUnrealizedPnlPct}% unrealized). ${deepestUnderwater.name} (${deepestUnderwater.symbol}) sits at $${deepestUnderwater.avgEntryPriceUsd} avg entry — requiring a +${deepestUnderwater.rallyToBreakevenPct}% SOL rally to break even.` : "• Corporate SOL concentration remains heavily skewed toward Top 3 public balance sheets."}`,
    `3/5 🔄 7D Solana Narrative Rotation:\n\n• Leading sector: ${lead?.name || "—"} (${lead?.weightedChange7dPct >= 0 ? "+" : ""}${lead?.weightedChange7dPct ?? 0}% 7D cap-weighted, ${lead?.velocityPct ?? 0}% Vol/MCap velocity, top mover ${lead?.topGainer?.symbol || "—"} ${lead?.topGainer?.change7dPct >= 0 ? "+" : ""}${lead?.topGainer?.change7dPct ?? 0}%).\n• Lagging sector: ${lag?.name || "—"} (${lag?.weightedChange7dPct >= 0 ? "+" : ""}${lag?.weightedChange7dPct ?? 0}% 7D).\n${narratives.stableSector ? `• Solana-linked stablecoins & RWA represent ${fmtUsdCompact(narratives.stableSector.marketCapUsd)} liquidity rail.` : ""}`,
    `4/5 🧪 Solana DEX Launchpad Survival Cohort (${survival.sampledPools} live pools sampled):\n\n• ${survival.overallSurvival25kPct}% maintain >= $25K real liquidity reserve.\n• ${survival.overallTwoSidedPct}% show healthy two-sided buy/sell orderflow (non-honeypot).\n• Most active venues: ${survival.venues.slice(0, 3).map((v) => `${v.dexName} (${v.survivalRatePct}% >=$25K)`).join(" · ")}.`,
    `5/5 📈 Live embeddable charts (auto-updating SVG cards for Substack, Mirror & GitHub) + on-chain SHA-256 Solana Blink digest provenance:\n\nLive Studio: ${origin || "https://solpulse-desk.tranduybaocloud2026.workers.dev"}\nEmbed Card: ${origin || "https://solpulse-desk.tranduybaocloud2026.workers.dev"}/embed/treasury.svg\n\nMarket & on-chain data provided by CoinGecko.`,
  ];

  const markdownBrief = [
    `# ${headline}`,
    ``,
    `*Generated ${new Date().toISOString()} · Market & on-chain data provided by [CoinGecko](https://www.coingecko.com) · Network telemetry via Solana Mainnet RPC (Slot #${solanaNet?.absoluteSlot?.toLocaleString("en-US") || "—"}).*`,
    ``,
    `## Key Takeaways`,
    `- **SOL Spot & Throughput:** SOL trades at **$${sol.priceUsd.toFixed(2)}** (${sol.change7dPct >= 0 ? "+" : ""}${sol.change7dPct}% 7D) while Solana Mainnet processes **${solanaNet?.avgNonVoteTps?.toLocaleString("en-US") || "—"} non-vote TPS** in Epoch #${solanaNet?.epoch || "—"} (${solanaNet?.epochProgressPct || "—"}% complete)${mcapPerTps ? ` — implying **${fmtUsdCompact(mcapPerTps)}** of SOL market cap per live non-vote TPS` : ""}.`,
    `- **Corporate SOL Balance Sheets:** **${treasury.companyCount} public companies** hold **${treasury.totalHoldingsSol.toLocaleString("en-US")} SOL** (${fmtUsdCompact(treasury.totalValueUsd)}, **${treasury.marketCapDominancePct}%** of supply). Concentration is **${treasury.concentrationGrade}** (Top-1: ${treasury.top1SharePct}%, Top-3: ${treasury.top3SharePct}%, HHI: ${treasury.hhi}).`,
    dc.companyCount > 0
      ? `- **Disclosed Cost-Basis Stress:** Across **${dc.companyCount} companies** with disclosed entry cost, weighted average entry is **$${dc.weightedAvgEntryUsd}/SOL** (net unrealized P&L: **${fmtUsdCompact(dc.netUnrealizedPnlUsd)} / ${dc.netUnrealizedPnlPct}%**; **${dc.underwaterCount}/${dc.companyCount}** underwater).`
      : ``,
    lead ? `- **Narrative Rotation:** **${lead.name}** leads 7D cap-weighted performance (**${lead.weightedChange7dPct >= 0 ? "+" : ""}${lead.weightedChange7dPct}%**, velocity **${lead.velocityPct}%**), outperforming **${lag?.name || "—"}** (${lag?.weightedChange7dPct ?? 0}%).` : ``,
    `- **DEX Launchpad Survival:** Across **${survival.sampledPools} live Solana pools**, **${survival.overallSurvival25kPct}%** sustain ` + "`>=$25K`" + ` reserve and **${survival.overallTwoSidedPct}%** exhibit two-sided trading.`,
    ``,
    `## Embed Live Charts in Your Newsletter`,
    "```html",
    `<img src="${origin || "https://solpulse-desk.tranduybaocloud2026.workers.dev"}/embed/treasury.svg" alt="Solana Corporate Treasury Risk — Data provided by CoinGecko" />`,
    `<img src="${origin || "https://solpulse-desk.tranduybaocloud2026.workers.dev"}/embed/narratives.svg" alt="Solana 7D Narrative Rotation — Data provided by CoinGecko" />`,
    "```",
  ]
    .filter(Boolean)
    .join("\n");

  return {
    date: dateStr,
    headline,
    mcapPerTps,
    xThread,
    markdownBrief,
  };
}
