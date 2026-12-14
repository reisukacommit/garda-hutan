---
name: Garda Hutan
description: Portal terbuka pemantauan kebakaran hutan, telemetri atmosfer, dan aksi reboisasi Indonesia dengan estetika editorial arsip ala wastenot.world.
colors:
  parchment-ground: "#ebe5de"
  cream-paper: "#f7f5ee"
  ink-black: "#000000"
  charcoal-muted: "#4a4740"
  leaf-green: "#5cb55d"
  forest-green-ink: "#1b6523"
  sage-tint: "#8cd08c"
  sky-hover: "#8dd1d3"
  sun-yellow: "#f6ef73"
  blush-tab: "#f3d8ec"
  vermilion-alert: "#ff2f22"
  crimson-ink: "#b31b12"
  ochre-ink: "#6d6516"
  amber-ink: "#9a5b00"
  dark-ground: "#141413"
  dark-paper: "#181818"
  dark-border: "#434039"
typography:
  display:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Source Serif 4, Times New Roman, Georgia, serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  body-compact:
    fontFamily: "Source Serif 4, Times New Roman, Georgia, serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.06em"
  caption:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.04em"
  micro:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "10px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.05em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  select: "6px"
  input: "10px"
  button: "13px"
  panel: "16px"
  card: "20px"
  pill: "9999px"
spacing:
  xs: "0.5rem"
  sm: "1rem"
  md: "1.5rem"
  lg: "2rem"
  xl: "3rem"
  section: "4rem"
components:
  button-primary:
    backgroundColor: "{colors.leaf-green}"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.button}"
    padding: "0.7rem 1.35rem"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.sky-hover}"
    textColor: "{colors.ink-black}"
  button-paper:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.button}"
    padding: "0.7rem 1.35rem"
    height: "44px"
  button-paper-hover:
    backgroundColor: "{colors.sun-yellow}"
    textColor: "{colors.ink-black}"
  button-alert:
    backgroundColor: "{colors.vermilion-alert}"
    textColor: "{colors.cream-paper}"
    rounded: "{rounded.button}"
    padding: "0.7rem 1.35rem"
    height: "44px"
  card-editorial:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.card}"
  input-field:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.input}"
    padding: "0.625rem 0.875rem"
---

# Design System: Garda Hutan

## Overview

**Creative North Star: "The Open Field Directory"**

Garda Hutan uses an editorial field-directory aesthetic anchored directly to `wastenot.world`: warm stone-parchment (`#ebe5de`) and cream paper (`#f7f5ee`) surfaces divided by crisp `1px solid #000000` architectural hairlines. Rather than imitating a dark, glow-heavy monitoring cockpit, real-time satellite telemetry, map controls, and reforestation actions sit inside honest, flat paper planes accented with vibrant ecological hues.

The light editorial surface is the default presentation, pairing sharp neo-grotesque display headers (`Archivo`) with literary serif prose (`Source Serif 4`) and tabular monospace measurements (`JetBrains Mono`). An optional dark eco-mode (`#141413` / `#181818` with `#434039` hairlines) remains accessible via the top navigation toggle while preserving the exact bordered grid structure.

**Key Characteristics:**
- Warm stone (`#ebe5de`) and cream (`#f7f5ee`) alternating section bands separated by full-bleed `1px solid #000000` horizontal rules.
- Editorial directory cards with `20px` corners, top header strips, and right-aligned color-coded status tabs (`rounded-tl-[18px]`).
- Neo-grotesque sans headings paired with serif narrative copy and tabular-nums monospace telemetry.
- Zero ambient drop shadows at rest; visual hierarchy comes from solid ink borders, flat color blocks, and crisp hover state swaps.

## Colors

The palette pairs neutral archival paper grounds with purposeful, high-contrast ecological and alert accents.

### Primary
- **Leaf Green** (`#5cb55d`): Primary interactive button fill, progress bar fill, and brand signature accent. Paired with `#000000` ink for high contrast.
- **Forest Green Ink** (`#1b6523`): Darkened leaf green reserved for text links, headings, and inline definitions on `#f7f5ee` cream paper so text passes AA contrast (`>= 4.5:1`).

### Secondary
- **Sky Hover** (`#8dd1d3`): Signature hover transition state for primary green buttons and alternating row tint in the donation leaderboard.
- **Sage Tint** (`#8cd08c`): Positive status tabs (`Normal`, `RENDAH`, `BAIK`), interactive definition popovers, modal headers, and alternating leaderboard rows.
- **Sun Yellow** (`#f6ef73`): Secondary button hover fill, `Waspada` / `SEDANG` status tabs, and rank #1 badge highlight.
- **Blush Tab** (`#f3d8ec`): Footer emergency dispatch arched tab fill and secondary species catalog tab accent.

### Tertiary
- **Vermilion Alert** (`#ff2f22`): Urgent fire report actions, critical FRP hotspot markers, `EKSTREM` / `Perlu Perhatian` status tabs, and #1 priority region badge.

### Neutral
- **Parchment Ground** (`#ebe5de`): Primary outer page canvas and alternating section backdrop.
- **Cream Paper** (`#f7f5ee`): Fixed header, editorial cards, footer, and light modal surfaces.
- **Ink Black** (`#000000`): Universal `1px` architectural borders, primary body ink, and button labels.
- **Charcoal Muted** (`#4a4740`): Secondary labels, serif captions, and metadata tags on light paper.
- **Dark Ground / Dark Paper** (`#141413` / `#181818`): Dark-mode equivalents preserving warm charcoal undertones with `#434039` hairline borders.

### Named Rules
**The Ink-Hairline Rule.** Every structural division—top bar, split panels, three-column metrics, directory cards, and footer columns—is framed by `1px solid #000000` (`#434039` in dark mode) rather than blurred box shadows.
**The High-Contrast Green Text Rule.** Use `#5cb55d` for fills and `#1b6523` for text on light `#f7f5ee` paper so green typography always clears WCAG AA contrast.

## Typography

**Display Font:** `Archivo` (`"Helvetica Neue", Helvetica, Arial, sans-serif`)
**Body Font:** `Source Serif 4` (`"Times New Roman", Georgia, serif`)
**Mono Font:** `JetBrains Mono` (`ui-monospace, SFMono-Regular, monospace`)

**Character:** Tight, utilitarian neo-grotesque display headings (`Archivo`) establish structural authority and label clarity, while `Source Serif 4` gives narrative explanations, species habitats, and editorial disclaimers a printed-zine warmth.

### Hierarchy
- **Display** (`700`, `40px` to `74px` / `4.625rem`, `line-height: 0.98`, `letter-spacing: -0.035em`): Hero headline only.
- **Headline** (`600`, `24px` to `36px`, `line-height: 1.2`, `letter-spacing: -0.03em`): Section headers and editorial manifesto copy.
- **Title** (`700`, `18px` to `24px`, `line-height: 1.3`, `letter-spacing: -0.02em`): Card titles, station names, and modal headers.
- **Body** (`400`, `15px` to `18px`, `line-height: 1.6`, `Source Serif 4`): Descriptions, ecological summaries, and footnotes.
- **Label** (`700`, `10px` to `12px`, `letter-spacing: 0.06em`, `uppercase`, `Archivo`): Table keys, status tabs, and button text.
- **Telemetry / Mono** (`700`, `12px` to `48px`, `tabular-nums`, `JetBrains Mono`): Hotspot counts, AQI scores, temperatures, coordinates, and Rupiah totals.

### Named Rules
**The Two-Voice Editorial Rule.** Headings, buttons, and structural labels speak in `Archivo`; descriptive prose and ecological notes speak in `Source Serif 4`.

## Layout

Full-bleed architectural bands alternate between `#f7f5ee` and `#ebe5de` across a `max-width: 1400px` centered inner measure with `1rem` (`16px`) mobile and `2rem` (`32px`) desktop horizontal padding. Sections connect edge-to-edge via `1px` horizontal rules rather than floating in isolated margins.

- **Top Bar:** Fixed `64px` (`h-16`) bar with `border-y` ink rules.
- **Hero:** Centered editorial composition with full-bleed forest backdrop (`opacity: 0.25`), `max-w-[560px]` quick-jump selector, and dual bordered CTAs.
- **50/50 Split:** Desktop 2-column grid divided by a vertical `1px` hairline (`Manifesto` left, `AiSummaryCard` right).
- **3-Column KPI Pillars:** Full-width 3-column grid (`md:grid-cols-3`) with `1px` vertical dividers.
- **Data Grids:** `4`-column telemetry station grid (`lg:grid-cols-4`), `3`-column priority regions and species catalog (`lg:grid-cols-3`), and `12`-column comparison split (`7:5`).
- **Footer:** `7:5` (`12`-col) asymmetric split with brand/links on the left and emergency hotline dispatch + arched bottom tab on the right.

## Elevation & Depth

Surfaces are flat at rest. Depth and separation rely on `1px solid #000000` borders and background plane alternation (`#ebe5de` vs `#f7f5ee`) rather than ambient drop shadows. Interactive cards lift subtly (`-translate-y-0.5`, `150ms`) on hover; only floating overlays (Leaflet popups, GardaBot AI window, and modals) carry elevation shadows (`0 25px 50px -12px rgba(0,0,0,0.25)`) over a dimmed backdrop.

## Shapes

- **Directory Cards:** `20px` outer radius with `1px solid #000000` border and `overflow: hidden`.
- **Corner Status Tabs:** Flush inside card headers with `rounded-tl-[18px]` (`18px` top-left radius) and left/bottom ink borders.
- **Action Buttons:** `13px` radius (`min-height: 44px`) with solid `1px` ink border.
- **Hero Quick-Jump Select:** Crisp `6px` radius (`min-height: 64px`) matching editorial directory search fields.
- **Footer Arched Dispatch Tab:** `20px` top-left and top-right radius with flat `0px` bottom edge anchored directly to the footer baseline.
- **Status Chips & Pills:** Full pill (`9999px`) with `1px` ink border.

## Components

### Buttons
- **Shape:** `13px` radius (`rounded-[13px]`), `1px solid #000000`, `min-height: 44px`, uppercase `12px` semibold `Archivo`.
- **Primary:** `#5cb55d` background with `#000000` text; transitions to `#8dd1d3` (`Sky Hover`) on hover.
- **Secondary (Paper):** `#f7f5ee` background with `#000000` text; transitions to `#f6ef73` (`Sun Yellow`) on hover.
- **Alert:** `#ff2f22` background with `#ffffff` text; transitions to `#da5e50` on hover.

### Editorial Directory Cards
- **Corner Style:** `20px` radius (`rounded-[20px]`), `1px solid #000000` border.
- **Header:** Bottom `1px` ink border with left title and right `rounded-tl-[18px]` status tab (`Normal`, `Waspada`, `RENDAH`, `Paling Rawan`).
- **Body:** Serif summary followed by `border-y border-black` hairline-divided `<dl>` / key-value rows (`divide-y divide-black/25`).

### Inputs & Selectors
- **Style:** `10px` radius (`rounded-[10px]`), `1px solid #000000`, `#ffffff` / `#f7f5ee` fill (or `6px` radius at `64px` height for the hero quick-jump selector).
- **Focus:** `2px solid #5cb55d` outline with `2px` offset (`:focus-visible`).

### Navigation
- **Desktop:** Fixed `64px` `#f7f5ee` bar with top/bottom `1px` black borders, uppercase `#1b6523` `GARDA HUTAN` wordmark, 4 flat text links, theme switch, and dual bordered action buttons.
- **Mobile:** Two-dot toggle opening a full-width `#f7f5ee` link stack separated by `1px` horizontal black rules and a 2-button bottom grid.

## Do's and Don'ts

### Do:
- **Do** frame every major section, card, and metric cell with crisp `1px solid #000000` (`#434039` in dark mode) hairline dividers.
- **Do** alternate `#ebe5de` and `#f7f5ee` section grounds to pace long-scroll reading without decorative gradients.
- **Do** keep buttons at least `44px` tall with `13px` corners and color-swap hover states (`#5cb55d` -> `#8dd1d3`).
- **Do** use `JetBrains Mono` with `tabular-nums` for all real-time satellite counts, temperatures, AQI, coordinates, and Rupiah amounts.

### Don't:
- **Don't** use glassmorphism blur cards, neon glow borders, or gradient text anywhere on the portal.
- **Don't** place nested rounded boxes inside editorial cards; use `1px` hairline dividers (`divide-y`) for structured key-value specs.
- **Don't** use `#5cb55d` directly as small body text on `#f7f5ee` cream paper (always use `#1b6523` for AA legibility).
- **Don't** add eyebrow kickers above section headings; let the primary `Archivo` heading and `Source Serif 4` subtitle carry the hierarchy directly.
