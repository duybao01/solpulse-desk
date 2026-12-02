/**
 * CoinGecko Analyst/Pro API + Demo + Public Fallback Client for SolPulse Desk.
 * Market & on-chain DEX data provided by CoinGecko (https://www.coingecko.com).
 */

const CG_PRO_BASE = "https://pro-api.coingecko.com/api/v3";
const CG_DEMO_BASE = "https://api.coingecko.com/api/v3";
const GT_PUBLIC_BASE = "https://api.geckoterminal.com/api/v2";

const cache = new Map();

export function getApiTier(env = {}) {
  if (env.COINGECKO_API_KEY) return "coingecko-pro";
  if (env.COINGECKO_DEMO_API_KEY) return "coingecko-demo";
  return "coingecko-public";
}

function getCached(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

function setCached(key, value, ttlMs) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  if (cache.size > 120) {
    const first = cache.keys().next().value;
    if (first) cache.delete(first);
  }
}

async function fetchJson(url, headers = {}, timeoutMs = 11000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "SolPulseDesk/1.0 (+https://github.com/duybao01/solpulse-desk)",
        ...headers,
      },
      signal: ctrl.signal,
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    if (!res.ok || !json) {
      throw new Error(`HTTP ${res.status} from ${new URL(url).hostname}: ${text.slice(0, 120)}`);
    }
    return json;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchV3(pathWithQuery, env = {}, ttlMs = 120000) {
  const tier = getApiTier(env);
  const key = `v3:${tier}:${pathWithQuery}`;
  const hit = getCached(key);
  if (hit) return hit;

  const attempts = [];
  if (env.COINGECKO_API_KEY) {
    attempts.push({ url: `${CG_PRO_BASE}${pathWithQuery}`, headers: { "x-cg-pro-api-key": env.COINGECKO_API_KEY }, source: "coingecko-pro-v3" });
  }
  if (env.COINGECKO_DEMO_API_KEY) {
    attempts.push({ url: `${CG_DEMO_BASE}${pathWithQuery}`, headers: { "x-cg-demo-api-key": env.COINGECKO_DEMO_API_KEY }, source: "coingecko-demo-v3" });
  }
  attempts.push({ url: `${CG_DEMO_BASE}${pathWithQuery}`, headers: {}, source: "coingecko-public-v3" });

  let lastErr = null;
  for (const att of attempts) {
    try {
      const data = await fetchJson(att.url, att.headers);
      const out = { source: att.source, data };
      setCached(key, out, ttlMs);
      return out;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error(`CoinGecko v3 failed for ${pathWithQuery}`);
}

async function fetchOnchain(pathWithQuery, env = {}, ttlMs = 90000) {
  const tier = getApiTier(env);
  const key = `onchain:${tier}:${pathWithQuery}`;
  const hit = getCached(key);
  if (hit) return hit;

  const attempts = [];
  if (env.COINGECKO_API_KEY) {
    attempts.push({ url: `${CG_PRO_BASE}/onchain${pathWithQuery}`, headers: { "x-cg-pro-api-key": env.COINGECKO_API_KEY }, source: "coingecko-pro-onchain" });
  }
  if (env.COINGECKO_DEMO_API_KEY) {
    attempts.push({ url: `${CG_DEMO_BASE}/onchain${pathWithQuery}`, headers: { "x-cg-demo-api-key": env.COINGECKO_DEMO_API_KEY }, source: "coingecko-demo-onchain" });
  }
  attempts.push({ url: `${GT_PUBLIC_BASE}${pathWithQuery}`, headers: {}, source: "geckoterminal-public" });

  let lastErr = null;
  for (const att of attempts) {
    try {
      const data = await fetchJson(att.url, att.headers);
      const out = { source: att.source, data };
      setCached(key, out, ttlMs);
      return out;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error(`CoinGecko On-Chain failed for ${pathWithQuery}`);
}

function normalizeOnchainPools(resData) {
  const included = new Map();
  for (const item of resData?.included || []) {
    if (item?.type && item?.id) included.set(`${item.type}:${item.id}`, item.attributes || {});
  }
  return (resData?.data || []).map((p) => {
    const a = p?.attributes || {};
    const dexId = p?.relationships?.dex?.data?.id || "unknown";
    const dexAttr = included.get(`dex:${dexId}`) || {};
    const tx24 = a.transactions?.h24 || {};
    return {
      address: a.address || String(p?.id || "").replace(/^solana_/, ""),
      name: a.name || "Unknown Pool",
      dexId,
      dexName: dexAttr.name || dexId,
      reserveUsd: Number(a.reserve_in_usd) || 0,
      volume24hUsd: Number(a.volume_usd?.h24) || 0,
      buys24h: Number(tx24.buys) || 0,
      sells24h: Number(tx24.sells) || 0,
      poolCreatedAt: a.pool_created_at || null,
    };
  });
}

/**
 * Fetch the full live SolPulse Desk dataset from 5 CoinGecko endpoints in parallel.
 */
export async function fetchAllCoinGeckoPulseData(env = {}) {
  const [treasuryRes, marketsRes, globalRes, newPoolsRes, trendingPoolsRes] = await Promise.all([
    fetchV3("/companies/public_treasury/solana", env, 180000),
    fetchV3("/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=80&page=1&sparkline=true&price_change_percentage=24h,7d", env, 120000),
    fetchV3("/global", env, 180000).catch(() => ({ source: "unavailable", data: null })),
    fetchOnchain("/networks/solana/new_pools?include=base_token,dex&page=1", env, 90000).catch(() => ({ source: "unavailable", data: { data: [] } })),
    fetchOnchain("/networks/solana/trending_pools?include=base_token,dex&page=1", env, 90000).catch(() => ({ source: "unavailable", data: { data: [] } })),
  ]);

  return {
    apiTier: getApiTier(env),
    sources: {
      treasury: treasuryRes.source,
      markets: marketsRes.source,
      global: globalRes.source,
      newPools: newPoolsRes.source,
      trendingPools: trendingPoolsRes.source,
    },
    attribution: "Data provided by CoinGecko",
    treasuryRaw: treasuryRes.data,
    marketsRaw: Array.isArray(marketsRes.data) ? marketsRes.data : [],
    globalRaw: globalRes.data,
    newPools: normalizeOnchainPools(newPoolsRes.data),
    trendingPools: normalizeOnchainPools(trendingPoolsRes.data),
  };
}

/**
 * Fetch any single CoinGecko token with live 7-day sparkline for dynamic `/embed/token.svg?id=...` cards.
 */
export async function fetchSingleCoinSparkline(coinId = "solana", env = {}) {
  const cleanId = String(coinId || "solana").trim().toLowerCase().replace(/[^a-z0-9-]/g, "") || "solana";
  const res = await fetchV3(
    `/coins/markets?vs_currency=usd&ids=${encodeURIComponent(cleanId)}&sparkline=true&price_change_percentage=24h,7d`,
    env,
    120000
  );
  const item = Array.isArray(res.data) && res.data[0] ? res.data[0] : null;
  if (!item) throw new Error(`CoinGecko coin not found: ${cleanId}`);
  return {
    source: res.source,
    id: item.id,
    symbol: String(item.symbol || "").toUpperCase(),
    name: item.name || cleanId,
    priceUsd: Number(item.current_price || 0),
    marketCapUsd: Number(item.market_cap || 0),
    volume24hUsd: Number(item.total_volume || 0),
    change24hPct: Number(item.price_change_percentage_24h || 0),
    change7dPct: Number(item.price_change_percentage_7d_in_currency || 0),
    sparkline7d: item.sparkline_in_7d?.price || [],
  };
}

/**
 * Fetch CoinGecko Global `/search/trending` to measure Solana's real-time share of Global Crypto Mindshare.
 */
export async function fetchGlobalTrendingMindshare(env = {}) {
  const res = await fetchV3("/search/trending", env, 180000);
  const coins = (res.data?.coins || []).map((c) => c?.item || {}).filter((x) => x.id);
  const solanaHints = /sol|jup|bonk|wif|ray|jito|pyth|pump|orca|drift|render|helium|pengu|fart|popcat|mew/i;
  const enriched = coins.map((c) => {
    const isSolana = solanaHints.test(`${c.id} ${c.symbol} ${c.name}`);
    return {
      id: c.id,
      symbol: String(c.symbol || "").toUpperCase(),
      name: c.name,
      marketCapRank: c.market_cap_rank || null,
      score: c.score ?? null,
      isSolanaEcosystem: isSolana,
    };
  });
  const solCount = enriched.filter((c) => c.isSolanaEcosystem).length;
  return {
    source: res.source,
    totalTrendingCoins: enriched.length,
    solanaTrendingCount: solCount,
    solanaMindsharePct: enriched.length ? Number(((solCount / enriched.length) * 100).toFixed(1)) : 0,
    trendingCoins: enriched.slice(0, 15),
    attribution: "Data provided by CoinGecko",
  };
}
