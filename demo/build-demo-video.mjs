import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = "C:\\Users\\ASUS\\.gemini\\antigravity\\scratch\\solpulse-desk";
const DEMO = path.join(ROOT, "demo");
const SHOTS = path.join(ROOT, "screenshots");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

fs.mkdirSync(DEMO, { recursive: true });

function renderCardHtml(title, subtitle, bullets, footer) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body{margin:0;width:1920px;height:1080px;background:radial-gradient(circle at 82% 14%,#19224a 0%,#060a13 60%);color:#e2e8f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;display:flex;align-items:center;justify-content:center;}
    .box{width:1540px;padding:74px 86px;border-radius:28px;background:rgba(13,21,38,0.93);border:2px solid #1e2d4a;box-shadow:0 30px 90px rgba(0,0,0,0.55);}
    .tag{display:inline-flex;align-items:center;gap:12px;padding:10px 22px;border-radius:999px;background:rgba(56,189,248,0.16);border:1px solid rgba(56,189,248,0.5);color:#7dd3fc;font-size:22px;font-weight:700;letter-spacing:0.03em;margin-bottom:26px;}
    h1{margin:0 0 18px;font-size:74px;line-height:1.08;letter-spacing:-0.03em;background:linear-gradient(90deg,#f8fafc,#38bdf8,#10b981);-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
    .sub{font-size:30px;color:#94a3b8;margin-bottom:44px;line-height:1.4;}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-bottom:42px;}
    .card{background:#09101f;border:1px solid #1e2d4a;border-radius:16px;padding:24px 28px;font-size:24px;line-height:1.42;color:#e2e8f0;}
    .card b{color:#7dd3fc;display:block;font-size:25px;margin-bottom:6px;}
    .ft{display:flex;justify-content:space-between;align-items:center;padding-top:26px;border-top:1px solid #1e2d4a;font-family:Consolas,monospace;font-size:22px;color:#6ee7b7;}
  </style></head><body><div class="box">
    <div class="tag">LONG TAIL: COINGECKO API HACKATHON ON SOLANA · ANALYTICS, DATA &amp; MEDIA</div>
    <h1>${title}</h1>
    <div class="sub">${subtitle}</div>
    <div class="grid">${bullets.map(([h, p]) => `<div class="card"><b>${h}</b>${p}</div>`).join("")}</div>
    <div class="ft"><span>${footer}</span><span style="color:#a3e635">Data provided by CoinGecko</span></div>
  </div></body></html>`;
}

function snapHtml(html, outPng, id) {
  const tmpHtml = path.join(DEMO, `tmp_${id}.html`);
  const prof = path.join(process.env.TEMP, `edge_spcard_${id}_${Date.now()}`);
  fs.writeFileSync(tmpHtml, html, "utf8");
  execFileSync(EDGE, [
    "--headless=new", "--disable-gpu", "--no-sandbox",
    "--window-size=1920,1080", "--force-device-scale-factor=1", "--hide-scrollbars",
    `--user-data-dir=${prof}`,
    `--screenshot=${outPng}`,
    `file:///${tmpHtml.replace(/\\/g, "/")}`,
  ], { stdio: "ignore" });
  fs.rmSync(prof, { recursive: true, force: true });
  fs.rmSync(tmpHtml, { force: true });
}

const titlePng = path.join(DEMO, "tmp_00_title.png");
const outroPng = path.join(DEMO, "tmp_04_outro.png");

snapHtml(
  renderCardHtml(
    "SolPulse Desk",
    "Solana Corporate Treasury Stress Monitor, 7D Narrative Rotation, DEX Survival & Live Embeddable Data-Story Studio",
    [
      ["Corporate SOL Treasury Stress", "Tracks all 24 public firms holding 18.82M SOL ($1.36B), disclosed cost-basis losses (-57.7%), HHI concentration & $30–$250 stress slider."],
      ["7D Narrative Rotation & DEX Survival", "Cap-weighted sector rotation & capital velocity across 80 Solana tokens + live launchpad liquidity survival across 40 DEX pools."],
      ["Drop-In Live Embeddable SVGs", "Auto-updating /embed/treasury.svg, /embed/narratives.svg & /embed/pulse.svg charts for Substack, Mirror, GitHub & Notion."],
      ["Grounded Stories + Solana Blinks", "Auto-writes 5-post X threads & Markdown briefs with SHA-256 on-chain provenance verified via Solana Mainnet SPL Memo v2."]
    ],
    "Live: https://solpulse-desk.tranduybaocloud2026.workers.dev"
  ),
  titlePng,
  "title"
);

snapHtml(
  renderCardHtml(
    "Publish & Verify in 30 Seconds",
    "Zero native dependencies · Live on Cloudflare Workers Edge + Node 24 Research CLI",
    [
      ["5 Live CoinGecko Pro Endpoints", "/companies/public_treasury/solana · /coins/markets · /global · /onchain/new_pools & /trending_pools (500 RPM)"],
      ["Live Solana Mainnet Telemetry", "getEpochInfo + getRecentPerformanceSamples (1,580+ non-vote TPS, Epoch #1102) + MCap per live TPS valuation."],
      ["4/4 Live Integration Tests PASS", "node --test test/solpulse.test.mjs verifies HHI/PnL math, SVG embeds, CoinGecko data & Mainnet Blink simulation."],
      ["Standalone Editorial CLI", "node bin/solpulse-cli.mjs brief | thread | blink — zero npm install required."]
    ],
    "GitHub: https://github.com/duybao01/solpulse-desk"
  ),
  outroPng,
  "outro"
);

const scenes = [
  {
    id: "01",
    img: titlePng,
    text: "Welcome to SolPulse Desk, an editorial analytics and live media studio built from scratch for the CoinGecko Long Tail hackathon Analytics, Data and Media track. Instead of dumping raw price tables, SolPulse Desk turns five live CoinGecko API endpoints and real-time Solana Mainnet RPC telemetry into original, shareable financial journalism, drop-in auto-updating SVG chart embeds, and on-chain verified daily research digests."
  },
  {
    id: "02",
    img: path.join(SHOTS, "01-solpulse-treasury.png"),
    text: "Our lead data story uses CoinGecko's public SOL treasury API to track all 24 public companies holding 18.82 million SOL, worth 1.36 billion dollars or 3.18 percent of total supply. SolPulse Desk uncovers two critical insights immediately: corporate holdings are highly concentrated with an HHI of 2,645, where Forward Industries alone controls 46.4 percent and the top three control 71.7 percent. Even more striking, across all eight companies with disclosed cost basis, weighted average entry is 170 dollars and 68 cents versus 72 dollar spot, leaving eight out of eight underwater by 539 million dollars, or minus 57.7 percent. Readers can drag the interactive 30 to 250 dollar stress slider to watch balance sheets flip in real time."
  },
  {
    id: "03",
    img: path.join(SHOTS, "02-solpulse-narratives.png"),
    text: "Next, SolPulse Desk maps 7-day Solana narrative rotation alongside a live DEX launchpad survival study. DeFi, DEXs, and Lending lead cap-weighted rotation at plus 7.71 percent led by Jupiter, while Memecoins post 52 percent daily turnover velocity. On the right, sampling 40 live new and trending pools reveals a stark survival gap: established venues like Raydium, Meteora, and Orca sustain 100 percent of pools above 25 thousand dollars in reserve, and PumpSwap holds 79 percent, whereas fresh Pump.fun and letsbonk.fun launches sit at zero percent survival above 25 thousand dollars."
  },
  {
    id: "04",
    img: path.join(SHOTS, "03-solpulse-embeds-studio.png"),
    text: "Finally, everything is built to be shared. Writers can copy a single image tag to embed live auto-updating SVG charts for Substack, Mirror, or GitHub, switch between a grounded 5-post X research thread and a ready-to-publish Markdown newsletter brief, and hash today's exact digest with SHA-256 into a zero-transfer Solana Actions Blink v2.1.3 SPL Memo v2 transaction, verified live via Solana Mainnet simulateTransaction with zero errors."
  },
  {
    id: "05",
    img: outroPng,
    text: "SolPulse Desk integrates five CoinGecko Analyst Pro endpoints, fuses live Solana Mainnet non-vote TPS telemetry, passes four of four live integration tests, and ships with a zero-install research CLI. Explore it live on Cloudflare Workers or clone the open-source repository on GitHub. Thanks for watching!"
  }
];

const segFiles = [];
for (const sc of scenes) {
  const mp3 = path.join(DEMO, `tmp_vo_${sc.id}.mp3`);
  const seg = path.join(DEMO, `tmp_seg_${sc.id}.mp4`);
  execFileSync("edge-tts", ["--voice", "en-US-GuyNeural", "--rate=+8%", "--text", sc.text, "--write-media", mp3], { stdio: "inherit" });
  execFileSync("ffmpeg", [
    "-y", "-loop", "1", "-i", sc.img, "-i", mp3,
    "-c:v", "libx264", "-tune", "stillimage", "-crf", "18", "-r", "30", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2",
    "-shortest", "-movflags", "+faststart",
    seg
  ], { stdio: "ignore" });
  segFiles.push(seg);
}

const listTxt = path.join(DEMO, "tmp_concat.txt");
fs.writeFileSync(listTxt, segFiles.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"), "utf8");

const finalMp4 = path.join(DEMO, "solpulse-desk-demo-1080p.mp4");
execFileSync("ffmpeg", [
  "-y", "-f", "concat", "-safe", "0", "-i", listTxt,
  "-c", "copy", "-movflags", "+faststart",
  finalMp4
], { stdio: "ignore" });

for (const f of [...segFiles, listTxt, titlePng, outroPng, ...scenes.map((s) => path.join(DEMO, `tmp_vo_${s.id}.mp3`))]) {
  fs.rmSync(f, { force: true });
}

const dur = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", finalMp4], { encoding: "utf8" }).trim();
const sizeMb = (fs.statSync(finalMp4).size / 1024 / 1024).toFixed(2);
console.log(`VIDEO READY: ${finalMp4} | Duration: ${Number(dur).toFixed(1)}s | Size: ${sizeMb} MB`);
