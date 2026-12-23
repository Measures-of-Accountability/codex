/**
 * The Rihan Codex — Archives Subframe Module (Layer 3 MVC)
 * Restores the 6-Bay Warbird Terminal & animated Valdore Sidebar Emblem as default
 * `#archives` view, with Bird-of-Prey warp launch into the ch'Ratar [01-55] UX Sub-Frame.
 */
(function (window, document) {
  'use strict';

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* =========================================================================
     MODEL: Archives State, Bay State & Valdore MP4 12fps Keyframe Schedule
     ========================================================================= */
  // Exact 18 transitions across the 160-frame (13.333s @ 12fps) Valdore MP4 timeline:
  // [startFrame0Based, chA (slot1+pip0), chB (slots23_off), chC (wing pills), chD (6 keys + 7 bars)]
  const VALDORE_ANIM_KEYFRAMES = [
    [0, 0, 0, 0, 0],
    [19, 1, 0, 1, 0],
    [24, 1, 0, 1, 1],
    [39, 1, 1, 1, 1],
    [40, 1, 1, 0, 1],
    [50, 1, 1, 0, 0],
    [59, 1, 1, 1, 0],
    [60, 0, 0, 1, 0],
    [74, 0, 0, 1, 1],
    [79, 1, 0, 1, 1],
    [80, 1, 0, 0, 1],
    [99, 1, 1, 1, 1],
    [100, 1, 1, 1, 0],
    [120, 0, 0, 0, 0],
    [124, 0, 0, 0, 1],
    [139, 1, 0, 1, 1],
    [150, 1, 0, 1, 0],
    [159, 1, 1, 1, 0]
  ];

  const ArchivesModel = {
    viewMode: 'registry', // 'registry' (default original 6-bay layout) | 'chratar' (launched Terminal UX)
    activeBay: 'overview',
    activeVesselId: null,
    activePillarId: 1,
    lexiconQuery: '',
    lexiconTierFilter: 'all',
    lexiconSortMode: 'alpha', // 'alpha' or 'category'
    lexiconSubFilter: 'all',
    lexiconCurrentPage: 1,
    activeRankCategory: 'all',

    getMasterLexicon(arch) {
      let base = [];
      if (
        window.RIHAN_LEXICON_DATABASE &&
        Array.isArray(window.RIHAN_LEXICON_DATABASE.lexicon)
      ) {
        base = window.RIHAN_LEXICON_DATABASE.lexicon;
      } else if (
        window.RIHANNSU_LEXICON_DATABASE &&
        Array.isArray(window.RIHANNSU_LEXICON_DATABASE.lexicon)
      ) {
        base = window.RIHANNSU_LEXICON_DATABASE.lexicon;
      } else if (
        window.RATAR_LORE_PAYLOAD &&
        window.RATAR_LORE_PAYLOAD.lexiconHandbook &&
        Array.isArray(window.RATAR_LORE_PAYLOAD.lexiconHandbook.lexicon)
      ) {
        base = window.RATAR_LORE_PAYLOAD.lexiconHandbook.lexicon;
      } else {
        base = (arch && arch.lexicon) || [];
      }

      const picard =
        (arch && Array.isArray(arch.picardDialectLexicon) && arch.picardDialectLexicon) ||
        (window.RATAR_LORE_PAYLOAD &&
          window.RATAR_LORE_PAYLOAD.archives &&
          Array.isArray(window.RATAR_LORE_PAYLOAD.archives.picardDialectLexicon) &&
          window.RATAR_LORE_PAYLOAD.archives.picardDialectLexicon) ||
        [];

      if (picard.length > 0) {
        const seen = new Set(base.map(w => (w.id || w.term || '').toLowerCase()));
        const uniquePicard = picard.filter(w => !seen.has((w.id || w.term || '').toLowerCase()));
        return [...uniquePicard, ...base];
      }
      return base;
    },

    getMasterHierarchy() {
      if (window.RIHANNSU_LEXICON_DATABASE && window.RIHANNSU_LEXICON_DATABASE.hierarchy) {
        return window.RIHANNSU_LEXICON_DATABASE.hierarchy;
      }
      if (
        window.RATAR_LORE_PAYLOAD &&
        window.RATAR_LORE_PAYLOAD.lexiconHandbook &&
        window.RATAR_LORE_PAYLOAD.lexiconHandbook.hierarchy
      ) {
        return window.RATAR_LORE_PAYLOAD.lexiconHandbook.hierarchy;
      }
      return null;
    }
  };

  /* =========================================================================
     VIEW: Shell Status Bar + Layer 4 ch'Ratar Mount + 6-Bay Registry View
     ========================================================================= */
  const ArchivesView = {
    renderFrame(container, ctx, state, data) {
      if (!container) return;
      const bp = ctx.basePath || '';
      const isChRatar = ArchivesModel.viewMode === 'chratar';

      const statusBarHtml = isChRatar
        ? ''
        : `
              <!-- Terminal Status Sub-Header -->
              <div class="chratar-shell-status-bar flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[#5F5541]/60 font-mono text-xs">
                <div class="flex flex-wrap items-center gap-3 text-[#C0A36A]">
                  <span id="archives-node-label">TAL SHIAR NODE: RA'TLEIHFI // PATHALIR CH'RIHAN 01</span>
                  <span class="text-[#5F5541]">|</span>
                  <span data-canon-status-readout class="text-[#4ADE80]">${escapeHtml(
                    this.formatStateBanner(state)
                  )}</span>
                </div>
                <div class="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    data-launch-terminal="header"
                    class="px-2.5 py-1 rounded bg-[#142410] text-[#4ADE80] hover:bg-[#906824] hover:text-[#0B0D0A] border border-[#4ADE80]/70 font-bold transition-all"
                    title="Engage Valdore Warp to open the IRW ch'Ratar [01–55] Tal Shiar UX"
                  >
                    [▶ HNAH'N TERMINAL]
                  </button>
                  <a
                    href="${bp}archives/rihan-ux/index.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-[#C0A36A] hover:text-[#4ADE80] font-bold"
                    title="Open Interactive Rihan Warbird Tactical Consoles"
                  >
                    [⚡ GALAE BRIDGE UX ↗]
                  </a>
                </div>
              </div>`;

      container.innerHTML = `
        <div id="warbird-terminal-root" class="relative z-10 w-full mx-auto transition-opacity duration-500">
          <div class="shiar-card ${isChRatar ? 'chratar-console-card ' : ''}codex-frame-bezel rounded-xl overflow-hidden corner-ornament">
            <div class="bronze-trim-bar"></div>
            <div class="${isChRatar ? 'chratar-shell-card-body' : 'p-4 sm:p-6 lg:p-8'}">

              ${statusBarHtml}

              <!-- View Body -->
              ${
                isChRatar
                  ? `<div id="chratar-subframe-mount"
                       class="chratar-subframe-host chratar-in-shell"
                       data-asset-base="${bp}assets/images/"
                       data-archives-href="${bp}index.html#archives"
                       data-rihan-href="${bp}archives/rihan-ux/index.html"
                       role="region"
                       aria-label="ch'Ratar Interactive Console Sub-Frame (Bodies 01-55)"></div>`
                  : this.renderRegistryHtml(bp)
              }

            </div>
          </div>
        </div>
      `;

      if (!isChRatar && data) {
        this.populateRegistryBays(container, state, data, bp);
      }
    },

    renderValdoreSidebarWidget(bp) {
      const assetBase = `${bp || ''}assets/images/`;
      return `
            <div id="valdore-terminal-widget" class="valdore-terminal-widget mt-4 p-3 space-y-2.5">
              <div class="flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider uppercase">
                <span class="flex items-center gap-1.5 text-[#4ADE80]">
                  <span class="w-2 h-2 rounded-full bg-[#4ADE80] emerald-beacon flex-shrink-0"></span>
                  <span>TAL SHIAR RELAY</span>
                </span>
                <span class="text-[#C0A36A]/80 flex-shrink-0">IRW CH'RATAR</span>
              </div>

              <div id="valdore-stage" class="valdore-stage">
                <svg id="valdore-anim-svg" class="valdore-layer valdore-anim-svg" viewBox="0 0 1034 1080"
                  data-va="0" data-vb="0" data-vc="0" data-vd="0" aria-hidden="true">
                  <circle class="v-pip-0" cx="426" cy="73.5" r="7" />
                  <g class="v-slot-1">
                    <rect x="455.5" y="59.5" width="30" height="78" fill="#0B0E0A" stroke="#B69554" stroke-width="5" />
                    <circle cx="470.5" cy="73.5" r="6.5" fill="#D2BE8E" />
                  </g>
                  <g class="v-slots-23">
                    <rect x="500.5" y="59.5" width="30" height="78" fill="#0B0E0A" stroke="#B69554" stroke-width="5" />
                    <circle cx="515.5" cy="73.5" r="6.5" fill="#D2BE8E" />
                    <rect x="544.5" y="59.5" width="30" height="78" fill="#0B0E0A" stroke="#B69554" stroke-width="5" />
                    <circle cx="559.5" cy="73.5" r="6.5" fill="#D2BE8E" />
                  </g>
                  <rect class="v-pill-left" x="385" y="292" width="53" height="17" rx="3" />
                  <rect class="v-pill-right" x="598" y="292" width="52" height="17" rx="3" />
                  <rect class="v-pill-outer" x="304" y="347" width="55" height="14" rx="3" />
                  <polygon class="v-key-10" points="95,637 194,637 257,729 158,729" />
                  <polygon class="v-key-11" points="720,637 819,637 755,729 656,729" />
                  <polygon class="v-key-12" points="282,739 380,739 444,832 346,832" />
                  <polygon class="v-key-13" points="18,842 117,842 181,934 82,934" />
                  <polygon class="v-key-14" points="358,842 456,842 498,902 498,934 422,934" />
                  <polygon class="v-key-15" points="677,842 777,842 712,934 613,934" />
                  <polygon class="v-bot-16" points="79,992 122,992 95,1070 52,1070" />
                  <polygon class="v-bot-17" points="131,992 174,992 146,1070 103,1070" />
                  <polygon class="v-bot-18" points="343,992 386,992 359,1070 315,1070" />
                  <polygon class="v-bot-19" points="445,992 488,992 461,1070 418,1070" />
                  <polygon class="v-bot-20" points="634,992 677,992 704,1070 662,1070" />
                  <polygon class="v-bot-21" points="685,992 728,992 755,1070 712,1070" />
                  <polygon class="v-bot-22" points="922,992 965,992 992,1070 949,1070" />
                </svg>

                <img src="${assetBase}valdore-terminal-backdrop.png"
                  alt="Shiar Valdore Subspace Interface Frame"
                  class="valdore-layer valdore-backdrop-img" />

                <div class="valdore-warp-fx" aria-hidden="true">
                  <div class="valdore-warp-flash"></div>
                  <div class="valdore-warp-ring"></div>
                  <div class="valdore-warp-beam valdore-warp-beam-left"></div>
                  <div class="valdore-warp-beam valdore-warp-beam-right"></div>
                </div>

                <div class="valdore-ship-layer" aria-hidden="true">
                  <img src="${assetBase}valdore-bird-of-prey.png"
                    alt="Valdore-type Romulan Bird of Prey"
                    class="valdore-ship-img" />
                </div>

                <button type="button" data-launch-terminal="bird" class="valdore-ship-trigger"
                  aria-label="Warp Valdore Bird of Prey to open Terminal UX"
                  title="Click Bird of Prey to engage warp and open Terminal UX"></button>
              </div>

              <button type="button" data-launch-terminal="button"
                class="valdore-launch-btn w-full py-2.5 px-4 rounded-lg font-display text-xs uppercase tracking-[0.2em] font-bold transition-all flex items-center justify-center gap-2">
                <span>⚡</span>
                <span>Hnah'n Terminal</span>
                <span>⚡</span>
              </button>
              <div class="font-mono text-[10px] text-center text-[#D8D5CA]/60">
                Sem n'hak kon — Engage Valdore relay to launch IRW ch'Ratar [01–55] UX
              </div>
            </div>`;
    },

    formatStateBanner(state) {
      const modeNames = {
        alpha: 'ALPHA CANON (SCREEN // PEHRSON)',
        beta: 'BETA CANON (RIHANNSU // DUANE)',
        combined: 'COMBINED CANON (ALPHA + BETA)'
      };
      return (
        (modeNames[(state && state.historicalMode) || 'combined'] || 'COMBINED CANON') +
        (state && state.trilogyMode ? ` + MOA TRILOGY (${state.spoilerGuard || 'ALL'})` : '')
      );
    },

    renderRegistryHtml(bp) {
      return `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6" id="warbird-terminal-root">
          <!-- Left Column: Bay Selector -->
          <aside class="lg:col-span-3 space-y-2" aria-label="Warbird Terminal Bays">
            <div class="font-mono text-[11px] uppercase tracking-[0.2em] text-[#906824] mb-2">
              TAL SHIAR ARCHIVE BAYS (PATHALIR)
            </div>
            <button type="button" data-terminal-bay="overview"><span>01. Qlam Wath // Triad Matrix</span><span>▸</span></button>
            <button type="button" data-terminal-bay="galae"><span>02. Galae'Rihan Fleet Registry</span><span>▸</span></button>
            <button type="button" data-terminal-bay="xenosociology"><span>03. 9 Cultural Dimensions</span><span>▸</span></button>
            <button type="button" data-terminal-bay="exodus"><span>04. 17 Exodus Arks (Hwael)</span><span>▸</span></button>
            <button type="button" data-terminal-bay="orders"><span>05. Zhal Makh, Zhat Vash &amp; Qowat Milat</span><span>▸</span></button>
            <button type="button" data-terminal-bay="lexicon"><span>06. Doaege ch'Rihan &amp; Ranks</span><span>▸</span></button>

            ${this.renderValdoreSidebarWidget(bp)}

            <div class="mt-4 p-4 rounded-xl bg-[#0B0D0A]/90 border border-[#5F5541]/60 space-y-2 font-mono text-[11px]">
              <div class="text-[#C0A36A] uppercase tracking-wider">TR'HFIRH // SINGULARITY TELEMETRY</div>
              <div class="flex justify-between text-[#D8D5CA]/75"><span>QUANTUM CONTAINMENT:</span><span class="text-[#4ADE80]">LOCKED</span></div>
              <div class="flex justify-between text-[#D8D5CA]/75"><span>AEH'LLA CLOAK HARMONICS:</span><span class="text-[#C0A36A]">STANDBY</span></div>
              <div class="flex justify-between text-[#D8D5CA]/75"><span>SHAIPOUIN VAULT:</span><span class="text-[#4ADE80]">ONLINE</span></div>
            </div>
          </aside>

          <!-- Right Column: Active Bay Viewport -->
          <section class="lg:col-span-9 min-h-[540px] bg-[#0B0D0A]/75 rounded-xl p-5 sm:p-7 border border-[#906824]/50">
            <!-- BAY 01 -->
            <div data-bay-panel="overview" class="space-y-6">
              <div class="border-b border-[#5F5541]/60 pb-4">
                <div class="font-mono text-xs text-[#4ADE80] uppercase tracking-widest">BAY 01 // TAL SHIAR EXECUTIVE TRAJECTORY &amp; VULCANOID TRIAD</div>
                <h2 class="font-display text-2xl sm:text-3xl font-bold gold-gradient-text uppercase tracking-wider mt-1">Pathalir ch'Rihan — Civilizational Trajectory</h2>
                <p class="text-xs sm:text-sm text-[#D8D5CA]/85 mt-2 leading-relaxed">
                  <em>Sem n'hak kon</em> ("Now is the only moment"). From Pre-Sundering Old Vulcan warrior-philosopher city-states and the 17 Exodus arks (<em>Hwael</em>) to double-hulled <em>D'deridex</em> cruisers, post-2387 diaspora networks, and the <em>Measures of Accountability</em> reckoning.
                </p>
              </div>
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div class="lg:col-span-7 h-80 bg-[#0B0D0A]/90 rounded-xl p-4 border border-[#5F5541]/50">
                  <canvas id="triad-radar-chart"></canvas>
                </div>
                <div class="lg:col-span-5 space-y-3">
                  <div class="p-4 rounded-lg bg-[#142410]/55 border border-[#C0A36A]/50">
                    <div class="font-display text-xs uppercase tracking-wider text-[#C0A36A]">Pre-Sundering Genetic Continuity</div>
                    <p class="text-xs text-[#D8D5CA]/85 mt-1">
                      Rihannsu physiology retains unblunted emotional intensity and survival reflexes of Pre-Awakening Vulcan, channeled through <em>mnhei’sahe</em> and <em>Zhal Makh</em> rather than Surakian suppression.
                    </p>
                  </div>
                  <div class="p-4 rounded-lg bg-[#0B0D0A]/90 border border-[#5F5541]/60">
                    <div class="font-display text-xs uppercase tracking-wider text-[#C0A36A]">Tal Shiar &amp; Picard-Era Dialect Matrix</div>
                    <p class="text-xs text-[#D8D5CA]/80 mt-1">
                      All six terminal bays synchronize Alpha Screen canon (Trent Pehrson's <em>Picard</em>/<em>Discovery</em>/<em>Lower Decks</em> corpus), Diane Duane's <em>Rihannsu</em>, and IRLI archives with the 55-body <strong>IRW ch'Ratar UX Sub-Frame</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- BAY 02 -->
            <div data-bay-panel="galae" class="hidden space-y-6">
              <div class="border-b border-[#5F5541]/60 pb-3">
                <div class="font-mono text-xs text-[#4ADE80] uppercase tracking-widest">BAY 02 // GALAE'RIHAN &amp; FREE STATE FLEET REGISTRY</div>
                <h2 class="font-display text-2xl font-bold gold-gradient-text uppercase tracking-wider mt-1">Warbirds, Birds-of-Prey &amp; Tal Shiar Vessels</h2>
              </div>
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div id="terminal-vessel-list" class="lg:col-span-5 space-y-2 max-h-[780px] overflow-y-auto pr-1"></div>
                <div id="terminal-vessel-detail" class="lg:col-span-7 p-5 rounded-xl bg-[#0B0D0A]/90 border border-[#C0A36A]/60"></div>
              </div>
            </div>

            <!-- BAY 03 -->
            <div data-bay-panel="xenosociology" class="hidden space-y-6">
              <div class="border-b border-[#5F5541]/60 pb-3">
                <div class="font-mono text-xs text-[#4ADE80] uppercase tracking-widest">BAY 03 // XENOSOCIOLOGICAL MATRIX</div>
                <h2 class="font-display text-2xl font-bold gold-gradient-text uppercase tracking-wider mt-1">Nine Core Cultural Dimensions of ch’Rihan</h2>
              </div>
              <div id="terminal-pillar-tabs" class="grid grid-cols-1 sm:grid-cols-3 gap-2"></div>
              <div id="terminal-pillar-body" class="p-5 rounded-xl bg-[#0B0D0A]/90 border border-[#C0A36A]/60"></div>
            </div>

            <!-- BAY 04 -->
            <div data-bay-panel="exodus" class="hidden space-y-6">
              <div class="border-b border-[#5F5541]/60 pb-3">
                <div class="font-mono text-xs text-[#4ADE80] uppercase tracking-widest">BAY 04 // HWAEL — SUNDERING EXODUS ARCHIVE</div>
                <h2 class="font-display text-2xl font-bold gold-gradient-text uppercase tracking-wider mt-1">The 17 Exodus Arks of S’task’s Flotilla</h2>
                <p class="text-xs text-[#D8D5CA]/80 mt-1">Only 5 of the 17 generation arks completed relativistic transit from Old Vulcan to 128 Trianguli (ch’Rihan &amp; ch’Havran).</p>
              </div>
              <div id="terminal-exodus-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"></div>
            </div>

            <!-- BAY 05 -->
            <div data-bay-panel="orders" class="hidden space-y-6">
              <div class="border-b border-[#5F5541]/60 pb-3">
                <div class="font-mono text-xs text-[#4ADE80] uppercase tracking-widest">BAY 05 // MENTAL DISCIPLINE, TAL SHIAR &amp; CLANDESTINE ORDERS</div>
                <h2 class="font-display text-2xl font-bold gold-gradient-text uppercase tracking-wider mt-1">Zhal Makh, Shaipouin, Zhat Vash &amp; Qowat Milat</h2>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="p-4 rounded-xl bg-[#0B0D0A]/90 border border-[#906824]/60 space-y-2">
                  <h3 class="font-display text-base font-bold text-[#C0A36A] uppercase">Shaipouin Architectural Dualism</h3>
                  <p class="text-xs sm:text-sm text-[#D8D5CA]/85 leading-relaxed">
                    Romulan dwellings feature two thresholds: the ornate false front door (<em>shaipouin</em> / <em>shaiqouin</em>) for public misdirection, and the concealed rear entrance reserved for trusted kin and sworn allies—mirroring the <em>tan zhekran</em> puzzle box.
                  </p>
                </div>
                <div class="p-4 rounded-xl bg-[#0B0D0A]/90 border border-[#906824]/60 space-y-2">
                  <h3 class="font-display text-base font-bold text-[#C0A36A] uppercase">Qowat Milat vs. Tal Shiar &amp; Zhat Vash</h3>
                  <p class="text-xs sm:text-sm text-[#D8D5CA]/85 leading-relaxed">
                    Where the <em>Tal Shiar</em> and the matriarchal anti-synthetic cabal <em>Zhat Vash</em> ("the dead," guarding against <em>Ganmadan</em> and <em>Seb-Cheneb</em>) weaponize compartmented secrecy, the warrior nuns of the <em>Qowat Milat</em> walk the Way of Absolute Candor, binding their single-edged <em>tan qalanq</em> blades as <em>qalankhkai</em> to lost causes.
                  </p>
                </div>
              </div>
              <div>
                <h3 class="font-mono text-xs uppercase tracking-widest text-[#C0A36A] mb-3">THE FIVE MEDITATIONAL CHAMBERS OF ZHAL MAKH (PICARD CORPUS):</h3>
                <div id="terminal-zhal-steps" class="grid grid-cols-1 md:grid-cols-2 gap-3"></div>
              </div>
            </div>

            <!-- BAY 06 -->
            <div data-bay-panel="lexicon" class="hidden">
              <div class="border-b border-[#5F5541]/60 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div class="font-mono text-xs text-[#4ADE80] uppercase tracking-widest">BAY 06 // DOAEGE CH'RIHAN — XENOLINGUISTICS &amp; HIERARCHY</div>
                  <h2 class="font-display text-xl sm:text-2xl font-bold uppercase tracking-wider mt-1 flex flex-wrap items-center gap-3">
                    <span class="gold-gradient-text">Rihan Lexicon &amp; Tal Shiar / Galae Ranks</span>
                    <span id="terminal-lexicon-total-badge" class="terminal-lexicon-badge px-2.5 py-0.5 rounded bg-[#142410] border border-[#C0A36A]/60 font-mono text-xs text-[#C0A36A]">4,180+ Master Terms</span>
                  </h2>
                </div>
                <div class="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-shrink-0">
                  <a href="${bp}index.html#lexicon" data-shell-route="lexicon" class="terminal-rosetta-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#142410] border border-[#C0A36A] text-[#C0A36A] font-mono text-xs hover:bg-[#906824] hover:text-[#0B0D0A] transition-all">
                    Full Doaege ch'Rihan Handbook ↗
                  </a>
                </div>
              </div>

              <!-- LEXICON CONTROLS TOOLBAR (Matches 3x5 Grid Pattern) -->
              <div class="shiar-card rounded-xl p-4 sm:p-5 border border-[#5F5541]/70 mb-4 bg-[#0B0D0A]/90 space-y-3">
                <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono text-xs uppercase text-[#C0A36A] tracking-wider mr-1">SORT MODE:</span>
                    <button
                      type="button"
                      id="terminal-lex-sort-alpha"
                      class="terminal-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow"
                    >
                      ALPHABETICAL (A-Z)
                    </button>
                    <button
                      type="button"
                      id="terminal-lex-sort-category"
                      class="terminal-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60"
                    >
                      BY CATEGORY
                    </button>
                  </div>

                  <div class="flex flex-col sm:flex-row sm:items-center gap-3">
                    <input
                      id="terminal-lexicon-search"
                      type="text"
                      value="${escapeHtml(ArchivesModel.lexiconQuery)}"
                      aria-label="Filter words or definitions"
                      placeholder="Query Picard, Duane, or IRLI lexemes..."
                      class="terminal-lexicon-search px-3.5 py-1.5 rounded-lg bg-[#0B0D0A] border border-[#906824] text-xs text-[#D8D5CA] placeholder-[#D8D5CA]/40 focus:outline-none focus:border-[#C0A36A] w-full sm:w-64"
                    />
                    <div
                      id="terminal-lexicon-count"
                      class="px-3 py-1.5 rounded-lg border border-[#906824]/60 bg-[#142410]/50 font-mono text-xs text-[#4ADE80] whitespace-nowrap text-center"
                    >
                      4164 of 4164 terms
                    </div>
                  </div>
                </div>

                <!-- Sub-Filter Pills (A-Z Letters or Categories) -->
                <div id="terminal-lex-filter-pills" class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#5F5541]/40">
                  <!-- Generated dynamically with counts -->
                </div>
              </div>

              <!-- Canon Tier Filter Bar -->
              <div class="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-[#0B0D0A]/85 border border-[#5F5541]/50 mb-4">
                <div class="flex flex-wrap items-center gap-1.5" id="terminal-tier-filters">
                  <span class="font-mono text-[11px] uppercase tracking-wider text-[#906824] mr-1">DIALECT / CANON TIER:</span>
                  <button type="button" data-terminal-tier="all">All Dialects</button>
                  <button type="button" data-terminal-tier="Alpha Screen">Picard / Alpha Screen</button>
                  <button type="button" data-terminal-tier="Beta Duane">Beta Duane (Rihannsu)</button>
                  <button type="button" data-terminal-tier="Beta Litverse">Beta Litverse</button>
                  <button type="button" data-terminal-tier="IRLI / Fan">IRLI / CSDR</button>
                </div>
              </div>

              <div class="terminal-bay-lexicon-scroll space-y-6">
                <div id="terminal-lexicon-list" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"></div>

                <div class="pt-6 border-t border-[#5F5541]/50 space-y-4">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 class="font-mono text-xs uppercase tracking-widest text-[#C0A36A]">IMPERIAL COMMAND &amp; RANK HIERARCHY:</h3>
                      <p class="text-xs text-[#D8D5CA]/70 mt-0.5 font-sans">Command ladders across Galae'Rihan (Star Navy), Tal Shiar, and the Imperial Senate.</p>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5" id="terminal-rank-filters">
                      <button type="button" data-terminal-rank-cat="all">All Ranks</button>
                      <button type="button" data-terminal-rank-cat="galae">Galae Fleet</button>
                      <button type="button" data-terminal-rank-cat="talshiar">Tal Shiar</button>
                      <button type="button" data-terminal-rank-cat="senate">Senate</button>
                    </div>
                  </div>
                  <div id="terminal-rank-list" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"></div>
                </div>
              </div>
            </div>
          </section>
        </div>
      `;
    },

    populateRegistryBays(container, _state, data, bp) {
      const arch = data && (data.archives || (data.raw && data.raw.archives));
      if (!arch) return;

      // Active bay highlight + panel toggle
      container.querySelectorAll('[data-terminal-bay]').forEach(btn => {
        const bay = btn.getAttribute('data-terminal-bay');
        const sel = bay === ArchivesModel.activeBay;
        btn.className = sel
          ? 'w-full text-left px-4 py-3 rounded-lg font-mono text-xs uppercase tracking-widest bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow-[0_0_15px_rgba(192,163,106,0.25)] flex items-center justify-between gap-2'
          : 'w-full text-left px-4 py-3 rounded-lg font-mono text-xs uppercase tracking-widest bg-[#0B0D0A]/80 text-[#D8D5CA]/75 hover:text-[#C0A36A] border border-[#5F5541]/50 hover:border-[#906824] flex items-center justify-between gap-2 transition-all';
      });

      container.querySelectorAll('[data-bay-panel]').forEach(panel => {
        panel.classList.toggle('hidden', panel.getAttribute('data-bay-panel') !== ArchivesModel.activeBay);
      });

      // Bay 2: Galae Vessels
      const visibleVessels = (arch.vessels || []).filter(v =>
        window.RatarCodex.matchesContinuity(v.continuityLayers)
      );
      if (
        !ArchivesModel.activeVesselId ||
        !visibleVessels.some(v => v.id === ArchivesModel.activeVesselId)
      ) {
        ArchivesModel.activeVesselId = visibleVessels[0] ? visibleVessels[0].id : null;
      }

      const vesselListEl = container.querySelector('#terminal-vessel-list');
      const vesselDetailEl = container.querySelector('#terminal-vessel-detail');
      if (vesselListEl && vesselDetailEl) {
        vesselListEl.innerHTML =
          visibleVessels
            .map(v => {
              const sel = v.id === ArchivesModel.activeVesselId;
              return `
                <button
                  type="button"
                  id="vessel-${escapeHtml(v.id)}"
                  data-select-vessel="${escapeHtml(v.id)}"
                  class="w-full text-left p-3.5 rounded-lg border transition-all ${
                    sel
                      ? 'bg-[#142410] border-[#C0A36A] text-[#C0A36A] shadow'
                      : 'bg-[#0B0D0A]/80 border-[#5F5541]/50 text-[#D8D5CA]/85 hover:border-[#906824]'
                  }"
                >
                  <div class="font-display text-xs sm:text-sm font-bold uppercase tracking-wider">${escapeHtml(v.name)}</div>
                  <div class="font-mono text-[11px] text-[#D8D5CA]/65 mt-0.5">${escapeHtml(v.classType)} • ${escapeHtml(v.era)}</div>
                </button>`;
            })
            .join('') ||
          `<div class="p-4 font-mono text-xs text-[#C0A36A]/70">No vessels match the active Canon Mode.</div>`;

        const selectedVessel = visibleVessels.find(v => v.id === ArchivesModel.activeVesselId);
        if (selectedVessel) {
          vesselDetailEl.innerHTML = `
            <div class="space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#5F5541]/50 pb-3">
                <div>
                  <span class="font-mono text-xs uppercase tracking-widest text-[#4ADE80]">${escapeHtml(selectedVessel.badge)}</span>
                  <h3 class="font-display text-xl sm:text-2xl font-bold gold-gradient-text uppercase tracking-wider mt-0.5">${escapeHtml(selectedVessel.name)}</h3>
                </div>
                <span class="px-3 py-1 rounded bg-[#142410] border border-[#C0A36A] font-mono text-xs text-[#C0A36A]">${escapeHtml(selectedVessel.continuity)}</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                <div class="p-3 rounded bg-[#0B0D0A]/90 border border-[#5F5541]/50">
                  <div class="text-[#906824]">HULL CLASSIFICATION</div>
                  <div class="text-[#D8D5CA] mt-1">${escapeHtml(selectedVessel.classType)}</div>
                </div>
                <div class="p-3 rounded bg-[#0B0D0A]/90 border border-[#5F5541]/50">
                  <div class="text-[#906824]">OPERATIONAL ERA</div>
                  <div class="text-[#D8D5CA] mt-1">${escapeHtml(selectedVessel.era)}</div>
                </div>
                <div class="p-3 rounded bg-[#0B0D0A]/90 border border-[#5F5541]/50">
                  <div class="text-[#906824]">COMMAND AUTHORITY</div>
                  <div class="text-[#D8D5CA] mt-1">${escapeHtml(selectedVessel.commander)}</div>
                </div>
              </div>
              <div class="p-4 rounded-lg bg-[#0B0D0A]/80 border border-[#906824]/50 text-sm text-[#D8D5CA]/90 leading-relaxed">
                ${escapeHtml(selectedVessel.desc)}
              </div>
            </div>`;
        } else {
          vesselDetailEl.innerHTML = '';
        }
      }

      // Bay 3: Cultural Pillars
      const pillarTabsEl = container.querySelector('#terminal-pillar-tabs');
      const pillarBodyEl = container.querySelector('#terminal-pillar-body');
      if (pillarTabsEl && pillarBodyEl && arch.culturalPillars) {
        pillarTabsEl.innerHTML = arch.culturalPillars
          .map(p => {
            const sel = p.id === ArchivesModel.activePillarId;
            return `<button type="button" data-select-pillar="${p.id}" class="px-3 py-2 rounded-lg font-mono text-xs text-left border transition-all ${
              sel
                ? 'bg-[#142410] border-[#C0A36A] text-[#C0A36A]'
                : 'bg-[#0B0D0A]/80 border-[#5F5541]/50 text-[#D8D5CA]/80 hover:border-[#906824]'
            }">0${p.id}. ${escapeHtml(p.subject)}</button>`;
          })
          .join('');

        const activePillar =
          arch.culturalPillars.find(p => p.id === ArchivesModel.activePillarId) ||
          arch.culturalPillars[0];
        if (activePillar) {
          pillarBodyEl.innerHTML = `
            <div class="space-y-4">
              <div class="border-b border-[#5F5541]/50 pb-3">
                <div class="font-mono text-xs text-[#906824] uppercase tracking-widest">XENOSOCIOLOGICAL INQUIRY DIMENSION 0${activePillar.id}</div>
                <h3 class="font-display text-xl font-bold text-[#C0A36A] uppercase tracking-wider mt-1">${escapeHtml(activePillar.subject)}</h3>
                <p class="font-mono text-xs text-[#D8D5CA]/75 mt-1">${escapeHtml(activePillar.question)}</p>
              </div>
              <div class="p-3.5 rounded bg-[#142410]/60 border border-[#C0A36A]/50 text-xs sm:text-sm text-[#D8D5CA]">
                <strong class="text-[#C0A36A] font-mono uppercase">Executive Synthesis:</strong> ${escapeHtml(activePillar.shortSynthesis)}
              </div>
              <div class="space-y-3 text-xs sm:text-sm text-[#D8D5CA]/90 leading-relaxed">
                ${(activePillar.paragraphs || []).map(para => `<p>${escapeHtml(para)}</p>`).join('')}
              </div>
            </div>`;
        }
      }

      // Bay 4: Exodus Ships
      const exodusGridEl = container.querySelector('#terminal-exodus-grid');
      if (exodusGridEl && arch.exodusShips) {
        exodusGridEl.innerHTML = arch.exodusShips
          .map(ship => {
            const survived = ship.status === 'Survived';
            return `
              <div class="p-3.5 rounded-lg bg-[#0B0D0A]/85 border ${survived ? 'border-[#4ADE80]/50' : 'border-[#B97E69]/40'} flex flex-col justify-between">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-display text-sm font-bold text-[#D8D5CA] uppercase">${escapeHtml(ship.name)}</span>
                  <span class="px-2 py-0.5 rounded font-mono text-[10px] ${
                    survived ? 'bg-[#142410] text-[#4ADE80] border border-[#4ADE80]/60' : 'bg-[#0B0D0A] text-[#B97E69] border border-[#B97E69]/50'
                  }">${escapeHtml(ship.status.toUpperCase())}</span>
                </div>
                <div class="font-mono text-xs text-[#C0A36A] mt-1">Rihannsu: ${escapeHtml(ship.rihan)}</div>
                <p class="text-xs text-[#D8D5CA]/75 mt-2">${escapeHtml(ship.notes)}</p>
              </div>`;
          })
          .join('');
      }

      // Bay 5: Zhal Makh
      const zhalEl = container.querySelector('#terminal-zhal-steps');
      if (zhalEl && arch.zhalSteps) {
        zhalEl.innerHTML = arch.zhalSteps
          .map(
            s => `
            <div class="p-3.5 rounded-lg bg-[#0B0D0A]/85 border border-[#906824]/60 space-y-1">
              <div class="font-display text-xs sm:text-sm font-bold text-[#C0A36A] uppercase tracking-wider">${escapeHtml(s.name)}</div>
              <p class="text-xs text-[#D8D5CA]/85 leading-relaxed">${escapeHtml(s.desc)}</p>
            </div>`
          )
          .join('');
      }

      // Bay 6: Lexicon & Ranks
      this.renderRegistryLexiconAndRanks(container, arch, bp);

      // Bay 1: Vulcanoid Triad Radar Canvas
      if (ArchivesModel.activeBay === 'overview') {
        const chartCanvas = container.querySelector('#triad-radar-chart');
        if (chartCanvas) {
          this.drawTriadChart(chartCanvas);
        }
      }
    },

    renderRegistryLexiconAndRanks(container, arch, bp) {
      const lexEl = container.querySelector('#terminal-lexicon-list');
      const rankEl = container.querySelector('#terminal-rank-list');
      const lexCountEl = container.querySelector('#terminal-lexicon-count');
      const lexTotalBadge = container.querySelector('#terminal-lexicon-total-badge');
      const pillsContainer = container.querySelector('#terminal-lex-filter-pills');

      const allLexicon = ArchivesModel.getMasterLexicon(arch);
      if (lexTotalBadge && allLexicon.length > 0) {
        lexTotalBadge.textContent = `${allLexicon.length.toLocaleString()} Master Terms`;
      }

      // Sync Sort Mode Buttons
      const alphaSortBtn = container.querySelector('#terminal-lex-sort-alpha');
      const catSortBtn = container.querySelector('#terminal-lex-sort-category');
      if (alphaSortBtn) {
        alphaSortBtn.className =
          ArchivesModel.lexiconSortMode === 'alpha'
            ? 'terminal-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
            : 'terminal-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60';
      }
      if (catSortBtn) {
        catSortBtn.className =
          ArchivesModel.lexiconSortMode === 'category'
            ? 'terminal-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
            : 'terminal-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60';
      }

      container.querySelectorAll('#terminal-tier-filters [data-terminal-tier]').forEach(btn => {
        const tier = btn.getAttribute('data-terminal-tier');
        btn.className =
          tier === ArchivesModel.lexiconTierFilter
            ? 'px-2.5 py-1 rounded text-xs font-mono uppercase bg-[#142410] text-[#C0A36A] border border-[#C0A36A]'
            : 'px-2.5 py-1 rounded text-xs font-mono uppercase bg-[#0B0D0A] text-[#D8D5CA]/80 hover:text-[#C0A36A] border border-[#5F5541]/60';
      });

      container.querySelectorAll('#terminal-rank-filters [data-terminal-rank-cat]').forEach(btn => {
        const cat = btn.getAttribute('data-terminal-rank-cat');
        btn.className =
          cat === ArchivesModel.activeRankCategory
            ? 'px-2.5 py-1 rounded text-xs font-mono uppercase bg-[#142410] text-[#C0A36A] border border-[#C0A36A]'
            : 'px-2.5 py-1 rounded text-xs font-mono uppercase bg-[#0B0D0A] text-[#D8D5CA]/80 hover:text-[#C0A36A] border border-[#5F5541]/60';
      });

      if (lexEl && allLexicon.length > 0) {
        const q = (ArchivesModel.lexiconQuery || '').toLowerCase().trim();
        const tierFilter = ArchivesModel.lexiconTierFilter || 'all';

        const matchingWords = allLexicon.filter(l => {
          const tierStr = (l.tier || '').toLowerCase();
          if (tierFilter !== 'all' && !tierStr.includes(tierFilter.toLowerCase())) return false;
          if (!q) return true;
          return (
            (l.term || '').toLowerCase().includes(q) ||
            (l.translation || l.meaning || '').toLowerCase().includes(q) ||
            (l.pos || l.category || '').toLowerCase().includes(q) ||
            (l.source || l.context || '').toLowerCase().includes(q) ||
            tierStr.includes(q)
          );
        });

        function getCleanFirstLetter(term) {
          const clean = (term || '').replace(/^[']/, '').trim().toUpperCase();
          return clean.charAt(0) || '#';
        }

        function renderWordCard(item) {
          const term = item.term || '';
          const meaning = item.translation || item.meaning || '';
          const pos = item.pos || item.category || 'Word';
          const tier = item.tier || (item.context ? item.context.split('—')[0].trim() : 'Beta Duane');
          const source = item.source || item.context || '';
          const tierClass = tier.includes('Alpha')
            ? 'text-[#4ADE80] border-[#4ADE80]/60'
            : 'text-[#C0A36A] border-[#C0A36A]/60';

          return `
            <div class="chapter fact-card p-4 rounded-xl bg-[#0B0D0A]/85 border border-[#5F5541]/60 hover:border-[#C0A36A] transition-all flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-2 mb-1.5">
                  <span class="font-mono text-base sm:text-lg font-bold text-[#D8D5CA] tracking-wide">${escapeHtml(term)}</span>
                  <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-[#142410] text-[#C0A36A] border border-[#906824]/60 whitespace-nowrap">
                    ${escapeHtml(pos)}
                  </span>
                </div>
                <p class="text-xs sm:text-sm text-[#D8D5CA]/90 font-sans leading-relaxed">
                  “${escapeHtml(meaning)}”
                </p>
              </div>
              <div class="mt-3 pt-2.5 border-t border-[#5F5541]/40 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span class="px-1.5 py-0.5 rounded bg-[#0B0D0A] border ${tierClass}">${escapeHtml(tier)}</span>
                <span class="text-[#D8D5CA]/60 text-[10px]">${escapeHtml(source)}</span>
              </div>
            </div>
          `;
        }

        let wordsToDisplay = [];
        let activeFilterTitle = '';

        if (ArchivesModel.lexiconSortMode === 'alpha') {
          // Group by clean letter
          const letterMap = new Map();
          matchingWords.forEach(w => {
            const letter = getCleanFirstLetter(w.term);
            if (!letterMap.has(letter)) letterMap.set(letter, []);
            letterMap.get(letter).push(w);
          });

          const sortedLetters = [...letterMap.keys()].sort();

          if (pillsContainer) {
            pillsContainer.innerHTML = `
              <button
                type="button"
                data-terminal-lex-subfilter="all"
                class="px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-all ${
                  ArchivesModel.lexiconSubFilter === 'all'
                    ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                    : 'bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60'
                }"
              >
                ALL (${matchingWords.length})
              </button>
              ${sortedLetters
                .map(letter => {
                  const count = letterMap.get(letter).length;
                  const isAct = ArchivesModel.lexiconSubFilter === letter;
                  return `
                    <button
                      type="button"
                      data-terminal-lex-subfilter="${escapeHtml(letter)}"
                      class="px-2 py-1 rounded text-xs font-mono font-bold uppercase transition-all ${
                        isAct
                          ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                          : 'bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60'
                      }"
                    >
                      ${escapeHtml(letter)} (${count})
                    </button>
                  `;
                })
                .join('')}
            `;
          }

          if (ArchivesModel.lexiconSubFilter === 'all') {
            wordsToDisplay = [...matchingWords];
            activeFilterTitle = 'All Letters (Alphabetical)';
          } else {
            wordsToDisplay = letterMap.get(ArchivesModel.lexiconSubFilter) || [];
            activeFilterTitle = `Letter “${ArchivesModel.lexiconSubFilter}”`;
          }
          wordsToDisplay.sort((a, b) =>
            (a.term || '')
              .replace(/^[']/, '')
              .localeCompare((b.term || '').replace(/^[']/, ''), undefined, { sensitivity: 'base' })
          );
        } else {
          // Category mode
          const catMap = new Map();
          matchingWords.forEach(w => {
            const cat = w.pos || w.category || 'Other';
            if (!catMap.has(cat)) catMap.set(cat, []);
            catMap.get(cat).push(w);
          });

          const preferredCatOrder = [
            'Noun',
            'Verb',
            'Adjective',
            'Interjection',
            'Phrase / Idiom',
            'Prefix / Suffix'
          ];
          const allCats = [...catMap.keys()].sort((a, b) => {
            const idxA = preferredCatOrder.indexOf(a);
            const idxB = preferredCatOrder.indexOf(b);
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            if (idxA !== -1) return -1;
            if (idxB !== -1) return 1;
            return a.localeCompare(b);
          });

          if (pillsContainer) {
            pillsContainer.innerHTML = `
              <button
                type="button"
                data-terminal-lex-subfilter="all"
                class="px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-all ${
                  ArchivesModel.lexiconSubFilter === 'all'
                    ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                    : 'bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60'
                }"
              >
                ALL CATEGORIES (${matchingWords.length})
              </button>
              ${allCats
                .map(cat => {
                  const count = catMap.get(cat).length;
                  const isAct = ArchivesModel.lexiconSubFilter === cat;
                  return `
                    <button
                      type="button"
                      data-terminal-lex-subfilter="${escapeHtml(cat)}"
                      class="px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-all ${
                        isAct
                          ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                          : 'bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60'
                      }"
                    >
                      ${escapeHtml(cat)} (${count})
                    </button>
                  `;
                })
                .join('')}
            `;
          }

          if (ArchivesModel.lexiconSubFilter === 'all') {
            wordsToDisplay = [...matchingWords];
            wordsToDisplay.sort((a, b) => {
              const catA = a.pos || a.category || 'Other';
              const catB = b.pos || b.category || 'Other';
              const idxA = preferredCatOrder.indexOf(catA);
              const idxB = preferredCatOrder.indexOf(catB);
              if (idxA !== -1 && idxB !== -1 && idxA !== idxB) return idxA - idxB;
              if (idxA !== -1 && idxB === -1) return -1;
              if (idxA === -1 && idxB !== -1) return 1;
              const catComp = catA.localeCompare(catB);
              if (catComp !== 0) return catComp;
              return (a.term || '')
                .replace(/^[']/, '')
                .localeCompare((b.term || '').replace(/^[']/, ''), undefined, { sensitivity: 'base' });
            });
            activeFilterTitle = 'All Categories';
          } else {
            wordsToDisplay = catMap.get(ArchivesModel.lexiconSubFilter) || [];
            wordsToDisplay.sort((a, b) =>
              (a.term || '')
                .replace(/^[']/, '')
                .localeCompare((b.term || '').replace(/^[']/, ''), undefined, { sensitivity: 'base' })
            );
            activeFilterTitle = `Category: ${ArchivesModel.lexiconSubFilter}`;
          }
        }

        // Pagination calculation: 3 columns x 5 rows = 15 cards
        const PAGE_SIZE = 15;
        const totalPages = Math.max(1, Math.ceil(wordsToDisplay.length / PAGE_SIZE));
        if (ArchivesModel.lexiconCurrentPage > totalPages) ArchivesModel.lexiconCurrentPage = totalPages;
        if (ArchivesModel.lexiconCurrentPage < 1) ArchivesModel.lexiconCurrentPage = 1;

        const startIndex = (ArchivesModel.lexiconCurrentPage - 1) * PAGE_SIZE;
        const pageWords = wordsToDisplay.slice(startIndex, startIndex + PAGE_SIZE);

        if (lexCountEl) {
          lexCountEl.textContent = `${matchingWords.length} of ${allLexicon.length} terms`;
        }

        if (wordsToDisplay.length === 0) {
          lexEl.innerHTML = `<div class="col-span-full p-8 text-center text-[#D8D5CA]/60 font-mono text-xs bg-[#0B0D0A]/70 rounded-xl border border-[#5F5541]/50">No terms found matching current query or filter.</div>`;
        } else {
          lexEl.innerHTML = `
            <div class="col-span-full space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#906824]/50">
                <div class="flex items-center gap-2.5">
                  <span class="w-2.5 h-2.5 bg-[#C0A36A] inline-block rotate-45"></span>
                  <h4 class="font-display text-base font-bold text-[#C0A36A] uppercase tracking-wider">${escapeHtml(activeFilterTitle)}</h4>
                </div>
                <span class="font-mono text-xs text-[#D8D5CA]/70">
                  Displaying cards ${startIndex + 1}–${Math.min(startIndex + PAGE_SIZE, wordsToDisplay.length)} of ${wordsToDisplay.length}
                </span>
              </div>

              <!-- 3x5 Grid View -->
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                ${pageWords.map(renderWordCard).join('')}
              </div>

              <!-- Back & Forward Navigator Buttons Below Cards -->
              <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-[#5F5541]/60 bg-[#0B0D0A]/60 p-3.5 rounded-xl border border-[#5F5541]/50">
                <button
                  type="button"
                  id="terminal-lex-prev-btn"
                  class="w-full sm:w-auto px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                    ArchivesModel.lexiconCurrentPage <= 1
                      ? 'opacity-40 cursor-not-allowed bg-[#0B0D0A] text-[#D8D5CA]/40 border border-[#5F5541]/40'
                      : 'bg-[#142410] hover:bg-[#906824] text-[#C0A36A] hover:text-[#0B0D0A] border border-[#906824] shadow cursor-pointer'
                  }"
                  ${ArchivesModel.lexiconCurrentPage <= 1 ? 'disabled' : ''}
                  aria-label="Previous Page"
                >
                  ← Back
                </button>

                <div class="font-mono text-xs text-[#C0A36A] flex items-center gap-2 select-none">
                  <span>PAGE</span>
                  <strong class="text-sm font-bold text-[#D8D5CA] px-2.5 py-0.5 rounded bg-[#142410] border border-[#906824]/60">
                    ${ArchivesModel.lexiconCurrentPage}
                  </strong>
                  <span>OF</span>
                  <strong class="text-sm font-bold text-[#D8D5CA]">
                    ${totalPages}
                  </strong>
                  <span class="text-[#D8D5CA]/50 text-[11px] hidden md:inline ml-1">
                    (3×5 Grid • 15 Cards / Page)
                  </span>
                </div>

                <button
                  type="button"
                  id="terminal-lex-next-btn"
                  class="w-full sm:w-auto px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                    ArchivesModel.lexiconCurrentPage >= totalPages
                      ? 'opacity-40 cursor-not-allowed bg-[#0B0D0A] text-[#D8D5CA]/40 border border-[#5F5541]/40'
                      : 'bg-[#142410] hover:bg-[#906824] text-[#C0A36A] hover:text-[#0B0D0A] border border-[#906824] shadow cursor-pointer'
                  }"
                  ${ArchivesModel.lexiconCurrentPage >= totalPages ? 'disabled' : ''}
                  aria-label="Next Page"
                >
                  Forward →
                </button>
              </div>
            </div>
          `;

          const prevBtn = container.querySelector('#terminal-lex-prev-btn');
          const nextBtn = container.querySelector('#terminal-lex-next-btn');
          if (prevBtn && ArchivesModel.lexiconCurrentPage > 1) {
            prevBtn.addEventListener('click', () => {
              ArchivesModel.lexiconCurrentPage--;
              this.renderRegistryLexiconAndRanks(container, arch, bp);
              if (lexEl) lexEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
          }
          if (nextBtn && ArchivesModel.lexiconCurrentPage < totalPages) {
            nextBtn.addEventListener('click', () => {
              ArchivesModel.lexiconCurrentPage++;
              this.renderRegistryLexiconAndRanks(container, arch, bp);
              if (lexEl) lexEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
          }
        }

        // Bind Sub-filter pill clicks
        if (pillsContainer) {
          pillsContainer.querySelectorAll('[data-terminal-lex-subfilter]').forEach(pill => {
            pill.addEventListener('click', e => {
              ArchivesModel.lexiconSubFilter = e.currentTarget.getAttribute('data-terminal-lex-subfilter') || 'all';
              ArchivesModel.lexiconCurrentPage = 1;
              this.renderRegistryLexiconAndRanks(container, arch, bp);
            });
          });
        }
      }

      const hierarchyData = ArchivesModel.getMasterHierarchy();
      let allRanks = [];
      if (hierarchyData && hierarchyData.ranks) {
        const cat = ArchivesModel.activeRankCategory;
        if (cat === 'all' || cat === 'galae') {
          (hierarchyData.ranks.galae || []).forEach(r => allRanks.push({ ...r, category: "Galae'Rihan (Fleet)" }));
        }
        if (cat === 'all' || cat === 'talshiar') {
          (hierarchyData.ranks.talshiar || []).forEach(r => allRanks.push({ ...r, category: 'Tal Shiar Intelligence' }));
        }
        if (cat === 'all' || cat === 'senate') {
          (hierarchyData.ranks.senate || []).forEach(r => allRanks.push({ ...r, category: 'Imperial Senate' }));
        }
      } else if (arch.ranks) {
        allRanks = arch.ranks.map(r => ({
          rank: r.name,
          eq: r.equiv,
          role: r.desc,
          category: "Galae'Rihan (Fleet)",
          source: 'Naval Ladder'
        }));
      }

      if (rankEl && allRanks.length > 0) {
        rankEl.innerHTML = allRanks
          .map(
            r => `
            <div class="p-3.5 rounded-lg bg-[#0B0D0A]/85 border border-[#5F5541]/60 hover:border-[#906824] transition-all flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="font-display text-sm font-bold text-[#C0A36A] uppercase">${escapeHtml(r.rank || r.name)}</span>
                  <span class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#142410] text-[#4ADE80] border border-[#4ADE80]/40">${escapeHtml(r.category || 'Galae')}</span>
                </div>
                <div class="font-mono text-xs text-[#906824] mt-1">${escapeHtml(r.eq || r.equiv)}</div>
                <p class="text-xs text-[#D8D5CA]/80 mt-1.5 leading-relaxed">${escapeHtml(r.role || r.desc)}</p>
              </div>
              ${r.source ? `<div class="terminal-rank-source mt-2 pt-2 border-t border-[#5F5541]/40 font-mono text-[10px]">${escapeHtml(r.source)}</div>` : ''}
            </div>`
          )
          .join('');
      }
    },

    drawTriadChart(canvas) {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = Math.max(rect.width - 16, 360);
      canvas.height = Math.max(rect.height - 16, 260);
      const ctx = canvas.getContext('2d');
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 8;
      const radius = Math.min(cx, cy) - 46;

      const labels = [
        'Emotional Intensity',
        'Telepathic Expression',
        'State Counter-Intel',
        "Martial Honor (Mnhei'sahe)",
        'Pre-Sundering Continuity',
        'Singularity Mastery'
      ];
      const rihannsu = [0.95, 0.25, 0.98, 0.92, 0.94, 0.96];
      const vulcan = [0.2, 0.92, 0.45, 0.7, 0.35, 0.78];

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      [0.25, 0.5, 0.75, 1].forEach(level => {
        ctx.beginPath();
        labels.forEach((_, i) => {
          const angle = (Math.PI * 2 * i) / labels.length - Math.PI / 2;
          const x = cx + Math.cos(angle) * radius * level;
          const y = cy + Math.sin(angle) * radius * level;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.strokeStyle = 'rgba(192, 163, 106, 0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      ctx.font = '11px "Share Tech Mono", monospace';
      ctx.fillStyle = '#D8D5CA';
      labels.forEach((lbl, i) => {
        const angle = (Math.PI * 2 * i) / labels.length - Math.PI / 2;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x, y);
        ctx.strokeStyle = 'rgba(192, 163, 106, 0.25)';
        ctx.stroke();

        const lx = cx + Math.cos(angle) * (radius + 22);
        const ly = cy + Math.sin(angle) * (radius + 16);
        ctx.textAlign = Math.abs(Math.cos(angle)) < 0.2 ? 'center' : Math.cos(angle) > 0 ? 'left' : 'right';
        ctx.fillText(lbl, lx, ly);
      });

      const drawPoly = (vals, stroke, fill) => {
        ctx.beginPath();
        vals.forEach((v, i) => {
          const angle = (Math.PI * 2 * i) / labels.length - Math.PI / 2;
          const x = cx + Math.cos(angle) * radius * v;
          const y = cy + Math.sin(angle) * radius * v;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
      };

      drawPoly(vulcan, '#C0A36A', 'rgba(192, 163, 106, 0.16)');
      drawPoly(rihannsu, '#4ADE80', 'rgba(74, 222, 128, 0.22)');
    }
  };

  /* =========================================================================
     CONTROLLER: Route Lifecycle, Valdore Animation/Warp & Layer 4 ChRatar Bridge
     ========================================================================= */
  const ArchivesController = {
    meta: {
      label: 'D\'PATHAL\'DHENN CH\'RIHAN // TAL SHIAR & GALAE ARCHIVES (6 BAYS)',
      dividerTitle: 'D\'Pathal\'dhenn ch\'Rihan // Tal Shiar Archives',
      viewReadout: 'PATHALIR // TAL SHIAR ARCHIVES',
      navMatch: 'archives',
      eyebrow: 'DIRECTORY II — TAL SHIAR & GALAE SUBSPACE ARCHIVES',
      title: 'D\'Pathal\'dhenn<br/>ch\'Rihan',
      subtext:
        'TAL SHIAR &amp; Xenosociological Terminal of <span class="text-[#C0A36A] font-medium">D\'Swaet\'dhenn ch\'Rihan</span>. <em>Sem n\'hak kon</em> — Inspect Galae starship schematics, the 17 Exodus Arks (<em>Hwael</em>), Triad telemetry, <em>Zhal Makh</em>, and Trent Pehrson\'s <em>Picard</em>-era Rihan lexicon &mdash; or engage the animated <strong>Valdore Bird of Prey</strong> / <strong>Hnah\'n Terminal</strong> launcher to open the 55-body <strong>IRW ch\'Ratar UX Sub-Frame</strong>.',
      heroArt: 'default'
    },
    usesBezel: false,
    standaloneMode: false,
    _standaloneBound: false,
    slotEl: null,
    ctx: null,
    chratarInstance: null,
    pipWindow: null,
    pipInstance: null,
    popoutOverlayEl: null,
    popoutInstance: null,
    _openerPagehideBound: false,
    _animTimer: null,
    _warpTimer: null,
    _warpSeq: 0,
    _isWarping: false,

    getBasePath() {
      if (this.ctx && typeof this.ctx.basePath === 'string') return this.ctx.basePath;
      if (window.RatarCodex && typeof window.RatarCodex.basePath === 'string') {
        return window.RatarCodex.basePath;
      }
      return this.standaloneMode ? '../' : '';
    },

    canUseDocumentPiP() {
      if (this.ctx && this.ctx.isEmbedded) return false;
      try {
        if (window.self !== window.top) return false;
      } catch (err) {
        return false;
      }
      if (!window.isSecureContext) return false;
      const loc = window.location || {};
      const proto = String(loc.protocol || '').toLowerCase();
      const host = String(loc.hostname || '').toLowerCase();
      const supportedOrigin =
        proto === 'https:' ||
        (proto === 'http:' && (host === 'localhost' || host === '127.0.0.1' || host === '[::1]'));
      if (!supportedOrigin) return false;
      return Boolean(
        window.documentPictureInPicture &&
        typeof window.documentPictureInPicture.requestWindow === 'function'
      );
    },

    requestPiPWindowSync() {
      if (!this.canUseDocumentPiP()) return null;
      const ASPECT = 2752 / 1536;
      const availW = (window.screen && window.screen.availWidth) || window.innerWidth || 1280;
      const availH = (window.screen && window.screen.availHeight) || window.innerHeight || 800;
      const maxWinW = Math.max(480, Math.floor(availW * 0.78));
      const maxWinH = Math.max(340, Math.floor(availH * 0.78));
      const chromeX = 16;
      let estChromeY = 66;
      let maxStageW = Math.min(maxWinW - chromeX, Math.floor((maxWinH - estChromeY) * ASPECT));
      if (maxStageW < 780) {
        estChromeY = 92;
        maxStageW = Math.min(maxWinW - chromeX, Math.floor((maxWinH - estChromeY) * ASPECT));
      }
      const stageW = Math.max(460, maxStageW);
      const width = Math.min(maxWinW, Math.round(stageW + chromeX));
      const height = Math.min(maxWinH, Math.round(stageW / ASPECT) + estChromeY);
      try {
        return Promise.resolve(
          window.documentPictureInPicture.requestWindow({ width, height })
        );
      } catch (err) {
        return Promise.reject(err);
      }
    },

    closePiP(focusOpener) {
      if (this.pipInstance && typeof this.pipInstance.destroy === 'function') {
        try {
          this.pipInstance.destroy();
        } catch (err) { }
      }
      this.pipInstance = null;
      const win = this.pipWindow;
      this.pipWindow = null;
      if (win) {
        try {
          if (!win.closed && typeof win.close === 'function') {
            win.close();
          }
        } catch (err) { }
      }
      if (focusOpener && typeof window.focus === 'function') {
        try {
          window.focus();
        } catch (err) { }
      }
    },

    mountInPiP(pipWin) {
      if (!pipWin || !pipWin.document || !window.ChRatarUX) {
        return false;
      }
      this.closePopOutOverlay();
      this.closePiP(false);
      this.pipWindow = pipWin;

      const pipDoc = pipWin.document;
      const bp = this.getBasePath();
      const baseHref = window.location.href;
      const cssHref = new URL(bp + 'styles/chratar-ux.css', baseHref).href;
      const iconHref = new URL(
        bp + 'assets/images/MeasuresOfAccountabilityEmblem-cropped.jpeg',
        baseHref
      ).href;
      const assetBase = new URL(bp + 'assets/images/', baseHref).href;
      const archivesHref = new URL(
        bp + (this.standaloneMode ? 'archives/index.html' : 'index.html#archives'),
        baseHref
      ).href;
      const rihanBridgeHref = new URL(bp + 'archives/rihan-ux/index.html', baseHref).href;

      pipDoc.title = "ch'Ratar [01-55] UX // Shiar Sub-Frame";
      if (pipDoc.head) pipDoc.head.innerHTML = '';
      if (pipDoc.body) {
        pipDoc.body.innerHTML = '';
        pipDoc.body.className = 'chratar-pip-body';
      }

      const baseStyle = pipDoc.createElement('style');
      baseStyle.textContent =
        'html,body{box-sizing:border-box;margin:0;padding:0;width:100%;min-height:100vh;' +
        'background:radial-gradient(circle at 50% 35%,#142410 0%,#0B0D0A 48%,#000000 100%);' +
        'color:#D8D5CA;font-family:"Share Tech Mono",monospace;' +
        'display:flex;align-items:center;justify-content:center;overflow-y:auto;overflow-x:hidden;}' +
        'body.chratar-pip-body{padding:4px 8px 6px;}' +
        '.chratar-subframe-host.chratar-in-pip{width:100%;' +
        'max-width:min(100%,max(320px,calc((100vh - 68px) * 1.791667)));' +
        'margin:auto;padding:0;}';
      if (pipDoc.head) pipDoc.head.appendChild(baseStyle);

      const iconLink = pipDoc.createElement('link');
      iconLink.setAttribute('rel', 'icon');
      iconLink.setAttribute('type', 'image/jpeg');
      iconLink.setAttribute('href', iconHref);
      if (pipDoc.head) pipDoc.head.appendChild(iconLink);

      const mountEl = pipDoc.createElement('div');
      mountEl.id = 'chratar-subframe-mount';
      mountEl.className = 'chratar-subframe-host chratar-in-pip';
      mountEl.setAttribute('role', 'region');
      mountEl.setAttribute('aria-label', "ch'Ratar Interactive Console Sub-Frame (Bodies 01-55)");
      pipDoc.body.appendChild(mountEl);

      let mounted = false;
      let fallbackTimer = null;
      const doMount = () => {
        if (fallbackTimer !== null) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        if (mounted) return;
        if (this.pipWindow !== pipWin || pipWin.closed) return;
        mounted = true;
        this.pipInstance = window.ChRatarUX.mountSubframe(mountEl, {
          assetBase,
          archivesHref,
          rihanBridgeHref,
          archivesLabel: 'Close ✕',
          archivesTitle: 'Close Floating ch’Ratar Window',
          popoutMode: 'pip',
          allowFullscreen: false,
          embedded: false,
          fitViewport: true,
          fitPadX: 16,
          fitPadY: 10,
          soundWin: pipWin,
          onOpenArchives: () => {
            this.closePiP(true);
          }
        });
      };

      const cssLink = pipDoc.createElement('link');
      cssLink.setAttribute('rel', 'stylesheet');
      cssLink.addEventListener('load', doMount, { once: true });
      cssLink.addEventListener('error', doMount, { once: true });
      cssLink.setAttribute('href', cssHref);
      if (pipDoc.head) pipDoc.head.appendChild(cssLink);

      if (cssLink.sheet) {
        doMount();
      } else {
        fallbackTimer = window.setTimeout(doMount, 180);
      }

      if (typeof pipWin.addEventListener === 'function') {
        pipWin.addEventListener(
          'pagehide',
          () => {
            if (this.pipWindow === pipWin) {
              this.closePiP(false);
            }
          },
          { once: true }
        );
      }

      if (!this._openerPagehideBound) {
        this._openerPagehideBound = true;
        window.addEventListener('pagehide', () => {
          this.closePiP(false);
        });
      }

      return true;
    },

    closePopOutOverlay() {
      const overlay = this.popoutOverlayEl;
      const fsEl = document.fullscreenElement;
      if (
        fsEl &&
        ((overlay && (fsEl === overlay || overlay.contains(fsEl))) ||
          (fsEl === document.documentElement &&
            document.body.classList.contains('chratar-fullscreen-active'))) &&
        typeof document.exitFullscreen === 'function'
      ) {
        try {
          Promise.resolve(document.exitFullscreen()).catch(() => {});
        } catch (err) { }
      }
      if (this.popoutInstance && typeof this.popoutInstance.destroy === 'function') {
        try {
          this.popoutInstance.destroy();
        } catch (err) { }
      }
      this.popoutInstance = null;
      if (overlay && overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
      this.popoutOverlayEl = null;
      document.body.classList.remove('chratar-popout-active', 'chratar-fullscreen-active');
    },

    openPopOutOverlay() {
      if (!window.ChRatarUX) return false;
      this.closePopOutOverlay();

      const bp = this.getBasePath();
      const overlay = document.createElement('div');
      overlay.id = 'chratar-popout-overlay';
      overlay.className = 'chratar-popout-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', "ch'Ratar [01-55] Chromeless Pop-Out Console");

      const mount = document.createElement('div');
      mount.id = 'chratar-popout-mount';
      mount.className = 'chratar-subframe-host chratar-in-popout';
      overlay.appendChild(mount);

      document.body.appendChild(overlay);
      document.body.classList.add('chratar-popout-active');
      this.popoutOverlayEl = overlay;

      this.popoutInstance = window.ChRatarUX.mountSubframe(mount, {
        assetBase: bp + 'assets/images/',
        archivesHref: bp + (this.standaloneMode ? 'archives/index.html' : 'index.html#archives'),
        rihanBridgeHref: bp + 'archives/rihan-ux/index.html',
        archivesLabel: 'Close ✕',
        archivesTitle: 'Close Pop-Out Console & Return to Archives',
        popoutMode: 'overlay',
        allowFullscreen: true,
        embedded: false,
        fitViewport: true,
        fitPadX: 20,
        fitPadY: 10,
        fullscreenTarget: () =>
          document.getElementById('parallax-stage') ? document.documentElement : overlay,
        onOpenArchives: () => {
          this.closePopOutOverlay();
        }
      });

      const focusBtn =
        mount.querySelector('#btn-toggle-fullscreen') || mount.querySelector('.chratar-ctrl-btn');
      if (focusBtn && typeof focusBtn.focus === 'function') {
        focusBtn.focus();
      }
      return true;
    },

    launchPopOutFromInline() {
      if (this.pipWindow && !this.pipWindow.closed) {
        if (typeof this.pipWindow.focus === 'function') {
          try {
            this.pipWindow.focus();
          } catch (err) { }
        }
        return;
      }
      const pipPromise = window.ChRatarUX ? this.requestPiPWindowSync() : null;
      if (!pipPromise) {
        if (!this.standaloneMode) this.returnToRegistry(true);
        this.openPopOutOverlay();
        return;
      }
      pipPromise.then(
        pipWin => {
          if (this.mountInPiP(pipWin)) {
            if (!this.standaloneMode) this.returnToRegistry(true);
          } else {
            if (!this.standaloneMode) this.returnToRegistry(true);
            this.openPopOutOverlay();
          }
        },
        () => {
          if (!this.standaloneMode) this.returnToRegistry(true);
          this.openPopOutOverlay();
        }
      );
    },

    syncShellMeta() {
      if (
        this.standaloneMode ||
        !window.RatarCodex ||
        typeof window.RatarCodex.refreshActiveMeta !== 'function'
      ) {
        return;
      }
      if (ArchivesModel.viewMode === 'chratar') {
        window.RatarCodex.refreshActiveMeta({
          label: 'QLAM LU WATH SHIAR RIHANNSU // CH’RATAR BRIDGE CONSOLE (IN-FRAME)',
          dividerTitle: 'QLAM LU WATH SHIAR RIHANNSU // CH’RATAR [01–55]',
          viewReadout: 'CH’RATAR BRIDGE SUB-FRAME [01–55]'
        });
      } else {
        window.RatarCodex.refreshActiveMeta({
          label: this.meta.label,
          dividerTitle: this.meta.dividerTitle,
          viewReadout: this.meta.viewReadout
        });
      }
    },

    startValdoreAnimation() {
      this.stopValdoreAnimation();
      if (!this.slotEl) return;
      const svg = this.slotEl.querySelector('#valdore-anim-svg');
      if (!svg) return;

      const keyframes = VALDORE_ANIM_KEYFRAMES;
      const frameMs = 1000 / 12;
      let idx = 0;

      const applyKeyframe = k => {
        const curSvg = this.slotEl && this.slotEl.querySelector('#valdore-anim-svg');
        if (!curSvg || !k) return;
        curSvg.setAttribute('data-va', String(k[1]));
        curSvg.setAttribute('data-vb', String(k[2]));
        curSvg.setAttribute('data-vc', String(k[3]));
        curSvg.setAttribute('data-vd', String(k[4]));
      };

      const scheduleNext = () => {
        const cur = keyframes[idx];
        const nextIdx = (idx + 1) % keyframes.length;
        const deltaFrames = nextIdx === 0 ? 160 - cur[0] : keyframes[nextIdx][0] - cur[0];
        const delayMs = Math.max(40, Math.round(deltaFrames * frameMs));
        this._animTimer = window.setTimeout(() => {
          if (!this.slotEl || (!this.standaloneMode && ArchivesModel.viewMode !== 'registry')) {
            this._animTimer = null;
            return;
          }
          const liveSvg = this.slotEl.querySelector('#valdore-anim-svg');
          if (!liveSvg) {
            this._animTimer = null;
            return;
          }
          idx = nextIdx;
          applyKeyframe(keyframes[idx]);
          scheduleNext();
        }, delayMs);
      };

      applyKeyframe(keyframes[0]);
      scheduleNext();
    },

    stopValdoreAnimation() {
      if (this._animTimer !== null) {
        window.clearTimeout(this._animTimer);
        this._animTimer = null;
      }
    },

    clearWarpTimer() {
      this._warpSeq += 1;
      if (this._warpTimer !== null) {
        window.clearTimeout(this._warpTimer);
        this._warpTimer = null;
      }
      this._isWarping = false;
      if (this.slotEl) {
        const widget = this.slotEl.querySelector('#valdore-terminal-widget');
        if (widget) widget.classList.remove('is-warping');
      }
    },

    launchTerminalWithWarp() {
      if (!this.slotEl) return;

      if (this.pipWindow && !this.pipWindow.closed) {
        if (typeof this.pipWindow.focus === 'function') {
          try {
            this.pipWindow.focus();
          } catch (err) { }
        }
        return;
      }

      if (this.popoutOverlayEl) {
        this.closePopOutOverlay();
        return;
      }

      if (this._isWarping) return;
      this._isWarping = true;
      const warpSeq = ++this._warpSeq;

      const widget = this.slotEl.querySelector('#valdore-terminal-widget');
      if (widget) {
        widget.classList.remove('is-warping');
        void widget.offsetWidth;
        widget.classList.add('is-warping');
      }

      const reduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const delayMs = reduced ? 150 : 680;
      const standaloneHref =
        (widget && widget.getAttribute('data-standalone-href')) || 'index2.html';

      // Document Picture-in-Picture requires synchronous user activation during click
      const pipPromise = window.ChRatarUX ? this.requestPiPWindowSync() : null;
      let pipResolved = false;
      let pipFailed = !pipPromise;
      let warpDone = false;

      const finishOverlayFallback = () => {
        if (warpSeq !== this._warpSeq || !warpDone || pipResolved || !pipFailed || !this.slotEl) {
          return;
        }
        if (widget) widget.classList.remove('is-warping');
        if (this.openPopOutOverlay()) return;

        if (this.standaloneMode) {
          window.location.href = standaloneHref;
          return;
        }
        ArchivesModel.viewMode = 'chratar';
        this.renderCurrentMode(
          window.RatarCodex.getState(),
          window.RatarCodex.getActiveData()
        );
      };

      if (pipPromise) {
        pipPromise.then(
          pipWin => {
            if (warpSeq !== this._warpSeq || !this.slotEl) {
              try {
                if (pipWin && !pipWin.closed && typeof pipWin.close === 'function') {
                  pipWin.close();
                }
              } catch (err) { }
              return;
            }
            if (this.mountInPiP(pipWin)) {
              pipResolved = true;
            } else {
              pipFailed = true;
              finishOverlayFallback();
            }
          },
          () => {
            pipFailed = true;
            finishOverlayFallback();
          }
        );
      }

      this._warpTimer = window.setTimeout(() => {
        this._warpTimer = null;
        this._isWarping = false;
        warpDone = true;
        if (widget) widget.classList.remove('is-warping');
        if (!pipResolved && pipFailed) {
          finishOverlayFallback();
        }
      }, delayMs);
    },

    returnToRegistry(updateHistory) {
      if (ArchivesModel.viewMode === 'registry') return;
      ArchivesModel.viewMode = 'registry';
      this.renderCurrentMode(
        window.RatarCodex.getState(),
        window.RatarCodex.getActiveData()
      );
      if (updateHistory && !this.standaloneMode && !(this.ctx && this.ctx.isEmbedded)) {
        try {
          if (/^#chratar/i.test(window.location.hash)) {
            window.history.pushState({ codexView: 'archives' }, '', '#archives');
          }
        } catch (e) { }
      }
    },

    mount(slots, ctx) {
      if (!slots || !slots.unboxed) return;
      this.standaloneMode = false;
      this.stopValdoreAnimation();
      this.clearWarpTimer();
      this.slotEl = slots.unboxed;
      this.ctx = ctx;
      document.body.classList.add('terminal-scanlines');

      if (typeof ctx.target === 'string' && ctx.target.startsWith('vessel-')) {
        ArchivesModel.viewMode = 'registry';
        ArchivesModel.activeBay = 'galae';
        ArchivesModel.activeVesselId = ctx.target.replace(/^vessel-/, '');
      } else if (typeof ctx.target === 'string' && ctx.target.startsWith('bay-')) {
        ArchivesModel.viewMode = 'registry';
        ArchivesModel.activeBay = ctx.target.replace(/^bay-/, '') || 'overview';
      } else if (
        ctx.target === 'chratar' ||
        (typeof ctx.target === 'string' && ctx.target.startsWith('chratar-'))
      ) {
        ArchivesModel.viewMode = 'chratar';
      } else {
        ArchivesModel.viewMode = 'registry';
      }

      this.renderCurrentMode(ctx.state, ctx.data);
      if (
        typeof ctx.target === 'string' &&
        ctx.target.startsWith('chratar-body-') &&
        this.chratarInstance &&
        typeof this.chratarInstance.selectBody === 'function'
      ) {
        const num = parseInt(ctx.target.replace('chratar-body-', ''), 10);
        if (!Number.isNaN(num)) this.chratarInstance.selectBody(num);
      }
    },

    onReenter(ctx) {
      this.closePopOutOverlay();
      if (ArchivesModel.viewMode !== 'registry') {
        this.returnToRegistry(false);
      }
      if (!(ctx && ctx.preserveScroll) && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },

    destroyChRatar() {
      if (this.chratarInstance && typeof this.chratarInstance.destroy === 'function') {
        this.chratarInstance.destroy();
      }
      this.chratarInstance = null;
      document.body.classList.remove('chratar-shell-integrated');
    },

    renderCurrentMode(state, data) {
      if (!this.slotEl || !this.ctx) return;

      this.stopValdoreAnimation();
      this.clearWarpTimer();
      this.destroyChRatar();

      const isChRatar = ArchivesModel.viewMode === 'chratar';
      document.body.classList.toggle('chratar-shell-integrated', isChRatar);
      this.syncShellMeta();

      ArchivesView.renderFrame(this.slotEl, this.ctx, state, data);
      this.bindModeEvents();

      if (isChRatar) {
        const subMount = this.slotEl.querySelector('#chratar-subframe-mount');
        if (subMount && window.ChRatarUX) {
          const allowChromeFeatures = !(this.ctx && this.ctx.isEmbedded);
          this.chratarInstance = window.ChRatarUX.mountSubframe(subMount, {
            assetBase: (this.ctx.basePath || '') + 'assets/images/',
            archivesHref: (this.ctx.basePath || '') + 'index.html#archives',
            rihanBridgeHref: (this.ctx.basePath || '') + 'archives/rihan-ux/index.html',
            archivesLabel: 'Archives ▸',
            allowFullscreen: allowChromeFeatures,
            onPopOut: allowChromeFeatures ? () => this.launchPopOutFromInline() : null,
            onOpenArchives: () => {
              this.returnToRegistry(true);
            }
          });
        }
      } else {
        this.startValdoreAnimation();
      }
    },

    bindModeEvents() {
      if (!this.slotEl) return;

      this.slotEl.querySelectorAll('[data-archives-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextMode = btn.getAttribute('data-archives-mode');
          if (!nextMode || ArchivesModel.viewMode === nextMode) return;
          if (nextMode === 'registry') {
            this.returnToRegistry(true);
            return;
          }
          ArchivesModel.viewMode = nextMode;
          this.renderCurrentMode(
            window.RatarCodex.getState(),
            window.RatarCodex.getActiveData()
          );
        });
      });

      if (ArchivesModel.viewMode !== 'registry') return;

      this.slotEl.querySelectorAll('[data-launch-terminal]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.launchTerminalWithWarp();
        });
      });

      this.slotEl.querySelectorAll('[data-terminal-bay]').forEach(btn => {
        btn.addEventListener('click', () => {
          ArchivesModel.activeBay = btn.getAttribute('data-terminal-bay');
          this.refreshRegistry();
        });
      });

      const lexSearch = this.slotEl.querySelector('#terminal-lexicon-search');
      if (lexSearch) {
        lexSearch.addEventListener('input', e => {
          ArchivesModel.lexiconQuery = e.target.value;
          ArchivesModel.lexiconCurrentPage = 1;
          const applyFilter = curData => {
            const arch = curData && (curData.archives || (curData.raw && curData.raw.archives));
            if (arch && this.slotEl) {
              ArchivesView.renderRegistryLexiconAndRanks(
                this.slotEl,
                arch,
                (this.ctx && this.ctx.basePath) || ''
              );
            }
          };
          const syncData = window.RatarCodex.getActiveData();
          if (syncData) applyFilter(syncData);
          else window.RatarCodex.loadData().then(applyFilter);
        });
      }

      const lexAlphaBtn = this.slotEl.querySelector('#terminal-lex-sort-alpha');
      const lexCatBtn = this.slotEl.querySelector('#terminal-lex-sort-category');
      if (lexAlphaBtn) {
        lexAlphaBtn.addEventListener('click', () => {
          ArchivesModel.lexiconSortMode = 'alpha';
          ArchivesModel.lexiconSubFilter = 'all';
          ArchivesModel.lexiconCurrentPage = 1;
          this.refreshRegistry();
        });
      }
      if (lexCatBtn) {
        lexCatBtn.addEventListener('click', () => {
          ArchivesModel.lexiconSortMode = 'category';
          ArchivesModel.lexiconSubFilter = 'all';
          ArchivesModel.lexiconCurrentPage = 1;
          this.refreshRegistry();
        });
      }

      this.slotEl.querySelectorAll('[data-terminal-tier]').forEach(btn => {
        btn.addEventListener('click', () => {
          ArchivesModel.lexiconTierFilter = btn.getAttribute('data-terminal-tier') || 'all';
          this.refreshRegistry();
        });
      });

      this.slotEl.querySelectorAll('[data-terminal-rank-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          ArchivesModel.activeRankCategory = btn.getAttribute('data-terminal-rank-cat') || 'all';
          this.refreshRegistry();
        });
      });

      this.bindRegistryDynamicClicks();
    },

    bindRegistryDynamicClicks() {
      if (!this.slotEl) return;
      this.slotEl.querySelectorAll('[data-select-vessel]').forEach(b => {
        b.addEventListener('click', () => {
          ArchivesModel.activeVesselId = b.getAttribute('data-select-vessel');
          this.refreshRegistry();
        });
      });
      this.slotEl.querySelectorAll('[data-select-pillar]').forEach(b => {
        b.addEventListener('click', () => {
          ArchivesModel.activePillarId = parseInt(b.getAttribute('data-select-pillar'), 10);
          this.refreshRegistry();
        });
      });
    },

    refreshRegistry() {
      if (!this.slotEl || ArchivesModel.viewMode !== 'registry') return;
      const applyRender = data => {
        if (!data || !this.slotEl || ArchivesModel.viewMode !== 'registry') return;
        const state = window.RatarCodex.getState();
        ArchivesView.populateRegistryBays(
          this.slotEl,
          state,
          data,
          (this.ctx && this.ctx.basePath) || ''
        );
        this.bindRegistryDynamicClicks();
      };
      const data = window.RatarCodex.getActiveData();
      if (data) applyRender(data);
      else window.RatarCodex.loadData().then(applyRender);
    },

    applyStandaloneTarget(targetStr) {
      if (typeof targetStr !== 'string' || !targetStr) return false;
      const clean = targetStr.replace(/^#/, '');
      if (clean.startsWith('vessel-')) {
        ArchivesModel.viewMode = 'registry';
        ArchivesModel.activeBay = 'galae';
        ArchivesModel.activeVesselId = clean.replace(/^vessel-/, '');
        this.refreshRegistry();
        return true;
      }
      if (clean.startsWith('bay-')) {
        ArchivesModel.viewMode = 'registry';
        ArchivesModel.activeBay = clean.replace(/^bay-/, '') || 'overview';
        this.refreshRegistry();
        return true;
      }
      if (['overview', 'galae', 'xenosociology', 'exodus', 'orders', 'lexicon'].includes(clean)) {
        ArchivesModel.viewMode = 'registry';
        ArchivesModel.activeBay = clean;
        this.refreshRegistry();
        return true;
      }
      return false;
    },

    handleStandaloneTarget(targetId) {
      if (!this.standaloneMode || !this.slotEl) return false;
      this.closePopOutOverlay();
      const handled = this.applyStandaloneTarget(targetId);
      if (handled && typeof targetId === 'string' && targetId.startsWith('vessel-')) {
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 60);
      }
      return handled;
    },

    mountStandalone(terminalRoot) {
      if (!terminalRoot || !window.RatarCodex) return;
      this.standaloneMode = true;
      this.slotEl = terminalRoot;
      this.ctx = { basePath: window.RatarCodex.basePath || '../' };
      ArchivesModel.viewMode = 'registry';

      const initialHash = window.location.hash.replace(/^#/, '');
      if (initialHash) {
        this.applyStandaloneTarget(initialHash);
      }

      if (!this._standaloneBound) {
        this._standaloneBound = true;
        this.bindModeEvents();
        this.startValdoreAnimation();
        window.addEventListener('hashchange', () => {
          if (this.standaloneMode && this.slotEl) {
            this.applyStandaloneTarget(window.location.hash.replace(/^#/, ''));
          }
        });
        window.RatarCodex.subscribe((state, data) => {
          if (this.standaloneMode) {
            this.onContinuityChange(state, data);
          }
        });
      } else {
        this.refreshRegistry();
      }
    },

    onContinuityChange(state, data) {
      if (!this.slotEl) return;
      const readout = this.slotEl.querySelector('[data-canon-status-readout]');
      if (readout) readout.textContent = ArchivesView.formatStateBanner(state);
      if (ArchivesModel.viewMode === 'registry' && data) {
        ArchivesView.populateRegistryBays(this.slotEl, state, data, (this.ctx && this.ctx.basePath) || '');
        this.bindRegistryDynamicClicks();
      }
    },

    unmount() {
      this.stopValdoreAnimation();
      this.clearWarpTimer();
      this.closePopOutOverlay();
      this.destroyChRatar();
      document.body.classList.remove('terminal-scanlines');
      this.slotEl = null;
      this.ctx = null;
    },

    matchesTarget(hash) {
      if (typeof hash !== 'string') return false;
      return (
        hash === 'chratar' ||
        hash === 'registry' ||
        hash.startsWith('vessel-') ||
        hash.startsWith('chratar-') ||
        hash.startsWith('bay-')
      );
    },

    navigateTo(hash) {
      if (typeof hash !== 'string') return;
      if (hash.startsWith('vessel-')) {
        const vesselId = hash.replace(/^vessel-/, '');
        const needsModeRender = ArchivesModel.viewMode !== 'registry';
        ArchivesModel.viewMode = 'registry';
        ArchivesModel.activeBay = 'galae';
        ArchivesModel.activeVesselId = vesselId;
        if (needsModeRender) {
          this.renderCurrentMode(
            window.RatarCodex.getState(),
            window.RatarCodex.getActiveData()
          );
        } else {
          this.refreshRegistry();
        }
        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 60);
      } else if (hash.startsWith('bay-')) {
        const nextBay = hash.replace(/^bay-/, '') || 'overview';
        const needsModeRender = ArchivesModel.viewMode !== 'registry';
        ArchivesModel.viewMode = 'registry';
        ArchivesModel.activeBay = nextBay;
        if (needsModeRender) {
          this.renderCurrentMode(
            window.RatarCodex.getState(),
            window.RatarCodex.getActiveData()
          );
        } else {
          this.refreshRegistry();
        }
      } else if (hash === 'chratar' || hash.startsWith('chratar-')) {
        if (ArchivesModel.viewMode !== 'chratar') {
          ArchivesModel.viewMode = 'chratar';
          this.renderCurrentMode(
            window.RatarCodex.getState(),
            window.RatarCodex.getActiveData()
          );
        }
        if (
          hash.startsWith('chratar-body-') &&
          this.chratarInstance &&
          typeof this.chratarInstance.selectBody === 'function'
        ) {
          const num = parseInt(hash.replace('chratar-body-', ''), 10);
          if (!Number.isNaN(num)) this.chratarInstance.selectBody(num);
        }
      } else if (hash === 'registry') {
        this.returnToRegistry(false);
      }
    }
  };

  if (window.RatarCodex && typeof window.RatarCodex.registerModule === 'function') {
    window.RatarCodex.registerModule('archives', ArchivesController);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const terminalRoot = document.getElementById('warbird-terminal-root');
    if (
      terminalRoot &&
      !document.getElementById('codex-shell-app') &&
      !document.getElementById('directory-frame-view') &&
      window.RatarCodex
    ) {
      ArchivesController.mountStandalone(terminalRoot);
    }
  });
})(window, document);
