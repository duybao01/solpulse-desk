# SolPulse Desk v6.0 APEX

> **Editorial-Grade Solana Research Portal — Live 6-Sector Rotation Heatmap, Corporate SOL Treasury Stress Monitor (`24` Firms), Automated Substack/X Thread Studio, RSS 2.0 Feed & Live Embeddable SVG CDN**
> Built for **Long Tail: A CoinGecko API Hackathon on Solana (Track: Analytics, Data & Media)**.

[![SolPulse Desk CI](https://github.com/duybao01/solpulse-desk/actions/workflows/ci.yml/badge.svg)](https://github.com/duybao01/solpulse-desk/actions/workflows/ci.yml)
[![Live Cloudflare Worker](https://img.shields.io/badge/Live_Demo-Cloudflare_Workers-F38020?logo=cloudflare)](https://solpulse-desk.tranduybaocloud2026.workers.dev)
[![Try Solana Blink](https://img.shields.io/badge/Solana_Blink-dial.to_Preview-9945FF)](https://dial.to/?action=solana-action:https%3A%2F%2Fsolpulse-desk.tranduybaocloud2026.workers.dev%2Fapi%2Factions%2Fattest-digest)
[![Demo Video](https://img.shields.io/badge/Video_Demo-YouTube_1080p_%282:39%29-FF0000?logo=youtube)](https://youtu.be/8ZL6lxOdTiU)
[![Live Embed SVG](https://img.shields.io/badge/Embeddable_Charts-Live_SVG_CDN-38bdf8)](https://solpulse-desk.tranduybaocloud2026.workers.dev/embed/token.svg?id=solana)
[![Live RSS 2.0](https://img.shields.io/badge/Syndication-RSS_2.0_Feed-b45309)](https://solpulse-desk.tranduybaocloud2026.workers.dev/feed.xml)
[![Solana Blinks](https://img.shields.io/badge/Solana_Blinks-v2.1.3_Mainnet_Verified-047857)](https://solpulse-desk.tranduybaocloud2026.workers.dev/actions.json)
[![Data by CoinGecko](https://img.shields.io/badge/Data_Provided_By-CoinGecko-8DC63F)](https://www.coingecko.com)

![SolPulse Desk v6.0 APEX — Ivory-Gold Editorial Portal, Sector Rotation Heatmap & Corporate SOL Treasuries](screenshots/solpulse-v6-dashboard.png)

> **Live Dynamic Any-Token Sparkline Rendered Direct From Our Cloudflare Edge SVG CDN (`/embed/token.svg?id=solana`):**
>
> ![Live SOL 7D Sparkline Powered by CoinGecko API](https://solpulse-desk.tranduybaocloud2026.workers.dev/embed/token.svg?id=solana)

**Live Research Portal:** https://solpulse-desk.tranduybaocloud2026.workers.dev · **Demo Video (1080p):** https://youtu.be/8ZL6lxOdTiU

---

## Why SolPulse Desk?

Most crypto dashboards dump raw price tables and leave readers to guess what matters. **SolPulse Desk** turns live CoinGecko + Solana Mainnet RPC data into **original, shareable financial journalism & embeddable live charts** that researchers, newsletter editors, and X analysts can publish immediately:

1. **Corporate SOL Treasury Risk & Underwater Stress Monitor:** Tracks all **24 public companies** holding **`18.82M+ SOL` (`$1.36B+`, `3.18%` of supply)** — computing exact disclosed average entry prices, unrealized P&L (`$` / `%`), rally required to break even, corporate concentration (**HHI** & Top-3 share), and an **interactive `$30–$250` SOL price stress slider**.
2. **7-Day Solana Narrative Rotation & Velocity Heatmap:** Classifies the live Solana ecosystem into core narratives (**DeFi & DEXs**, **Infra & Staking**, **DePIN & Compute**, **AI & Agents**, **Memecoins**, **Payments & Stablecoins**) and tracks cap-weighted 7D rotation, Vol/MCap velocity, and market breadth.
3. **Solana DEX Launchpad & New-Pool Survival Study:** Measures real liquidity survival (`>= $25K` reserve) and two-sided orderflow health across live newly launched & trending Solana DEX pools by venue.
4. **Drop-In Live Embeddable SVG Charts (`/embed/treasury.svg`, `/embed/narratives.svg`, `/embed/pulse.svg`):** One `<img>` tag drops auto-updating editorial SVG graphics into Substack, Mirror, GitHub, or Notion — always staying fresh after publication!
5. **Auto-Written 5-Post X Thread & Substack Markdown Brief + On-Chain SHA-256 Digest Provenance:** Zero hallucinated numbers; cryptographically hashes today's brief and timestamps it on Solana Mainnet via **Solana Actions / Blinks v2.1.3** (`SPL Memo v2`).

---

## Live Screenshots

### 1. Corporate SOL Treasury Risk & Cost-Basis Underwater Stress Monitor (`24 Firms · 18.82M SOL · HHI 2645`)
![SolPulse Desk Corporate SOL Treasury Risk](screenshots/01-solpulse-treasury.png)

### 2. Solana 7-Day Narrative Rotation & DEX Launchpad Survival Study
![SolPulse Desk 7D Narrative Rotation & DEX Survival](screenshots/02-solpulse-narratives.png)

### 3. Live Embeddable SVG Charts, Auto-Written X Thread Studio & SHA-256 Solana Mainnet Blink Provenance
![SolPulse Desk Embeddable SVG Charts & Research Studio](screenshots/03-solpulse-embeds-studio.png)

---

## Drop-In Live Embed Examples

Embed anywhere with a single tag (auto-updates live from CoinGecko Analyst Pro + Solana Mainnet RPC):

```html
<img src="https://solpulse-desk.tranduybaocloud2026.workers.dev/embed/treasury.svg" alt="Solana Corporate SOL Treasury Risk — Data provided by CoinGecko" />
<img src="https://solpulse-desk.tranduybaocloud2026.workers.dev/embed/narratives.svg" alt="Solana 7D Narrative Rotation — Data provided by CoinGecko" />
<img src="https://solpulse-desk.tranduybaocloud2026.workers.dev/embed/pulse.svg" alt="Solana Live Pulse — Data provided by CoinGecko" />
```

---

## How CoinGecko API Is Used

*Market and on-chain DEX data provided by [CoinGecko](https://www.coingecko.com).*

`src/coingecko.mjs` runs live on **CoinGecko Analyst/Pro API (`x-cg-pro-api-key`, 500 RPM)** with Demo API and zero-key local fallback + edge TTL caching:

| CoinGecko Endpoint | Used For |
|---|---|
| `GET /api/v3/companies/public_treasury/solana` | Live corporate SOL holdings across all 24 public companies, entry cost basis, current valuation & supply dominance |
| `GET /api/v3/coins/markets?category=solana-ecosystem&sparkline=true&price_change_percentage=24h,7d` | Live 7D narrative rotation, Vol/MCap capital velocity, market breadth & 7D sparklines across 80 Solana tokens |
| `GET /api/v3/global` | Global crypto market cap to compute Solana ecosystem global dominance |
| `GET /onchain/networks/solana/new_pools?include=base_token,dex` | Live newly launched Solana pools grouped by DEX/launchpad venue for liquidity survival analysis |
| `GET /onchain/networks/solana/trending_pools?include=base_token,dex` | Live trending Solana DEX pool cohort health & two-sided orderflow tracking |

---

## How Solana Is Used

`src/solana.mjs` interacts directly with **Solana Mainnet RPC** with zero native dependencies (runs identically on Node 24 and Cloudflare Workers):

1. **Live Solana Mainnet Network Telemetry (`getEpochInfo` + `getRecentPerformanceSamples`):**
   - Streams live Epoch number & completion %, active Mainnet Slot, lifetime transaction count, and 5-minute average **Non-Vote TPS**, fused with CoinGecko market cap to derive original network-valuation metrics (`SOL Market Cap per Live Non-Vote TPS`).
2. **Cryptographic Research Provenance via Solana Actions / Blinks v2.1.3 (`/actions.json`, `/api/actions/attest-digest`, `/api/actions/simulate`):**
   - Computes the exact **SHA-256 hash** of today's live generated Solana Pulse research brief and serializes a zero-transfer **SPL Memo v2 (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`)** attestation transaction (`SOLPULSE_DIGEST_V1|date=...|sha256=...|tps=...|corp=...`) verified live via Solana Mainnet `simulateTransaction` (`err: null`).

---

## Quick Start (Run Locally in 30 Seconds)

**Requirements:** Node.js `>= 20` (tested on Node `24.x`). Zero `npm install` required for core analytics, CLI, or tests!

```bash
git clone https://github.com/duybao01/solpulse-desk.git
cd solpulse-desk
cp .env.example .env
# Optional: paste your CoinGecko Hackathon Analyst API key (https://tally.so/r/4arjxO) into .env

# 1. Run full unit + live CoinGecko & Solana Mainnet RPC integration tests
node --test test/solpulse.test.mjs

# 2. Generate today's grounded Solana Daily Research Brief (Markdown)
node bin/solpulse-cli.mjs brief

# 3. Generate today's ready-to-post 5-Tweet X Data Thread
node bin/solpulse-cli.mjs thread

# 4. Compute SHA-256 digest hash & verify Mainnet SPL Memo v2 Blink via simulateTransaction
node bin/solpulse-cli.mjs blink
```

### Deploy to Cloudflare Workers

```bash
npx wrangler secret put COINGECKO_API_KEY
npx wrangler deploy
```

---

## License

MIT · Built by [TrustLens Labs](https://github.com/duybao01) (`@duybao01_dev`). Market and on-chain data provided by [CoinGecko](https://www.coingecko.com).
