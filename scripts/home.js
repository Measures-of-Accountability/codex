/**
 * The Rihannsu Codex — Home Portal Directory Module (Layer 3 MVC)
 * Extracted from core.js: owns #portal-directory cards, collapsible preview drawers,
 * quick 6-epoch teaser scrubber, Split/Grid layout controls, and swatch telemetry strip.
 */
(function (window) {
  'use strict';

  /* =========================================================================
     MODEL: Portal Quick-Epoch Previews & View Layout State
     ========================================================================= */
  const HomeModel = {
    layoutMode: 'stacked', // 'stacked' | 'grid'
    activeEpochIndex: 0,
    drawerExpanded: {
      'drawer-compendium': true,
      'drawer-archives': true,
      'drawer-timeline': true,
      'drawer-lexicon': true,
      'drawer-rhadai': true
    },
    activeSlideIndex: 0,
    kiBaratanSlides: [
      {
        file: 'Ki Baratan.jpg',
        alt: 'Ki Baratan capital skyline on ch’Rihan with towers and imperial citadel',
        caption: 'KI BARATAN SKYLINE'
      },
      {
        file: 'Ki_Baratan.webp',
        alt: 'Ki Baratan overlooking the Apnex Sea on ch’Rihan',
        caption: 'KI BARATAN OVERLOOKING APNEX SEA'
      },
      {
        file: 'Romulan_senate_building%2C_2379.webp',
        alt: 'Domed Romulan Senate complex in Ki Baratan (2379 CE)',
        caption: 'ROMULAN SENATE COMPLEX'
      },
      {
        file: 'RomulanSenate.jpeg',
        alt: 'Aerial overview of the Ki Baratan Senate district and grand approach',
        caption: 'SENATE DISTRICT // CH’RIHAN'
      }
    ],
    epochsPreview: [
      {
        date: 'Pre-370 CE',
        title: 'Era 0 — Pre-Sundering Antiquity (Old Vulcan):',
        desc: 'Proto-Vulcanoid origins, warrior-philosopher city-states, psionic warfare of the Stone of Gol, and S’task’s rejection of Surak’s Cthia.'
      },
      {
        date: 'c. 370 CE – 2150 CE',
        title: 'Era I — The Sundering & Voyage of Exile:',
        desc: 'S’task’s dissenters depart Vulcan aboard the 17 Exodus Arks beneath the raptor banner, surviving generational void transit to settle ch’Rihan (Romulus) and ch’Havran (Remus).'
      },
      {
        date: '2152 – 2160 CE',
        title: 'Era II — The Earth-Romulan War:',
        desc: 'Early expansion clashes with Coalition of Planets starships, culminating in the Battle of Cheron and the establishment of the Romulan Neutral Zone.'
      },
      {
        date: '2266 – 2364 CE',
        title: 'Era III — The Tomed Incident & The Long Isolation:',
        desc: 'Following the staged Tomed Incident and Treaty of Algeron, the Star Empire withdraws behind the Neutral Zone for five decades to consolidate singularity dreadnought fleets.'
      },
      {
        date: '2364 – 2384 CE',
        title: 'Era IV — Measures of Accountability & Dominion War:',
        desc: 'Romulan entry into the Dominion War, Shinzon’s coup, and the covert Senate & Tal Shiar reckonings of Measures of Accountability.'
      },
      {
        date: '2385 – 3189 CE',
        title: 'Era V — Supernova & Ni’Var Unification:',
        desc: 'The 2387 Hobus supernova diaspora, the Romulan Free State, and the 32nd-century reunification of Rihannsu and Vulcans on Ni’Var.'
      }
    ]
  };

  /* =========================================================================
     VIEW: Portal Directory Cards & Divider Layout Toggle Controls
     ========================================================================= */
  const HomeView = {
    renderDividerControls(container) {
      if (!container) return;
      const isStacked = HomeModel.layoutMode === 'stacked';
      container.innerHTML = `
        <span class="font-mono text-xs text-[#D8D5CA]/60">LAYOUT MODE:</span>
        <button id="layout-stacked-btn" type="button" class="${isStacked
          ? 'px-2.5 py-1 rounded text-xs font-mono bg-[#142410] text-[#C0A36A] border border-[#906824]'
          : 'px-2.5 py-1 rounded text-xs font-mono bg-[#0B0D0A]/80 text-[#D8D5CA]/60 hover:text-[#C0A36A] border border-[#5F5541]/40'
        }">
          SPLIT ROWS (DEFAULT)
        </button>
        <button id="layout-grid-btn" type="button" class="${!isStacked
          ? 'px-2.5 py-1 rounded text-xs font-mono bg-[#142410] text-[#C0A36A] border border-[#906824]'
          : 'px-2.5 py-1 rounded text-xs font-mono bg-[#0B0D0A]/80 text-[#D8D5CA]/60 hover:text-[#C0A36A] border border-[#5F5541]/40'
        }">
          3-COL GRID
        </button>
      `;
    },

    drawerClass(id) {
      return HomeModel.drawerExpanded[id] !== false ? 'drawer-content expanded' : 'drawer-content';
    },

    chevronClass(id) {
      return HomeModel.drawerExpanded[id] !== false
        ? 'w-5 h-5 transition-transform duration-300 rotate-180'
        : 'w-5 h-5 transition-transform duration-300';
    },

    buildKiBaratanSlideSrc(basePath, filename) {
      const bp = basePath || '';
      return `${bp}assets/images/${encodeURIComponent('Ki Baratan')}/${encodeURIComponent(filename)}`;
    },

    resolveActiveDossierCounts(data) {
      let featured = null;
      let matrix = null;
      if (data && data.counts) {
        if (typeof data.counts.people === 'number') featured = data.counts.people;
        if (typeof data.counts.rhadaiMatrix === 'number') matrix = data.counts.rhadaiMatrix;
      }
      if (featured === null && data && Array.isArray(data.people)) {
        featured = data.people.length;
      }
      if (matrix === null && data && Array.isArray(data.rhadaiMatrix)) {
        matrix = data.rhadaiMatrix.length;
      }
      if (
        window.RATAR_LORE_PAYLOAD &&
        window.RatarCodex &&
        typeof window.RatarCodex.matchesContinuity === 'function'
      ) {
        if (featured === null && Array.isArray(window.RATAR_LORE_PAYLOAD.people)) {
          featured = window.RATAR_LORE_PAYLOAD.people.filter(p =>
            window.RatarCodex.matchesContinuity(p.continuity, p.bookNum, p.book)
          ).length;
        }
        if (matrix === null && Array.isArray(window.RATAR_LORE_PAYLOAD.rhadaiMatrix)) {
          matrix = window.RATAR_LORE_PAYLOAD.rhadaiMatrix.filter(m =>
            window.RatarCodex.matchesContinuity(m.continuity)
          ).length;
        }
      }
      return { featured, matrix };
    },

    formatDossierBadge(counts) {
      if (!counts || typeof counts.featured !== 'number') return '— Active Dossiers';
      if (typeof counts.matrix === 'number' && counts.matrix > 0) {
        return `${counts.featured} Featured • ${counts.matrix.toLocaleString()} Matrix`;
      }
      return `${counts.featured} Active ${counts.featured === 1 ? 'Dossier' : 'Dossiers'}`;
    },

    updateDynamicCounts(root, data) {
      if (!root) return;
      const badge = root.querySelector('#rhadai-dossier-count-badge');
      if (!badge) return;
      const counts = this.resolveActiveDossierCounts(data);
      if (typeof counts.featured === 'number') {
        badge.textContent = this.formatDossierBadge(counts);
      }
    },

    renderPortalHtml(basePath, data) {
      const bp = basePath || '';
      const ep = HomeModel.epochsPreview[HomeModel.activeEpochIndex] || HomeModel.epochsPreview[0];
      const dossierBadgeText = this.formatDossierBadge(this.resolveActiveDossierCounts(data));
      const gridMode = HomeModel.layoutMode === 'grid';
      const cardsClass = gridMode
        ? 'portal-grid-3col grid grid-cols-1 lg:grid-cols-3 gap-7'
        : 'space-y-10';
      const innerClass = gridMode
        ? 'card-inner flex flex-col gap-6'
        : 'card-inner grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center';
      const leftCol = gridMode ? 'w-full' : 'lg:col-span-5';
      const rightCol = gridMode
        ? 'w-full flex flex-col justify-between'
        : 'lg:col-span-7 flex flex-col justify-between';

      return `
    <div id="cards-container" class="${cardsClass}">

      <!-- 1. SHIAR COMPENDIUM -->
      <article id="section-compendium" class="shiar-card rounded-xl overflow-hidden corner-ornament">
        <div class="bronze-trim-bar"></div>
        <div class="portal-card-body p-6 sm:p-8 lg:p-10">
          <div class="${innerClass}">

            <div class="${leftCol}">
              <a href="${bp}index.html#compendium" data-shell-route="compendium" class="block group focus:outline-none">
                <div class="emblem-gloss relative aspect-[16/10] rounded-lg overflow-hidden bg-[#0B0D0A] border-2 border-[#5F5541] group-hover:border-[#C0A36A] shadow-[0_12px_30px_rgba(0,0,0,0.85)] transition-all">
                  <img
                    id="img-compendium"
                    src="${bp}assets/images/MoAEmblem.jpeg"
                    alt="Shiar Compendium Emblem"
                    class="w-full h-full object-cover bg-[#0B0D0A] group-hover:scale-105 transition-transform duration-700"
                  />
                  <div class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#0B0D0A]/85 border border-[#5F5541]/60 font-mono text-[10px] text-[#C0A36A] tracking-widest">
                    CREST // 01-CIV
                  </div>
                </div>
              </a>
            </div>

            <div class="${rightCol}">
              <div>
                <div class="portal-card-header flex items-start justify-between gap-4">
                  <div class="portal-card-header-copy">
                    <span class="font-mono text-xs uppercase tracking-[0.2em] text-[#906824] block mb-1">
                      Directory I &bull; CIVILIZATIONAL COMPENDIUM &amp; Pre-Sundering
                    </span>
                    <h2 class="portal-card-title font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.08em] uppercase">
                      <a href="${bp}index.html#compendium" data-shell-route="compendium" class="gold-gradient-text hover:opacity-90 transition-opacity">
                        Shaipou ch'Rihan
                      </a>
                    </h2>
                  </div>

                  <button
                    type="button"
                    data-target="drawer-compendium"
                    class="drawer-toggle-btn flex-shrink-0 p-2.5 rounded-lg bg-[#0B0D0A]/80 hover:bg-[#142410] text-[#C0A36A] border border-[#5F5541] hover:border-[#C0A36A] transition-all"
                    aria-expanded="${HomeModel.drawerExpanded['drawer-compendium'] !== false ? 'true' : 'false'}"
                    aria-label="Expand or Collapse Shiar Compendium details"
                    title="Toggle Compendium Index Preview"
                  >
                    <svg class="${this.chevronClass('drawer-compendium')}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>
                </div>

                <p class="mt-4 text-base sm:text-lg text-[#D8D5CA] leading-relaxed">
                  A civilizational encyclopedic reference to Pre-Sundering Old Vulcan, Shiar ih’Saeihr history, culture, technology, and society inspired by Rihannsu teachings.
                </p>
              </div>

              <div id="drawer-compendium" class="${this.drawerClass('drawer-compendium')} mt-6 pt-5 border-t border-[#5F5541]/40">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                  <div class="p-3 rounded bg-[#0B0D0A]/70 border border-[#5F5541]/40 hover:border-[#906824] transition-colors">
                    <div class="font-display text-xs tracking-wider uppercase text-[#C0A36A]">Pre-Sundering &amp; Noble Houses</div>
                    <p class="text-xs text-[#D8D5CA]/75 mt-1">Old Vulcan antiquity, Praetorian authority, Shiar Senate structure, and Great Houses of ch'Rihan.</p>
                  </div>
                  <div class="p-3 rounded bg-[#0B0D0A]/70 border border-[#5F5541]/40 hover:border-[#906824] transition-colors">
                    <div class="font-display text-xs tracking-wider uppercase text-[#C0A36A]">Culture, Language &amp; Creed</div>
                    <p class="text-xs text-[#D8D5CA]/75 mt-1">Rihannsu linguistics, mnhei'sahe honor codes, architecture, and 71 compendium entries.</p>
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-4">
                  <a
                    href="${bp}index.html#compendium"
                    data-shell-route="compendium"
                    class="inline-flex items-center gap-2.5 px-5 py-2.5 rounded bg-gradient-to-r from-[#142410] to-[#1d3317] hover:from-[#906824] text-[#D8D5CA] hover:text-[#0B0D0A] font-display text-xs sm:text-sm tracking-[0.15em] uppercase border border-[#C0A36A]/60 transition-all shadow-md"
                  >
                    <span>Access Shaipou Compendium</span>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                    </svg>
                  </a>
                  <span class="font-mono text-xs text-[#C0A36A]/70">FRAME ROUTE: /compendium</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </article>

      <!-- 2. SHIAR IH'SAEIHR ARCHIVES (IN-FRAME CH'RATAR [01-55] BRIDGE CONSOLE & WARBIRD REGISTRY) -->
      <article id="section-archives" class="shiar-card rounded-xl overflow-hidden corner-ornament">
        <div class="bronze-trim-bar"></div>
        <div class="portal-card-body p-6 sm:p-8 lg:p-10">
          <div class="${innerClass}">

            <div class="${leftCol}">
              <a href="${bp}index.html#archives" data-shell-route="archives" class="block group focus:outline-none">
                <div class="emblem-gloss relative aspect-[16/10] rounded-lg overflow-hidden bg-[#0B0D0A] border-2 border-[#906824] group-hover:border-[#4ADE80] shadow-[0_12px_30px_rgba(0,0,0,0.85)] transition-all">
                  <img
                    id="img-archives"
                    src="${bp}assets/images/fleet.jpeg"
                    alt="Shiar ih'Saeihr Fleet &amp; Shiar Archives"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-[#0B0D0A]/85 border border-[#906824]/70 font-mono text-[10px] text-[#C0A36A] tracking-widest">
                    CODEX // 02-MIL (6-BAY TERMINAL &amp; VALDORE UX)
                  </div>
                </div>
              </a>
            </div>

            <div class="${rightCol}">
              <div>
                <div class="portal-card-header flex items-start justify-between gap-4">
                  <div class="portal-card-header-copy">
                    <span class="font-mono text-xs uppercase tracking-[0.2em] text-[#906824] block mb-1">
                      Directory II &bull; The Romulan Empire Archives
                    </span>
                    <h2 class="portal-card-title font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.08em] uppercase">
                      <a href="${bp}index.html#archives" data-shell-route="archives" class="gold-gradient-text hover:opacity-90 transition-opacity">
                        D'Pathal'dhenn ch'Rihan
                      </a>
                    </h2>
                  </div>

                  <button
                    type="button"
                    data-target="drawer-archives"
                    class="drawer-toggle-btn flex-shrink-0 p-2.5 rounded-lg bg-[#0B0D0A]/80 hover:bg-[#142410] text-[#C0A36A] border border-[#5F5541] hover:border-[#C0A36A] transition-all"
                    aria-expanded="${HomeModel.drawerExpanded['drawer-archives'] !== false ? 'true' : 'false'}"
                    aria-label="Expand or Collapse Shiar ih'Saeihr Archives details"
                    title="Toggle Archives Index Preview"
                  >
                    <svg class="${this.chevronClass('drawer-archives')}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>
                </div>

                <p class="mt-4 text-base sm:text-lg text-[#D8D5CA] leading-relaxed">
                  Declassified Galae starship schematics (<span class="text-[#C0A36A]">6-Bay Warbird Terminal</span>), the 17 Exodus Arks roster, Vulcanoid Triad telemetry, Zhal Makh, and the Rihan Lexicon &mdash; featuring an animated <strong>Valdore Bird of Prey</strong> sidebar emblem to warp into the 55-body <strong>ch’Ratar UX</strong>.
                </p>
              </div>

              <div id="drawer-archives" class="${this.drawerClass('drawer-archives')} mt-6 pt-5 border-t border-[#5F5541]/40">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                  <div class="p-3 rounded bg-[#0B0D0A]/70 border border-[#5F5541]/40 hover:border-[#906824] transition-colors">
                    <div class="font-display text-xs tracking-wider uppercase text-[#C0A36A]">6-Bay Warbird Terminal &amp; Lexicon</div>
                    <p class="text-xs text-[#D8D5CA]/75 mt-1">In-frame terminal bays covering ChR Ra'tar, D'deridex, Valdore, Triad radar, 17 Exodus Arks, and 9 cultural pillars.</p>
                  </div>
                  <div class="p-3 rounded bg-[#0B0D0A]/70 border border-[#5F5541]/40 hover:border-[#906824] transition-colors">
                    <div class="font-display text-xs tracking-wider uppercase text-[#C0A36A]">Animated Valdore &amp; ch’Ratar UX [01–55]</div>
                    <p class="text-xs text-[#D8D5CA]/75 mt-1">Click the animated Valdore Bird of Prey emblem or Terminal button to launch the 55-body interactive subspace console.</p>
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-4">
                  <a
                    href="${bp}index.html#archives"
                    data-shell-route="archives"
                    class="inline-flex items-center gap-2.5 px-5 py-2.5 rounded bg-gradient-to-r from-[#142410] to-[#1d3317] hover:from-[#906824] text-[#4ADE80] hover:text-[#0B0D0A] font-display text-xs sm:text-sm tracking-[0.15em] uppercase border border-[#4ADE80]/70 transition-all shadow-md"
                  >
                    <span>Access D'Pathal'dhenn Archives</span>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                    </svg>
                  </a>
                  <span class="font-mono text-xs text-[#C0A36A]/70">FRAME ROUTE: /archives</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </article>

      <!-- 3. GRAND EPOCH CHRONICLES (TIMELINE) -->
      <article id="section-timeline" class="shiar-card rounded-xl overflow-hidden corner-ornament">
        <div class="bronze-trim-bar"></div>
        <div class="portal-card-body p-6 sm:p-8 lg:p-10">
          <div class="${innerClass}">

            <div class="${leftCol}">
              <a href="${bp}index.html#chronicles" data-shell-route="chronicles" class="block group focus:outline-none">
                <div class="emblem-gloss relative aspect-[16/10] rounded-lg overflow-hidden bg-[#0B0D0A] border-2 border-[#5F5541] group-hover:border-[#C0A36A] shadow-[0_12px_30px_rgba(0,0,0,0.85)] transition-all">
                  <img
                    id="img-timeline"
                    src="${bp}assets/images/bleedingratar.jpeg"
                    alt="Shiar ih'Saeihr Crest — Bleeding Ra'tar"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#0B0D0A]/85 border border-[#5F5541]/60 font-mono text-[10px] text-[#C0A36A] tracking-widest">
                    CHRONOLOGY // 03-SHIAR
                  </div>
                </div>
              </a>
            </div>

            <div class="${rightCol}">
              <div>
                <div class="portal-card-header flex items-start justify-between gap-4">
                  <div class="portal-card-header-copy">
                    <span class="font-mono text-xs uppercase tracking-[0.2em] text-[#906824] block mb-1">
                      Directory III &bull; Grand Epoch Chronicles
                    </span>
                    <h2 class="portal-card-title font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.08em] uppercase">
                      <a href="${bp}index.html#chronicles" data-shell-route="chronicles" class="gold-gradient-text hover:opacity-90 transition-opacity">
                        D'SIEN'PATHALIR CH'RIHAN
                      </a>
                    </h2>
                  </div>

                  <button
                    type="button"
                    data-target="drawer-timeline"
                    class="drawer-toggle-btn flex-shrink-0 p-2.5 rounded-lg bg-[#0B0D0A]/80 hover:bg-[#142410] text-[#C0A36A] border border-[#5F5541] hover:border-[#C0A36A] transition-all"
                    aria-expanded="${HomeModel.drawerExpanded['drawer-timeline'] !== false ? 'true' : 'false'}"
                    aria-label="Expand or Collapse Shiar Timeline details"
                    title="Toggle Interactive Epoch Scrubber"
                  >
                    <svg class="${this.chevronClass('drawer-timeline')}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>
                </div>

                <p class="mt-4 text-base sm:text-lg text-[#D8D5CA] leading-relaxed">
                  An interactive six-epoch chronology from <strong>Era 0: Pre-Sundering Thaaei</strong> through the Sundering, Earth-Romulan War, Tomed Isolation, Dominion War, and the <strong>Reunification of Ni'Var</strong>.
                </p>
              </div>

              <div id="drawer-timeline" class="${this.drawerClass('drawer-timeline')} mt-6 pt-5 border-t border-[#5F5541]/40">
                <div class="mb-5">
                  <div class="flex items-center justify-between text-xs font-mono text-[#C0A36A] mb-2">
                    <span>QUICK EPOCH PREVIEW:</span>
                    <span id="epoch-date-badge" class="px-2 py-0.5 rounded bg-[#142410] border border-[#906824]">${ep.date}</span>
                  </div>
                  <div class="epoch-btn-grid grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                    ${HomeModel.epochsPreview
          .map((item, idx) => {
            const shortLabels = [
              '0. Pre-Sundering',
              'I. The Sundering',
              'II. Earth War',
              'III. Tomed &amp; Exile',
              'IV. Accountability',
              "V. Supernova &amp; Ni'Var"
            ];
            const act = idx === HomeModel.activeEpochIndex;
            return `
                        <button type="button" data-epoch="${idx}" class="epoch-btn px-2.5 py-1.5 rounded text-xs font-mono transition-all ${act
                ? 'border border-[#C0A36A] bg-[#142410] text-[#C0A36A]'
                : 'border border-[#5F5541]/60 bg-[#0B0D0A]/70 text-[#D8D5CA]/80 hover:border-[#C0A36A]'
              }">
                          ${shortLabels[idx]}
                        </button>`;
          })
          .join('')}
                  </div>
                  <div id="epoch-detail-box" class="p-3.5 rounded bg-[#0B0D0A]/80 border border-[#906824]/50 text-xs sm:text-sm text-[#D8D5CA]/90">
                    <strong class="text-[#C0A36A] font-display uppercase tracking-wider">${ep.title}</strong> ${ep.desc}
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div class="flex flex-wrap items-center gap-2.5">
                    <a
                      href="${bp}index.html#chronicles"
                      data-shell-route="chronicles"
                      class="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-gradient-to-r from-[#142410] to-[#1d3317] hover:from-[#906824] text-[#D8D5CA] hover:text-[#0B0D0A] font-display text-xs tracking-[0.14em] uppercase border border-[#C0A36A]/60 transition-all shadow-md"
                    >
                      <span>Access Rihan Chronicles</span>
                    </a>
                    <a
                      href="${bp}index.html#timeline"
                      data-shell-route="timeline"
                      data-nav-tooltip="Timeline"
                      class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-[#0B0D0A]/85 hover:bg-[#142410] text-[#C0A36A] font-mono text-xs border border-[#5F5541] hover:border-[#C0A36A] transition-all"
                    >
                      <span>Sien'mheiset</span>
                    </a>
                  </div>
                  <span class="font-mono text-xs text-[#C0A36A]/70">FRAME ROUTE: /chronicles</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </article>

      <!-- 4. RIHANNSU ROSETTA (Linguistic & Cultural Handbook) -->
      <article id="section-lexicon" class="shiar-card rounded-xl overflow-hidden corner-ornament">
        <div class="bronze-trim-bar"></div>
        <div class="portal-card-body p-6 sm:p-8 lg:p-10">
          <div class="${innerClass}">

            <div class="${leftCol}">
              <div
                id="lexicon-slideshow"
                class="ki-baratan-slideshow emblem-gloss group relative aspect-[16/10] rounded-lg overflow-hidden bg-[#0B0D0A] border-2 border-[#5F5541] hover:border-[#C0A36A] shadow-[0_12px_30px_rgba(0,0,0,0.85)] transition-all"
              >
                <a
                  href="${bp}index.html#lexicon"
                  data-shell-route="lexicon"
                  class="ki-baratan-slideshow-link focus:outline-none"
                  aria-label="Open Rihan Lexicon — Ki Baratan Gallery"
                >
                  ${HomeModel.kiBaratanSlides
          .map((slide, idx) => {
            const isActive = idx === HomeModel.activeSlideIndex;
            return `
                  <img
                    src="${this.buildKiBaratanSlideSrc(bp, slide.file)}"
                    alt="${slide.alt}"
                    data-ki-slide="${idx}"
                    class="ki-baratan-slide${isActive ? ' is-active' : ''}"
                  />`;
          })
          .join('')}
                  <span class="ki-baratan-shadow-vignette" aria-hidden="true"></span>
                </a>
                <div class="ki-baratan-badge font-mono text-[10px] text-[#C0A36A] tracking-widest">
                  LEXICON // 04-LING
                </div>
                <div class="ki-baratan-controls">
                  <span id="ki-baratan-caption" class="ki-baratan-caption font-mono text-[10px] tracking-widest">
                    ${(HomeModel.kiBaratanSlides[HomeModel.activeSlideIndex] || HomeModel.kiBaratanSlides[0]).caption}
                  </span>
                  <div class="ki-baratan-dots" role="tablist" aria-label="Ki Baratan Views">
                    ${HomeModel.kiBaratanSlides
          .map((slide, idx) => {
            const isActive = idx === HomeModel.activeSlideIndex;
            return `<button type="button" role="tab" aria-selected="${isActive ? 'true' : 'false'}" aria-label="Show ${slide.caption}" data-ki-dot="${idx}" class="ki-baratan-dot${isActive ? ' is-active' : ''}"></button>`;
          })
          .join('')}
                  </div>
                </div>
              </div>
            </div>

            <div class="${rightCol}">
              <div>
                <div class="portal-card-header flex items-start justify-between gap-4">
                  <div class="portal-card-header-copy">
                    <span class="font-mono text-xs uppercase tracking-[0.2em] text-[#906824] block mb-1">
                      Directory IV &bull; Linguistic &amp; Cultural Databank
                    </span>
                    <h2 class="portal-card-title font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.08em] uppercase">
                      <a href="${bp}index.html#lexicon" data-shell-route="lexicon" class="gold-gradient-text hover:opacity-90 transition-opacity">
                        D'Doaege ch'Rihan
                      </a>
                    </h2>
                  </div>

                  <button
                    type="button"
                    data-target="drawer-lexicon"
                    class="drawer-toggle-btn flex-shrink-0 p-2.5 rounded-lg bg-[#0B0D0A]/80 hover:bg-[#142410] text-[#C0A36A] border border-[#5F5541] hover:border-[#C0A36A] transition-all"
                    aria-expanded="${HomeModel.drawerExpanded['drawer-lexicon'] !== false ? 'true' : 'false'}"
                    aria-label="Expand or Collapse D'Doaege Lexicon details"
                    title="Toggle D'Doaege Lexicon Preview"
                  >
                    <svg class="${this.chevronClass('drawer-lexicon')}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>
                </div>

                <p class="mt-4 text-base sm:text-lg text-[#D8D5CA] leading-relaxed">
                  Comprehensive self-containerized lexicographical database of <span class="text-[#C0A36A] font-semibold">4,164 terms</span> across all 5 canon tiers, 8 noun declensions, 24 verb conjugation paradigms, comparative Galae/Tal Shiar command hierarchy, cultural tenets, and an interactive phrasebook synthesizer.
                </p>
              </div>

              <div id="drawer-lexicon" class="${this.drawerClass('drawer-lexicon')} mt-6 pt-5 border-t border-[#5F5541]/40">
                <div class="flex flex-wrap items-center gap-2 mb-4 font-mono text-[11px]">
                  <span class="px-2.5 py-1 rounded bg-[#142410] border border-[#C0A36A]/60 text-[#C0A36A]">4,164 Entries</span>
                  <span class="px-2.5 py-1 rounded bg-[#0B0D0A]/80 border border-[#5F5541]/60 text-[#D8D5CA]/80">5 Canon Tiers</span>
                  <span class="px-2.5 py-1 rounded bg-[#0B0D0A]/80 border border-[#5F5541]/60 text-[#D8D5CA]/80">8 Declensions</span>
                  <span class="px-2.5 py-1 rounded bg-[#0B0D0A]/80 border border-[#5F5541]/60 text-[#D8D5CA]/80">24 Verb Paradigms</span>
                  <span class="px-2.5 py-1 rounded bg-[#0B0D0A]/80 border border-[#4ADE80]/50 text-[#4ADE80]">Command Hierarchy</span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div class="p-3 rounded bg-[#0B0D0A]/70 border border-[#5F5541]/40 hover:border-[#906824] transition-colors">
                    <div class="font-display text-xs tracking-wider uppercase text-[#C0A36A]">Corpus &amp; Canon Tiers</div>
                    <p class="text-xs text-[#D8D5CA]/75 mt-1">Alpha Canon (Screen), Diane Duane's Rihannsu literature, Beta Litverse, and the Imperial Romulan Language Institute (IRLI) corpus.</p>
                  </div>
                  <div class="p-3 rounded bg-[#0B0D0A]/70 border border-[#5F5541]/40 hover:border-[#906824] transition-colors">
                    <div class="font-display text-xs tracking-wider uppercase text-[#C0A36A]">Grammar Engine &amp; Culture</div>
                    <p class="text-xs text-[#D8D5CA]/75 mt-1">Phonology, case inflection, copula prefixes, 7-part curriculum with Exam 1, 119 given names, and house-clans.</p>
                  </div>
                </div>

                <div class="mb-5 p-3 rounded-lg bg-[#0B0D0A]/85 border border-[#5F5541]/50">
                  <div class="flex items-center justify-between text-[11px] font-mono text-[#C0A36A] mb-2">
                    <span>ICONIC RIHANNSU TERMS:</span>
                    <span class="text-[#D8D5CA]/60">Click to inspect in Codex</span>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    <a href="${bp}index.html#lex-jolan-tru" data-shell-route="lexicon" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Jolan tru — Standard greeting/farewell">
                      <span class="text-[#C0A36A] font-bold">Jolan tru</span> <span class="text-[10px] text-[#4ADE80] font-sans">“Peace”</span>
                    </a>
                    <a href="${bp}index.html#lex-mnhei-sahe" data-shell-route="lexicon" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Mnhei'sahe — The Ruling Passion">
                      <span class="text-[#C0A36A] font-bold">Mnhei'sahe</span> <span class="text-[10px] text-[#4ADE80] font-sans">“Honor”</span>
                    </a>
                    <a href="${bp}index.html#lex-rihannsu" data-shell-route="lexicon" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Rihannsu — The Declared">
                      <span class="text-[#C0A36A] font-bold">Rihannsu</span> <span class="text-[10px] text-[#4ADE80] font-sans">“The Declared”</span>
                    </a>
                    <a href="${bp}index.html#lex-galae" data-shell-route="lexicon" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Galae — Imperial Star Navy">
                      <span class="text-[#C0A36A] font-bold">Galae</span> <span class="text-[10px] text-[#4ADE80] font-sans">“Fleet”</span>
                    </a>
                    <a href="${bp}index.html#lex-d-deridex" data-shell-route="lexicon" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="D'deridex — Warbird Class">
                      <span class="text-[#C0A36A] font-bold">D'deridex</span> <span class="text-[10px] text-[#4ADE80] font-sans">“Warbird”</span>
                    </a>
                    <a href="${bp}index.html#lex-uhlan" data-shell-route="lexicon" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Uhlan — Enlisted Rating">
                      <span class="text-[#C0A36A] font-bold">Uhlan</span> <span class="text-[10px] text-[#4ADE80] font-sans">“Enlisted”</span>
                    </a>
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-4">
                  <div class="flex flex-wrap items-center gap-3">
                    <a
                      href="${bp}index.html#lexicon"
                      data-shell-route="lexicon"
                      class="inline-flex items-center gap-2.5 px-5 py-2.5 rounded bg-gradient-to-r from-[#142410] to-[#1d3317] hover:from-[#906824] text-[#D8D5CA] hover:text-[#0B0D0A] font-display text-xs sm:text-sm tracking-[0.15em] uppercase border border-[#C0A36A]/60 transition-all shadow-md"
                    >
                      <span>Access D'Doaege Codex</span>
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                      </svg>
                    </a>
                    <a
                      href="${bp}rihannsu_lexicon_handbook.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#0B0D0A]/90 hover:bg-[#142410] text-[#C0A36A] hover:text-[#D8D5CA] font-mono text-xs border border-[#906824]/60 transition-colors"
                      title="Open Standalone Master Handbook Edition in new tab"
                    >
                      <span>Standalone Edition ↗</span>
                    </a>
                  </div>
                  <span class="font-mono text-xs text-[#C0A36A]/70">FRAME ROUTE: /lexicon</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </article>

      <!-- 5. RHADAI (Dossiers of Notable Romulan People(s)) -->
      <article id="section-rhadai" class="shiar-card rounded-xl overflow-hidden corner-ornament">
        <div class="bronze-trim-bar"></div>
        <div class="portal-card-body p-6 sm:p-8 lg:p-10">
          <div class="${innerClass}">

            <div class="${leftCol}">
              <a href="${bp}index.html#people" data-shell-route="people" class="block group focus:outline-none">
                <div class="emblem-gloss relative aspect-[16/10] rounded-lg overflow-hidden bg-[#0B0D0A] border-2 border-[#5F5541] group-hover:border-[#C0A36A] shadow-[0_12px_30px_rgba(0,0,0,0.85)] transition-all">
                  <img
                    id="img-rhadai"
                    src="${bp}assets/images/rhadai-romulus-remus.jpg"
                    alt="Romulus and Remus medallion relief — Rhadai: Romulan &amp; Reman People(s)"
                    class="w-full h-full object-cover object-center bg-[#0B0D0A] group-hover:scale-105 transition-transform duration-700"
                  />
                  <div class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#0B0D0A]/85 border border-[#5F5541]/60 font-mono text-[10px] text-[#C0A36A] tracking-widest">
                    RHADAI // 05-BIO
                  </div>
                </div>
              </a>
            </div>

            <div class="${rightCol}">
              <div>
                <div class="portal-card-header flex items-start justify-between gap-4">
                  <div class="portal-card-header-copy">
                    <span class="font-mono text-xs uppercase tracking-[0.2em] text-[#906824] block mb-1">
                      Directory V &bull; Romulan &amp; Reman People(s)
                    </span>
                    <h2 class="portal-card-title font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.08em] uppercase">
                      <a href="${bp}index.html#people" data-shell-route="people" class="gold-gradient-text hover:opacity-90 transition-opacity">
                        Rhadai
                      </a>
                    </h2>
                  </div>

                  <button
                    type="button"
                    data-target="drawer-rhadai"
                    class="drawer-toggle-btn flex-shrink-0 p-2.5 rounded-lg bg-[#0B0D0A]/80 hover:bg-[#142410] text-[#C0A36A] border border-[#5F5541] hover:border-[#C0A36A] transition-all"
                    aria-expanded="${HomeModel.drawerExpanded['drawer-rhadai'] !== false ? 'true' : 'false'}"
                    aria-label="Expand or Collapse Rhadai Dossiers details"
                    title="Toggle Rhadai Dossiers Preview"
                  >
                    <svg class="${this.chevronClass('drawer-rhadai')}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>
                </div>

                <p class="mt-4 text-base sm:text-lg text-[#D8D5CA] leading-relaxed">
                  Biographical intelligence dossiers on notable Rihannsu and <span class="text-[#C0A36A] font-semibold">Havrannsu</span> figures across <span class="text-[#C0A36A] font-semibold">six faction matrices</span>: from Pre-Sundering architects and Galae warbird commanders to Shiar Senators, Tal Shiar directors, Qowat Milat sisters, and finally <em>Measures of Accountability</em> arbiters.
                </p>
              </div>

              <div id="drawer-rhadai" class="${this.drawerClass('drawer-rhadai')} mt-6 pt-5 border-t border-[#5F5541]/40">
                <div class="flex flex-wrap items-center gap-2 mb-4 font-mono text-[11px]">
                  <span id="rhadai-dossier-count-badge" class="px-2.5 py-1 rounded bg-[#142410] border border-[#C0A36A]/60 text-[#C0A36A]">${dossierBadgeText}</span>
                  <span class="px-2.5 py-1 rounded bg-[#0B0D0A]/80 border border-[#5F5541]/60 text-[#D8D5CA]/80">6 Faction Matrices</span>
                  <span class="px-2.5 py-1 rounded bg-[#0B0D0A]/80 border border-[#4ADE80]/50 text-[#4ADE80]">Alpha &bull; Beta &bull; +MOA</span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div class="p-3 rounded bg-[#0B0D0A]/70 border border-[#5F5541]/40 hover:border-[#906824] transition-colors">
                    <div class="font-display text-xs tracking-wider uppercase text-[#C0A36A]">Galae, Senate &amp; Clandestine</div>
                    <p class="text-xs text-[#D8D5CA]/75 mt-1">Commanders of <em>Bloodwing</em>, <em>Khazara</em>, and <em>Valdore</em>, Praetors, Senators, Tal Shiar chairmen, and Qowat Milat.</p>
                  </div>
                  <div class="p-3 rounded bg-[#0B0D0A]/70 border border-[#5F5541]/40 hover:border-[#906824] transition-colors">
                    <div class="font-display text-xs tracking-wider uppercase text-[#C0A36A]">Antiquity, Havrannsu &amp; MoA Figures</div>
                    <p class="text-xs text-[#D8D5CA]/75 mt-1">Pre-Sundering founders (S'task, Surak), notable Havrannsu (Remans), and original <em>Measures of Accountability</em> envoys and committee chairs.</p>
                  </div>
                </div>

                <div class="mb-5 p-3 rounded-lg bg-[#0B0D0A]/85 border border-[#5F5541]/50">
                  <div class="flex items-center justify-between text-[11px] font-mono text-[#C0A36A] mb-2">
                    <span>NOTABLE RHADAI PROFILES:</span>
                    <span class="text-[#D8D5CA]/60">Click to open dossier</span>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    <a href="${bp}index.html#person-stask" data-shell-route="people" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Master S'task — Leader of the Sundering">
                      <span class="text-[#C0A36A] font-bold">S'task</span> <span class="text-[10px] text-[#4ADE80] font-sans">Exile</span>
                    </a>
                    <a href="${bp}index.html#person-ael" data-shell-route="people" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Khre'Riov Ael t'Rllaillieu — ChR Bloodwing">
                      <span class="text-[#C0A36A] font-bold">Ael t'Rllaillieu</span> <span class="text-[10px] text-[#4ADE80] font-sans">Galae</span>
                    </a>
                    <a href="${bp}index.html#person-jarok" data-shell-route="people" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Admiral Alidar Jarok — High Command Strategist">
                      <span class="text-[#C0A36A] font-bold">Alidar Jarok</span> <span class="text-[10px] text-[#4ADE80] font-sans">Admiral</span>
                    </a>
                    <a href="${bp}index.html#person-tomalak" data-shell-route="people" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Commander Tomalak — Proconsul's Envoy">
                      <span class="text-[#C0A36A] font-bold">Tomalak</span> <span class="text-[10px] text-[#4ADE80] font-sans">Envoy</span>
                    </a>
                    <a href="${bp}index.html#person-donatra" data-shell-route="people" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Commander Donatra — IRW Valdore">
                      <span class="text-[#C0A36A] font-bold">Donatra</span> <span class="text-[10px] text-[#4ADE80] font-sans">Valdore</span>
                    </a>
                    <a href="${bp}index.html#person-moa-arbiter" data-shell-route="people" class="px-2 py-1 rounded bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] text-[#D8D5CA] hover:text-[#C0A36A] font-mono text-xs transition-colors" title="Khre'Riov Vaelen s'Ra'tar — Arbiter Prime">
                      <span class="text-[#C0A36A] font-bold">Vaelen s'Ra'tar</span> <span class="text-[10px] text-[#4ADE80] font-sans">+MOA</span>
                    </a>
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-4">
                  <a
                    href="${bp}index.html#people"
                    data-shell-route="people"
                    class="inline-flex items-center gap-2.5 px-5 py-2.5 rounded bg-gradient-to-r from-[#142410] to-[#1d3317] hover:from-[#906824] text-[#D8D5CA] hover:text-[#0B0D0A] font-display text-xs sm:text-sm tracking-[0.15em] uppercase border border-[#C0A36A]/60 transition-all shadow-md"
                  >
                    <span>Access Rhadai Dossiers</span>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                    </svg>
                  </a>
                  <span class="font-mono text-xs text-[#C0A36A]/70">FRAME ROUTE: /people</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </article>

    </div>

    <!-- SUBSPACE TELEMETRY & COLOR PALETTE CALIBRATION STRIP -->
    <section>
      <div class="shiar-card rounded-xl p-6 sm:p-8 border border-[#5F5541]/60">
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div class="font-mono text-xs uppercase tracking-[0.2em] text-[#C0A36A] mb-1">
              D'SWAET'DHENN CH'RIHAN // THE ROMULAN LORE PORTAL
            </div>
            <h3 class="font-display text-lg sm:text-xl font-bold text-[#C0A36A] uppercase tracking-wider">
              Codex Synchronization
            </h3>
            <p class="text-xs sm:text-sm text-[#D8D5CA]/75 mt-1 max-w-2xl">
              Scroll vertically to observe the multi-layer bird of prey parallax depth displacement over the Shiar Citadel of ch'Rihan, or open any directory above inside the zero-flicker Single-Page Shell Frame.
            </p>
          </div>

          <div class="flex items-center gap-2 self-stretch md:self-auto justify-end">
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#142410] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#142410 — Primary Imperial Green">
              <span class="swatch-popout">#142410</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#0B0D0A] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#0B0D0A — Deep Background">
              <span class="swatch-popout">#0B0D0A</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#C0A36A] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#C0A36A — Restrained Antique Gold">
              <span class="swatch-popout">#C0A36A</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#D8D5CA] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#D8D5CA — Parchment Text">
              <span class="swatch-popout">#D8D5CA</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#5F5541] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#5F5541 — Antique Metallic">
              <span class="swatch-popout">#5F5541</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#906824] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#906824 — Imperial Bronze">
              <span class="swatch-popout">#906824</span>
            </div>
          </div>
        </div>
      </div>
    </section>`;
    },

    applyLayoutClass(root, mode) {
      const cardsContainer = root && root.querySelector('#cards-container');
      const stackedBtn = document.getElementById('layout-stacked-btn');
      const gridBtn = document.getElementById('layout-grid-btn');
      if (!cardsContainer) return;

      if (mode === 'grid') {
        cardsContainer.className = 'portal-grid-3col grid grid-cols-1 lg:grid-cols-3 gap-7';
        cardsContainer.querySelectorAll('.card-inner').forEach(el => {
          el.className = 'card-inner flex flex-col gap-6';
          if (el.children[0]) el.children[0].className = 'w-full';
          if (el.children[1]) el.children[1].className = 'w-full flex flex-col justify-between';
        });
      } else {
        cardsContainer.className = 'space-y-10';
        cardsContainer.querySelectorAll('.card-inner').forEach(el => {
          el.className = 'card-inner grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center';
          if (el.children[0]) el.children[0].className = 'lg:col-span-5';
          if (el.children[1]) el.children[1].className = 'lg:col-span-7 flex flex-col justify-between';
        });
      }

      if (stackedBtn && gridBtn) {
        stackedBtn.className =
          mode === 'stacked'
            ? 'px-2.5 py-1 rounded text-xs font-mono bg-[#142410] text-[#C0A36A] border border-[#906824]'
            : 'px-2.5 py-1 rounded text-xs font-mono bg-[#0B0D0A]/80 text-[#D8D5CA]/60 hover:text-[#C0A36A] border border-[#5F5541]/40';
        gridBtn.className =
          mode === 'grid'
            ? 'px-2.5 py-1 rounded text-xs font-mono bg-[#142410] text-[#C0A36A] border border-[#906824]'
            : 'px-2.5 py-1 rounded text-xs font-mono bg-[#0B0D0A]/80 text-[#D8D5CA]/60 hover:text-[#C0A36A] border border-[#5F5541]/40';
      }
    }
  };

  /* =========================================================================
     CONTROLLER: Mount, Event Binding, Registration with Outer Shell
     ========================================================================= */
  const HomeController = {
    meta: {
      navMatch: 'home',
      dividerTitle: 'Database Directory',
      viewReadout: 'PORTAL DIRECTORY',
      eyebrow: 'CATOENA CH\'RIHAN // D\'PATHAL\'DHENN CH\'RIHAN',
      title: 'Measures of<br/>Accountability',
      subtext:
        'Welcome to the central data nexus of <span class="text-[#C0A36A] font-medium">Shiar ih’Saeihr Rihan</span>.<br/>Navigate our civilizational compendium (<em>Shaipou ch\'Rihan</em>), interactive consoles &amp; archives (<em>D\'Pathal\'dhenn ch\'Rihan</em>), overarching epoch chronicles (<em>D\'Sien\'pathalir ch\'Rihan</em>), linguistic treasury (<em>D\'Doaege ch\'Rihan</em>), and biographical dossiers of notable Rihannsu &amp; Havrannsu (the Remans) (<em>Rhadai</em>) from <strong>Pre-Sundering Thaaei</strong> to the Reunification of Ni\'Var.',
      heroArt: 'default'
    },
    usesBezel: false,
    portalRoot: null,
    slideTimer: null,
    slidePaused: false,

    mount(slots, ctx) {
      if (!slots || !slots.portalRoot) return;
      this.portalRoot = slots.portalRoot;
      slots.portalRoot.innerHTML = HomeView.renderPortalHtml(ctx.basePath, ctx.data);
      HomeView.renderDividerControls(slots.homeDividerControls);
      HomeView.updateDynamicCounts(slots.portalRoot, ctx.data);
      this.bindEvents(slots);
      this.initSlideshow(slots.portalRoot);
    },

    onContinuityChange(_state, data) {
      HomeView.updateDynamicCounts(this.portalRoot, data);
    },

    stopSlideshow() {
      if (this.slideTimer) {
        clearInterval(this.slideTimer);
        this.slideTimer = null;
      }
      this.slidePaused = false;
    },

    initSlideshow(root) {
      this.stopSlideshow();
      const host = root && root.querySelector('#lexicon-slideshow');
      if (!host) return;

      const slides = Array.from(host.querySelectorAll('[data-ki-slide]'));
      const dots = Array.from(host.querySelectorAll('[data-ki-dot]'));
      const captionEl = host.querySelector('#ki-baratan-caption');
      const total = slides.length;
      if (total <= 1) return;

      const applySlide = nextIdx => {
        const idx = ((nextIdx % total) + total) % total;
        HomeModel.activeSlideIndex = idx;
        slides.forEach((img, i) => {
          img.classList.toggle('is-active', i === idx);
        });
        dots.forEach((dot, i) => {
          const act = i === idx;
          dot.classList.toggle('is-active', act);
          dot.setAttribute('aria-selected', act ? 'true' : 'false');
        });
        if (captionEl && HomeModel.kiBaratanSlides[idx]) {
          captionEl.textContent = HomeModel.kiBaratanSlides[idx].caption;
        }
      };

      const startTimer = () => {
        if (this.slideTimer) clearInterval(this.slideTimer);
        const reduced =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) return;
        this.slideTimer = setInterval(() => {
          if (!host.isConnected) {
            this.stopSlideshow();
            return;
          }
          if (!this.slidePaused) {
            applySlide(HomeModel.activeSlideIndex + 1);
          }
        }, 4500);
      };

      dots.forEach(dot => {
        dot.addEventListener('click', e => {
          e.preventDefault();
          const idx = parseInt(dot.getAttribute('data-ki-dot'), 10);
          if (!Number.isNaN(idx)) {
            applySlide(idx);
            startTimer();
          }
        });
      });

      host.addEventListener('mouseenter', () => { this.slidePaused = true; });
      host.addEventListener('mouseleave', () => { this.slidePaused = false; });
      host.addEventListener('focusin', () => { this.slidePaused = true; });
      host.addEventListener('focusout', e => {
        if (!host.contains(e.relatedTarget)) {
          this.slidePaused = false;
        }
      });

      applySlide(HomeModel.activeSlideIndex);
      startTimer();
    },

    bindEvents(slots) {
      const root = slots.portalRoot;
      if (!root) return;

      // Collapsible Preview Drawers
      root.querySelectorAll('.drawer-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-target');
          const drawer = root.querySelector(`#${targetId}`);
          const icon = btn.querySelector('svg');
          if (!drawer) return;

          const nextExpanded = !drawer.classList.contains('expanded');
          HomeModel.drawerExpanded[targetId] = nextExpanded;
          drawer.classList.toggle('expanded', nextExpanded);
          btn.setAttribute('aria-expanded', nextExpanded ? 'true' : 'false');
          if (icon) icon.classList.toggle('rotate-180', nextExpanded);
        });
      });

      // Quick Epoch Preview Scrubber
      const epochBtns = root.querySelectorAll('.epoch-btn');
      const epochDetailBox = root.querySelector('#epoch-detail-box');
      const epochDateBadge = root.querySelector('#epoch-date-badge');

      epochBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-epoch'), 10);
          const item = HomeModel.epochsPreview[idx];
          if (!item) return;

          HomeModel.activeEpochIndex = idx;
          epochBtns.forEach((b, bIdx) => {
            b.className =
              bIdx === idx
                ? 'epoch-btn px-2.5 py-1.5 rounded text-xs font-mono border border-[#C0A36A] bg-[#142410] text-[#C0A36A] transition-all'
                : 'epoch-btn px-2.5 py-1.5 rounded text-xs font-mono border border-[#5F5541]/60 bg-[#0B0D0A]/70 text-[#D8D5CA]/80 hover:border-[#C0A36A] transition-all';
          });
          if (epochDateBadge) epochDateBadge.textContent = item.date;
          if (epochDetailBox) {
            epochDetailBox.innerHTML = `<strong class="text-[#C0A36A] font-display uppercase tracking-wider">${item.title}</strong> ${item.desc}`;
          }
        });
      });

      // Layout Mode Switcher (Split Rows vs 3-Col Grid)
      const stackedBtn = document.getElementById('layout-stacked-btn');
      const gridBtn = document.getElementById('layout-grid-btn');
      if (stackedBtn) {
        stackedBtn.addEventListener('click', () => {
          HomeModel.layoutMode = 'stacked';
          HomeView.applyLayoutClass(root, 'stacked');
        });
      }
      if (gridBtn) {
        gridBtn.addEventListener('click', () => {
          HomeModel.layoutMode = 'grid';
          HomeView.applyLayoutClass(root, 'grid');
        });
      }
    },

    unmount(slots) {
      this.stopSlideshow();
      this.portalRoot = null;
      if (slots && slots.portalRoot) slots.portalRoot.innerHTML = '';
      if (slots && slots.homeDividerControls) slots.homeDividerControls.innerHTML = '';
    },

    matchesTarget(hash) {
      return hash === 'top' || hash === 'home';
    }
  };

  if (window.RatarCodex && typeof window.RatarCodex.registerModule === 'function') {
    window.RatarCodex.registerModule('home', HomeController);
  }
})(window);
