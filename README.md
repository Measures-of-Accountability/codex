# D'Swaet'dhenn ch'Rihan — Measures of Accountability Codex (`lore.withem.co`)

**Measures of Accountability** — Unofficial worldbuilding and immersive Rihannsu (`Shiar ih’Saeihr Rihan`) lore codex & Catoena Portal (`D'Swaet'dhenn ch'Rihan`) at `lore.withem.co`.

## Mission

To provide an interactive, encyclopedic reference portal and subspace terminal for _Measures of Accountability: A Star Trek Trilogy_, synthesizing Pre-Sundering Old Vulcan antiquity, screen canon (**Alpha**), literary/Rihannsu expanded universe (**Beta**), and original trilogy continuity (**MoA**) into a unified, queryable civilizational archive.

## 4-Layer Modular MVC Architecture

### Layer 1 — Shared Outer Shell Frame & Sub-Route Router (`scripts/core.js`)

- **Single-Page In-Frame Viewport & Standalone Compatibility**: Renders the outer shell chrome (`#codex-shell-app`), top subspace telemetry strip, sticky Imperial navigation bar with Rihan terminology (`Swaet'dhenn`, `Pathalir`, `Sien'mheiset`, `Rhadai`, `Rhirhal'dhenn`), responsive sidebar drawer, dynamic hero banner (`landing-emblem` / `Sunburstbreakingchain`), and module-agnostic viewport slots (`#portal-directory`, `#directory-frame-view`, `#shell-frame-aux-top`, `#shell-frame-unboxed`, `#shell-frame-bezel`, `#shell-frame-aux-bottom`).
- **Multi-Layer Parallax & HUD Vista**: Scroll- and pointer-driven parallax backdrop (`PanoramicRatar-balanced.jpeg` / `PanoramicRatar.jpeg`), coordinate grid, emerald/gold particle canvas, and the **Inspect Warbird Vista** HUD toggle.
- **Zero-Flicker Module Router (`RatarCodex.registerModule`) & Global Search**: Supports clean canonical URLs (`lore.withem.co/<route>`), static subpage entry stubs that redirect seamlessly into `#<route>`, legacy subdomain redirection (`ratar.withem.co`, `compendium.withem.co`, `archives.withem.co`, `people.withem.co`, `timeline.withem.co`, `lexicon.withem.co`), and keyboard-accessible global database search (`/`).

### Layer 2 — Dynamic Canon Mode Engine & Outer-Frame Overlay (`scripts/core.js`)

- **Persistent Continuity State**: Controlled via `localStorage` (`ratar_canon_state_v1`) and URL parameters (`?canon=alpha|beta|combined&trilogy=1&book=...`) across three historical matrices (`alpha`, `beta`, `combined`) plus the `+MOA` trilogy layer.
- **Lazy Layer Indexing & Global Spoiler Guard**: Partitions corpus entries (`compendium`, `timeline`, `people`, `vessels`) on demand, outputs live corpus telemetry counts, enforces Book I–III spoiler gating (`all`, `Book I`, `Book II`, `Book III`), and mounts `#canon-mode-overlay` inside `#continuity-control-deck` whenever a non-default canon mode or trilogy overlay is active.

### Layer 3 — Route & Tab Subframe MVC Modules

- **Portal Directory (`scripts/home.js`, `/ratar` / `#top`)**: Directory cards with collapsible preview drawers, a Ki Baratan skyline carousel, a 6-epoch teaser scrubber, Split Rows vs. 3-Column Grid layout controls, and an Imperial swatch telemetry strip.
- **I. `Shaipou ch'Rihan` — Civilizational Compendium (`scripts/compendium.js`, `/compendium`, nav `Swaet'dhenn`)**: Unifies Pre-Sundering Antiquity, the 46-slide _Hitchhiker’s Guide to the Romulans_, and the 19-slide Tomed source appendix (71 combined slides, 4 historical eras, 37 linked references) with page tabs, full-text search, expandable chapter accordions, fact cards, archivist's notes, linked bibliography, embedded lexicon, and an OpenXML `.pptx` export/patcher engine.
- **II. `D'Pathal'dhenn ch'Rihan` (In-Frame) & `Qlam Lu Wath Shiar Rihannsu` (Standalone Terminal) — Shiar Archives & Tactical Consoles (`scripts/archives.js`, `/archives`, nav `Pathalir` / `Qlam Wath`)**:
  - **Dialect Separation**: The main SPA shell uses **Duane / CSDR Rihannsu** terminology (`D'Pathal'dhenn ch'Rihan`, `Shaipou` / `Swaet'dhenn ch'Rihan`), while the standalone `/archives/index.html` bridge terminal enforces **Tal Shiar / Picard-era Rihannsu** (`Qlam Lu Wath Shiar Rihannsu`, `Rihan Zarbalgon`, `Shiar Rihan Fleet Registry`, `TAL SHIAR NODE: RIHAN // QLAM LU WATH 01`).
  - **6-Bay Warbird Terminal**: `01. Qlam Wath // Triad Matrix` (radar chart), `02. Shiar Rihan` / `Galae'Rihan` Fleet Registry, `03. 9 Cultural Dimensions`, `04. 17 Exodus Arks`, `05. Zhal Makh, Zhat Vash & Qowat Milat`, and `06. Rihan Zarbalgon` / `Doaege ch'Rihan & Ranks`.
  - **Animated Valdore Sidebar Emblem**: 160-frame (`12fps`) synchronized keyframe SVG relay and Bird-of-Prey warp launcher (`Hnah'n Terminal`) opening the Layer 4 `ch'Ratar` UX sub-frame.
  - **Standalone Terminal & Rihan Tactical UX (`archives/index.html`, `archives/rihan-ux/`)**: Dedicated full-viewport Tal Shiar / Picard-era terminal page (`Qlam Lu Wath Shiar Rihannsu`) plus **Rihan Tactical UX**, featuring 7 authentic on-screen Romulan bridge consoles (`DS9: Warbird Controls`, `DS9: Warbird Location`, `ENT: The Aenar Drone`, `NEM: Valdore Tactical Panel`, `TOS: Bird of Prey Bridge`, `TOS: Bird of Prey Systems`, `TNG: D'deridex Ship Console`) powered by procedural Web Audio synthesis (`archives/rihan-ux/rihan-sound.js`).
- **III. `D'Sien'pathalir ch'Rihan` — Grand Epoch Chronicles (`scripts/chronicles.js`, `/chronicles`)**: Unified coordinator view composing `Sien'mheiset` (Timeline) and `Rhadai` (Personnel Dossiers) in one subframe.
- **IV. `Sien'mheiset` — Interactive Epoch Timeline (`scripts/timeline.js`, `/timeline`)**: Six-epoch interactive chronology and dynamic range scrubber spanning Era 0 (Pre-Sundering Antiquity) through Era V (Supernova & Ni'Var Unification).
- **V. `Rhadai` — Dossiers of Notable Rihan Figures (`scripts/people.js`, `/people`)**: Defaults to curated Featured Intelligence Dossiers (15 profiles with quotes, intelligence assessments, and `+MOA` Spoiler Guard) with a top Rhadai Control Pane toggling into the expanded 665-entry **Rihannsu & Havrannsu Biographical Matrix** dynamically filtered by Canon Mode, featuring primary Rihannsu/Havrannsu categories, branch/era/source filters, A–Z quick jump, Ledger Table ↔ Card Grid views, and expandable dossier readouts.
- **VI. `D'Doaege ch'Rihan` — Linguistic Databank & Cultural Handbook (`scripts/lexicon.js`, `/lexicon`, nav `Rhirhal'dhenn`)**: Rihannsu Rosetta V4.2 5-tab handbook (`Lexicon`, `Grammar`, `Hierarchy`, `Culture`, `Phrasebook`) with canon-tier and part-of-speech filtering, `mnhei'sahe` cultural pillars, Imperial rank matrices, an interactive Rihan Phrase Synthesizer, and `#lex-<term>` slug deep-linking.
- **VII. `Measures of Accountability` Trilogy Hub (`scripts/trilogy.js`, `/trilogy`)**: Volume synopses, linked epoch deep-links, Book I–III Spoiler Guard, and `+MOA` continuity overlay controls.

### Layer 4 — `ch'Ratar` Interactive Sub-Console MVC (`scripts/chratar-model.js`, `scripts/chratar-view.js`, `scripts/chratar-ux.js`, `styles/chratar-ux.css`)

- **55-Body Geometry Manifest (`2752 × 1536` Stage)**: Maps interactive touch bodies `01–55` across 5 Crown Bays (`Tactical`, `Singularity Core`, `Astrometrics`, `Stealth`, `Codex Link`), bevelled command keys, and bezel conduits.
- **Switchable Plates & Live Telemetry**: Toggles between transparent touchscreen (`Rihan_interface_clean.png`), clean plate (`chRatar_interface_clean.jpeg`), and annotated interaction map (`Rihan_interactionareas.jpeg`), paired with live canvas sub-renderers, procedural Web Audio synthesis (`ChRatarSound`), inline fullscreen, and Document Picture-in-Picture (`documentPictureInPicture`) / overlay popout windows.

## Repository Structure

```text
/
├── index.html                          # Primary SPA portal & shared shell host
├── CNAME                               # Custom domain binding (lore.withem.co)
├── privacy.html                        # withem.co privacy policy page
├── ratar/index.html                    # Portal root route redirect stub
├── compendium/index.html               # Shaipou ch'Rihan route stub
├── archives/
│   ├── index.html                      # Standalone Tal Shiar / Picard-era Warbird Terminal (Qlam Lu Wath Shiar Rihannsu)
│   ├── index2.html                     # Legacy/alternate archives host
│   ├── rihan_codex_terminal_launchpad.html # Terminal launchpad reference
│   ├── ch'Ratar UX/
│   │   ├── index.html                  # Standalone 55-body ch'Ratar console host
│   │   └── Ratar_interfacewithplaceholders.jpeg
│   └── rihan-ux/
│       ├── index.html                  # Rihan Tactical UX (7 historic consoles)
│       ├── rihan-ux.css                # Romulan LCARS / Okudagram console theme
│       ├── rihan-ux.js                 # 7-console interactive tactical engine
│       ├── rihan-sound.js              # Web Audio procedural sound synthesizer
│       └── *.html                      # Individual console station entry pages
├── chronicles/index.html               # Grand Epoch Chronicles route stub
├── timeline/index.html                 # Sien'mheiset Timeline route stub
├── people/index.html                   # Rhadai Dossiers route stub
├── lexicon/index.html                  # D'Doaege ch'Rihan Lexicon route stub
├── trilogy/index.html                  # Trilogy Hub route stub
├── assets/
│   ├── data/
│   │   ├── lore/                       # Modular source-of-truth lore containers (edit here)
│   │   │   ├── meta.json               # Site metadata & 6 epochs
│   │   │   ├── trilogy.json            # Trilogy hub & volumes
│   │   │   ├── dossiers/               # featured/ (15 curated dossiers) + matrix/ (5 group files, 665 Rihannsu & Havrannsu entries)
│   │   │   ├── events/                 # Per-epoch timeline event files (01-era-0.json .. 06-era-v.json)
│   │   │   ├── ships/                  # Individual fleet vessel (vessels/) & Exodus Ark (exodus-arks/) files
│   │   │   ├── compendium/             # Section-split compendium slides (01-era-0.json .. 08-moa.json)
│   │   │   ├── archives/               # Cultural pillars, archive lexicons, ranks & Zhal Makh
│   │   │   └── lexicon/                # Handbook parts + entries/canon/ (by tier) & entries/irli/ (A–Z)
│   │   ├── lore-dossiers.json          # AUTO-GENERATED Rhadai dossiers bundle
│   │   ├── lore-events.json            # AUTO-GENERATED timeline events bundle
│   │   ├── lore-ships.json             # AUTO-GENERATED vessels & Exodus Arks bundle
│   │   ├── lore-lexicon.json           # AUTO-GENERATED full lexicon handbook bundle
│   │   ├── lore-metadata.json          # AUTO-GENERATED combined canonical JSON payload (core.js)
│   │   ├── rihannsu-lexicon.json       # AUTO-GENERATED lexicon handbook compatibility target (lexicon.js)
│   │   ├── rihan-dictionary.json       # Supplementary Rihan lexical dataset
│   │   ├── rihannsu_lexicon_handbook.html # Standalone lexicon handbook edition
│   │   ├── deep-research-report.md     # Archival research notes
│   │   ├── Rihan-Wiki.html             # Reference wiki source
│   │   └── STO-Archive.html            # Reference Star Trek Online archive source
│   └── images/                         # SVG crests, insignia, Warbird plates, Ki Baratan & panoramic artwork
├── tools/
│   └── build-lore.mjs                  # Zero-dependency compiler: assets/data/lore/ -> lore-*.json & lore-data.js
├── styles/
│   ├── shiar-theme.css                 # Standalone Vanilla CSS Shiar design tokens & shell layout engine
│   └── chratar-ux.css                  # ch'Ratar 55-body sub-frame & console telemetry stylesheet
└── scripts/
    ├── lore-data.js                    # AUTO-GENERATED offline lore payload fallback (RATAR_LORE_PAYLOAD)
    ├── rihannsu-lexicon-data.js        # Lexicon payload script hook
    ├── core.js                         # Layer 1 Outer Shell, Router & Layer 2 Dynamic Canon Engine
    ├── home.js                         # Layer 3 Portal Directory module
    ├── compendium.js                   # Layer 3 Civilizational Compendium & PPTX patcher module
    ├── archives.js                     # Layer 3 6-Bay Warbird Terminal & Valdore launcher module
    ├── chronicles.js                   # Layer 3 Combined Chronicles coordinator module
    ├── timeline.js                     # Layer 3 Sien'mheiset 6-Epoch Timeline module
    ├── people.js                       # Layer 3 Rhadai Personnel Dossiers module
    ├── lexicon.js                      # Layer 3 D'Doaege ch'Rihan Rosetta V4.2 module
    ├── trilogy.js                      # Layer 3 Measures of Accountability Trilogy Hub module
    ├── chratar-model.js                # Layer 4 ch'Ratar 55-body manifest & state store
    ├── chratar-view.js                 # Layer 4 ch'Ratar DOM stage & canvas sub-renderers
    └── chratar-ux.js                   # Layer 4 ch'Ratar controller, audio synth & stage fit engine
```

## Design System

### `styles/shiar-theme.css` (Vanilla CSS, Zero Tailwind CDN Dependency)

- **Typography**: `Cinzel` (`--font-display`), `Inter` (`--font-sans`), and `Share Tech Mono` (`--font-mono`).
- **Core Tokens**:
  - `#0B0D0A` (`--deep-bg`) — Deep Space / Obsidian Background
  - `#142410` (`--imperial-green`) — Primary Imperial Green
  - `#C0A36A` (`--antique-gold`) — Restrained Antique Gold
  - `#906824` (`--imperial-bronze`) — Imperial Bronze Trim
  - `#D8D5CA` (`--parchment`) — Parchment Readout Text
  - `#5F5541` (`--antique-metallic`) — Antique Metallic Border

### `styles/chratar-ux.css` (`ch'Ratar` Interactive Sub-Console)

- **Console Surface & Telemetry Tokens**:
  - `#000000` (`--terminal-black`) & `#080C07` (`--terminal-panel-bg`) — Console Bay Backdrop
  - `#4ADE80` (`--terminal-emerald`) — Subspace Emerald Beacon & Trilogy Accent
  - `#38BDF8` (`--terminal-cyan`) & `#1D4ED8` (`--terminal-blue-line`) — Vector & Conduit Telemetry
  - `#F59E0B` (`--terminal-amber`), `#DC2626` (`--terminal-red-badge`), `#EF4444` (`--terminal-alert-red`) — Tactical & Alert States

## Modular Lore Authoring

All Codex data is authored in modular JSON containers under `assets/data/lore/` rather than editing the compiled bundles directly:

- **Dossiers (`assets/data/lore/dossiers/`):** `featured/` holds one file per curated intelligence dossier (e.g. `16-person-sela.json`); `matrix/` holds the 665-entry expanded Rihannsu & Havrannsu biographical matrix split across 5 group containers.
- **Events (`assets/data/lore/events/`):** Split by epoch (`01-era-0.json` … `06-era-v.json`).
- **Ships (`assets/data/lore/ships/`):** Individual files under `vessels/` (fleet registry) and `exodus-arks/` (the 17 Exodus Arks).
- **Lexicon (`assets/data/lore/lexicon/`):** Metadata/grammar/culture/hierarchy/phrasebook plus `entries/canon/` (split by canon tier) and `entries/irli/` (split into A–Z chunks).
- **Compendium & Archives (`assets/data/lore/compendium/`, `archives/`):** Split by section/sub-dataset.
- **Rebuild all autogenerated bundles (`lore-dossiers.json`, `lore-events.json`, `lore-ships.json`, `lore-lexicon.json`, `lore-metadata.json`, `rihannsu-lexicon.json`, and `scripts/lore-data.js`):**

```bash
node tools/build-lore.mjs          # Rebuild all generated payloads
node tools/build-lore.mjs --check  # Validate JSON/IDs and verify generated files are up to date
```

## Deployment

The published site stays 100% static on **GitHub Pages** under custom domain `lore.withem.co` (`CNAME`)—just run `node tools/build-lore.mjs` after editing modular lore files before committing.

## Disclaimer

Independent fan reference project (© [Tidus Phoenix](mailto:press@withem.co)). This non-commercial fan project is not affiliated with or endorsed by Paramount Skydance Corporation or CBS Studios Inc. _Star Trek_ and related marks belong to their respective IP holders.
Original atmospheric artwork and Ra’tar-inspired site marks are for non-commercial illustrative purposes only.
