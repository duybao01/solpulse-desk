/**
 * Publication-Grade Live Embeddable SVG Chart Cards for Substack, Mirror, GitHub & X.
 * Zero external image/font dependencies — auto-updates live from CoinGecko + Solana Mainnet RPC.
 */

import { fmtUsdCompact } from "./analytics.mjs";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * 1. Embeddable Live Corporate SOL Treasury Concentration & Underwater Cost-Basis Card (`/embed/treasury.svg`)
 */
export function renderTreasuryEmbedSvg({ treasury, updatedAt = "" }) {
  const W = 820;
  const H = 450;
  const top = (treasury.companies || []).slice(0, 7);
  const maxSol = Math.max(1, ...top.map((c) => c.holdingsSol));
  const dc = treasury.disclosedCohort;

  const rowsSvg = top
    .map((c, idx) => {
      const y = 122 + idx * 38;
      const barW = Math.max(8, Math.round((c.holdingsSol / maxSol) * 330));
      const barColor =
        c.status === "DEEP_UNDERWATER"
          ? "#f43f5e"
          : c.status === "UNDERWATER"
            ? "#f59e0b"
            : c.status === "IN_PROFIT"
              ? "#10b981"
              : "#38bdf8";
      const costBadge = c.hasDisclosedCost
        ? `Avg $${c.avgEntryPriceUsd} (${c.unrealizedPnlPct >= 0 ? "+" : ""}${c.unrealizedPnlPct}%)`
        : `Undisclosed cost (${c.shareOfCorpPct}% share)`;

      return (
        `<text x="28" y="${y + 15}" fill="#f8fafc" font-size="13" font-weight="700" font-family="system-ui,sans-serif">${esc(c.name.slice(0, 24))}</text>` +
        `<text x="28" y="${y + 29}" fill="#94a3b8" font-size="10.5" font-family="monospace">${esc(c.symbol)} · ${c.supplyPct}% SOL supply</text>` +
        `<rect x="242" y="${y + 4}" width="330" height="20" rx="5" fill="#121c30"/>` +
        `<rect x="242" y="${y + 4}" width="${barW}" height="20" rx="5" fill="${barColor}" opacity="0.9"/>` +
        `<text x="584" y="${y + 14}" fill="#e2e8f0" font-size="12" font-weight="700" font-family="monospace">${(c.holdingsSol / 1e6).toFixed(2)}M SOL (${fmtUsdCompact(c.currentValueUsd)})</text>` +
        `<text x="584" y="${y + 28}" fill="${c.hasDisclosedCost && c.unrealizedPnlPct < 0 ? "#fda4af" : "#94a3b8"}" font-size="10.5" font-family="monospace">${esc(costBadge)}</text>`
      );
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <linearGradient id="bgT" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1528"/>
      <stop offset="100%" stop-color="#070b14"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" rx="18" fill="url(#bgT)" stroke="#1e2d47" stroke-width="2"/>
  <text x="28" y="38" fill="#f8fafc" font-size="20" font-weight="800" font-family="system-ui,sans-serif">Public Corporate SOL Treasuries — Live Balance Sheet Stress</text>
  <text x="28" y="59" fill="#94a3b8" font-size="12.5" font-family="system-ui,sans-serif">${treasury.companyCount} public companies hold ${(treasury.totalHoldingsSol / 1e6).toFixed(2)}M SOL (${fmtUsdCompact(treasury.totalValueUsd)} · ${treasury.marketCapDominancePct}% of supply) · Top-3 share: ${treasury.top3SharePct}% (HHI ${treasury.hhi})</text>
  <rect x="28" y="74" width="764" height="32" rx="8" fill="rgba(244,63,94,0.12)" stroke="rgba(244,63,94,0.35)"/>
  <text x="42" y="94" fill="#fda4af" font-size="12" font-weight="700" font-family="monospace">DISCLOSED COST COHORT (${dc.companyCount} firms): Avg Entry $${dc.weightedAvgEntryUsd ?? "—"}/SOL vs Spot $${treasury.impliedSolPriceUsd} · Net P&amp;L ${dc.netUnrealizedPnlPct ?? 0}% (${dc.underwaterCount}/${dc.companyCount} underwater)</text>
  ${rowsSvg}
  <line x1="28" y1="${H - 42}" x2="${W - 28}" y2="${H - 42}" stroke="#1e2d47"/>
  <text x="28" y="${H - 18}" fill="#67e8f9" font-size="11.5" font-weight="700" font-family="monospace">SolPulse Desk · Live Embed SVG · ${esc(String(updatedAt).slice(0, 16).replace("T", " "))} UTC</text>
  <text x="${W - 28}" y="${H - 18}" text-anchor="end" fill="#a3e635" font-size="11.5" font-weight="700" font-family="system-ui,sans-serif">Data provided by CoinGecko</text>
</svg>`;
}

/**
 * 2. Embeddable Live Solana 7D Narrative Rotation Chart (`/embed/narratives.svg`)
 */
export function renderNarrativesEmbedSvg({ narratives, updatedAt = "" }) {
  const W = 820;
  const H = 430;
  const sectors = (narratives.activeSectors || []).slice(0, 6);
  const maxAbs = Math.max(5, ...sectors.map((s) => Math.abs(s.weightedChange7dPct)));
  const zeroX = 430;
  const halfW = 155;

  const rowsSvg = sectors
    .map((s, idx) => {
      const y = 104 + idx * 46;
      const pct = s.weightedChange7dPct;
      const w = Math.max(4, Math.round((Math.abs(pct) / maxAbs) * halfW));
      const x = pct >= 0 ? zeroX : zeroX - w;
      const fill = pct >= 0 ? "#10b981" : "#f43f5e";
      const sign = pct >= 0 ? "+" : "";
      const leaderTxt = s.topGainer ? `Top: ${s.topGainer.symbol} (${s.topGainer.change7dPct >= 0 ? "+" : ""}${s.topGainer.change7dPct}%)` : "";

      return (
        `<circle cx="34" cy="${y + 13}" r="5" fill="${esc(s.color)}"/>` +
        `<text x="48" y="${y + 17}" fill="#f8fafc" font-size="13" font-weight="700" font-family="system-ui,sans-serif">${esc(s.name)}</text>` +
        `<text x="48" y="${y + 32}" fill="#94a3b8" font-size="10.5" font-family="monospace">${fmtUsdCompact(s.marketCapUsd)} MCap · Vel ${s.velocityPct}% · ${s.breadth7dPct}% green</text>` +
        `<rect x="${x}" y="${y + 5}" width="${w}" height="20" rx="5" fill="${fill}" opacity="0.92"/>` +
        `<text x="605" y="${y + 17}" fill="${pct >= 0 ? "#6ee7b7" : "#fda4af"}" font-size="13" font-weight="800" font-family="monospace">${sign}${pct.toFixed(2)}% (7D)</text>` +
        `<text x="605" y="${y + 32}" fill="#94a3b8" font-size="10.5" font-family="monospace">${esc(leaderTxt)}</text>`
      );
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" rx="18" fill="#080e1c" stroke="#1e2d47" stroke-width="2"/>
  <text x="28" y="38" fill="#f8fafc" font-size="20" font-weight="800" font-family="system-ui,sans-serif">Solana Ecosystem 7-Day Narrative Rotation &amp; Capital Velocity</text>
  <text x="28" y="60" fill="#94a3b8" font-size="12.5" font-family="system-ui,sans-serif">Cap-weighted 7D performance across ${fmtUsdCompact(narratives.activeMarketCapUsd)} active Solana tokens · Leader: ${esc(narratives.leaderNarrative?.name || "—")}</text>
  <line x1="${zeroX}" y1="84" x2="${zeroX}" y2="${H - 52}" stroke="#334155" stroke-dasharray="4 3"/>
  <text x="${zeroX}" y="80" text-anchor="middle" fill="#64748b" font-size="10" font-family="monospace">0% 7D</text>
  ${rowsSvg}
  <line x1="28" y1="${H - 42}" x2="${W - 28}" y2="${H - 42}" stroke="#1e2d47"/>
  <text x="28" y="${H - 18}" fill="#67e8f9" font-size="11.5" font-weight="700" font-family="monospace">SolPulse Desk · Live Embed SVG · ${esc(String(updatedAt).slice(0, 16).replace("T", " "))} UTC</text>
  <text x="${W - 28}" y="${H - 18}" text-anchor="end" fill="#a3e635" font-size="11.5" font-weight="700" font-family="system-ui,sans-serif">Data provided by CoinGecko</text>
</svg>`;
}

/**
 * 3. Embeddable Live Solana Network + Market Pulse Card (`/embed/pulse.svg`)
 */
export function renderPulseEmbedSvg({ narratives, treasury, solanaNet, updatedAt = "" }) {
  const W = 820;
  const H = 310;
  const sol = narratives.solCoin || { priceUsd: treasury.impliedSolPriceUsd, change24hPct: 0, change7dPct: 0, marketCapUsd: 0, sparkline7d: [] };
  const pts = (sol.sparkline7d || []).slice(-84);

  let sparkSvg = "";
  if (pts.length >= 2) {
    const minP = Math.min(...pts);
    const maxP = Math.max(...pts);
    const span = Math.max(1e-6, maxP - minP);
    const x0 = 480, y0 = 88, sw = 305, sh = 130;
    const d = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${(x0 + (i / (pts.length - 1)) * sw).toFixed(1)},${(y0 + ((maxP - p) / span) * sh).toFixed(1)}`)
      .join(" ");
    const stroke = sol.change7dPct >= 0 ? "#10b981" : "#f43f5e";
    sparkSvg =
      `<rect x="468" y="68" width="324" height="175" rx="12" fill="#0c1527" stroke="#1e2d47"/>` +
      `<text x="484" y="88" fill="#94a3b8" font-size="11" font-weight="700" font-family="monospace">SOL 7-DAY SPARKLINE ($${minP.toFixed(2)} – $${maxP.toFixed(2)})</text>` +
      `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" rx="18" fill="#070d1a" stroke="#1e2d47" stroke-width="2"/>
  <text x="28" y="38" fill="#f8fafc" font-size="21" font-weight="800" font-family="system-ui,sans-serif">Solana Live Pulse — Market × On-Chain Telemetry</text>
  <rect x="28" y="68" width="204" height="82" rx="12" fill="#0e182d" stroke="#1e2d47"/>
  <text x="42" y="90" fill="#94a3b8" font-size="11" font-family="monospace">SOL SPOT PRICE</text>
  <text x="42" y="122" fill="#f8fafc" font-size="26" font-weight="800" font-family="monospace">$${sol.priceUsd.toFixed(2)}</text>
  <text x="42" y="140" fill="${sol.change7dPct >= 0 ? "#6ee7b7" : "#fda4af"}" font-size="11.5" font-family="monospace">24h ${sol.change24hPct >= 0 ? "+" : ""}${sol.change24hPct}% · 7d ${sol.change7dPct >= 0 ? "+" : ""}${sol.change7dPct}%</text>

  <rect x="244" y="68" width="208" height="82" rx="12" fill="#0e182d" stroke="#1e2d47"/>
  <text x="258" y="90" fill="#94a3b8" font-size="11" font-family="monospace">LIVE NON-VOTE TPS</text>
  <text x="258" y="122" fill="#22d3ee" font-size="26" font-weight="800" font-family="monospace">${solanaNet?.avgNonVoteTps?.toLocaleString("en-US") || "—"}</text>
  <text x="258" y="140" fill="#94a3b8" font-size="11.5" font-family="monospace">Epoch #${solanaNet?.epoch || "—"} (${solanaNet?.epochProgressPct ?? "—"}%)</text>

  <rect x="28" y="162" width="204" height="81" rx="12" fill="#0e182d" stroke="#1e2d47"/>
  <text x="42" y="184" fill="#94a3b8" font-size="11" font-family="monospace">PUBLIC SOL TREASURIES</text>
  <text x="42" y="214" fill="#6ee7b7" font-size="22" font-weight="800" font-family="monospace">${(treasury.totalHoldingsSol / 1e6).toFixed(2)}M SOL</text>
  <text x="42" y="232" fill="#94a3b8" font-size="11" font-family="monospace">${fmtUsdCompact(treasury.totalValueUsd)} (${treasury.marketCapDominancePct}% supply)</text>

  <rect x="244" y="162" width="208" height="81" rx="12" fill="#0e182d" stroke="#1e2d47"/>
  <text x="258" y="184" fill="#94a3b8" font-size="11" font-family="monospace">7D LEADING NARRATIVE</text>
  <text x="258" y="212" fill="#f59e0b" font-size="16" font-weight="800" font-family="system-ui,sans-serif">${esc((narratives.leaderNarrative?.name || "—").slice(0, 20))}</text>
  <text x="258" y="232" fill="#94a3b8" font-size="11" font-family="monospace">${narratives.leaderNarrative?.weightedChange7dPct >= 0 ? "+" : ""}${narratives.leaderNarrative?.weightedChange7dPct ?? 0}% 7D cap-weighted</text>

  ${sparkSvg}
  <line x1="28" y1="${H - 42}" x2="${W - 28}" y2="${H - 42}" stroke="#1e2d47"/>
  <text x="28" y="${H - 18}" fill="#67e8f9" font-size="11.5" font-weight="700" font-family="monospace">SolPulse Desk · Live Solana RPC + CoinGecko Embed · ${esc(String(updatedAt).slice(0, 16).replace("T", " "))} UTC</text>
  <text x="${W - 28}" y="${H - 18}" text-anchor="end" fill="#a3e635" font-size="11.5" font-weight="700" font-family="system-ui,sans-serif">Data provided by CoinGecko</text>
</svg>`;
}

/**
 * Dynamic Editorial Token Sparkline SVG Card (`/embed/token.svg?id=solana` or any CoinGecko coin ID).
 */
export function renderTokenCardEmbedSvg(coin, updatedAt = new Date().toISOString()) {
  const W = 760;
  const H = 260;
  const pts = (coin.sparkline7d || []).filter((n) => Number.isFinite(Number(n)));
  const color = coin.change7dPct >= 0 ? "#10b981" : "#f43f5e";
  let polyline = "";
  if (pts.length >= 2) {
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = Math.max(1e-9, max - min);
    const step = Math.max(1, Math.floor(pts.length / 60));
    const coords = [];
    for (let i = 0; i < pts.length; i += step) {
      const x = 360 + (i / (pts.length - 1)) * 368;
      const y = 188 - ((pts[i] - min) / span) * 112;
      coords.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    polyline = `<polyline fill="none" stroke="${color}" stroke-width="3" points="${coords.join(" ")}" />`;
  }
  const pxFmt = coin.priceUsd >= 1 ? `$${coin.priceUsd.toLocaleString("en-US", { maximumFractionDigits: 2 })}` : `$${coin.priceUsd.toPrecision(4)}`;
  const fmtBig = (v) => (v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : `$${Math.round(v).toLocaleString("en-US")}`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" rx="18" fill="#070b14" stroke="#1e293b" stroke-width="2" />
  <text x="28" y="42" fill="#38bdf8" font-size="13" font-weight="800" font-family="system-ui,sans-serif">SOLPULSE DESK · LIVE COINGECKO EDITORIAL CARD</text>
  <text x="28" y="84" fill="#f8fafc" font-size="30" font-weight="900" font-family="system-ui,sans-serif">${esc(coin.name)} (${esc(coin.symbol)})</text>
  <text x="28" y="132" fill="#10b981" font-size="36" font-weight="900" font-family="monospace">${esc(pxFmt)}</text>
  <text x="28" y="166" fill="${coin.change24hPct >= 0 ? "#4ade80" : "#fb7185"}" font-size="14" font-weight="700" font-family="system-ui,sans-serif">24h: ${coin.change24hPct >= 0 ? "+" : ""}${coin.change24hPct.toFixed(2)}%   ·   7d: ${coin.change7dPct >= 0 ? "+" : ""}${coin.change7dPct.toFixed(2)}%</text>
  <text x="28" y="196" fill="#94a3b8" font-size="13" font-family="system-ui,sans-serif">Market Cap: ${esc(fmtBig(coin.marketCapUsd))}   ·   24h Vol: ${esc(fmtBig(coin.volume24hUsd))}</text>
  <rect x="350" y="64" width="386" height="136" rx="12" fill="#0d1425" stroke="#1e293b" />
  <text x="364" y="84" fill="#64748b" font-size="11" font-weight="700" font-family="monospace">7-DAY LIVE COINGECKO SPARKLINE</text>
  ${polyline}
  <text x="28" y="${H - 18}" fill="#67e8f9" font-size="11.5" font-weight="700" font-family="monospace">solpulse-desk · /embed/token.svg?id=${esc(coin.id)} · ${esc(String(updatedAt).slice(0, 16).replace("T", " "))} UTC</text>
  <text x="${W - 28}" y="${H - 18}" text-anchor="end" fill="#a3e635" font-size="11.5" font-weight="700" font-family="system-ui,sans-serif">Data provided by CoinGecko</text>
</svg>`;
}
