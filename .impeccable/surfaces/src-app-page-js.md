---
version: 1
slug: "src-app-page-js"
primary_target: "src/app/page.js"
related_targets: []
---

# Surface Brief: Garda Hutan Main Portal (`src/app/page.js`)

- **Scope & Mode:** Persuade + Operate hybrid public environmental monitoring portal & reforestation action hub (`src/app/page.js` and its components).
- **Audience & Action:** Indonesian citizens, environmental monitors, and reforestation volunteers who want to immediately inspect live fire/air-quality conditions by region, explore the spatial map, report incidents, or register/donate for restoration.
- **Constraints:** Preserve every live API integration (`/api/hotspots`, `/api/telemetry`, `/api/summary/latest`, `/api/chat`, `/api/donasi/*`), light-first default with working dark-mode toggle, Indonesian copy throughout.

## Direction contract

THESIS: Real-time satellite fire monitoring and reforestation mobilization presented as an honest, open-source editorial field directory rather than a generic dark SaaS control room.

OWN-WORLD: Pinned directly to `https://wastenot.world/?ref=siteinspire`: warm stone-parchment page ground (`#ebe5de`), cream paper cards and bars (`#f7f5ee`), crisp `1px solid #000` architectural hairline borders, bold green (`#5cb55d` / `#8cd08c`, with `#1e6b2b` for AA text contrast on cream), yellow (`#f6ef73`), sky (`#8dd1d3`), blush (`#f3d8ec`), and vermilion (`#ff2f22`) accents, pairing neo-grotesque sans headers (`Archivo`) with editorial serif prose (`Source Serif 4`) and tabular mono telemetry (`JetBrains Mono`).

STORY: Visitors immediately grasp Indonesia's live forest condition, jump to any priority province or tool via the hero selector, inspect real-time AI/KPI/weather/map/comparison evidence in bordered editorial modules, and act via volunteer registration, tree adoption, emergency reporting, or GardaBot AI.

FIRST VIEWPORT: Fixed 64px `#f7f5ee` top bar with `1px solid #000` top & bottom borders, green `GARDA HUTAN` wordmark, 4 crisp links, theme toggle, and bordered `Lapor Titik Api` + `Gabung Relawan` buttons. Below it, full-bleed forest hero with `#f7f5ee`/forest backdrop, bold editorial H1, serif intro, WasteNot-style `1px solid #000` quick-jump dropdown selector (`Pilih Wilayah atau Fitur Pantauan`), and bordered primary actions.

FORM: User-pinned visual world (`https://wastenot.world/?ref=siteinspire`), `seed: none (pinned)` — "update tampilan website ini agar mirip dengan tampilan website https://wastenot.world/?ref=siteinspire".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
