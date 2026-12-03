/**
 * SolPulse Desk — Editorial Data Journalism & Live Media Studio UI.
 * Pure HTML/CSS/SVG/JS, zero CDN dependencies, delegated event handlers (zero inline onclick quotes).
 */

export function renderHomeHtml({ origin = "", apiTier = "coingecko-pro" } = {}) {
  const tierLabel =
    apiTier === "coingecko-pro"
      ? "CoinGecko Analyst Pro (500 RPM)"
      : apiTier === "coingecko-demo"
        ? "CoinGecko Demo API"
        : "CoinGecko Public API";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SolPulse Desk v6.0 APEX — Financial Times / Messari-Grade Solana Data Journalism &amp; Sector Heatmap</title>
  <link rel="icon" type="image/svg+xml" href="/icon.svg" />
  <style>
    :root {
      --bg: #f8f4ec;
      --panel: #ffffff;
      --panel-2: #fdfbf7;
      --border: #dfd6c7;
      --text: #111827;
      --muted: #57534e;
      --sky: #1d4ed8;
      --emerald: #047857;
      --amber: #b45309;
      --rose: #be123c;
      --violet: #6d28d9;
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --serif: Georgia, "Times New Roman", Cambria, serif;
      --sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: var(--sans);
      line-height: 1.5;
      min-height: 100vh;
      font-variant-numeric: tabular-nums;
    }
    .wrap { max-width: 1360px; margin: 0 auto; padding: 18px 20px 44px; }
    .masthead {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 12px; padding-bottom: 14px; border-top: 4px solid #111827; border-bottom: 2px solid #b45309;
      padding-top: 14px;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .logo {
      width: 44px; height: 44px; border-radius: 6px;
      background: #111827; border: 2px solid #b45309;
      display: grid; place-items: center; font-weight: 900; color: #f8f4ec; font-size: 18px; font-family: var(--serif);
    }
    .brand h1 { margin: 0; font-size: 26px; letter-spacing: -0.02em; font-family: var(--serif); color: #111827; display: flex; align-items: center; gap: 10px; }
    .brand .sub { font-size: 12.5px; color: var(--muted); }
    .badges { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .pill {
      display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px;
      border-radius: 4px; font-size: 11px; font-weight: 700; font-family: var(--mono);
      border: 1px solid var(--border); background: #ffffff; color: #292524;
    }
    .pill.green { border-color: #a7f3d0; background: #ecfdf5; color: #065f46; }
    .pill.sky { border-color: #bfdbfe; background: #eff6ff; color: #1e40af; }
    .pill.amber { border-color: #fcd34d; background: #fffbeb; color: #92400e; }
    .pill.rose { border-color: #fecdd3; background: #fff1f2; color: #9f1239; }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--emerald); }

    .ribbon {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
      gap: 10px; margin: 14px 0 16px;
    }
    .stat {
      background: var(--panel); border: 1px solid var(--border); border-top: 3px solid #111827; border-radius: 6px;
      padding: 11px 14px; box-shadow: 0 2px 6px rgba(17,24,39,0.03);
    }
    .stat .lbl { font-size: 10.5px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; font-weight: 700; }
    .stat .val { font-size: 20px; font-weight: 800; font-family: var(--mono); margin: 3px 0 2px; color: #111827; }
    .stat .sub { font-size: 11.5px; color: var(--muted); }
    .up { color: var(--emerald); font-weight: 700; }
    .dn { color: var(--rose); font-weight: 700; }
    .mono { font-family: var(--mono); }

    .heatmap-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(185px, 1fr)); gap: 10px;
    }
    .hmtile {
      border-radius: 8px; padding: 12px 14px; border: 1px solid var(--border);
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .hmtile.pos { background: #ecfdf5; border-color: #6ee7b7; color: #064e3b; }
    .hmtile.neg { background: #fff1f2; border-color: #fda4af; color: #881337; }
    .hmtile .ht-name { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; }
    .hmtile .ht-pct { font-size: 22px; font-weight: 900; font-family: var(--mono); margin: 4px 0 2px; }
    .hmtile .ht-meta { font-size: 11px; font-family: var(--mono); opacity: 0.85; }

    .card {
      background: var(--panel); border: 1px solid var(--border); border-radius: 8px;
      padding: 18px 20px; margin-bottom: 16px;
      box-shadow: 0 2px 10px rgba(17,24,39,0.04);
    }
    .card-hd {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 10px; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #ede6da;
    }
    .card-hd h2 { margin: 0; font-size: 18px; letter-spacing: -0.015em; font-family: var(--serif); color: #111827; }
    .card-hd .hint { font-size: 12px; color: var(--muted); }

    .alert-banner {
      padding: 11px 14px; border-radius: 6px; margin-bottom: 12px;
      background: #fffbeb; border: 1px solid #fcd34d; border-left: 4px solid #b45309; color: #451a03;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
      font-size: 12.5px;
    }
    .slider-bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: 12px;
      padding: 10px 14px; background: #faf6ef; border: 1px solid var(--border); border-radius: 6px;
      margin-bottom: 12px; font-size: 12.5px;
    }
    input[type="range"] { width: 220px; accent-color: #b45309; }

    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    th {
      text-align: left; padding: 8px 10px; color: #57534e; font-size: 10.5px; background: #faf6ef;
      text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 2px solid #dfd6c7;
    }
    td { padding: 9px 10px; border-bottom: 1px solid #ede6da; vertical-align: middle; color: #1c1917; }
    .num { text-align: right; font-family: var(--mono); font-variant-numeric: tabular-nums; }

    .two-col { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 14px; }
    @media (max-width: 960px) { .two-col { grid-template-columns: 1fr; } }
    .subcard {
      background: #fdfbf7; border: 1px solid var(--border); border-radius: 7px; padding: 13px 15px;
    }
    .subcard h3 { margin: 0 0 8px; font-size: 14.5px; font-family: var(--serif); color: #111827; }

    .btn {
      appearance: none; border: 1px solid #cbbda7; background: #ffffff;
      color: #1c1917; padding: 6px 11px; border-radius: 5px; font-size: 12px;
      font-weight: 700; cursor: pointer;
    }
    .btn:hover { border-color: #b45309; color: #92400e; background: #fffbeb; }
    .btn.primary { background: #111827; border-color: #111827; color: #f8f4ec; }
    .btn.primary:hover { background: #b45309; border-color: #b45309; color: #ffffff; }
    .btn.active { border-color: #b45309; background: #fffbeb; color: #92400e; }

    .embed-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
    @media (max-width: 960px) { .embed-grid { grid-template-columns: 1fr; } }
    .embed-frame img { width: 100%; height: auto; border-radius: 7px; display: block; border: 1px solid var(--border); }
    .code-box {
      margin-top: 8px; padding: 9px 11px; background: #1c1917; border: 1px solid #292524;
      border-radius: 6px; font-family: var(--mono); font-size: 11px; color: #fde68a;
      white-space: pre-wrap; word-break: break-all;
    }
    .story-box {
      padding: 12px 14px; background: #111827; border: 1px solid #1f2937;
      border-radius: 6px; font-family: var(--mono); font-size: 11.8px; color: #f3f4f6;
      white-space: pre-wrap; max-height: 290px; overflow-y: auto; line-height: 1.52;
    }
    .log-box {
      margin-top: 8px; padding: 10px 12px; background: #111827; border: 1px solid #1f2937;
      border-radius: 6px; font-family: var(--mono); font-size: 11.2px; color: #6ee7b7;
      white-space: pre-wrap; word-break: break-all; max-height: 170px; overflow-y: auto;
    }
    .footer {
      margin-top: 18px; padding-top: 12px; border-top: 2px solid #111827;
      display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px;
      font-size: 12px; color: var(--muted);
    }
    .footer a { color: #b45309; text-decoration: none; font-weight: 700; }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="masthead">
      <div class="brand">
        <div class="logo">SP</div>
        <div>
          <h1>SolPulse Desk <span class="pill amber">v6.0 APEX · RESEARCH</span></h1>
          <div class="sub">Messari / FT-Grade Solana Corporate Treasury Monitor · Live Sector Rotation Heatmap · Automated Data Journalism &amp; Embed CDN</div>
        </div>
      </div>
      <div class="badges">
        <span class="pill green"><span class="dot"></span> ${tierLabel}</span>
        <span class="pill sky" id="badge-epoch">Solana Mainnet: Syncing...</span>
        <a class="pill" href="https://www.coingecko.com/en/api" target="_blank" rel="noopener" style="text-decoration:none;color:#365314;background:#f7fee7;border-color:#bef264">Powered by CoinGecko API ↗</a>
        <button class="btn primary" id="btn-connect-wallet">Connect Phantom / Solflare</button>
      </div>
    </header>

    <div class="ribbon" id="pulse-ribbon">
      <div class="stat"><div class="lbl">SOL Spot &amp; 7D</div><div class="val">—</div><div class="sub">Loading...</div></div>
      <div class="stat"><div class="lbl">Live Mainnet Throughput</div><div class="val">—</div><div class="sub">Solana RPC</div></div>
      <div class="stat"><div class="lbl">Public SOL Treasuries</div><div class="val">—</div><div class="sub">CoinGecko Treasury</div></div>
      <div class="stat"><div class="lbl">7D Leading Narrative</div><div class="val">—</div><div class="sub">Ecosystem Rotation</div></div>
      <div class="stat"><div class="lbl">DEX Survival (&ge;$25K)</div><div class="val">—</div><div class="sub">Live Pool Cohort</div></div>
    </div>

    <!-- Module 0 (v6.0 APEX): Live Solana Sector Rotation Heatmap -->
    <section class="card" id="sec-heatmap" style="border-top:3px solid #b45309">
      <div class="card-hd">
        <div>
          <h2>Live Solana Sector Rotation Heatmap (DeFi · AI · DePIN · Meme · LSTs — 7D Capital Flow)</h2>
          <div class="hint">Cap-weighted 7D rotation, Vol/MCap velocity &amp; green breadth computed live from CoinGecko Pro Ecosystem API.</div>
        </div>
        <span class="pill green" id="heatmap-updated">Live CoinGecko Pro Feed</span>
      </div>
      <div id="sector-heatmap" class="heatmap-grid">
        <div class="hmtile"><div class="ht-name">Loading live CoinGecko sector heatmap...</div></div>
      </div>
    </section>

    <!-- Module 1: Corporate SOL Treasury Stress Monitor -->
    <section class="card" id="sec-treasury">
      <div class="card-hd">
        <div>
          <h2>1. Corporate SOL Treasury Risk &amp; Cost-Basis Underwater Stress Monitor</h2>
          <div class="hint">Live balance sheets across all public companies holding SOL (CoinGecko Public Treasury API), with interactive SOL spot price stress testing &amp; HHI concentration scoring.</div>
        </div>
        <span class="pill amber" id="badge-hhi">HHI Concentration: —</span>
      </div>

      <div class="alert-banner" id="treasury-insight-banner">
        Loading disclosed cost-basis underwater stress analysis...
      </div>

      <div class="slider-bar">
        <strong>Interactive SOL Price Stress Test:</strong>
        <input id="stress-slider" type="range" min="30" max="250" step="1" value="72" />
        <span class="pill sky mono" id="stress-price-label">Live Spot</span>
        <button class="btn" id="btn-reset-spot">Reset to Live Spot</button>
        <span style="color:var(--muted)" id="stress-summary">Move slider to stress-test corporate balance sheets &amp; breakeven flips.</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Public Company</th>
              <th class="num">SOL Holdings</th>
              <th class="num">% Corp Share</th>
              <th class="num">Disclosed Avg Entry</th>
              <th class="num">Mark-to-Market Value</th>
              <th class="num">Unrealized P&amp;L</th>
              <th class="num">Rally to Breakeven</th>
              <th>Balance Sheet Status</th>
            </tr>
          </thead>
          <tbody id="treasury-tbody">
            <tr><td colspan="8" style="color:var(--muted);padding:16px">Fetching CoinGecko public SOL treasury filings...</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Module 2: Narrative Rotation & DEX Launchpad Survival -->
    <section class="card" id="sec-narratives">
      <div class="card-hd">
        <div>
          <h2>2. Solana 7-Day Narrative Rotation &amp; DEX Launchpad Liquidity Survival Study</h2>
          <div class="hint">Measures where Solana capital is actually rotating (cap-weighted 7D return &amp; Vol/MCap velocity) alongside live DEX new-pool survival rates.</div>
        </div>
        <span class="pill green" id="badge-leader">Leader: —</span>
      </div>

      <div class="two-col">
        <div class="subcard">
          <h3>Cap-Weighted 7D Sector Rotation (Live CoinGecko Ecosystem)</h3>
          <div id="narrative-svg-host" style="width:100%;min-height:240px">Loading rotation chart...</div>
          <div id="movers-strip" style="margin-top:10px;font-size:12px;color:var(--muted)"></div>
        </div>
        <div class="subcard">
          <h3>Solana DEX Launchpad &amp; New-Pool Survival Cohort</h3>
          <div id="survival-meta" style="font-size:12px;color:var(--muted);margin-bottom:8px">Sampling live new &amp; trending Solana pools...</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>DEX / Venue</th>
                  <th class="num">Pools</th>
                  <th class="num">&ge;$25K Surv.</th>
                  <th class="num">Two-Sided</th>
                  <th class="num">Med. TVL</th>
                </tr>
              </thead>
              <tbody id="survival-tbody">
                <tr><td colspan="5" style="color:var(--muted);padding:12px">Loading DEX survival study...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- Module 3: Embeddable Live SVG Charts, Auto-Written Editorial Studio & On-Chain Blink Provenance -->
    <section class="card" id="sec-studio">
      <div class="card-hd">
        <div>
          <h2>3. Drop-In Live Embeddable Charts, Auto-Written Daily Story Studio &amp; Solana On-Chain Digest Provenance</h2>
          <div class="hint">Live auto-updating SVG charts for Substack/Mirror/GitHub, deterministic daily X thread &amp; Markdown brief, and cryptographic SHA-256 Solana Blink attestation.</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn active" id="btn-tab-thread">5-Post X Thread</button>
          <button class="btn" id="btn-tab-md">Newsletter Markdown</button>
          <button class="btn primary" id="btn-copy-story">Copy Active Story</button>
          <button class="btn" id="btn-copy-newsletter">Copy Substack/Ghost HTML</button>
          <button class="btn" id="btn-dl-md">Download .md</button>
          <a class="btn" href="/feed.xml" target="_blank" rel="noopener" style="text-decoration:none">RSS 2.0 Feed ↗</a>
        </div>
      </div>

      <div class="alert-banner" id="mindshare-banner" style="margin-bottom:14px">Loading live CoinGecko Global /search/trending Solana Mindshare Meter...</div>

      <div class="embed-grid">
        <div class="subcard embed-frame">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong style="font-size:12.5px">Live Embed #1: Corporate SOL Treasury Risk SVG</strong>
            <button class="btn" data-copy-embed="treasury">Copy &lt;img&gt; Tag</button>
          </div>
          <img id="img-embed-treasury" src="/embed/treasury.svg" alt="Solana Corporate Treasury Risk — Data provided by CoinGecko" />
          <div class="code-box" id="code-embed-treasury"></div>
        </div>
        <div class="subcard embed-frame">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong style="font-size:12.5px">Live Embed #2: 7D Solana Narrative Rotation SVG</strong>
            <button class="btn" data-copy-embed="narratives">Copy &lt;img&gt; Tag</button>
          </div>
          <img id="img-embed-narratives" src="/embed/narratives.svg" alt="Solana 7D Narrative Rotation — Powered by CoinGecko API" />
          <div class="code-box" id="code-embed-narratives"></div>
        </div>
      </div>

      <div class="subcard embed-frame" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
          <strong style="font-size:13px">Live Embed #3: Custom Any-Token CoinGecko 7D Sparkline SVG Generator</strong>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <select id="custom-token-id" style="background:#070b14;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-size:12px">
              <option value="solana">Solana (solana)</option>
              <option value="jupiter-exchange-solana">Jupiter (jupiter-exchange-solana)</option>
              <option value="jito-governance-token">Jito (jito-governance-token)</option>
              <option value="raydium">Raydium (raydium)</option>
              <option value="bonk">Bonk (bonk)</option>
              <option value="pyth-network">Pyth Network (pyth-network)</option>
            </select>
            <button class="btn primary" id="btn-gen-token-svg">Load Live Token SVG</button>
            <button class="btn" id="btn-copy-token-svg">Copy &lt;img&gt; Tag</button>
          </div>
        </div>
        <img id="img-embed-token" src="/embed/token.svg?id=solana" alt="Custom Token Editorial Card — Powered by CoinGecko API" style="max-width:760px" />
        <div class="code-box" id="code-embed-token">&lt;img src="${origin}/embed/token.svg?id=solana" alt="Solana Live Card — Powered by CoinGecko API" /&gt;</div>
      </div>

      <div class="two-col">
        <div class="subcard">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <h3 style="margin:0" id="story-title">Auto-Written 5-Post X Research Thread (100% Live Grounded Data)</h3>
            <span class="pill sky mono" id="badge-sha">SHA-256: —</span>
          </div>
          <div class="story-box" id="story-box">Generating grounded editorial brief from live CoinGecko + Solana RPC data...</div>
        </div>
        <div class="subcard">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <h3 style="margin:0">Solana Blinks v2.1.3 — On-Chain Research Provenance</h3>
            <button class="btn primary" id="btn-attest-blink">Simulate Mainnet Memo</button>
          </div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:6px">
            Timestamps today's cryptographic <strong>SHA-256 digest hash</strong> on Solana Mainnet via zero-transfer SPL Memo v2 (<code>MemoSq4gq...</code>) so readers can verify published figures were never altered retroactively.
          </div>
          <div class="log-box" id="blink-log">Click "Simulate Mainnet Memo" to verify on-chain digest provenance via Solana Mainnet simulateTransaction...</div>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div><strong>SolPulse Desk</strong> · Built for Long Tail: A CoinGecko API Hackathon on Solana (Track: Analytics, Data &amp; Media) · <a href="https://github.com/duybao01/solpulse-desk" target="_blank" rel="noopener">GitHub Repo</a> · <a href="/embed/pulse.svg" target="_blank" rel="noopener">Pulse SVG</a> · <a href="/api/brief.md" target="_blank" rel="noopener">brief.md</a> · <a href="/actions.json" target="_blank" rel="noopener">actions.json</a></div>
      <div>Market &amp; on-chain data provided by <a href="https://www.coingecko.com" target="_blank" rel="noopener">CoinGecko</a> · Live telemetry via Solana Mainnet RPC</div>
    </footer>
  </div>

  <script>
    (function () {
      const state = {
        pulse: null,
        storyTab: "thread",
        stressPrice: null,
      };
      const $ = (id) => document.getElementById(id);

      function esc(s) {
        return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      }
      function fmtUsd(v) {
        const n = Number(v) || 0;
        const abs = Math.abs(n);
        const s = n < 0 ? "-" : "";
        if (abs >= 1e9) return s + "$" + (abs / 1e9).toFixed(2) + "B";
        if (abs >= 1e6) return s + "$" + (abs / 1e6).toFixed(2) + "M";
        if (abs >= 1e3) return s + "$" + (abs / 1e3).toFixed(1) + "K";
        return s + "$" + abs.toFixed(2);
      }

      function renderTreasuryTable(simPrice) {
        if (!state.pulse) return;
        const t = state.pulse.treasury;
        const spot = t.impliedSolPriceUsd || 72;
        const p = Number(simPrice) || spot;
        const isLive = Math.abs(p - spot) < 0.6;
        $("stress-price-label").textContent = isLive ? "Live Spot: $" + spot.toFixed(2) : "Stress SOL: $" + p.toFixed(0);

        let discEntry = 0, discNow = 0, underCnt = 0, discCnt = 0;
        const rows = (t.companies || []).slice(0, 10).map((c) => {
          const val = c.holdingsSol * p;
          let pnlCell = '<span style="color:var(--muted)">Undisclosed</span>';
          let rallyCell = '<span style="color:var(--muted)">—</span>';
          let badge = '<span class="pill" style="padding:2px 7px;font-size:10.5px">UNDISCLOSED COST</span>';
          if (c.hasDisclosedCost && c.entryValueUsd > 0) {
            discCnt++;
            discEntry += c.entryValueUsd;
            discNow += val;
            const pnl = val - c.entryValueUsd;
            const pnlPct = (pnl / c.entryValueUsd) * 100;
            const cls = pnl >= 0 ? "up" : "dn";
            pnlCell = '<span class="' + cls + '">' + (pnl >= 0 ? "+" : "") + fmtUsd(pnl) + " (" + (pnlPct >= 0 ? "+" : "") + pnlPct.toFixed(1) + "%)</span>";
            if (pnl < 0) {
              underCnt++;
              const rally = ((c.entryValueUsd - val) / Math.max(1, val)) * 100;
              rallyCell = '<span class="dn">+' + rally.toFixed(0) + "%</span>";
              badge = pnlPct <= -50
                ? '<span class="pill rose" style="padding:2px 7px;font-size:10.5px">DEEP UNDERWATER</span>'
                : '<span class="pill amber" style="padding:2px 7px;font-size:10.5px">UNDERWATER</span>';
            } else {
              rallyCell = '<span class="up">In Profit</span>';
              badge = '<span class="pill green" style="padding:2px 7px;font-size:10.5px">IN PROFIT</span>';
            }
          }
          return (
            "<tr>" +
            '<td><strong>' + esc(c.name) + '</strong> <span class="mono" style="font-size:11px;color:var(--muted)">' + esc(c.symbol) + " · " + esc(c.country) + "</span></td>" +
            '<td class="num">' + Math.round(c.holdingsSol).toLocaleString("en-US") + " SOL</td>" +
            '<td class="num">' + c.shareOfCorpPct.toFixed(1) + "%</td>" +
            '<td class="num">' + (c.avgEntryPriceUsd ? "$" + c.avgEntryPriceUsd.toFixed(2) : "—") + "</td>" +
            '<td class="num">' + fmtUsd(val) + "</td>" +
            '<td class="num">' + pnlCell + "</td>" +
            '<td class="num">' + rallyCell + "</td>" +
            "<td>" + badge + "</td>" +
            "</tr>"
          );
        });
        $("treasury-tbody").innerHTML = rows.join("");

        const netDiscPnl = discNow - discEntry;
        const netDiscPct = discEntry > 0 ? (netDiscPnl / discEntry) * 100 : 0;
        $("stress-summary").innerHTML =
          "At <strong>$" + p.toFixed(isLive ? 2 : 0) + " SOL</strong>: Total 24-company stack = <strong>" + fmtUsd(t.totalHoldingsSol * p) +
          "</strong> · Top-10 disclosed cohort P&amp;L = <strong class=" + (netDiscPnl >= 0 ? "up" : "dn") + ">" +
          (netDiscPnl >= 0 ? "+" : "") + fmtUsd(netDiscPnl) + " (" + (netDiscPct >= 0 ? "+" : "") + netDiscPct.toFixed(1) + "%)</strong> · " +
          underCnt + "/" + discCnt + " underwater.";
      }

      function renderNarrativeChart(narr) {
        const secs = (narr.activeSectors || []).slice(0, 6);
        const W = 640, H = 265, zeroX = 335, halfW = 125;
        const maxAbs = Math.max(5, ...secs.map((s) => Math.abs(s.weightedChange7dPct)));
        const rows = secs
          .map((s, idx) => {
            const y = 26 + idx * 38;
            const pct = s.weightedChange7dPct;
            const w = Math.max(4, Math.round((Math.abs(pct) / maxAbs) * halfW));
            const x = pct >= 0 ? zeroX : zeroX - w;
            const fill = pct >= 0 ? "#10b981" : "#f43f5e";
            return (
              '<circle cx="12" cy="' + (y + 11) + '" r="4.5" fill="' + esc(s.color) + '" />' +
              '<text x="24" y="' + (y + 15) + '" fill="#111827" font-size="12" font-weight="700" font-family="system-ui,sans-serif">' + esc(s.name) + "</text>" +
              '<text x="24" y="' + (y + 28) + '" fill="#57534e" font-size="10" font-family="monospace">' + fmtUsd(s.marketCapUsd) + " · Vel " + s.velocityPct + "% · " + s.breadth7dPct + "% green</text>" +
              '<rect x="' + x + '" y="' + (y + 3) + '" width="' + w + '" height="18" rx="4" fill="' + (pct >= 0 ? "#047857" : "#be123c") + '" />' +
              '<text x="475" y="' + (y + 15) + '" fill="' + (pct >= 0 ? "#047857" : "#be123c") + '" font-size="12" font-weight="800" font-family="monospace">' + (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%</text>" +
              '<text x="475" y="' + (y + 28) + '" fill="#57534e" font-size="10" font-family="monospace">' + (s.topGainer ? "Top: " + esc(s.topGainer.symbol) + " (" + (s.topGainer.change7dPct >= 0 ? "+" : "") + s.topGainer.change7dPct + "%)" : "") + "</text>"
            );
          })
          .join("");

        const hm = document.getElementById("sector-heatmap");
        if (hm) {
          hm.innerHTML = secs.map((s) => {
            const p = Number(s.weightedChange7dPct || 0);
            return '<div class="hmtile ' + (p >= 0 ? "pos" : "neg") + '">' +
              '<div class="ht-name">' + esc(s.name) + '</div>' +
              '<div class="ht-pct">' + (p >= 0 ? "+" : "") + p.toFixed(2) + '% <span style="font-size:11px;font-weight:600">7D</span></div>' +
              '<div class="ht-meta">MCap ' + fmtUsd(s.marketCapUsd) + ' · Vel ' + s.velocityPct + '%</div>' +
              '<div class="ht-meta">' + s.breadth7dPct + '% green' + (s.topGainer ? ' · Top: ' + esc(s.topGainer.symbol) : '') + '</div>' +
              '</div>';
          }).join("");
        }

        $("narrative-svg-host").innerHTML =
          '<svg viewBox="0 0 ' + W + " " + H + '" style="width:100%;height:auto;display:block">' +
          '<line x1="' + zeroX + '" y1="12" x2="' + zeroX + '" y2="' + (H - 8) + '" stroke="#334155" stroke-dasharray="4 3" />' +
          '<text x="' + zeroX + '" y="10" text-anchor="middle" fill="#64748b" font-size="9.5" font-family="monospace">0% 7D</text>' +
          rows + "</svg>";

        const gainers = (narr.topGainers7d || []).slice(0, 4).map((g) => '<span class="pill green" style="padding:2px 7px;font-size:10.5px">' + esc(g.symbol) + " +" + g.change7dPct + "%</span>").join(" ");
        const losers = (narr.topLosers7d || []).slice(0, 3).map((l) => '<span class="pill rose" style="padding:2px 7px;font-size:10.5px">' + esc(l.symbol) + " " + l.change7dPct + "%</span>").join(" ");
        $("movers-strip").innerHTML = "<strong>7D Leaders:</strong> " + gainers + " &nbsp; <strong>Laggards:</strong> " + losers;
      }

      function renderStory() {
        if (!state.pulse) return;
        const ed = state.pulse.editorial;
        if (state.storyTab === "thread") {
          $("story-title").textContent = "Auto-Written 5-Post X Research Thread (100% Grounded Live Data)";
          $("story-box").textContent = ed.xThread.join("\\n\\n---\\n\\n");
        } else {
          $("story-title").textContent = "Auto-Written Daily Research Brief (Substack / Mirror Markdown)";
          $("story-box").textContent = ed.markdownBrief;
        }
      }

      async function simulateDigestBlink() {
        $("blink-log").textContent = "Computing SHA-256 digest & simulating SPL Memo v2 transaction on Solana Mainnet RPC...";
        try {
          const r = await fetch("/api/actions/simulate");
          const d = await r.json();
          if (d.error) throw new Error(d.error);
          $("blink-log").textContent =
            "STATUS: " + (d.ok ? "VERIFIED PASS (err: null)" : "FAILED") + "\\n" +
            "NETWORK: " + d.network + " | CU: " + d.simulation?.unitsConsumed + " | BYTES: " + d.byteLength + "\\n" +
            "DIGEST SHA-256: " + d.digestSha256 + "\\n" +
            "MEMO: " + d.memoText + "\\n" +
            "BLINK: " + d.blinkUrl + "\\n" +
            "RPC LOGS:\\n" + (d.simulation?.logs || []).join("\\n");
        } catch (err) {
          $("blink-log").textContent = "Error: " + err.message;
        }
      }

      async function boot() {
        const qp = new URLSearchParams(window.location.search);
        const view = qp.get("view");
        if (view === "treasury") {
          $("sec-narratives").style.display = "none";
          $("sec-studio").style.display = "none";
        } else if (view === "narratives") {
          $("sec-treasury").style.display = "none";
          $("sec-studio").style.display = "none";
        } else if (view === "studio") {
          $("sec-treasury").style.display = "none";
          $("sec-narratives").style.display = "none";
        }

        const r = await fetch("/api/pulse");
        const d = await r.json();
        if (d.error) throw new Error(d.error);
        state.pulse = d;

        const sol = d.narratives.solCoin || { priceUsd: d.treasury.impliedSolPriceUsd, change24hPct: 0, change7dPct: 0 };
        const net = d.solanaNet || {};
        const t = d.treasury;
        const lead = d.narratives.leaderNarrative;

        if (net.epoch) {
          $("badge-epoch").textContent = "Epoch #" + net.epoch + " (" + net.epochProgressPct + "%) · " + (net.avgNonVoteTps || 0).toLocaleString("en-US") + " TPS";
        }

        $("pulse-ribbon").innerHTML =
          '<div class="stat"><div class="lbl">SOL Spot &amp; 7D</div><div class="val">$' + sol.priceUsd.toFixed(2) + '</div><div class="sub ' + (sol.change7dPct >= 0 ? "up" : "dn") + '">24h ' + (sol.change24hPct >= 0 ? "+" : "") + sol.change24hPct + "% · 7d " + (sol.change7dPct >= 0 ? "+" : "") + sol.change7dPct + "%</div></div>" +
          '<div class="stat"><div class="lbl">Live Mainnet Non-Vote TPS</div><div class="val" style="color:var(--sky)">' + (net.avgNonVoteTps ? net.avgNonVoteTps.toLocaleString("en-US") : "—") + '</div><div class="sub">Slot #' + (net.absoluteSlot ? net.absoluteSlot.toLocaleString("en-US") : "—") + (d.editorial.mcapPerTps ? " · " + fmtUsd(d.editorial.mcapPerTps) + "/TPS" : "") + "</div></div>" +
          '<div class="stat"><div class="lbl">Public SOL Treasuries</div><div class="val" style="color:#047857">' + (t.totalHoldingsSol / 1e6).toFixed(2) + 'M SOL</div><div class="sub">' + fmtUsd(t.totalValueUsd) + " across " + t.companyCount + " firms (" + t.marketCapDominancePct + "% supply)</div></div>" +
          '<div class="stat"><div class="lbl">7D Leading Narrative</div><div class="val" style="font-size:15px;color:#b45309">' + esc(lead ? lead.name : "—") + '</div><div class="sub">' + (lead ? (lead.weightedChange7dPct >= 0 ? "+" : "") + lead.weightedChange7dPct + "% 7D · Vel " + lead.velocityPct + "%" : "") + "</div></div>" +
          '<div class="stat"><div class="lbl">DEX Survival (&ge;$25K TVL)</div><div class="val">' + d.survival.overallSurvival25kPct + '%</div><div class="sub">' + d.survival.overallTwoSidedPct + "% two-sided across " + d.survival.sampledPools + " live pools</div></div>";

        $("badge-hhi").textContent = "HHI " + t.hhi + " (" + t.concentrationGrade.replace(/_/g, " ") + ")";
        const dc = t.disclosedCohort;
        $("treasury-insight-banner").innerHTML =
          "<div><strong>Data Story Insight:</strong> Top holder <strong>" + esc(t.top1Company) + "</strong> alone controls <strong>" + t.top1SharePct +
          "%</strong> of all corporate SOL (Top 3 = <strong>" + t.top3SharePct + "%</strong>). Across <strong>" + dc.companyCount +
          " companies</strong> with disclosed cost basis, weighted avg entry is <strong>$" + dc.weightedAvgEntryUsd + "/SOL</strong> vs spot <strong>$" +
          t.impliedSolPriceUsd + "</strong> — leaving <strong>" + dc.underwaterCount + "/" + dc.companyCount + " underwater</strong> (net <strong>" +
          fmtUsd(dc.netUnrealizedPnlUsd) + " / " + dc.netUnrealizedPnlPct + "%</strong>).</div>";

        $("stress-slider").value = Math.round(t.impliedSolPriceUsd || 72);
        renderTreasuryTable(t.impliedSolPriceUsd);

        if (lead) {
          $("badge-leader").textContent = "Leader: " + lead.name + " (" + (lead.weightedChange7dPct >= 0 ? "+" : "") + lead.weightedChange7dPct + "% 7D)";
        }
        renderNarrativeChart(d.narratives);

        $("survival-meta").textContent =
          "Sampled " + d.survival.sampledPools + " live Solana pools (" + d.survival.newPoolsCount + " new + " + d.survival.trendingPoolsCount +
          " trending via " + d.sources.newPools + "). " + d.survival.overallSurvival25kPct + "% hold >=$25K liquidity; " + d.survival.overallTwoSidedPct + "% have active two-sided swaps.";

        $("survival-tbody").innerHTML = (d.survival.venues || [])
          .map((v) =>
            "<tr>" +
            "<td><strong>" + esc(v.dexName) + "</strong></td>" +
            '<td class="num">' + v.poolCount + "</td>" +
            '<td class="num" style="color:' + (v.survivalRatePct >= 70 ? "#047857" : "#b45309") + ';font-weight:700">' + v.survivalRatePct.toFixed(0) + "%</td>" +
            '<td class="num">' + v.twoSidedRatePct.toFixed(0) + "%</td>" +
            '<td class="num">' + fmtUsd(v.medianReserveUsd) + "</td>" +
            "</tr>"
          )
          .join("");

        const orig = window.location.origin;
        $("code-embed-treasury").textContent = '<img src="' + orig + '/embed/treasury.svg" alt="Solana Corporate Treasury Risk — Data provided by CoinGecko" />';
        $("code-embed-narratives").textContent = '<img src="' + orig + '/embed/narratives.svg" alt="Solana 7D Narrative Rotation — Data provided by CoinGecko" />';
        $("badge-sha").textContent = "SHA-256: " + d.digestShortHash;
        renderStory();

        if (qp.get("autoBlink") === "1") {
          await simulateDigestBlink();
        }
      }

      $("stress-slider").addEventListener("input", (e) => renderTreasuryTable(Number(e.target.value)));
      $("btn-reset-spot").addEventListener("click", () => {
        if (!state.pulse) return;
        const sp = state.pulse.treasury.impliedSolPriceUsd;
        $("stress-slider").value = Math.round(sp);
        renderTreasuryTable(sp);
      });

      $("btn-tab-thread").addEventListener("click", () => {
        state.storyTab = "thread";
        $("btn-tab-thread").classList.add("active");
        $("btn-tab-md").classList.remove("active");
        renderStory();
      });
      $("btn-tab-md").addEventListener("click", () => {
        state.storyTab = "md";
        $("btn-tab-md").classList.add("active");
        $("btn-tab-thread").classList.remove("active");
        renderStory();
      });
      $("btn-copy-story").addEventListener("click", () => {
        navigator.clipboard?.writeText($("story-box").textContent || "");
      });
      $("btn-copy-newsletter").addEventListener("click", () => {
        if (!state.pulse) return;
        const html = "<h2>SolPulse Desk — Solana Data Brief (" + state.pulse.editorial.date + ")</h2>\\n" +
          '<p><img src="' + location.origin + '/embed/treasury.svg" alt="Solana Corporate Treasury Risk — Data provided by CoinGecko" /></p>\\n' +
          '<p><img src="' + location.origin + '/embed/narratives.svg" alt="Solana 7D Narrative Rotation — Data provided by CoinGecko" /></p>\\n' +
          "<pre>" + state.pulse.editorial.markdownBrief + "</pre>\\n" +
          '<p><em>Data provided by <a href="https://www.coingecko.com/en/api">CoinGecko API</a> · Provenance SHA-256: ' + state.pulse.digestShortHash + "</em></p>";
        navigator.clipboard?.writeText(html);
        $("btn-copy-newsletter").textContent = "Copied HTML!";
        setTimeout(() => { $("btn-copy-newsletter").textContent = "Copy Substack/Ghost HTML"; }, 1500);
      });
      fetch("/api/mindshare")
        .then((r) => r.json())
        .then((m) => {
          if (!m || m.error) return;
          const solNames = (m.trendingCoins || []).filter((c) => c.isSolanaEcosystem).map((c) => c.symbol).join(", ") || "None in top 15";
          $("mindshare-banner").innerHTML = "<strong>CoinGecko Global Trending Mindshare Meter:</strong> Solana ecosystem holds <strong>" + m.solanaMindsharePct + "%</strong> (" + m.solanaTrendingCount + "/" + m.totalTrendingCoins + " global trending coins right now: <code>" + esc(solNames) + "</code>) · Live RSS: <a href='/feed.xml' target='_blank'>/feed.xml</a>";
        })
        .catch(() => {});
      $("btn-dl-md").addEventListener("click", () => {
        if (!state.pulse) return;
        const blob = new Blob([state.pulse.editorial.markdownBrief], { type: "text/markdown" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "solpulse-brief-" + state.pulse.editorial.date + ".md";
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
      document.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-copy-embed]");
        if (!btn) return;
        const kind = btn.getAttribute("data-copy-embed");
        const txt = kind === "treasury" ? $("code-embed-treasury").textContent : $("code-embed-narratives").textContent;
        navigator.clipboard?.writeText(txt || "");
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = "Copy <img> Tag"; }, 1200);
      });
      $("btn-attest-blink").addEventListener("click", simulateDigestBlink);
      $("btn-gen-token-svg").addEventListener("click", () => {
        const cid = $("custom-token-id").value;
        const src = "/embed/token.svg?id=" + encodeURIComponent(cid);
        $("img-embed-token").src = src;
        $("code-embed-token").textContent = '<img src="' + location.origin + src + '" alt="' + cid + ' Live Card — Powered by CoinGecko API" />';
      });
      $("btn-copy-token-svg").addEventListener("click", () => {
        navigator.clipboard?.writeText($("code-embed-token").textContent || "");
        $("btn-copy-token-svg").textContent = "Copied!";
        setTimeout(() => { $("btn-copy-token-svg").textContent = "Copy <img> Tag"; }, 1200);
      });
      $("btn-connect-wallet").addEventListener("click", async () => {
        const provider = window.phantom?.solana?.isPhantom ? window.phantom.solana : window.solflare?.isSolflare ? window.solflare : window.solana;
        if (!provider) { alert("No Phantom / Solflare wallet detected — click 'Simulate Mainnet Memo' below to test SHA-256 Blink provenance without a wallet."); return; }
        try {
          const resp = await provider.connect();
          const pk = resp.publicKey.toString();
          $("btn-connect-wallet").textContent = "Wallet: " + pk.slice(0, 4) + "..." + pk.slice(-4);
          const r = await fetch("/api/actions/simulate?account=" + encodeURIComponent(pk));
          const d = await r.json();
          $("blink-log").textContent = "Wallet Verified (" + pk + ") | SHA-256: " + d.digestSha256 + " | Mainnet Sim: " + (d.ok ? "PASS (err: null)" : "ERR");
        } catch (err) {
          alert("Wallet connection cancelled: " + (err?.message || err));
        }
      });

      boot().catch((err) => {
        $("treasury-insight-banner").textContent = "Load error: " + err.message;
      });
    })();
  </script>
</body>
</html>`;
}
