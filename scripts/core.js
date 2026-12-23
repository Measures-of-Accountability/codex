/**
 * The Rihannsu Codex — Outer Shell Frame (Layer 1) & Dynamic Canon Mode Engine (Layer 2)
 *
 * Layer 1 (Shell Frame):
 *   - Telemetry strip, sticky navigation header, responsive sidebar drawer
 *   - Hero banner & metadata binding for the active route module
 *   - Control deck frame, generic module-agnostic viewport slots (#portal-directory,
 *     #directory-frame-view: #shell-frame-aux-top / #shell-frame-unboxed /
 *     #shell-frame-bezel / #shell-frame-aux-bottom), footer, global search modal
 *   - Parallax backdrop & emerald/gold particle canvas + HUD Vista toggle
 *   - Zero-flicker single-page Module Router (RatarCodex.registerModule)
 *
 * Layer 2 (Dynamic Canon Engine & Outer-Frame Overlay):
 *   - On-demand continuity composition (alpha | beta | combined + moa trilogy layer)
 *   - Lazy layer caching & live corpus telemetry counts
 *   - Dynamic outer-frame Canon Overlay (#canon-mode-overlay) mounted onto
 *     #continuity-control-deck ONLY when a specific canon mode is enabled
 */
(function (window, document) {
  'use strict';

  const STORAGE_KEY = 'ratar_canon_state_v1';

  // Subdomain & root clean-address router -> https://lore.withem.co/<route>
  const SUBDOMAIN_REDIRECT_MAP = {
    'ratar.withem.co': 'https://lore.withem.co/ratar',
    'compendium.withem.co': 'https://lore.withem.co/compendium',
    'archives.withem.co': 'https://lore.withem.co/archives',
    'people.withem.co': 'https://lore.withem.co/people',
    'timeline.withem.co': 'https://lore.withem.co/chronicles#timeline',
    'lexicon.withem.co': 'https://lore.withem.co/lexicon'
  };

  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase();
    const proto = window.location.protocol;
    if (SUBDOMAIN_REDIRECT_MAP[host]) {
      window.location.replace(
        SUBDOMAIN_REDIRECT_MAP[host] + window.location.search + window.location.hash
      );
    } else if (proto === 'http:' || proto === 'https:') {
      if (
        host === 'lore.withem.co' &&
        (window.location.pathname === '/' || window.location.pathname === '/index.html')
      ) {
        window.history.replaceState(
          null,
          '',
          '/ratar' + window.location.search + window.location.hash
        );
      } else if (window.location.pathname.endsWith('/index.html')) {
        const cleanPath = window.location.pathname.replace(/\/index\.html$/, '/') || '/';
        window.history.replaceState(
          null,
          '',
          cleanPath + window.location.search + window.location.hash
        );
      }
    }
  }

  // Detect base path relative to root ('' for /index.html, '../' for subpages)
  const isSubpage = /\/(ratar|compendium|archives|chronicles|timeline|people|trilogy|lexicon)(\/|$)/i.test(
    window.location.pathname
  );
  const BASE_PATH = isSubpage ? '../' : '';
  const isEmbeddedSubframe =
    window.self !== window.top || /[?&](embed|subframe)=1/i.test(window.location.search);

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
     LAYER 2 MODEL: CANON STATE & DYNAMIC CONTINUITY SLICE ENGINE
     ========================================================================= */
  const CanonModel = {
    state: {
      historicalMode: 'combined',
      trilogyMode: false,
      spoilerGuard: 'all'
    },
    rawData: null,
    dataPromise: null,
    layerCache: null,
    activeSnapshot: null,
    listeners: new Set(),

    initFromEnvironment() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (['alpha', 'beta', 'combined'].includes(parsed.historicalMode)) {
            this.state.historicalMode = parsed.historicalMode;
          }
          this.state.trilogyMode = Boolean(parsed.trilogyMode);
          if (['all', 'Book I', 'Book II', 'Book III'].includes(parsed.spoilerGuard)) {
            this.state.spoilerGuard = parsed.spoilerGuard;
          }
        }
      } catch (e) { }

      const params = new URLSearchParams(window.location.search);
      const qCanon = params.get('canon');
      if (qCanon && ['alpha', 'beta', 'combined'].includes(qCanon)) {
        this.state.historicalMode = qCanon;
      }
      if (params.get('trilogy') === '1' || params.get('trilogy') === 'true') {
        this.state.trilogyMode = true;
      }
      const qBook = params.get('book');
      if (qBook && ['all', 'Book I', 'Book II', 'Book III'].includes(qBook)) {
        this.state.spoilerGuard = qBook;
      }
    },

    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) { }
    },

    getState() {
      return { ...this.state };
    },

    isOverlayEnabled() {
      return this.state.historicalMode !== 'combined' || Boolean(this.state.trilogyMode);
    },

    matchesBookGuard(bookNum, book) {
      const guard = this.state.spoilerGuard || 'all';
      if (guard === 'all' || (!bookNum && !book)) return true;
      const num = bookNum || (book === 'Book I' ? 1 : book === 'Book II' ? 2 : 3);
      if (guard === 'Book I') return num <= 1;
      if (guard === 'Book II') return num <= 2;
      if (guard === 'Book III') return (book || '') === 'Book III' || num === 3;
      return true;
    },

    matchesContinuity(layers, bookNum, book) {
      if (!Array.isArray(layers) || layers.length === 0) return true;
      const isMoaOnly = layers.length === 1 && layers[0] === 'moa';
      if (isMoaOnly) {
        return this.state.trilogyMode && this.matchesBookGuard(bookNum, book);
      }

      let matchesHistorical = false;
      if (this.state.historicalMode === 'combined') {
        matchesHistorical = layers.includes('alpha') || layers.includes('beta');
      } else if (this.state.historicalMode === 'alpha') {
        matchesHistorical = layers.includes('alpha');
      } else if (this.state.historicalMode === 'beta') {
        matchesHistorical = layers.includes('beta');
      }

      if (matchesHistorical) return true;
      if (this.state.trilogyMode && layers.includes('moa') && this.matchesBookGuard(bookNum, book)) {
        return true;
      }
      return false;
    },

    buildLayerIndex(data) {
      if (!data) return null;
      const partition = (items, layerKeyFn) => {
        const buckets = { alpha: [], beta: [], moa: [], shared: [] };
        (items || []).forEach(item => {
          const layers = layerKeyFn(item) || [];
          if (!layers.length) {
            buckets.shared.push(item);
            return;
          }
          if (layers.includes('alpha')) buckets.alpha.push(item);
          if (layers.includes('beta')) buckets.beta.push(item);
          if (layers.includes('moa')) buckets.moa.push(item);
        });
        return buckets;
      };

      return {
        compendium: partition(data.compendium, c => c.continuity),
        timeline: partition(data.timeline, t => t.continuity),
        people: partition(data.people, p => p.continuity),
        rhadaiMatrix: partition(data.rhadaiMatrix, m => m.continuity),
        vessels: partition((data.archives && data.archives.vessels) || [], v => v.continuityLayers)
      };
    },

    composeActiveData() {
      const raw = this.rawData;
      if (!raw) return null;
      if (!this.layerCache) {
        this.layerCache = this.buildLayerIndex(raw);
      }

      const activeLayers = [];
      if (this.state.historicalMode === 'combined') {
        activeLayers.push('alpha', 'beta');
      } else {
        activeLayers.push(this.state.historicalMode);
      }
      if (this.state.trilogyMode) activeLayers.push('moa');

      const composeBucket = (items, getLayers) => {
        return (items || []).filter(item =>
          this.matchesContinuity(getLayers(item), item.bookNum, item.book)
        );
      };

      const compendium = composeBucket(raw.compendium, c => c.continuity);
      const timeline = composeBucket(raw.timeline, t => t.continuity);
      const people = composeBucket(raw.people, p => p.continuity);
      const rhadaiMatrix = composeBucket(raw.rhadaiMatrix, m => m.continuity);
      const vessels = composeBucket(
        raw.archives && raw.archives.vessels,
        v => v.continuityLayers
      );

      this.activeSnapshot = {
        raw,
        meta: raw.meta,
        trilogy: raw.trilogy,
        lexiconHandbook:
          raw.lexiconHandbook || window.RIHANNSU_LEXICON_DATABASE || null,
        activeLayers,
        compendium,
        timeline,
        people,
        rhadaiMatrix,
        archives: raw.archives
          ? {
            ...raw.archives,
            vessels
          }
          : { vessels: [] },
        counts: {
          compendium: compendium.length,
          timeline: timeline.length,
          people: people.length,
          rhadaiMatrix: rhadaiMatrix.length,
          vessels: vessels.length,
          total: compendium.length + timeline.length + people.length + rhadaiMatrix.length + vessels.length
        }
      };

      return this.activeSnapshot;
    },

    async loadData() {
      if (this.rawData) {
        return this.activeSnapshot || this.composeActiveData();
      }
      if (this.dataPromise) return this.dataPromise;

      if (window.location.protocol === 'file:' && window.RATAR_LORE_PAYLOAD) {
        this.rawData = window.RATAR_LORE_PAYLOAD;
        return this.composeActiveData();
      }

      this.dataPromise = fetch(BASE_PATH + 'assets/data/lore-metadata.json')
        .then(res => {
          if (!res.ok) throw new Error('Failed to load lore-metadata.json');
          return res.json();
        })
        .catch(() => {
          if (window.RATAR_LORE_PAYLOAD) return window.RATAR_LORE_PAYLOAD;
          throw new Error('Unable to load lore metadata');
        })
        .then(json => {
          this.rawData = json;
          return this.composeActiveData();
        });

      return this.dataPromise;
    },

    notify() {
      const composed = this.rawData ? this.composeActiveData() : null;
      const snapshotState = this.getState();
      CanonOverlayController.render(snapshotState, composed);

      if (ShellController && typeof ShellController.onContinuityChange === 'function') {
        ShellController.onContinuityChange(snapshotState, composed);
      }

      this.listeners.forEach(fn => {
        try {
          fn(snapshotState, composed);
        } catch (err) {
          console.error('RatarCodex subscriber error:', err);
        }
      });
    },

    setHistoricalMode(mode) {
      if (['alpha', 'beta', 'combined'].includes(mode) && this.state.historicalMode !== mode) {
        this.state.historicalMode = mode;
        this.persist();
        this.notify();
      } else if (['alpha', 'beta', 'combined'].includes(mode)) {
        CanonOverlayController.render(this.getState(), this.activeSnapshot);
      }
    },

    toggleTrilogyMode(forceVal) {
      const next = typeof forceVal === 'boolean' ? forceVal : !this.state.trilogyMode;
      if (next === this.state.trilogyMode) return;
      this.state.trilogyMode = next;
      this.persist();
      this.notify();
    },

    setSpoilerGuard(guardVal, silent) {
      if (['all', 'Book I', 'Book II', 'Book III'].includes(guardVal)) {
        const changed = this.state.spoilerGuard !== guardVal;
        this.state.spoilerGuard = guardVal;
        this.persist();
        if (!silent && changed) {
          this.notify();
        } else {
          CanonOverlayController.render(this.getState(), this.activeSnapshot);
        }
      }
    },

    resetToDefault() {
      this.state.historicalMode = 'combined';
      this.state.trilogyMode = false;
      this.state.spoilerGuard = 'all';
      this.persist();
      this.notify();
    },

    subscribe(fn) {
      this.listeners.add(fn);
      if (this.rawData) {
        fn(this.getState(), this.activeSnapshot || this.composeActiveData());
      } else {
        this.loadData().then(composed => fn(this.getState(), composed));
      }
      return () => this.listeners.delete(fn);
    }
  };

  CanonModel.initFromEnvironment();

  /* =========================================================================
     LAYER 2 VIEW & CONTROLLER: DYNAMIC OUTER-FRAME CANON OVERLAY
     Built into #continuity-control-deck and overlaid ONLY when specific mode active
     ========================================================================= */
  const CanonOverlayController = {
    syncControlDeckButtons(state) {
      document.querySelectorAll('[data-canon-mode]').forEach(btn => {
        const mode = btn.getAttribute('data-canon-mode');
        const isActive = mode === state.historicalMode;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.className = isActive
          ? 'px-2.5 sm:px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow-[0_0_12px_rgba(192,163,106,0.3)] transition-all whitespace-nowrap shrink-0'
          : 'px-2.5 sm:px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider bg-[#0B0D0A]/80 text-[#D8D5CA]/70 hover:text-[#C0A36A] border border-[#5F5541]/60 hover:border-[#906824] transition-all whitespace-nowrap shrink-0';
      });

      document.querySelectorAll('[data-trilogy-toggle]').forEach(btn => {
        const active = state.trilogyMode;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        const dot = btn.querySelector('.trilogy-dot');
        const label = btn.querySelector('.trilogy-label');
        if (active) {
          btn.className =
            'inline-flex items-center gap-2 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider bg-gradient-to-r from-[#142410] to-[#1f3819] text-[#4ADE80] border border-[#4ADE80] shadow-[0_0_15px_rgba(74,222,128,0.28)] transition-all whitespace-nowrap shrink-0';
          if (dot) dot.className = 'trilogy-dot w-2 h-2 rounded-full bg-[#4ADE80] animate-ping shrink-0';
          if (label) label.textContent = 'TRILOGY MODE: ACTIVE (+MOA)';
        } else {
          btn.className =
            'inline-flex items-center gap-2 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider bg-[#0B0D0A]/85 text-[#D8D5CA]/75 hover:text-[#C0A36A] border border-[#5F5541]/70 hover:border-[#C0A36A] transition-all whitespace-nowrap shrink-0';
          if (dot) dot.className = 'trilogy-dot w-2 h-2 rounded-full bg-[#906824] shrink-0';
          if (label) label.textContent = 'TRILOGY MODE: OFF';
        }
      });

      const modeNames = {
        alpha: 'ALPHA CANON (SCREEN)',
        beta: 'BETA CANON (RIHANNSU / LIT)',
        combined: 'COMBINED CANON (ALPHA + BETA)'
      };
      const statusText =
        (modeNames[state.historicalMode] || 'COMBINED CANON') +
        (state.trilogyMode ? ` + MOA TRILOGY (${state.spoilerGuard || 'ALL'})` : '');

      document.querySelectorAll('[data-canon-status-readout]').forEach(el => {
        el.textContent = statusText;
      });
    },

    render(state, composedData) {
      this.syncControlDeckButtons(state);

      const overlayRoot = document.getElementById('canon-overlay-root');
      if (!overlayRoot) return;

      const isSpecificMode = state.historicalMode !== 'combined' || Boolean(state.trilogyMode);
      if (!isSpecificMode) {
        overlayRoot.innerHTML = '';
        overlayRoot.classList.add('hidden');
        document.body.removeAttribute('data-canon-overlay');
        return;
      }

      const tint = state.trilogyMode ? 'moa' : state.historicalMode;
      document.body.setAttribute('data-canon-overlay', tint);

      const modeDescriptions = {
        alpha: 'ALPHA LENS ACTIVE // Strict on-screen TV & Film continuity isolated.',
        beta: 'BETA LENS ACTIVE // Licensed Rihannsu literature, FASA & Tomed dossier isolated.',
        combined: 'COMBINED MATRIX // Unified Alpha & Beta synthesis active.'
      };

      const counts = composedData && composedData.counts
        ? `${composedData.counts.compendium} COMPENDIUM • ${composedData.counts.timeline} EVENTS • ${composedData.counts.people} DOSSIERS / ${composedData.counts.rhadaiMatrix || 0} MATRIX • ${composedData.counts.vessels} SHIPS`
        : 'DYNAMIC CANON LAYER STREAM';

      const guard = state.spoilerGuard || 'all';
      const guardOpts = [
        { id: 'all', label: 'ALL VOLS (I–III)' },
        { id: 'Book I', label: 'BOOK I' },
        { id: 'Book II', label: 'UP TO BOOK II' },
        { id: 'Book III', label: 'BOOK III' }
      ];

      overlayRoot.classList.remove('hidden');
      overlayRoot.innerHTML = `
        <div class="canon-mode-overlay text-left" data-canon-tint="${tint}" role="region" aria-label="Dynamic Canon Mode Overlay">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span class="px-2 py-0.5 rounded bg-[#142410] border ${state.trilogyMode ? 'border-[#4ADE80]/70 text-[#4ADE80]' : 'border-[#C0A36A]/70 text-[#C0A36A]'
        } uppercase tracking-wider font-bold">
                CANON OVERLAY ACTIVE
              </span>
              <span class="text-[#D8D5CA]/90">${modeDescriptions[state.historicalMode]}</span>
              ${state.trilogyMode
          ? '<span class="px-2 py-0.5 rounded bg-[#142410]/90 border border-[#4ADE80]/50 text-[#4ADE80]">+MOA TRILOGY INJECTED</span>'
          : ''
        }
            </div>
            <div class="flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#C0A36A]/85">
              <span>${counts}</span>
              <button
                type="button"
                data-canon-reset
                class="px-2 py-1 rounded bg-[#0B0D0A]/90 hover:bg-[#142410] text-[#C0A36A] hover:text-[#4ADE80] border border-[#906824]/70 hover:border-[#4ADE80] transition-colors uppercase"
                title="Return to Combined Canon default and close Canon Mode Overlay"
              >
                RESET DEFAULT
              </button>
            </div>
          </div>
          ${state.trilogyMode
          ? `
            <div class="mt-2.5 pt-2.5 border-t border-[#4ADE80]/25 flex flex-wrap items-center justify-between gap-2">
              <span class="font-mono text-[10px] uppercase tracking-wider text-[#4ADE80]">
                GLOBAL SPOILER GUARD // MEASURES OF ACCOUNTABILITY:
              </span>
              <div class="flex flex-wrap gap-1.5">
                ${guardOpts
            .map(
              g => `
                  <button
                    type="button"
                    data-overlay-guard="${g.id}"
                    class="px-2 py-0.5 rounded text-[11px] font-mono transition-all ${guard === g.id
                  ? 'bg-[#142410] text-[#4ADE80] border border-[#4ADE80] shadow'
                  : 'bg-[#0B0D0A]/80 text-[#D8D5CA]/75 hover:border-[#C0A36A] border border-[#5F5541]/60'
                }"
                  >
                    ${g.label}
                  </button>
                `
            )
            .join('')}
              </div>
            </div>
          `
          : ''
        }
        </div>
      `;

      overlayRoot.querySelectorAll('[data-overlay-guard]').forEach(btn => {
        btn.addEventListener('click', () => {
          CanonModel.setSpoilerGuard(btn.getAttribute('data-overlay-guard'));
        });
      });

      const resetBtn = overlayRoot.querySelector('[data-canon-reset]');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => CanonModel.resetToDefault());
      }
    }
  };

  /* =========================================================================
     LAYER 1 VIEW: OUTER SHELL CHROME TEMPLATE
     ========================================================================= */
  const DEFAULT_HERO_META = {
    eyebrow: 'CATOENA CH\'RIHAN // D\'PATHAL\'DHENN CH\'RIHAN',
    title: 'Measures of<br/>Accountability',
    subtext:
      'Welcome to the central data nexus of <span class="text-[#C0A36A] font-medium">Shiar ih’Saeihr Rihan</span>.<br/>Navigate our civilizational compendium (<em>Shaipou ch\'Rihan</em>), interactive consoles &amp; archives (<em>D\'Pathal\'dhenn ch\'Rihan</em>), overarching epoch chronicles (<em>D\'Sien\'pathalir ch\'Rihan</em>), linguistic treasury (<em>D\'Doaege ch\'Rihan</em>), and biographical dossiers of notable Rihannsu &amp; Havrannsu (the Remans) (<em>Rhadai</em>) from <strong>Pre-Sundering Thaaei</strong> to the Reunification of Ni\'Var.',
    heroArt: 'default',
    dividerTitle: 'Database Directory',
    viewReadout: 'PORTAL DIRECTORY'
  };

  const ShellView = {
    buildControlBarInnerHtml(options = {}) {
      const standaloneSubpage = Boolean(options.standaloneSubpage);
      const activeRoute = options.activeRoute || 'home';
      const accessHref = standaloneSubpage ? `${BASE_PATH}index.html#top` : '#portal-directory';
      const accessExtraAttr = standaloneSubpage ? ' data-shell-home="true"' : '';
      const arrowClass = standaloneSubpage
        ? 'w-3.5 h-3.5 animate-bounce-x shrink-0'
        : 'w-3.5 h-3.5 animate-bounce shrink-0';
      const arrowPath = standaloneSubpage
        ? 'M10 19l-7-7m0 0l7-7m-7 7h18'
        : 'M19 14l-7 7m0 0l-7-7m7 7V3';
      const viewLabel = standaloneSubpage
        ? `WARBIRD TERMINAL // ${escapeHtml(String(activeRoute).toUpperCase())}`
        : 'PORTAL DIRECTORY';

      return `
        <div id="continuity-control-deck" class="max-w-7xl mx-auto shiar-card rounded-xl p-3.5 sm:p-4 border border-[#C0A36A]/65">
          <div class="flex flex-col lg:flex-row items-center justify-between gap-3 lg:gap-2">
            <!-- Left: Canon Branch Filters -->
            <div class="flex flex-wrap items-center justify-center lg:justify-start gap-1.5 shrink-0">
              <button type="button" data-canon-mode="alpha" title="Strict on-screen Star Trek episodes &amp; films" class="px-2.5 sm:px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider whitespace-nowrap shrink-0">
                ALPHA CANON
              </button>
              <button type="button" data-canon-mode="beta" title="Diane Duane Rihannsu novels, Tomed dossier &amp; licensed lore" class="px-2.5 sm:px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider whitespace-nowrap shrink-0">
                BETA CANON
              </button>
              <button type="button" data-canon-mode="combined" title="Combined Alpha + Beta historical synthesis" class="px-2.5 sm:px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider whitespace-nowrap shrink-0">
                COMBINED
              </button>
            </div>

            <!-- Center: Inspect Warbird Vista & Access Primary Directory Pills -->
            <div class="flex items-center justify-center gap-2 whitespace-nowrap shrink-0">
              <button
                id="toggle-hud-btn"
                type="button"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono whitespace-nowrap shrink-0 bg-[#0B0D0A]/80 hover:bg-[#142410] text-[#D8D5CA]/80 hover:text-[#C0A36A] border border-[#5F5541]/60 hover:border-[#C0A36A] transition-all shadow-sm"
              >
                <svg class="w-3.5 h-3.5 text-[#C0A36A] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                </svg>
                <span id="toggle-hud-label">Inspect Warbird Vista</span>
              </button>

              <a
                id="access-primary-directory-btn"
                href="${accessHref}"${accessExtraAttr}
                class="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider whitespace-nowrap shrink-0 bg-gradient-to-b from-[#142410] to-[#0B0D0A] text-[#C0A36A] hover:text-[#D8D5CA] border border-[#906824] hover:border-[#D8D5CA] transition-all shadow-sm"
              >
                <span>ACCESS PRIMARY DIRECTORY</span>
                <svg id="primary-directory-arrow" class="${arrowClass}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path id="primary-directory-arrow-path" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${arrowPath}"></path>
                </svg>
              </a>
            </div>

            <!-- Right: Trilogy Branch Controls -->
            <div class="flex flex-wrap items-center justify-center lg:justify-end gap-2 shrink-0">
              <button
                type="button"
                data-trilogy-toggle
                title="Enable Measures of Accountability material across Compendium, Archives, Timeline &amp; Rhadai"
                class="whitespace-nowrap shrink-0"
              >
                <span class="trilogy-dot w-2 h-2 rounded-full bg-[#906824]"></span>
                <span class="trilogy-label">TRILOGY MODE: OFF</span>
              </button>
              <a
                href="${BASE_PATH}index.html#trilogy"
                data-shell-route="trilogy"
                class="px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider whitespace-nowrap shrink-0 bg-[#0B0D0A]/90 text-[#C0A36A] hover:text-[#D8D5CA] border border-[#906824]/60 hover:border-[#C0A36A] transition-colors"
              >
                TRILOGY HUB
              </a>
            </div>
          </div>

          <div class="mt-3.5 pt-2.5 border-t border-[#5F5541]/40 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#D8D5CA]/75">
            <div>
              HISTORICAL FILTER MATRIX: <strong data-canon-status-readout class="text-[#C0A36A]">COMBINED CANON</strong>
            </div>
            <div class="text-[#C0A36A]/80">
              SHELL FRAME: <strong id="shell-active-view-readout">${viewLabel}</strong>
            </div>
          </div>

          <!-- LAYER 2 DYNAMIC CANON OVERLAY SLOT (HIDDEN UNLESS SPECIFIC MODE ENABLED) -->
          <div id="canon-overlay-root" class="hidden"></div>
        </div>`;
    },

    buildDividerInnerHtml(options = {}) {
      const standaloneSubpage = Boolean(options.standaloneSubpage);
      const activeRoute = options.activeRoute || 'home';
      const headingText = standaloneSubpage
        ? (activeRoute === 'archives' ? 'Warbird Terminal // Archives' : escapeHtml(String(activeRoute)))
        : 'Database Directory';

      const tabs = [
        { id: 'compendium', label: 'SWAET\'DHENN', tooltip: 'Compendium', href: `${BASE_PATH}index.html#compendium` },
        {
          id: 'archives',
          label: 'PATHALIR',
          tooltip: 'Archives',
          href: standaloneSubpage && activeRoute === 'archives'
            ? '#warbird-terminal-root'
            : `${BASE_PATH}index.html#archives`
        },
        { id: 'chronicles', label: 'CHRONICLES', href: `${BASE_PATH}index.html#chronicles` },
        { id: 'timeline', label: 'SIEN\'MHEISET', tooltip: 'Timeline', href: `${BASE_PATH}index.html#timeline` },
        { id: 'people', label: 'RHADAI', tooltip: 'Dossiers', href: `${BASE_PATH}index.html#people` },
        { id: 'lexicon', label: 'RHIRHAL\'DHENN', tooltip: 'Lexicon', href: `${BASE_PATH}index.html#lexicon` }
      ];

      const tabsHtml = tabs
        .map(tab => {
          const isActiveTab = standaloneSubpage && tab.id === activeRoute;
          const cls = isActiveTab
            ? 'px-2.5 py-1 rounded bg-[#142410] border border-[#C0A36A] text-[#C0A36A] font-mono text-xs'
            : 'px-2.5 py-1 rounded border border-[#5F5541]/60 text-[#D8D5CA]/80 hover:border-[#C0A36A]';
          const currentAttr = isActiveTab ? ' aria-current="page"' : '';
          const tooltipAttr = tab.tooltip ? ` data-nav-tooltip="${tab.tooltip}"` : '';
          return `<a href="${tab.href}" data-shell-route="${tab.id}" data-frame-tab="${tab.id}"${tooltipAttr} class="${cls}"${currentAttr}>${tab.label}</a>`;
        })
        .join('\n            ');

      return `
        <div id="shell-lower-divider" class="mt-5 sm:mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#906824]/40 pb-4 text-left">
          <div class="flex items-center gap-3 min-w-0 flex-1 mr-2">
            <div class="w-3 h-3 rotate-45 bg-[#906824] border border-[#C0A36A] flex-shrink-0"></div>
            <h2 id="shell-divider-heading" class="font-display text-sm sm:text-base tracking-[0.22em] uppercase text-[#C0A36A] truncate">
              ${headingText}
            </h2>
          </div>
          <div id="shell-divider-home-controls" class="flex items-center gap-3${standaloneSubpage ? ' hidden' : ''}"></div>
          <div id="shell-divider-frame-controls" class="${standaloneSubpage ? '' : 'hidden '}flex flex-wrap items-center gap-1.5 font-mono text-xs">
            ${tabsHtml}
          </div>
        </div>`;
    },

    buildHtml(initialRoute, initialTarget) {
      const startTrilogyArt = initialRoute === 'trilogy';
      return `<!-- MULTI-LAYER PARALLAX STAGE -->
  <div id="parallax-stage" aria-hidden="true">
    <div id="parallax-bg-image"></div>
    <div id="parallax-grid-layer"></div>
    <canvas id="parallax-particles" class="absolute inset-0 w-full h-full opacity-55"></canvas>
    <div id="parallax-overlay" class="absolute inset-0 bg-gradient-to-b from-[#0B0D0A]/75 via-[#0B0D0A]/45 to-[#0B0D0A]/92 transition-opacity duration-500"></div>
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,#0B0D0A_100%)] opacity-75"></div>
  </div>

  <!-- TOP SUBSPACE TELEMETRY & DISCLAIMER STRIP -->
  <div class="codex-top-strip relative z-30 bg-[#0B0D0A]/95 border-b border-[#5F5541]/50 px-4 py-2 text-xs sm:text-sm">
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2.5 text-[#D8D5CA]/90">
        <span class="inline-block w-2 h-2 rounded-full bg-[#4ADE80] emerald-beacon" title="Shiar Subspace Link Active"></span>
        <p class="tracking-wide">
          <strong class="font-display text-[#C0A36A] tracking-wider uppercase mr-1">Jolan Tru!</strong>
          An unofficial, fan-created reference project. Not affiliated with or endorsed by the official
          <a href="https://www.startrek.com" target="_blank" rel="noopener noreferrer" class="underline decoration-[#906824] text-[#C0A36A] hover:text-[#D8D5CA] transition-colors font-medium ml-0.5">Star Trek</a>.
        </p>
      </div>
      <div class="hidden md:flex items-center gap-4 font-mono text-[11px] text-[#C0A36A]/85">
        <span>SD: 54812.4 // RIHAN NODE 01</span>
        <span class="text-[#5F5541]">|</span>
        <span id="parallax-telemetry">PARALLAX OFFSET: 0.0px</span>
      </div>
    </div>
  </div>

  <!-- STICKY SHIAR NAVIGATION BAR (OUTER SHELL FRAME HEADER) -->
  <header class="codex-shell-header sticky top-0 z-40 bg-[#0B0D0A]/90 backdrop-blur-md border-b border-[#906824]/45 shadow-[0_10px_30px_rgba(0,0,0,0.85)]">
    <div class="shell-topbar-inner max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 items-center justify-between gap-3">

      <!-- Sidebar Trigger + Brand Logo -->
      <div class="shell-brand flex items-center gap-3">
        <button
          type="button"
          data-sidebar-toggle
          class="p-2.5 rounded-lg bg-[#142410] text-[#C0A36A] border border-[#5F5541] hover:border-[#C0A36A] transition-colors"
          aria-label="Toggle Codex Sidebar Navigation"
          title="Open Codex Directory Sidebar"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h10"/>
          </svg>
        </button>

        <a href="${BASE_PATH}index.html#top" data-shell-home="true" class="flex items-center gap-3.5 group focus:outline-none">
          <div class="shell-logo-wrap group-hover:border-[#C0A36A] transition-all" aria-hidden="true">
            <img
              class="shell-logo"
              src="${BASE_PATH}assets/images/MeasuresOfAccountabilityEmblem-cropped.jpeg"
              alt="Measures of Accountability Emblem"
            />
          </div>
          <span class="shell-brand-copy">
            <span class="shell-brand-title gold-gradient-text">Codex Database</span>
            <span class="shell-brand-subtitle">// Catoena Portal</span>
          </span>
        </a>
      </div>

      <!-- Primary Shell Frame Navigation Links & Search Trigger -->
      <nav class="shell-nav" aria-label="Primary Navigation">
        <a href="${BASE_PATH}index.html#top" data-shell-home="true" class="shell-nav-link active" aria-current="page">
          Home
        </a>
        <a href="${BASE_PATH}index.html#compendium" data-shell-route="compendium" data-nav-tooltip="Compendium" class="shell-nav-link">
          Swaet'dhenn
        </a>
        <a href="${BASE_PATH}index.html#archives" data-shell-route="archives" data-nav-tooltip="Archives" class="shell-nav-link" title="Opens 6-Bay Shiar Archives &amp; Animated Valdore Terminal Launcher">
          Pathalir
        </a>
        <a href="${BASE_PATH}index.html#timeline" data-shell-route="timeline" data-nav-tooltip="Timeline" class="shell-nav-link">
          Sien'mheiset
        </a>
        <a href="${BASE_PATH}index.html#people" data-shell-route="people" data-nav-tooltip="Dossiers" class="shell-nav-link">
          Rhadai
        </a>
        <a href="${BASE_PATH}index.html#lexicon" data-shell-route="lexicon" data-nav-tooltip="Lexicon" class="shell-nav-link">
          Rhirhal'dhenn
        </a>
        <button
          id="open-search-btn"
          type="button"
          data-open-search
          class="shell-search-btn"
          aria-label="Search the database"
        >
          <svg class="shell-search-icon w-4 h-4 text-[#C0A36A]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <span class="shell-search-expand">
            <span class="shell-search-label">Search the database</span>
            <kbd class="shell-search-key">[/]</kbd>
          </span>
        </button>
      </nav>
    </div>
    <div class="bronze-trim-bar"></div>
  </header>

  <!-- RESPONSIVE SIDEBAR NAVIGATION DRAWER -->
  <div id="codex-sidebar-backdrop" class="fixed inset-0 z-50 hidden bg-[#0B0D0A]/80 backdrop-blur-sm"></div>
  <aside
    id="codex-sidebar"
    class="fixed top-0 left-0 bottom-0 z-50 w-80 max-w-[85vw] bg-[#0B0D0A]/95 border-r border-[#C0A36A]/60 shadow-[20px_0_50px_rgba(0,0,0,0.95)] transform -translate-x-full transition-transform duration-300 flex flex-col justify-between overflow-y-auto"
    aria-label="Sidebar Section Navigation"
  >
    <div>
      <div class="p-4 border-b border-[#906824]/50 space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <div class="font-display text-sm font-bold text-[#C0A36A] uppercase tracking-widest">D'Swaet'dhenn ch'Rihan</div>
            <div class="font-mono text-[10px] text-[#D8D5CA]/65">CATOENA PORTAL DIRECTORY</div>
          </div>
          <button type="button" data-sidebar-toggle class="px-2 py-1 rounded border border-[#5F5541] text-xs font-mono text-[#C0A36A]">
            [✕]
          </button>
        </div>
        <div class="rounded-lg overflow-hidden border border-[#C0A36A]/55 bg-[#0B0D0A] shadow-md">
          <img
            src="${BASE_PATH}assets/images/MoAEmblem.jpeg"
            alt="Measures of Accountability Crest"
            class="w-full aspect-[16/9] object-cover"
          />
        </div>
      </div>

      <div class="p-4 space-y-6">
        <div>
          <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-[#906824] mb-2">Single-Page Shell Routes</div>
          <ul class="space-y-1.5 font-display text-xs uppercase tracking-wider">
            <li>
              <a href="${BASE_PATH}index.html#top" data-sidebar-toggle data-shell-home="true" class="flex items-center justify-between px-3 py-2.5 rounded bg-[#142410]/60 hover:bg-[#142410] text-[#C0A36A] border border-[#906824]/50 transition-colors" title="Portal Directory — Home">
                <span>Portal Directory</span>
                <span class="font-mono text-[10px]">HOME</span>
              </a>
            </li>
            <li>
              <a href="${BASE_PATH}index.html#compendium" data-sidebar-toggle data-shell-route="compendium" class="flex items-center justify-between px-3 py-2.5 rounded bg-[#142410]/45 hover:bg-[#142410] text-[#D8D5CA] hover:text-[#C0A36A] border border-[#5F5541]/40 transition-colors" title="Civilizational Compendium">
                <span>I. Shaipou ch'Rihan</span>
                <span class="font-mono text-[10px] text-[#C0A36A]">IN-FRAME</span>
              </a>
            </li>
            <li>
              <a href="${BASE_PATH}index.html#archives" data-sidebar-toggle data-shell-route="archives" class="flex items-center justify-between px-3 py-2.5 rounded bg-[#142410]/55 hover:bg-[#142410] text-[#4ADE80] hover:text-[#C0A36A] border border-[#906824]/50 transition-colors" title="Shiar Archives &amp; Animated Valdore Console">
                <span>II. D'Pathal'dhenn ch'Rihan</span>
                <span class="font-mono text-[10px] text-[#4ADE80]">ARCHIVES</span>
              </a>
            </li>
            <li>
              <a href="${BASE_PATH}index.html#chronicles" data-sidebar-toggle data-shell-route="chronicles" class="flex items-center justify-between px-3 py-2.5 rounded bg-[#142410]/45 hover:bg-[#142410] text-[#D8D5CA] hover:text-[#C0A36A] border border-[#5F5541]/40 transition-colors" title="Grand Epoch Chronicles">
                <span>III. D'Sien'pathalir ch'Rihan</span>
                <span class="font-mono text-[10px] text-[#C0A36A]">IN-FRAME</span>
              </a>
            </li>
            <li>
              <a href="${BASE_PATH}index.html#timeline" data-sidebar-toggle data-shell-route="timeline" class="flex items-center justify-between px-3 py-2.5 rounded bg-[#142410]/45 hover:bg-[#142410] text-[#D8D5CA] hover:text-[#C0A36A] border border-[#5F5541]/40 transition-colors" title="Interactive Epoch Timeline">
                <span>IV. Sien'mheiset</span>
                <span class="font-mono text-[10px] text-[#C0A36A]">IN-FRAME</span>
              </a>
            </li>
            <li>
              <a href="${BASE_PATH}index.html#people" data-sidebar-toggle data-shell-route="people" class="flex items-center justify-between px-3 py-2.5 rounded bg-[#142410]/45 hover:bg-[#142410] text-[#D8D5CA] hover:text-[#C0A36A] border border-[#5F5541]/40 transition-colors" title="Dossiers of Notable Rihan Figures">
                <span>V. Rhadai</span>
                <span class="font-mono text-[10px] text-[#C0A36A]">IN-FRAME</span>
              </a>
            </li>
            <li>
              <a href="${BASE_PATH}index.html#lexicon" data-sidebar-toggle data-shell-route="lexicon" class="flex items-center justify-between px-3 py-2.5 rounded bg-[#142410]/45 hover:bg-[#142410] text-[#D8D5CA] hover:text-[#C0A36A] border border-[#5F5541]/40 transition-colors" title="Linguistic Databank &amp; Cultural Handbook">
                <span>VI. D'Doaege ch'Rihan</span>
                <span class="font-mono text-[10px] text-[#C0A36A]">IN-FRAME</span>
              </a>
            </li>
            <li>
              <a href="${BASE_PATH}index.html#trilogy" data-sidebar-toggle data-shell-route="trilogy" class="flex items-center justify-between px-3 py-2.5 rounded bg-[#142410]/65 hover:bg-[#142410] text-[#4ADE80] border border-[#4ADE80]/40 transition-colors" title="Measures of Accountability Trilogy Hub">
                <span>VII. Measures of Accountability</span>
                <span class="font-mono text-[10px]">IN-FRAME</span>
              </a>
            </li>
          </ul>
        </div>

        <div>
          <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-[#906824] mb-2">Standalone Consoles</div>
          <ul class="space-y-1.5 font-display text-xs uppercase tracking-wider">
            <li>
              <a href="${BASE_PATH}archives/rihan-ux/index.html" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between px-3 py-2.5 rounded bg-[#142410]/85 hover:bg-[#906824]/40 text-[#C0A36A] hover:text-[#4ADE80] border border-[#906824]/60 transition-colors" title="Interactive Rihan Warbird Tactical UX (7 Historic Consoles)">
                <span>⚡ Rihan Tactical UX</span>
                <span class="font-mono text-[10px] text-[#4ADE80]">LAUNCH ↗</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="p-4 border-t border-[#5F5541]/50 font-mono text-[11px] text-[#D8D5CA]/60">
      <div>ACTIVE CONTINUITY:</div>
      <div data-canon-status-readout class="text-[#C0A36A] mt-0.5">COMBINED CANON</div>
    </div>
  </aside>

  <!-- HERO SECTION & OUTER-FRAME CONTINUITY CONTROL DECK (LAYER 1 + LAYER 2 OVERLAY) -->
  <section id="top" data-active-route="${initialRoute || 'home'}" class="relative z-10 pt-6 pb-5 sm:pt-8 sm:pb-8">
    <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 text-center">

      <!-- Hero Banner Copy -->
      <div id="hero-banner-content" class="mt-2 sm:mt-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#142410]/90 border border-[#906824]/70 shadow-[0_0_25px_rgba(20,36,16,0.9)] mb-5">
          <span class="w-2 h-2 rounded-full bg-[#C0A36A]"></span>
          <span id="hero-banner-eyebrow" class="font-mono text-xs tracking-[0.25em] uppercase text-[#C0A36A]">
            ${DEFAULT_HERO_META.eyebrow}
          </span>
        </div>

        <h1 id="hero-banner-title" class="font-display text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-[0.1em] uppercase gold-gradient-text drop-shadow-[0_6px_20px_rgba(0,0,0,0.95)] leading-tight">
          ${DEFAULT_HERO_META.title}
        </h1>

        <p id="hero-banner-subtext" class="mt-4 mb-6 max-w-3xl mx-auto text-base sm:text-lg md:text-xl text-[#D8D5CA]/90 font-light leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          <span>${DEFAULT_HERO_META.subtext}</span>
        </p>
      </div>

      <!-- HERO EMBLEM ARTWORK -->
      <div id="home-hero-art" class="home-hero-art-wrap${startTrilogyArt ? ' hidden' : ''}" aria-hidden="true">
        <picture>
          <source srcset="${BASE_PATH}assets/images/landing-emblem.png" type="image/png" />
          <img
            src="${BASE_PATH}assets/images/landing-emblem.jpeg"
            alt="Measures of Accountability Imperial Seal"
            class="home-hero-art-img"
          />
        </picture>
      </div>

      <div id="trilogy-hero-art" class="trilogy-hero-art-wrap${startTrilogyArt ? '' : ' hidden'}" aria-hidden="true">
        <img
          src="${BASE_PATH}assets/images/Sunburstbreakingchain.jpeg"
          alt="Measures of Accountability — Sunburst Breaking Chain Emblem"
          class="trilogy-hero-art-img"
        />
      </div>

      <div id="shell-hero-controls" class="w-full">
        <div id="shell-control-bar-root">
          ${this.buildControlBarInnerHtml({ standaloneSubpage: false, activeRoute: initialRoute || 'home' })}
        </div>

        <!-- DIRECTORY / FRAME SECTION DIVIDER -->
        <div id="shell-directory-divider-root">
          ${this.buildDividerInnerHtml({ standaloneSubpage: false, activeRoute: initialRoute || 'home' })}
        </div>
      </div>

    </div>
  </section>

  <!-- =========================================================================
       LAYER 3 VIEWPORT: PORTAL HOME SLOT (Populated by scripts/home.js)
       ========================================================================= -->
  <main id="portal-directory" class="relative z-10 flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-5 sm:pb-8 space-y-8 transition-opacity duration-500"></main>

  <!-- =========================================================================
       LAYER 3 VIEWPORT: GENERIC MODULE-AGNOSTIC FRAME SLOTS
       ========================================================================= -->
  <section
    id="directory-frame-view"${initialRoute ? ` data-initial-route="${escapeHtml(initialRoute)}"` : ''}${initialTarget ? ` data-initial-target="${escapeHtml(initialTarget)}"` : ''}
    class="relative z-10 flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-5 sm:pb-8 space-y-8 transition-opacity duration-500 hidden"
    aria-live="polite"
    aria-label="Selected Codex Subframe Viewport"
  >
    <div id="shell-frame-aux-top" class="hidden"></div>
    <div id="shell-frame-unboxed" class="hidden"></div>
    <div id="shell-frame-bezel" class="shiar-card codex-frame-bezel rounded-xl overflow-hidden corner-ornament hidden">
      <div class="bronze-trim-bar"></div>
      <div id="shell-frame-bezel-body" class="p-5 sm:p-8 lg:p-10 space-y-12"></div>
    </div>
    <div id="shell-frame-aux-bottom" class="hidden"></div>
  </section>

  <!-- OUTER SHELL FOOTER -->
  <footer class="relative z-10 bg-[#0B0D0A]/95 border-t border-[#906824]/70 pt-4 pb-5 px-4 sm:px-6 lg:px-8">
    <div class="max-w-7xl mx-auto codex-footer-top">
      <div class="codex-footer-brand">
        <span class="w-2.5 h-2.5 rotate-45 bg-[#906824] inline-block flex-shrink-0"></span>
        <span class="font-display tracking-[0.15em] uppercase text-[#C0A36A]">
          Measures of Accountability<br/>A Star Trek Trilogy<br/>Codex Database
        </span>
      </div>
      <div class="codex-footer-copyright">
        &copy; Tidus Phoenix<br/>// All Rights Reserved 2026
      </div>
      <div class="codex-footer-links">
        <div class="codex-footer-submenu-wrap">
          <a href="https://www.withem.co/" target="_blank" rel="noopener noreferrer" aria-haspopup="true" class="hover:text-[#C0A36A] transition-colors">HOME</a>
          <div class="codex-footer-submenu" role="menu" aria-label="Home Navigation">
            <div class="codex-footer-submenu-card">
              <a href="https://www.withem.co/" target="_blank" rel="noopener noreferrer" role="menuitem" class="codex-footer-submenu-link">Home</a>
              <a href="https://www.withem.co/home/privacy" target="_blank" rel="noopener noreferrer" role="menuitem" class="codex-footer-submenu-link">Privacy Policy</a>
              <a href="https://www.withem.co/home/tos" target="_blank" rel="noopener noreferrer" role="menuitem" class="codex-footer-submenu-link">Terms Of Service</a>
              <a href="https://www.withem.co/home/about" target="_blank" rel="noopener noreferrer" role="menuitem" class="codex-footer-submenu-link">About</a>
            </div>
          </div>
        </div>
        <a href="${BASE_PATH}index.html#top" data-shell-home="true" class="hover:text-[#C0A36A] transition-colors">LORE</a>
      </div>
    </div>
    <div class="max-w-7xl mx-auto mt-4 font-mono tracking-wider text-[#5F5541] text-[11px]">
      This non-commercial fan project is not affiliated with or endorsed by Paramount Skydance Corporation or CBS Studios Inc. Star Trek and related marks belong to their respective IP holders.<br>Original atmospheric artwork and Ra’tar-inspired site marks are for non-commercial illustrative purposes only.
    </div>
  </footer>

  <!-- GLOBAL SEARCH MODAL ('/' KEY) -->
  <div id="search-modal" class="fixed inset-0 z-50 hidden items-start justify-center pt-20 px-4 bg-[#0B0D0A]/85 backdrop-blur-md">
    <div class="shiar-card w-full max-w-2xl rounded-xl overflow-hidden border border-[#C0A36A] corner-ornament">
      <div class="bronze-trim-bar"></div>
      <div class="p-5 sm:p-6">
        <div class="flex items-center justify-between pb-3 border-b border-[#5F5541]/60">
          <span class="font-display text-sm tracking-[0.18em] uppercase text-[#C0A36A]">
            Query Rihannsu Database
          </span>
          <button id="close-search-btn" type="button" class="text-[#D8D5CA]/70 hover:text-[#C0A36A] font-mono text-xs px-2 py-1 rounded border border-[#5F5541]">
            ESC
          </button>
        </div>
        <div class="mt-4">
          <input
            id="search-input"
            type="text"
            aria-label="Search Rihannsu Database"
            title="Search Rihannsu Database"
            placeholder="Search Pre-Sundering, Compendium, Shiar Archives &amp; ch'Ratar, Timeline, or People..."
            class="w-full px-4 py-3 rounded-lg bg-[#0B0D0A] border border-[#906824] text-[#D8D5CA] placeholder-[#D8D5CA]/40 focus:outline-none focus:border-[#C0A36A] font-sans text-sm"
          />
        </div>
        <div id="search-results" class="mt-4 space-y-2 max-h-80 overflow-y-auto pr-1"></div>
      </div>
    </div>
  </div>`;
    }
  };

  function mountShellHost() {
    const shellMount = document.getElementById('codex-shell-app');
    if (shellMount) {
      const initialRoute =
        shellMount.getAttribute('data-initial-route') ||
        document.body.getAttribute('data-initial-shell-route') ||
        '';
      const initialTarget =
        shellMount.getAttribute('data-initial-target') ||
        document.body.getAttribute('data-initial-shell-target') ||
        '';
      shellMount.outerHTML = ShellView.buildHtml(initialRoute, initialTarget);
      return;
    }

    // Standalone subpage compatibility (e.g. original archives/index.html static Warbird Terminal)
    const topSection = document.getElementById('top');
    const standaloneRoute =
      (topSection && topSection.getAttribute('data-active-route')) ||
      document.body.getAttribute('data-initial-shell-route') ||
      (/\/archives(\/|$)/i.test(window.location.pathname) ? 'archives' : 'subpage');

    const controlBarRoot = document.getElementById('shell-control-bar-root');
    if (controlBarRoot && !controlBarRoot.querySelector('#continuity-control-deck')) {
      controlBarRoot.innerHTML = ShellView.buildControlBarInnerHtml({
        standaloneSubpage: true,
        activeRoute: standaloneRoute
      });
    }

    const dividerRoot = document.getElementById('shell-directory-divider-root');
    if (dividerRoot && !dividerRoot.querySelector('#shell-lower-divider')) {
      dividerRoot.innerHTML = ShellView.buildDividerInnerHtml({
        standaloneSubpage: true,
        activeRoute: standaloneRoute
      });
    }
  }

  mountShellHost();
  if (isEmbeddedSubframe && document.body) {
    document.body.classList.add('is-embedded-subframe');
  }

  /* =========================================================================
     LAYER 1 CONTROLLER: PARALLAX & HUD VISTA ENGINE
     ========================================================================= */
  const ParallaxController = {
    vistaMode: false,
    running: false,

    init() {
      if (isEmbeddedSubframe || this.running) return;
      this.running = true;

      const bgLayer = document.getElementById('parallax-bg-image');
      const gridLayer = document.getElementById('parallax-grid-layer');
      const telemetryEl = document.getElementById('parallax-telemetry');
      const stageEl = document.getElementById('parallax-stage');

      let currentScrollY = window.scrollY || 0;
      let currentScrollX = 0;
      let targetScrollX = 0;
      let mouseX = 0;
      let mouseY = 0;
      let targetMouseX = 0;
      let targetMouseY = 0;

      window.addEventListener(
        'wheel',
        e => {
          const deltaX = Math.abs(e.deltaX) > 0 ? e.deltaX : e.shiftKey ? e.deltaY : 0;
          if (deltaX !== 0) {
            targetScrollX = Math.max(0, Math.min(1, targetScrollX + deltaX * 0.0018));
          }
        },
        { passive: true }
      );

      window.addEventListener(
        'mousemove',
        e => {
          const cx = window.innerWidth / 2;
          const cy = window.innerHeight / 2;
          targetMouseX = (e.clientX - cx) / cx;
          targetMouseY = (e.clientY - cy) / cy;
        },
        { passive: true }
      );

      const BG_VARIANTS = {
        balanced: { src: 'assets/images/PanoramicRatar-balanced.jpeg', w: 1024, h: 587, focusX: 0.5 },
        wide: { src: 'assets/images/PanoramicRatar.jpeg', w: 1024, h: 587, focusX: 0.5 }
      };

      Object.values(BG_VARIANTS).forEach(variant => {
        const probe = new Image();
        probe.onload = () => {
          if (probe.naturalWidth && probe.naturalHeight) {
            variant.w = probe.naturalWidth;
            variant.h = probe.naturalHeight;
          }
        };
        probe.src = `${BASE_PATH}${variant.src}`;
      });

      const BG_WIDE_MIN_ASPECT = 1.8;
      const BG_MIN_TRAVEL_RATIO = 1.25;

      const updateParallax = () => {
        currentScrollX += (targetScrollX - currentScrollX) * 0.12;
        mouseX += (targetMouseX - mouseX) * 0.06;
        mouseY += (targetMouseY - mouseY) * 0.06;
        const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
        currentScrollY += (scrollY - currentScrollY) * 0.12;

        const vpW = window.innerWidth;
        const vpH = window.innerHeight;
        const bodyEl = document.body;
        const isScrolled = scrollY > 60;
        if (bodyEl && bodyEl.classList.contains('shell-scrolled') !== isScrolled) {
          bodyEl.classList.toggle('shell-scrolled', isScrolled);
        }
        const isOverlayConsole = Boolean(
          bodyEl &&
          (bodyEl.classList.contains('chratar-popout-active') ||
            bodyEl.classList.contains('chratar-fullscreen-inline'))
        );

        const headerEl = document.querySelector('.codex-shell-header') || document.querySelector('header');
        const headerRect = headerEl ? headerEl.getBoundingClientRect() : null;
        const headerH = isOverlayConsole ? 0 : headerRect ? headerRect.height : 84;
        const stripEl = headerEl ? headerEl.previousElementSibling : null;
        const headerRestTop = stripEl ? stripEl.getBoundingClientRect().bottom + scrollY : 0;
        const headerRestBottom = isOverlayConsole ? 0 : headerRestTop + headerH;
        const headerLiveBottom = isOverlayConsole ? 0 : headerRect ? headerRect.bottom : headerH;

        const useWide = vpW / Math.max(1, vpH) >= BG_WIDE_MIN_ASPECT;
        if (stageEl && stageEl.classList.contains('parallax-wide') !== useWide) {
          stageEl.classList.toggle('parallax-wide', useWide);
        }
        const variant = useWide ? BG_VARIANTS.wide : BG_VARIANTS.balanced;
        const visibleH = Math.max(1, vpH - headerH);
        const scale = Math.max(vpW / variant.w, (visibleH * BG_MIN_TRAVEL_RATIO) / variant.h);
        const imgW = variant.w * scale;
        const imgH = variant.h * scale;

        const slack = Math.max(0, imgW - vpW);
        const centeredLeft = Math.max(-slack, Math.min(0, vpW / 2 - variant.focusX * imgW));
        const pan = Math.max(-1, Math.min(1, mouseX + currentScrollX));
        const bgLeft =
          pan >= 0
            ? centeredLeft + pan * (-slack - centeredLeft)
            : centeredLeft + -pan * (0 - centeredLeft);

        let bgTop = 0;
        let clipBottom = 0;
        if (isOverlayConsole) {
          const slackY = Math.max(0, imgH - vpH);
          const mouseRangeY = Math.min(28, slackY * 0.4);
          bgTop = Math.max(-slackY, Math.min(0, -slackY * 0.5 + mouseY * -mouseRangeY));
          clipBottom = 0;
        } else {
          const footerEl = document.querySelector('footer');
          const docH = document.documentElement.scrollHeight;
          const footerH = footerEl ? footerEl.getBoundingClientRect().height : 0;
          const footerTop = footerEl ? footerEl.getBoundingClientRect().top : vpH;
          const frameBottomScroll = docH - footerH - vpH;
          const travel = Math.max(0, headerRestBottom + imgH - vpH);
          const progress = frameBottomScroll > 1 ? Math.max(0, Math.min(1, scrollY / frameBottomScroll)) : 0;
          const restingTop = headerRestBottom - travel * progress;
          bgTop = Math.min(headerLiveBottom, restingTop);

          const pushPx = Math.max(0, scrollY - Math.max(0, frameBottomScroll));
          bgTop -= pushPx;
          clipBottom = footerH > 0 ? Math.max(0, Math.min(vpH, vpH - footerTop)) : 0;
        }

        if (bgLayer) {
          bgLayer.style.width = `${imgW.toFixed(1)}px`;
          bgLayer.style.height = `${imgH.toFixed(1)}px`;
          bgLayer.style.transform = `translate3d(${bgLeft.toFixed(2)}px, ${bgTop.toFixed(2)}px, 0)`;
        }
        if (stageEl) {
          stageEl.style.clipPath = clipBottom > 0 ? `inset(0 0 ${clipBottom.toFixed(1)}px 0)` : 'none';
        }

        const gridOffsetY = isOverlayConsole ? mouseY * -24 : -(currentScrollY * 0.48) + mouseY * -24;
        const gridOffsetX = mouseX * -28;
        if (gridLayer) {
          gridLayer.style.transform = `translate3d(${gridOffsetX.toFixed(2)}px, ${gridOffsetY.toFixed(2)}px, 0)`;
        }

        if (telemetryEl) {
          telemetryEl.textContent = `PARALLAX OFFSET: ${Math.abs(headerRestBottom - bgTop).toFixed(1)}px`;
        }
        window.requestAnimationFrame(updateParallax);
      };
      window.requestAnimationFrame(updateParallax);

      // Emerald Spore / Starfield Particle Canvas
      const pCanvas = document.getElementById('parallax-particles');
      if (pCanvas) {
        const ctx = pCanvas.getContext('2d');
        let width = (pCanvas.width = window.innerWidth);
        let height = (pCanvas.height = window.innerHeight);

        const particles = Array.from({ length: 42 }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.8 + 0.5,
          speedY: Math.random() * 0.25 + 0.08,
          parallaxFactor: Math.random() * 0.5 + 0.2,
          alpha: Math.random() * 0.55 + 0.15,
          gold: Math.random() > 0.45
        }));

        window.addEventListener('resize', () => {
          width = pCanvas.width = window.innerWidth;
          height = pCanvas.height = window.innerHeight;
        });

        const drawParticles = () => {
          ctx.clearRect(0, 0, width, height);
          for (const p of particles) {
            p.y -= p.speedY;
            if (p.y < 0) p.y = height;
            const drawY = (((p.y - currentScrollY * p.parallaxFactor) % height) + height) % height;
            ctx.beginPath();
            ctx.arc(p.x, drawY, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.gold
              ? `rgba(192, 163, 106, ${p.alpha})`
              : `rgba(74, 222, 128, ${p.alpha * 0.7})`;
            ctx.fill();
          }
          window.requestAnimationFrame(drawParticles);
        };
        window.requestAnimationFrame(drawParticles);
      }
    },

    toggleVista(forceVal) {
      const next = typeof forceVal === 'boolean' ? forceVal : !this.vistaMode;
      this.vistaMode = next;
      document.body.classList.toggle('warbird-vista-active', this.vistaMode);
      const label = document.getElementById('toggle-hud-label');
      if (label) {
        label.textContent = this.vistaMode ? 'Restore Console UI' : 'Inspect Warbird Vista';
      }
      ShellController.updateHeaderHeight();
    }
  };

  /* =========================================================================
     LAYER 1 CONTROLLER: SINGLE-PAGE MODULE ROUTER & OUTER CHROME CONTROLLER
     ========================================================================= */
  const ShellController = {
    modules: new Map(),
    activeRoute: null,
    activeModule: null,
    domReady: false,
    pendingInitialResolved: false,
    _routeGeneration: 0,

    registerModule(routeName, def) {
      if (!routeName || !def) return;
      this.modules.set(routeName, def);

      // If DOM is already settled and the currently requested initial route just registered, mount it now
      if (this.domReady && !this.activeModule) {
        this.resolveLocation(false);
      } else if (this.domReady && this.activeRoute === routeName && this.activeModule !== def) {
        this.activateRoute(routeName, false, null);
      }
    },

    hasSpaViewport() {
      return Boolean(
        document.getElementById('portal-directory') ||
        document.getElementById('directory-frame-view')
      );
    },

    getSlots() {
      return {
        portalRoot: document.getElementById('portal-directory'),
        frameView: document.getElementById('directory-frame-view'),
        auxTop: document.getElementById('shell-frame-aux-top'),
        unboxed: document.getElementById('shell-frame-unboxed'),
        bezelBox: document.getElementById('shell-frame-bezel'),
        bezelBody: document.getElementById('shell-frame-bezel-body'),
        auxBottom: document.getElementById('shell-frame-aux-bottom'),
        homeDividerControls: document.getElementById('shell-divider-home-controls')
      };
    },

    updateHeaderHeight() {
      const header = document.querySelector('.codex-shell-header');
      if (header) {
        document.documentElement.style.setProperty('--shell-header-height', `${header.offsetHeight}px`);
      }
    },

    updateHeroAndChrome(meta, isHome) {
      const m = Object.assign({}, DEFAULT_HERO_META, meta || {});
      const topSection = document.getElementById('top');
      const heroBannerEyebrow = document.getElementById('hero-banner-eyebrow');
      const heroBannerTitle = document.getElementById('hero-banner-title');
      const heroBannerSubtext = document.getElementById('hero-banner-subtext');
      const homeHeroArt = document.getElementById('home-hero-art');
      const trilogyHeroArt = document.getElementById('trilogy-hero-art');
      const accessBtn = document.getElementById('access-primary-directory-btn');
      const arrow = document.getElementById('primary-directory-arrow');
      const arrowPath = document.getElementById('primary-directory-arrow-path');
      const dividerHeading = document.getElementById('shell-divider-heading');
      const homeCtrls = document.getElementById('shell-divider-home-controls');
      const frameCtrls = document.getElementById('shell-divider-frame-controls');
      const viewReadout = document.getElementById('shell-active-view-readout');

      if (topSection) topSection.setAttribute('data-active-route', this.activeRoute || 'home');
      if (heroBannerEyebrow) heroBannerEyebrow.innerHTML = m.eyebrow;
      if (heroBannerTitle) heroBannerTitle.innerHTML = m.title;
      if (heroBannerSubtext) heroBannerSubtext.innerHTML = m.subtext;

      const useTrilogyArt = m.heroArt === 'trilogy';
      if (homeHeroArt) homeHeroArt.classList.toggle('hidden', useTrilogyArt);
      if (trilogyHeroArt) trilogyHeroArt.classList.toggle('hidden', !useTrilogyArt);

      if (dividerHeading) {
        dividerHeading.textContent = m.dividerTitle || (isHome ? 'Database Directory' : (m.label || 'Directory'));
      }
      if (viewReadout) {
        viewReadout.textContent = m.viewReadout || (isHome ? 'PORTAL DIRECTORY' : (m.label || this.activeRoute.toUpperCase()));
      }

      if (accessBtn) {
        if (isHome) {
          accessBtn.removeAttribute('data-shell-home');
          accessBtn.setAttribute('href', '#portal-directory');
          if (arrow) arrow.setAttribute('class', 'w-3.5 h-3.5 animate-bounce shrink-0');
          if (arrowPath) arrowPath.setAttribute('d', 'M19 14l-7 7m0 0l-7-7m7 7V3');
        } else {
          accessBtn.setAttribute('data-shell-home', 'true');
          accessBtn.setAttribute('href', `${BASE_PATH}index.html`);
          if (arrow) arrow.setAttribute('class', 'w-3.5 h-3.5 animate-bounce-x shrink-0');
          if (arrowPath) arrowPath.setAttribute('d', 'M10 19l-7-7m0 0l7-7m-7 7h18');
        }
      }

      if (homeCtrls) homeCtrls.classList.toggle('hidden', !isHome);
      if (frameCtrls) frameCtrls.classList.toggle('hidden', isHome);

      const navTarget = m.navMatch || (isHome ? 'home' : this.activeRoute);
      document.querySelectorAll('.shell-nav-link').forEach(link => {
        const isActive =
          navTarget === 'home'
            ? link.hasAttribute('data-shell-home')
            : link.getAttribute('data-shell-route') === navTarget;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });

      document.querySelectorAll('[data-frame-tab]').forEach(tab => {
        const isTab = tab.getAttribute('data-frame-tab') === this.activeRoute;
        tab.className = isTab
          ? 'px-2.5 py-1 rounded bg-[#142410] border border-[#C0A36A] text-[#C0A36A] font-mono text-xs'
          : 'px-2.5 py-1 rounded bg-[#0B0D0A]/75 border border-[#5F5541]/60 text-[#D8D5CA]/80 hover:border-[#C0A36A] font-mono text-xs';
      });
    },

    clearFrameSlots(slots) {
      if (slots.portalRoot) {
        slots.portalRoot.classList.add('hidden');
        slots.portalRoot.innerHTML = '';
      }
      if (slots.auxTop) {
        slots.auxTop.classList.add('hidden');
        slots.auxTop.innerHTML = '';
      }
      if (slots.unboxed) {
        slots.unboxed.classList.add('hidden');
        slots.unboxed.innerHTML = '';
      }
      if (slots.bezelBox) {
        slots.bezelBox.classList.add('hidden');
      }
      if (slots.bezelBody) {
        slots.bezelBody.innerHTML = '';
      }
      if (slots.auxBottom) {
        slots.auxBottom.classList.add('hidden');
        slots.auxBottom.innerHTML = '';
      }
      if (slots.homeDividerControls) {
        slots.homeDividerControls.innerHTML = '';
      }
    },

    instantScrollTo(topY) {
      if (typeof window.scrollTo !== 'function') return;
      const htmlEl = document.documentElement;
      const prevBehavior = htmlEl ? htmlEl.style.scrollBehavior : '';
      if (htmlEl) htmlEl.style.scrollBehavior = 'auto';
      try {
        window.scrollTo({ top: topY, behavior: 'instant' });
      } catch (err) {
        window.scrollTo(0, topY);
      } finally {
        if (htmlEl) htmlEl.style.scrollBehavior = prevBehavior;
      }
    },

    alignDividerScroll(prevScrollY, dividerEl, prevDividerTop) {
      if (prevScrollY <= 2) {
        this.instantScrollTo(0);
        return;
      }
      if (!dividerEl || prevDividerTop === null || prevDividerTop === undefined) return;
      const curScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const nextDividerTop = dividerEl.getBoundingClientRect().top;
      const targetScrollY = Math.max(0, curScrollY + (nextDividerTop - prevDividerTop));
      if (Math.abs(targetScrollY - curScrollY) > 0.5) {
        this.instantScrollTo(targetScrollY);
      }
    },

    activateRoute(routeName, updateHistory, targetPayload, options = {}) {
      const mod = this.modules.get(routeName);
      const slots = this.getSlots();
      if (!mod || (!slots.portalRoot && !slots.frameView)) return false;

      const isHome = routeName === 'home';
      const sameRoute = this.activeRoute === routeName && this.activeModule === mod;
      const preserveScroll = Boolean(options && options.preserveScroll) && !targetPayload;
      const routeGen = ++this._routeGeneration;

      if (slots.frameView) {
        slots.frameView.style.minHeight = '';
      }

      const prevScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const dividerEl = preserveScroll ? document.getElementById('shell-lower-divider') : null;
      const prevDividerTop = dividerEl ? dividerEl.getBoundingClientRect().top : null;
      const state = CanonModel.getState();
      const data = CanonModel.rawData ? CanonModel.composeActiveData() : null;

      if (!sameRoute) {
        if (!isHome && preserveScroll && prevScrollY > 2 && slots.frameView) {
          const tempMinH = Math.max(
            slots.frameView.offsetHeight || 0,
            Math.ceil((window.innerHeight || 0) - Math.max(0, prevDividerTop || 0))
          );
          if (tempMinH > 0) {
            slots.frameView.style.minHeight = `${tempMinH}px`;
          }
        }

        if (this.activeModule && typeof this.activeModule.unmount === 'function') {
          try {
            this.activeModule.unmount({ slots, basePath: BASE_PATH, codex: window.RatarCodex });
          } catch (err) {
            console.error(`Error unmounting route ${this.activeRoute}:`, err);
          }
        }
        this.clearFrameSlots(slots);

        this.activeRoute = routeName;
        this.activeModule = mod;

        if (isHome) {
          if (slots.frameView) slots.frameView.classList.add('hidden');
          if (slots.portalRoot) slots.portalRoot.classList.remove('hidden');
        } else {
          if (slots.portalRoot) slots.portalRoot.classList.add('hidden');
          if (slots.frameView) slots.frameView.classList.remove('hidden');
          if (slots.unboxed) {
            slots.unboxed.classList.toggle('hidden', Boolean(mod.usesBezel));
          }
          if (slots.bezelBox) {
            slots.bezelBox.classList.toggle('hidden', !mod.usesBezel);
          }
        }

        this.updateHeroAndChrome(mod.meta, isHome);

        try {
          mod.mount(slots, {
            route: routeName,
            target: targetPayload || null,
            state,
            data,
            basePath: BASE_PATH,
            codex: window.RatarCodex,
            isEmbedded: isEmbeddedSubframe,
            preserveScroll
          });
        } catch (err) {
          console.error(`Error mounting route ${routeName}:`, err);
        }

        if (!data) {
          CanonModel.loadData()
            .then(loaded => {
              if (
                this.activeRoute === routeName &&
                this.activeModule === mod &&
                typeof mod.onContinuityChange === 'function'
              ) {
                mod.onContinuityChange(CanonModel.getState(), loaded);
              }
            })
            .catch(() => { })
            .then(() => {
              if (preserveScroll && routeGen === this._routeGeneration) {
                if (slots.frameView) slots.frameView.style.minHeight = '';
              }
            });
        }
      } else if (!targetPayload && typeof mod.onReenter === 'function') {
        try {
          mod.onReenter({
            slots,
            basePath: BASE_PATH,
            codex: window.RatarCodex,
            preserveScroll
          });
        } catch (err) {
          console.error(`Error re-entering route ${routeName}:`, err);
        }
      }

      if (updateHistory) {
        try {
          const hashStr = isHome ? '#top' : `#${routeName}`;
          const targetUrl = isSubpage ? `${BASE_PATH}index.html${hashStr}` : hashStr;
          window.history.pushState({ codexView: routeName }, '', targetUrl);
        } catch (e) { }
      }

      if (targetPayload) {
        if (slots.frameView) slots.frameView.style.minHeight = '';
        if (typeof mod.navigateTo === 'function') {
          setTimeout(() => {
            if (this.activeRoute === routeName && this.activeModule === mod) {
              mod.navigateTo(targetPayload, { slots, basePath: BASE_PATH, codex: window.RatarCodex });
            }
          }, sameRoute ? 10 : 50);
        } else if (typeof targetPayload === 'string') {
          setTimeout(() => {
            const el = document.getElementById(targetPayload);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 60);
        }
      } else if (preserveScroll) {
        if (sameRoute || data) {
          if (slots.frameView) slots.frameView.style.minHeight = '';
        }
        this.alignDividerScroll(prevScrollY, dividerEl, prevDividerTop);
      } else {
        if (slots.frameView) slots.frameView.style.minHeight = '';
        if (!sameRoute) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }

      this.updateHeaderHeight();
      return true;
    },

    findModuleForHash(hash) {
      if (!hash) return null;
      for (const [routeName, mod] of this.modules.entries()) {
        if (typeof mod.matchesTarget === 'function' && mod.matchesTarget(hash)) {
          return routeName;
        }
      }
      return null;
    },

    resolveLocation(updateHistory) {
      if (!this.hasSpaViewport()) return false;
      const hash = window.location.hash.replace(/^#/, '');
      const frameView = document.getElementById('directory-frame-view');
      const initialRouteAttr =
        (frameView && frameView.getAttribute('data-initial-route')) ||
        document.body.getAttribute('data-initial-shell-route') ||
        '';
      const initialTargetAttr =
        (frameView && frameView.getAttribute('data-initial-target')) ||
        document.body.getAttribute('data-initial-shell-target') ||
        '';

      if (hash && this.modules.has(hash)) {
        return this.activateRoute(hash, Boolean(updateHistory), null);
      }

      if (hash) {
        const ownerRoute = this.findModuleForHash(hash);
        if (ownerRoute) {
          return this.activateRoute(ownerRoute, Boolean(updateHistory), hash);
        }
      }

      if (hash === 'top' || hash === 'home') {
        return this.activateRoute('home', Boolean(updateHistory), null);
      }

      if (initialRouteAttr && this.modules.has(initialRouteAttr)) {
        return this.activateRoute(initialRouteAttr, Boolean(updateHistory), hash || initialTargetAttr || null);
      }

      if (this.modules.has('home')) {
        return this.activateRoute('home', Boolean(updateHistory), null);
      }
      return false;
    },

    onContinuityChange(state, composedData) {
      if (this.activeModule && typeof this.activeModule.onContinuityChange === 'function') {
        try {
          this.activeModule.onContinuityChange(state, composedData);
        } catch (err) {
          console.error('Module continuity update error:', err);
        }
      }
    }
  };

  /* =========================================================================
     LAYER 1 CONTROLLER: SIDEBAR & GLOBAL SEARCH (DATA-ONLY, NO DOM SCRAPING)
     ========================================================================= */
  const SidebarController = {
    toggle(forceOpen) {
      const drawer = document.getElementById('codex-sidebar');
      const backdrop = document.getElementById('codex-sidebar-backdrop');
      if (!drawer) return;
      const isOpen = !drawer.classList.contains('-translate-x-full');
      const next = typeof forceOpen === 'boolean' ? forceOpen : !isOpen;
      if (next) {
        drawer.classList.remove('-translate-x-full');
        if (backdrop) backdrop.classList.remove('hidden');
      } else {
        drawer.classList.add('-translate-x-full');
        if (backdrop) backdrop.classList.add('hidden');
      }
    },

    init() {
      document.querySelectorAll('[data-sidebar-toggle]').forEach(btn => {
        btn.addEventListener('click', () => this.toggle());
      });
      const backdrop = document.getElementById('codex-sidebar-backdrop');
      if (backdrop) backdrop.addEventListener('click', () => this.toggle(false));
    }
  };

  const SearchController = {
    open() {
      const modal = document.getElementById('search-modal');
      const input = document.getElementById('search-input');
      if (!modal) return;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      this.render(input ? input.value : '');
      setTimeout(() => input && input.focus(), 50);
    },

    close() {
      const modal = document.getElementById('search-modal');
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    },

    async render(query) {
      const resultsEl = document.getElementById('search-results');
      if (!resultsEl) return;

      const composed = await CanonModel.loadData();
      if (!composed) return;
      const normalizeApostrophes = s => String(s || '').replace(/[\u2018\u2019'`]/g, "'").toLowerCase();
      const q = normalizeApostrophes(query).trim();
      const pool = [
        {
          title: "IRW ch’Ratar UX Sub-Frame [01–55]",
          category: 'Archives • Bridge Console',
          desc: '55-body interactive Romulan bridge plate & subspace telemetry synthesizer subframe.',
          route: 'archives',
          targetId: 'chratar-body-01',
          url: `${BASE_PATH}index.html#chratar-body-01`
        },
        {
          title: '17 Exodus Arks of S’task’s Flotilla',
          category: 'Archives • Bay 04 Exodus',
          desc: 'Generation arks roster from Old Vulcan to 128 Trianguli (ch’Rihan & ch’Havran).',
          route: 'archives',
          targetId: 'bay-exodus',
          url: `${BASE_PATH}index.html#bay-exodus`
        }
      ];

      // Query strictly from dynamically composed Layer 2 Canon Slices (no DOM scraping!)
      (composed.compendium || []).forEach(c => {
        pool.push({
          title: c.title,
          category: `Compendium • ${c.sectionLabel || 'Archive'}`,
          desc: c.summary || (c.facts && c.facts[0] && c.facts[0].body) || '',
          route: 'compendium',
          targetId: c.id,
          url: `${BASE_PATH}index.html#${c.id}`
        });
      });

      const visibleFeaturedIds = new Set();
      (composed.people || []).forEach(p => {
        visibleFeaturedIds.add(p.id);
        pool.push({
          title: p.name,
          category: `Rhadai Dossier • ${p.faction}`,
          desc: `${p.title} — ${p.summary}`,
          route: 'people',
          targetId: p.id,
          url: `${BASE_PATH}index.html#${p.id}`
        });
      });

      (composed.rhadaiMatrix || []).forEach(m => {
        if (m.featuredDossierId && visibleFeaturedIds.has(m.featuredDossierId)) return;
        const aliasPart = m.aliases && m.aliases.length ? ` (aka ${m.aliases.join(', ')})` : '';
        pool.push({
          title: `${m.name}${aliasPart}`,
          category: `Rhadai Matrix • ${m.group}`,
          desc: `${m.species} • ${m.era} — ${m.summary}`,
          route: 'people',
          targetId: m.id,
          url: `${BASE_PATH}index.html#${m.id}`
        });
      });

      (composed.timeline || []).forEach(t => {
        pool.push({
          title: `${t.year}: ${t.title}`,
          category: `Chronicles • ${t.epochLabel}`,
          desc: t.desc,
          route: 'timeline',
          targetId: t.id,
          url: `${BASE_PATH}index.html#${t.id}`
        });
      });

      ((composed.archives && composed.archives.vessels) || []).forEach(v => {
        pool.push({
          title: v.name,
          category: `Shiar Archives • ${v.classType}`,
          desc: v.desc,
          route: 'archives',
          targetId: `vessel-${v.id}`,
          url: `${BASE_PATH}index.html#vessel-${v.id}`
        });
      });

      const lexItems = (composed.lexiconHandbook && composed.lexiconHandbook.lexicon) || [];
      lexItems.forEach(l => {
        const slug = `lex-${(l.term || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        pool.push({
          title: `${l.term} (${l.pos})`,
          category: `Lexicon • ${l.tier}`,
          desc: `${l.translation} — Source: ${l.source}`,
          route: 'lexicon',
          targetId: slug,
          url: `${BASE_PATH}index.html#${slug}`
        });
      });

      const matches = q
        ? pool.filter(
          item =>
            normalizeApostrophes(item.title).includes(q) ||
            normalizeApostrophes(item.desc).includes(q) ||
            normalizeApostrophes(item.category).includes(q)
        )
        : pool.slice(0, 12);

      resultsEl.innerHTML =
        matches
          .slice(0, 20)
          .map(
            item => `
          <a
            href="${escapeHtml(item.url)}"
            data-search-shell-route="${escapeHtml(item.route)}"
            data-search-target="${escapeHtml(item.targetId || '')}"
            class="block p-3.5 rounded-lg bg-[#0B0D0A]/90 border border-[#5F5541]/60 hover:border-[#C0A36A] transition-all"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-display text-xs sm:text-sm uppercase tracking-wider text-[#C0A36A]">${escapeHtml(item.title)}</span>
              <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-[#142410] text-[#D8D5CA]/85 border border-[#906824]/50 flex-shrink-0">${escapeHtml(item.category)}</span>
            </div>
            <p class="text-xs text-[#D8D5CA]/75 mt-1 line-clamp-2">${escapeHtml(item.desc)}</p>
          </a>
        `
          )
          .join('') ||
        `<div class="p-4 text-center font-mono text-xs text-[#C0A36A]/70">No matching records under active Canon Mode.</div>`;
    },

    init() {
      if (this._initialized) return;
      this._initialized = true;

      const modal = document.getElementById('search-modal');
      const resultsEl = document.getElementById('search-results');

      if (resultsEl) {
        resultsEl.addEventListener('click', e => {
          const resultLink = e.target.closest('a[data-search-shell-route]');
          if (!resultLink) return;
          const route = resultLink.getAttribute('data-search-shell-route');
          const targetId = resultLink.getAttribute('data-search-target');
          if (route && ShellController.hasSpaViewport() && ShellController.modules.has(route)) {
            e.preventDefault();
            this.close();
            ShellController.activateRoute(route, true, targetId || null);
            return;
          }
          const mod = route ? ShellController.modules.get(route) : null;
          if (
            mod &&
            typeof mod.handleStandaloneTarget === 'function' &&
            mod.handleStandaloneTarget(targetId)
          ) {
            e.preventDefault();
            this.close();
            return;
          }
          this.close();
        });
      }

      document.addEventListener('click', e => {
        const trigger = e.target.closest('[data-open-search], #open-search-btn');
        if (trigger) {
          e.preventDefault();
          e.stopPropagation();
          this.open();
          return;
        }
        if (e.target.closest('#close-search-btn')) {
          e.preventDefault();
          this.close();
          return;
        }
        const activeModal = document.getElementById('search-modal');
        if (activeModal && e.target === activeModal) {
          this.close();
        }
      });

      document.addEventListener('input', e => {
        if (e.target && e.target.id === 'search-input') {
          this.render(e.target.value);
        }
      });
    }
  };

  /* =========================================================================
     GLOBAL PUBLIC API (window.RatarCodex)
     ========================================================================= */
  window.RatarCodex = {
    basePath: BASE_PATH,
    isEmbedded: isEmbeddedSubframe,
    openSearch: () => SearchController.open(),
    closeSearch: () => SearchController.close(),
    getState: () => CanonModel.getState(),
    getActiveData: () => CanonModel.activeSnapshot || CanonModel.composeActiveData(),
    setHistoricalMode: mode => CanonModel.setHistoricalMode(mode),
    toggleTrilogyMode: forceVal => CanonModel.toggleTrilogyMode(forceVal),
    setSpoilerGuard: (guardVal, silent = false) => CanonModel.setSpoilerGuard(guardVal, silent),
    resetContinuity: () => CanonModel.resetToDefault(),
    matchesContinuity: (layers, bookNum, book) => CanonModel.matchesContinuity(layers, bookNum, book),
    loadData: () => CanonModel.loadData(),
    subscribe: fn => CanonModel.subscribe(fn),
    registerModule: (routeName, moduleDef) => ShellController.registerModule(routeName, moduleDef),
    openShellDirectory: (route, updateHistory = true, targetPayload = null, options = undefined) =>
      ShellController.activateRoute(route, updateHistory, targetPayload, options),
    showShellHome: (updateHistory = true) =>
      ShellController.activateRoute('home', updateHistory, null),
    refreshActiveMeta: metaPatch => {
      if (!ShellController.activeModule) return;
      const merged = Object.assign({}, ShellController.activeModule.meta || {}, metaPatch || {});
      ShellController.updateHeroAndChrome(merged, ShellController.activeRoute === 'home');
    },
    getActiveRoute: () => ShellController.activeRoute,
    updateShellHeaderHeight: () => ShellController.updateHeaderHeight(),
    escapeHtml,
    // Convenience delegation helpers preserving existing cross-link hooks cleanly via Router
    navigateToCompendiumEntry: (targetId, bookFilter) => {
      if (bookFilter) CanonModel.setSpoilerGuard(bookFilter);
      if (!ShellController.activateRoute('compendium', true, targetId)) {
        window.location.href = `${BASE_PATH}index.html#${targetId || 'compendium'}`;
      }
    },
    selectPersonDossier: personId => {
      if (!ShellController.activateRoute('people', true, personId)) {
        window.location.href = `${BASE_PATH}index.html#${personId || 'people'}`;
      }
    },
    selectTimelineEpoch: epochId => {
      if (!ShellController.activateRoute('timeline', true, { epochId })) {
        window.location.href = `${BASE_PATH}index.html#${epochId || 'timeline'}`;
      }
    },
    selectTimelineEvent: eventId => {
      if (!ShellController.activateRoute('timeline', true, eventId)) {
        window.location.href = `${BASE_PATH}index.html#${eventId || 'timeline'}`;
      }
    },
    navigateToLexiconTerm: term => {
      const slug = term ? `lex-${term}` : null;
      if (!ShellController.activateRoute('lexicon', true, slug)) {
        window.location.href = `${BASE_PATH}index.html#${slug || 'lexicon'}`;
      }
    }
  };

  /* =========================================================================
     BOOTSTRAP SHELL ON DOMCONTENTLOADED / READY
     ========================================================================= */
  function bootShell() {
    mountShellHost();
    ShellController.domReady = true;

    ShellController.updateHeaderHeight();
    window.addEventListener('resize', () => ShellController.updateHeaderHeight());

    const handleScrollState = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const isScrolled = scrollY > 60;
      if (document.body && document.body.classList.contains('shell-scrolled') !== isScrolled) {
        document.body.classList.toggle('shell-scrolled', isScrolled);
      }
    };
    window.addEventListener('scroll', handleScrollState, { passive: true });
    handleScrollState();

    // Bind Layer 2 Control Deck switches
    document.querySelectorAll('[data-canon-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        CanonModel.setHistoricalMode(btn.getAttribute('data-canon-mode'));
      });
    });

    document.querySelectorAll('[data-trilogy-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        CanonModel.toggleTrilogyMode();
      });
    });

    const toggleHudBtn = document.getElementById('toggle-hud-btn');
    if (toggleHudBtn) {
      toggleHudBtn.addEventListener('click', () => ParallaxController.toggleVista());
    }

    // Bind in-frame link interception (zero page reload across all registered SPA routes)
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href], button[data-shell-route], button[data-shell-home]');
      if (!link || link.hasAttribute('data-bypass-shell')) return;
      if (!ShellController.hasSpaViewport()) return;

      if (link.hasAttribute('data-shell-home')) {
        if (ShellController.modules.has('home')) {
          event.preventDefault();
          ShellController.activateRoute('home', true, null);
        }
        return;
      }

      const route = link.getAttribute('data-shell-route');
      if (route && ShellController.modules.has(route)) {
        const href = link.getAttribute('href') || '';
        const hashIdx = href.indexOf('#');
        const rawHash = hashIdx !== -1 ? href.slice(hashIdx + 1) : '';
        const target =
          rawHash && rawHash !== route && rawHash !== 'top' && rawHash !== 'home' ? rawHash : null;
        const preserveScroll = link.hasAttribute('data-frame-tab');
        event.preventDefault();
        ShellController.activateRoute(route, true, target, { preserveScroll });
      }
    });

    window.addEventListener('popstate', () => ShellController.resolveLocation(false));
    window.addEventListener('hashchange', () => ShellController.resolveLocation(false));

    window.addEventListener('keydown', e => {
      const searchInput = document.getElementById('search-input');
      if (
        e.key === '/' &&
        document.activeElement !== searchInput &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        SearchController.open();
      } else if (e.key === 'Escape') {
        SearchController.close();
        SidebarController.toggle(false);
        if (ParallaxController.vistaMode) {
          ParallaxController.toggleVista(false);
        }
      }
    });

    SidebarController.init();
    SearchController.init();
    ParallaxController.init();

    // Load data & sync initial Layer 2 state + resolve initial Layer 3 route
    CanonModel.loadData().then(composed => {
      CanonOverlayController.render(CanonModel.getState(), composed);
    });
    CanonOverlayController.render(CanonModel.getState(), null);
    ShellController.resolveLocation(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootShell);
  } else {
    bootShell();
  }
})(window, document);
