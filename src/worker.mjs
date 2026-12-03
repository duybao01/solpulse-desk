/**
 * SolPulse Desk — Cloudflare Workers Edge Server, Live SVG Embed CDN & Solana Blinks v2.1.3.
 */

import { buildFullSolanaPulse, buildDigestMemoText, buildVerifiedDigestAttestationTx } from "./engine.mjs";
import { renderTreasuryEmbedSvg, renderNarrativesEmbedSvg, renderPulseEmbedSvg, renderTokenCardEmbedSvg } from "./embeds.mjs";
import { getApiTier, fetchSingleCoinSparkline, fetchGlobalTrendingMindshare } from "./coingecko.mjs";
import { isValidSolanaAddress } from "./solana.mjs";
import { renderHomeHtml } from "./ui.mjs";

const SOLANA_MAINNET_CHAIN = "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp";
const DEMO_FEE_PAYER = "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Accept-Encoding, X-Action-Version, X-Blockchain-Ids",
  "Access-Control-Expose-Headers": "X-Action-Version, X-Blockchain-Ids",
};

const ACTIONS_HEADERS = {
  ...CORS_HEADERS,
  "X-Action-Version": "2.1.3",
  "X-Blockchain-Ids": SOLANA_MAINNET_CHAIN,
};

function jsonRes(data, status = 200, headers = CORS_HEADERS) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

function svgRes(svgText) {
  return new Response(svgText, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=120",
      ...CORS_HEADERS,
    },
  });
}

export default {
  async fetch(request, env = {}) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: ACTIONS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    try {
      if (path === "/" && request.method === "GET") {
        return new Response(renderHomeHtml({ origin: url.origin, apiTier: getApiTier(env) }), {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
        });
      }

      if (path === "/health") {
        return jsonRes({
          ok: true,
          service: "solpulse-desk",
          version: "6.0.0",
          apiTier: getApiTier(env),
          attribution: "Powered by CoinGecko API (https://www.coingecko.com/en/api)",
          embeds: ["/embed/treasury.svg", "/embed/narratives.svg", "/embed/pulse.svg", "/embed/token.svg?id=solana"],
          feeds: ["/api/brief.md", "/feed.xml", "/api/mindshare"],
          timestamp: new Date().toISOString(),
        });
      }

      if (path === "/api/mindshare") {
        return jsonRes(await fetchGlobalTrendingMindshare(env));
      }

      if (path === "/feed.xml") {
        const pulse = await buildFullSolanaPulse({ origin: url.origin, env });
        const escXml = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>SolPulse Desk — Live Solana Treasury, Narrative &amp; DEX Intelligence</title>
    <link>${escXml(url.origin)}</link>
    <description>Automated daily Solana data journalism powered by CoinGecko API and Solana Mainnet RPC.</description>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <item>
      <title>Solana Daily Pulse (${escXml(pulse.editorial.date)}) — ${pulse.treasury.companyCount} Public SOL Treasuries · Leader: ${escXml(pulse.narratives.leader?.label || "Solana")}</title>
      <link>${escXml(url.origin)}/api/brief.md</link>
      <guid isPermaLink="false">solpulse-${escXml(pulse.digestShortHash)}</guid>
      <pubDate>${new Date().toUTCString()}</pubDate>
      <description>${escXml(pulse.editorial.markdownBrief.slice(0, 1400))}</description>
    </item>
  </channel>
</rss>`;
        return new Response(rss, {
          status: 200,
          headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=300", ...CORS_HEADERS },
        });
      }

      if (path === "/embed/token.svg") {
        const coinId = url.searchParams.get("id") || "solana";
        const coin = await fetchSingleCoinSparkline(coinId, env);
        return svgRes(renderTokenCardEmbedSvg(coin, new Date().toISOString()));
      }

      if (path === "/api/pulse") {
        const pulse = await buildFullSolanaPulse({ origin: url.origin, env });
        return jsonRes(pulse);
      }

      if (path === "/api/brief.md") {
        const pulse = await buildFullSolanaPulse({ origin: url.origin, env });
        return new Response(pulse.editorial.markdownBrief, {
          status: 200,
          headers: { "Content-Type": "text/markdown; charset=utf-8", ...CORS_HEADERS },
        });
      }

      if (path === "/embed/treasury.svg") {
        const pulse = await buildFullSolanaPulse({ origin: url.origin, env });
        return svgRes(renderTreasuryEmbedSvg({ treasury: pulse.treasury, updatedAt: pulse.updatedAt }));
      }

      if (path === "/embed/narratives.svg") {
        const pulse = await buildFullSolanaPulse({ origin: url.origin, env });
        return svgRes(renderNarrativesEmbedSvg({ narratives: pulse.narratives, updatedAt: pulse.updatedAt }));
      }

      if (path === "/embed/pulse.svg") {
        const pulse = await buildFullSolanaPulse({ origin: url.origin, env });
        return svgRes(
          renderPulseEmbedSvg({
            narratives: pulse.narratives,
            treasury: pulse.treasury,
            solanaNet: pulse.solanaNet,
            updatedAt: pulse.updatedAt,
          })
        );
      }

      if (path === "/actions.json") {
        return jsonRes(
          {
            rules: [
              { pathPattern: "/api/actions/attest-digest", apiPath: "/api/actions/attest-digest" },
              { pathPattern: "/attest/*", apiPath: "/api/actions/attest-digest" },
            ],
          },
          200,
          ACTIONS_HEADERS
        );
      }

      if (path === "/api/actions/attest-digest" && request.method === "GET") {
        const pulse = await buildFullSolanaPulse({ origin: url.origin, env });
        return jsonRes(
          {
            type: "action",
            icon: `${url.origin}/icon.svg`,
            title: `SolPulse Desk: Timestamp ${pulse.editorial.date} Solana Data Digest`,
            description: `Cryptographically timestamp today's Solana Pulse brief (SHA-256: ${pulse.digestShortHash} · ${pulse.treasury.companyCount} public SOL treasuries · ${pulse.solanaNet?.avgNonVoteTps || 0} non-vote TPS) on Solana Mainnet via zero-transfer SPL Memo v2. Data provided by CoinGecko.`,
            label: `Attest Digest (${pulse.digestShortHash.slice(0, 8)})`,
            links: {
              actions: [
                {
                  label: "Sign On-Chain Research Provenance Memo",
                  href: `${url.origin}/api/actions/attest-digest`,
                },
              ],
            },
          },
          200,
          ACTIONS_HEADERS
        );
      }

      if (path === "/api/actions/attest-digest" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const account = String(body.account || "").trim();
        if (!isValidSolanaAddress(account)) {
          return jsonRes({ error: "Missing or invalid Solana 'account' public key." }, 400, ACTIONS_HEADERS);
        }
        const pulse = await buildFullSolanaPulse({ origin: url.origin, env });
        const memoText = buildDigestMemoText(pulse);
        const built = await buildVerifiedDigestAttestationTx({
          feePayerBase58: account,
          memoText,
          simulate: false,
          env,
        });
        return jsonRes(
          {
            type: "transaction",
            transaction: built.transactionBase64,
            message: `Solana Mainnet SHA-256 research provenance memo (${memoText})`,
          },
          200,
          ACTIONS_HEADERS
        );
      }

      if (path === "/api/actions/simulate") {
        const account = isValidSolanaAddress(url.searchParams.get("account") || "")
          ? url.searchParams.get("account")
          : DEMO_FEE_PAYER;
        const pulse = await buildFullSolanaPulse({ origin: url.origin, env });
        const memoText = buildDigestMemoText(pulse);
        const verified = await buildVerifiedDigestAttestationTx({
          feePayerBase58: account,
          memoText,
          simulate: true,
          env,
        });
        return jsonRes({
          ok: verified.simulation?.err === null,
          digestSha256: pulse.digestSha256,
          blinkUrl: `solana-action:${url.origin}/api/actions/attest-digest`,
          ...verified,
        });
      }

      if (path === "/icon.svg") {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="#070b14"/><rect x="8" y="8" width="112" height="112" rx="22" fill="none" stroke="#38bdf8" stroke-width="4"/><rect x="26" y="70" width="16" height="32" rx="4" fill="#38bdf8"/><rect x="52" y="48" width="16" height="54" rx="4" fill="#10b981"/><rect x="78" y="30" width="16" height="72" rx="4" fill="#f59e0b"/></svg>`;
        return svgRes(svg);
      }

      return jsonRes({ error: "Not found", path }, 404);
    } catch (err) {
      return jsonRes({ error: err?.message || "Internal server error", path }, 500);
    }
  },
};
