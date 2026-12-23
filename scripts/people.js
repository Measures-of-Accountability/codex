/**
 * The Rihannsu Codex — Rhadai Biographical Dossiers & Matrix Module (Layer 3 MVC)
 * Directory V ('people' route): Defaults to Featured Intelligence Dossiers while
 * providing a Rhadai Control Pane to toggle into the expanded 665-entry
 * Rihannsu & Havrannsu Biographical Matrix, dynamically filtered by Canon Mode.
 */
(function (window, document) {
  'use strict';

  function esc(str) {
    if (window.RatarCodex && typeof window.RatarCodex.escapeHtml === 'function') {
      return window.RatarCodex.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* =========================================================================
     MODEL: Featured Dossiers + Expanded Biographical Matrix State
     ========================================================================= */
  const PeopleModel = {
    // Primary presentation mode: 'featured' (default) | 'matrix'
    activeMode: 'featured',

    // Featured Intelligence Dossiers state (retains original landing filters)
    FACTIONS: [
      'All',
      'Pre-Sundering & Awakening',
      'Galae Command',
      'Shiar Senate & Praetorate',
      'Tal Shiar & Clandestine Orders',
      'Measures of Accountability Figures'
    ],
    activeFaction: 'All',
    searchQuery: '',

    // Expanded Biographical Matrix state — 2 main categories: Rihannsu & Havrannsu
    LINEAGES: [
      { id: 'all', label: 'All Peoples', sub: 'Rihannsu & Havrannsu Unified' },
      { id: 'rihannsu', label: 'Rihannsu', sub: 'Romulan Imperial & Republic Matrix' },
      { id: 'havrannsu', label: 'Havrannsu', sub: 'Reman Personnel, Leaders & Hybrids' }
    ],
    RIHANNSU_BRANCHES: [
      { id: 'all', label: 'All Rihannsu Branches' },
      { id: 'fleet', label: 'Galae / Fleet Command', group: 'Rihannsu Fleet & Military Command' },
      { id: 'senate', label: 'Shiar Senate & State', group: 'Rihannsu Senate, Praetors & State Officials' },
      { id: 'intelligence', label: 'Tal Shiar & Zhat Vash', group: 'Rihannsu Intelligence, Tal Shiar & Zhat Vash' },
      { id: 'civilians', label: 'Civilians, Scholars & Exiles', group: 'Rihannsu Civilians, Scientists, Exiles & Other Entries' }
    ],
    ERA_GROUPS: [
      'All',
      'Ancient / Sundering',
      '19th–21st c.',
      '22nd c.',
      '23rd c.',
      '24th c.',
      '25th c.',
      '27th–32nd c.',
      'Unspecified'
    ],
    SOURCE_FILTERS: [
      { id: 'all', label: 'All Archival Sources' },
      { id: 'alpha', label: 'Memory Alpha (Screen Canon)' },
      { id: 'beta', label: 'Memory Beta (Literature & Lore)' },
      { id: 'sto', label: 'STO Wiki (Star Trek Online)' },
      { id: 'featured', label: '★ Linked to Featured Dossier' }
    ],

    matrixLineage: 'all',      // 'all' | 'rihannsu' | 'havrannsu'
    matrixBranch: 'all',       // 'all' | 'fleet' | 'senate' | 'intelligence' | 'civilians'
    matrixEra: 'All',
    matrixSource: 'all',
    matrixLetter: 'ALL',
    matrixSearch: '',
    matrixView: 'table',       // 'table' | 'cards'
    matrixPageSize: 50,        // 50 | 100 | 0 (All)
    matrixPage: 1,
    expandedMatrixId: null,
    highlightedId: null,

    latestData: null,

    getVisiblePeople(data) {
      if (!data || !Array.isArray(data.people)) return [];
      if (!window.RatarCodex) return data.people;
      return data.people.filter(p =>
        window.RatarCodex.matchesContinuity(p.continuity, p.bookNum, p.book)
      );
    },

    getFilteredPeople(visiblePeople) {
      return visiblePeople.filter(p => {
        if (this.activeFaction !== 'All' && p.faction !== this.activeFaction) return false;
        if (this.searchQuery) {
          const q = this.searchQuery.toLowerCase();
          const hay = `${p.name} ${p.title} ${p.faction} ${p.era} ${p.summary} ${p.details}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    },

    getRawMatrix(data) {
      if (data && Array.isArray(data.rhadaiMatrix)) return data.rhadaiMatrix;
      if (data && data.raw && Array.isArray(data.raw.rhadaiMatrix)) return data.raw.rhadaiMatrix;
      if (window.RATAR_LORE_PAYLOAD && Array.isArray(window.RATAR_LORE_PAYLOAD.rhadaiMatrix)) {
        return window.RATAR_LORE_PAYLOAD.rhadaiMatrix;
      }
      return [];
    },

    getVisibleMatrix(data) {
      if (data && Array.isArray(data.rhadaiMatrix)) return data.rhadaiMatrix;
      const raw = this.getRawMatrix(data);
      if (!window.RatarCodex) return raw;
      return raw.filter(m => window.RatarCodex.matchesContinuity(m.continuity));
    },

    isHavrannsuEntry(entry) {
      if (!entry) return false;
      return entry.branchKey === 'havrannsu' || (entry.species || '').toLowerCase().includes('havrannsu');
    },

    matchesLineage(entry, lineage) {
      if (lineage === 'all') return true;
      const isHav = this.isHavrannsuEntry(entry);
      return lineage === 'havrannsu' ? isHav : !isHav;
    },

    matchesMatrixFilters(entry, opts = {}) {
      const lineage = opts.ignoreLineage ? 'all' : this.matrixLineage;
      const branch = opts.ignoreBranch ? 'all' : this.matrixBranch;
      const letter = opts.ignoreLetter ? 'ALL' : this.matrixLetter;

      if (!this.matchesLineage(entry, lineage)) return false;
      if (lineage !== 'havrannsu' && branch !== 'all' && entry.branchKey !== branch) return false;
      if (this.matrixEra !== 'All' && entry.eraGroup !== this.matrixEra) return false;

      if (this.matrixSource !== 'all') {
        const srcs = (entry.sources || []).map(s => (s.label || '').toLowerCase());
        if (this.matrixSource === 'alpha' && !srcs.some(s => s.includes('memory alpha'))) return false;
        if (this.matrixSource === 'beta' && !srcs.some(s => s.includes('memory beta'))) return false;
        if (this.matrixSource === 'sto' && !entry.isSto && !srcs.some(s => s.includes('sto'))) return false;
        if (this.matrixSource === 'featured' && !entry.featuredDossierId) return false;
      }

      if (letter !== 'ALL') {
        const initial = ((entry.name || '').trim()[0] || '').toUpperCase();
        if (initial !== letter) return false;
      }

      if (this.matrixSearch) {
        const q = this.matrixSearch.toLowerCase().trim();
        if (q) {
          const aliases = (entry.aliases || []).join(' ');
          const srcs = (entry.sources || []).map(s => s.label).join(' ');
          const hay = `${entry.name} ${aliases} ${entry.species} ${entry.era} ${entry.group} ${entry.continuityLabel} ${entry.summary} ${srcs}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
      }

      return true;
    },

    getFilteredMatrix(visibleMatrix, opts) {
      return visibleMatrix.filter(entry => this.matchesMatrixFilters(entry, opts));
    },

    getMatrixCountsByLineage(visibleMatrix) {
      let rihannsu = 0;
      let havrannsu = 0;
      for (const m of visibleMatrix) {
        if (this.isHavrannsuEntry(m)) havrannsu++;
        else rihannsu++;
      }
      return { all: visibleMatrix.length, rihannsu, havrannsu };
    },

    getFeaturedMap(data) {
      const map = new Map();
      const rawPeople =
        (data && data.raw && Array.isArray(data.raw.people) && data.raw.people) ||
        (data && Array.isArray(data.people) && data.people) ||
        [];
      rawPeople.forEach(p => map.set(p.id, p));
      return map;
    },

    getMatrixByFeaturedId(data) {
      const map = new Map();
      this.getVisibleMatrix(data).forEach(m => {
        if (m.featuredDossierId && !map.has(m.featuredDossierId)) {
          map.set(m.featuredDossierId, m);
        }
      });
      return map;
    },

    resetMatrixFilters() {
      this.matrixLineage = 'all';
      this.matrixBranch = 'all';
      this.matrixEra = 'All';
      this.matrixSource = 'all';
      this.matrixLetter = 'ALL';
      this.matrixSearch = '';
      this.matrixPage = 1;
    }
  };

  /* =========================================================================
     VIEW: Original Landing + Rhadai Control Pane + Full Biographical Matrix
     ========================================================================= */
  const PeopleView = {
    renderBadges(layers, book, isSto) {
      const out = [];
      if ((layers || []).includes('alpha')) {
        out.push('<span class="px-2 py-0.5 rounded text-[10px] font-mono badge-alpha">ALPHA // SC</span>');
      }
      if ((layers || []).includes('beta')) {
        out.push('<span class="px-2 py-0.5 rounded text-[10px] font-mono badge-beta">BETA // BC</span>');
      }
      if (isSto) {
        out.push('<span class="px-2 py-0.5 rounded text-[10px] font-mono badge-sto">STO</span>');
      }
      if ((layers || []).includes('moa')) {
        const bookLabel = book ? `TRILOGY // ${esc(book.toUpperCase())}` : 'TRILOGY // MOA';
        out.push(`<span class="px-2 py-0.5 rounded text-[10px] font-mono badge-moa">${bookLabel}</span>`);
      }
      return out.join(' ');
    },

    formatCanonLabel(state) {
      const mode = (state && state.historicalMode) || 'combined';
      const map = {
        alpha: 'ALPHA CANON (SCREEN ONLY)',
        beta: 'BETA CANON (LITERATURE & LORE)',
        combined: 'COMBINED MATRIX (ALPHA + BETA)'
      };
      const base = map[mode] || map.combined;
      return state && state.trilogyMode ? `${base} + MOA` : base;
    },

    renderStandaloneHeader(container, basePath) {
      const bp = basePath || '';
      container.innerHTML = `
        <div id="frame-panel-people">
          <div class="mb-6 pb-4 border-b border-[#5F5541]/60 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="font-mono text-xs uppercase tracking-[0.22em] text-[#C0A36A]">
                DIRECTORY V // ROMULAN &amp; REMAN PEOPLE(S)
              </div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold gold-gradient-text uppercase tracking-wider mt-1">
                Rhadai Dossiers
              </h2>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <a
                href="${bp}index.html#timeline"
                data-shell-route="timeline"
                class="px-3.5 py-1.5 rounded bg-[#142410] hover:bg-[#906824] text-[#C0A36A] hover:text-[#0B0D0A] border border-[#906824] font-mono text-xs uppercase tracking-wider transition-all"
              >
                ← Switch to Timeline
              </a>
            </div>
          </div>

          <div id="people-console-root" class="space-y-6"></div>
        </div>
      `;
    },

    ensureShell(root) {
      if (root.querySelector('[data-people-shell]')) return false;
      root.innerHTML = `
        <div data-people-shell class="space-y-6">
          <!-- Rhadai Control Pane (Always Visible — Toggles Featured Dossiers <-> Full Matrix by Canon Mode) -->
          <div data-rhadai-control-pane></div>

          <!-- View 1: Featured Intelligence Dossiers (Default Landing) -->
          <div data-people-featured-view class="space-y-6">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#0B0D0A]/80 p-4 rounded-xl border border-[#5F5541]/60">
              <div class="relative flex-grow max-w-xl">
                <input
                  type="text"
                  data-people-search
                  value="${esc(PeopleModel.searchQuery)}"
                  placeholder="Search commanders, Praetors, Pre-Sundering philosophers, or House lineages..."
                  class="w-full px-4 py-2.5 rounded-lg bg-[#0B0D0A] border border-[#906824]/70 text-sm text-[#D8D5CA] placeholder-[#D8D5CA]/40 focus:outline-none focus:border-[#C0A36A]"
                />
              </div>
              <div data-people-count class="font-mono text-xs text-[#C0A36A]"></div>
            </div>

            <div data-people-factions class="flex flex-wrap gap-2"></div>

            <div data-people-grid class="grid grid-cols-1 md:grid-cols-2 gap-5"></div>
          </div>

          <!-- View 2: Full Biographical Matrix (Rihannsu & Havrannsu) -->
          <div data-people-matrix-view class="space-y-5 hidden">
            <!-- 2 Main Categories: Rihannsu & Havrannsu -->
            <div data-matrix-lineage-bar></div>

            <!-- Filter Deck (Search, Era, Source, Branch Sub-filters, A-Z Ribbon) -->
            <div class="rhadai-filter-deck">
              <div class="rhadai-filter-grid">
                <div class="rhadai-search-wrap">
                  <input
                    type="text"
                    data-matrix-search
                    value="${esc(PeopleModel.matrixSearch)}"
                    placeholder="Search 665+ Rihannsu &amp; Havrannsu names, aliases, summaries, sources..."
                    class="rhadai-input"
                    aria-label="Search Biographical Matrix"
                  />
                  <button type="button" data-matrix-search-clear class="rhadai-search-clear hidden" title="Clear search">✕</button>
                </div>
                <div>
                  <select data-matrix-era class="rhadai-select" aria-label="Filter by Era"></select>
                </div>
                <div>
                  <select data-matrix-source class="rhadai-select" aria-label="Filter by Archival Source"></select>
                </div>
                <div>
                  <select data-matrix-pagesize class="rhadai-select" aria-label="Entries per page">
                    <option value="50">50 per page</option>
                    <option value="100">100 per page</option>
                    <option value="0">Show All</option>
                  </select>
                </div>
                <button type="button" data-matrix-reset class="rhadai-reset-btn">↺ Reset</button>
              </div>

              <div data-matrix-branches></div>
              <div data-matrix-az class="rhadai-az-ribbon" aria-label="Alphabetical quick jump"></div>
            </div>

            <!-- Matrix Toolbar + Paginated Output -->
            <div data-matrix-toolbar class="rhadai-toolbar"></div>
            <div data-matrix-pagination-top></div>
            <div data-matrix-results></div>
            <div data-matrix-pagination-bottom></div>
          </div>
        </div>
      `;
      return true;
    },

    renderControlPane(root, state, visiblePeople, visibleMatrix) {
      const paneEl = root.querySelector('[data-rhadai-control-pane]');
      if (!paneEl) return;

      const lineageCounts = PeopleModel.getMatrixCountsByLineage(visibleMatrix);
      const isFeatured = PeopleModel.activeMode === 'featured';
      const canonLabel = this.formatCanonLabel(state);

      paneEl.innerHTML = `
        <section class="rhadai-control-pane" aria-label="Rhadai Dossiers Presentation Control Pane">
          <div class="rhadai-control-top">
            <div class="rhadai-crest-group">
              <div class="rhadai-crest-bars" aria-hidden="true">
                <span class="rhadai-crest-gold"></span>
                <span class="rhadai-crest-emerald"></span>
              </div>
              <div>
                <div class="font-display text-base sm:text-lg font-bold tracking-wider uppercase text-[#E2CA96]">
                  D'Rhadai ch'Rihan &amp; ch'Havran
                </div>
                <div class="font-mono text-[11px] text-[#D8D5CA]/70">
                  Switch between curated intelligence dossiers and the expanded biographical matrix
                </div>
              </div>
            </div>

            <div class="rhadai-mode-switch" role="tablist" aria-label="Rhadai View Mode">
              <button
                type="button"
                role="tab"
                aria-selected="${isFeatured ? 'true' : 'false'}"
                data-rhadai-mode="featured"
                class="rhadai-mode-btn ${isFeatured ? 'is-active' : ''}"
              >
                <span>★ Featured Intelligence Dossiers</span>
                <span class="rhadai-mode-count">${visiblePeople.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected="${!isFeatured ? 'true' : 'false'}"
                data-rhadai-mode="matrix"
                class="rhadai-mode-btn ${!isFeatured ? 'is-active' : ''}"
              >
                <span>◈ Full Biographical Matrix</span>
                <span class="rhadai-mode-count">${visibleMatrix.length.toLocaleString()}</span>
              </button>
            </div>
          </div>

          <div class="rhadai-telemetry-strip">
            <div class="rhadai-telemetry-pills">
              <span class="rhadai-stat-pill is-canon">CANON LENS: ${esc(canonLabel)}</span>
              <span class="rhadai-stat-pill">RIHANNSU: <strong>${lineageCounts.rihannsu.toLocaleString()}</strong></span>
              <span class="rhadai-stat-pill">HAVRANNSU: <strong>${lineageCounts.havrannsu.toLocaleString()}</strong></span>
            </div>
            <div class="text-[#C0A36A]/85">
              ${isFeatured
                ? 'Viewing curated intelligence dossiers • Toggle Matrix for full archival index'
                : 'Live-filtered by active Canon Mode • Click any entry to inspect dossier &amp; sources'}
            </div>
          </div>
        </section>
      `;
    },

    renderFeaturedView(root, state, data, visiblePeople) {
      const filtered = PeopleModel.getFilteredPeople(visiblePeople);
      const matrixByFeatured = PeopleModel.getMatrixByFeaturedId(data);

      const searchEl = root.querySelector('[data-people-search]');
      if (searchEl && searchEl.value !== PeopleModel.searchQuery) {
        searchEl.value = PeopleModel.searchQuery;
      }

      const countEl = root.querySelector('[data-people-count]');
      if (countEl) {
        countEl.textContent = `${filtered.length} / ${visiblePeople.length} FEATURED RHADAI DOSSIERS`;
      }

      const factionsEl = root.querySelector('[data-people-factions]');
      if (factionsEl) {
        factionsEl.innerHTML = PeopleModel.FACTIONS.map(fac => {
          const isActive = PeopleModel.activeFaction === fac;
          const isMoaFac = fac === 'Measures of Accountability Figures';
          if (isMoaFac && !(state && state.trilogyMode)) {
            return `<button type="button" data-fac="${esc(fac)}" class="px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider bg-[#0B0D0A]/50 text-[#D8D5CA]/45 border border-[#5F5541]/30 hover:border-[#4ADE80]">${esc(fac)} (ENABLE TRILOGY MODE)</button>`;
          }
          return `
            <button
              type="button"
              data-fac="${esc(fac)}"
              class="px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all ${isActive
              ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
              : 'bg-[#0B0D0A]/80 text-[#D8D5CA]/75 hover:text-[#C0A36A] border border-[#5F5541]/60'
            }"
            >
              ${esc(fac)}
            </button>
          `;
        }).join('');
      }

      const gridEl = root.querySelector('[data-people-grid]');
      if (gridEl) {
        gridEl.innerHTML =
          filtered
            .map(p => {
              const linkedMatrix = matrixByFeatured.get(p.id);
              const isHighlighted = PeopleModel.highlightedId === p.id;
              return `
          <div id="${esc(p.id)}" class="shiar-card rounded-xl p-6 flex flex-col justify-between space-y-4 ${isHighlighted ? 'border-[#C0A36A]' : ''}">
            <div class="space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono text-[11px] uppercase tracking-widest text-[#906824]">${esc(p.faction)} • ${esc(p.era)}</span>
                <div class="flex flex-wrap gap-1">${this.renderBadges(p.continuity, p.book, false)}</div>
              </div>
              <div>
                <h3 class="font-display text-lg sm:text-xl font-bold gold-gradient-text uppercase tracking-wider">
                  ${esc(p.name)}
                </h3>
                <div class="font-mono text-xs text-[#C0A36A]/85 mt-0.5">${esc(p.title)}</div>
              </div>
              <blockquote class="p-3 rounded bg-[#0B0D0A]/80 border-l-2 border-[#C0A36A] italic text-xs sm:text-sm text-[#D8D5CA]/90">
                “${esc(p.quote)}”
              </blockquote>
              <p class="text-xs sm:text-sm text-[#D8D5CA]/90 leading-relaxed">
                ${esc(p.summary)}
              </p>
            </div>
            <div class="pt-3 border-t border-[#5F5541]/40 space-y-2.5">
              <div class="text-xs text-[#D8D5CA]/75 leading-relaxed">
                <strong class="font-mono text-[#C0A36A] uppercase tracking-wider">Intelligence Assessment:</strong> ${esc(p.details)}
              </div>
              ${linkedMatrix ? `
                <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#5F5541]/25">
                  <div class="rhadai-source-list">
                    ${(linkedMatrix.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" class="rhadai-source-chip">${esc(s.label)} ↗</a>`).join('')}
                  </div>
                  <button type="button" data-open-matrix-id="${esc(linkedMatrix.id)}" class="badge-featured-link">
                    ◈ View in Matrix →
                  </button>
                </div>
              ` : ''}
            </div>
          </div>
        `;
            })
            .join('') ||
          `<div class="col-span-full p-6 text-center font-mono text-xs text-[#C0A36A]">No featured Rhadai dossiers match current filters.</div>`;
      }
    },

    renderPaginationHtml(page, totalPages, totalItems, startIdx, endIdx) {
      if (totalPages <= 1) return '';
      const buttons = [];
      const windowSize = 2;
      const pages = new Set([1, totalPages]);
      for (let p = Math.max(1, page - windowSize); p <= Math.min(totalPages, page + windowSize); p++) {
        pages.add(p);
      }
      const sorted = Array.from(pages).sort((a, b) => a - b);

      buttons.push(`<button type="button" class="rhadai-page-btn" data-matrix-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>← Prev</button>`);
      let prev = 0;
      for (const p of sorted) {
        if (prev && p - prev > 1) {
          buttons.push('<span class="px-1 text-[#D8D5CA]/45">…</span>');
        }
        buttons.push(`<button type="button" class="rhadai-page-btn ${p === page ? 'is-active' : ''}" data-matrix-page="${p}">${p}</button>`);
        prev = p;
      }
      buttons.push(`<button type="button" class="rhadai-page-btn" data-matrix-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>Next →</button>`);

      return `
        <div class="rhadai-pagination">
          <div class="text-[#D8D5CA]/75">
            Showing <strong class="text-[#C0A36A]">${startIdx + 1}–${endIdx}</strong> of <strong class="text-[#C0A36A]">${totalItems.toLocaleString()}</strong> dossiers (Page ${page} / ${totalPages})
          </div>
          <div class="rhadai-page-btns">${buttons.join('')}</div>
        </div>
      `;
    },

    renderDetailPanel(entry, featuredMap) {
      const isHav = PeopleModel.isHavrannsuEntry(entry);
      const linked = entry.featuredDossierId ? featuredMap.get(entry.featuredDossierId) : null;
      const aliasesHtml = entry.aliases && entry.aliases.length
        ? `<span>ALIASES: <strong class="text-[#D8D5CA]">${esc(entry.aliases.join(', '))}</strong></span>`
        : '';

      return `
        <div class="rhadai-detail-panel ${isHav ? 'is-havrannsu' : ''}">
          <div class="rhadai-detail-meta">
            <span class="px-2 py-0.5 rounded text-[10px] font-mono ${isHav ? 'badge-havrannsu' : 'badge-rihannsu'}">${esc(entry.species.toUpperCase())}</span>
            <span>BRANCH: <strong class="text-[#D8D5CA]">${esc(entry.group)}</strong></span>
            <span>ERA: <strong class="text-[#D8D5CA]">${esc(entry.era)}</strong></span>
            <span>CONTINUITY: <strong class="text-[#D8D5CA]">${esc(entry.continuityLabel)}</strong></span>
            ${aliasesHtml}
          </div>

          <p class="text-sm text-[#D8D5CA]/95 leading-relaxed">${esc(entry.summary)}</p>

          ${linked ? `
            <div class="rhadai-featured-callout">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono text-[11px] uppercase tracking-wider text-[#C0A36A]">★ Linked Shiar Intelligence Dossier — ${esc(linked.title)}</span>
                <button type="button" data-open-featured-id="${esc(linked.id)}" class="badge-featured-link">
                  Open Full Featured Dossier →
                </button>
              </div>
              <blockquote class="italic text-xs sm:text-sm text-[#D8D5CA]/90 border-l-2 border-[#C0A36A] pl-3">
                “${esc(linked.quote)}”
              </blockquote>
              <div class="text-xs text-[#D8D5CA]/80 leading-relaxed">
                <strong class="font-mono text-[#C0A36A] uppercase">Assessment:</strong> ${esc(linked.details)}
              </div>
            </div>
          ` : ''}

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div class="rhadai-source-list">
              <span class="font-mono text-[10px] uppercase tracking-widest text-[#D8D5CA]/55">Sources:</span>
              ${(entry.sources || []).length
                ? entry.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" class="rhadai-source-chip">${esc(s.label)} ↗</a>`).join('')
                : '<span class="font-mono text-xs text-[#D8D5CA]/50">Internal Codex Record</span>'}
            </div>
            <span class="font-mono text-[10px] text-[#D8D5CA]/45 uppercase">RECORD ID: ${esc(entry.id)}</span>
          </div>
        </div>
      `;
    },

    renderMatrixView(root, state, data, visibleMatrix) {
      const featuredMap = PeopleModel.getFeaturedMap(data);

      // Sync search input without clobbering active typing cursor
      const searchEl = root.querySelector('[data-matrix-search]');
      if (searchEl && searchEl.value !== PeopleModel.matrixSearch) {
        searchEl.value = PeopleModel.matrixSearch;
      }
      const clearBtn = root.querySelector('[data-matrix-search-clear]');
      if (clearBtn) {
        clearBtn.classList.toggle('hidden', !PeopleModel.matrixSearch);
      }

      // Sync Era & Source & PageSize selects
      const eraEl = root.querySelector('[data-matrix-era]');
      if (eraEl) {
        eraEl.innerHTML = PeopleModel.ERA_GROUPS.map(
          e => `<option value="${esc(e)}" ${PeopleModel.matrixEra === e ? 'selected' : ''}>${e === 'All' ? 'All Eras / Centuries' : esc(e)}</option>`
        ).join('');
      }
      const srcEl = root.querySelector('[data-matrix-source]');
      if (srcEl) {
        srcEl.innerHTML = PeopleModel.SOURCE_FILTERS.map(
          s => `<option value="${esc(s.id)}" ${PeopleModel.matrixSource === s.id ? 'selected' : ''}>${esc(s.label)}</option>`
        ).join('');
      }
      const psEl = root.querySelector('[data-matrix-pagesize]');
      if (psEl) {
        psEl.value = String(PeopleModel.matrixPageSize);
      }

      // 1. Render 2 Main Categories (Rihannsu & Havrannsu) + Unified All
      const lineageBase = PeopleModel.getFilteredMatrix(visibleMatrix, { ignoreLineage: true, ignoreBranch: true, ignoreLetter: true });
      const lineageCounts = PeopleModel.getMatrixCountsByLineage(lineageBase);
      const lineageBar = root.querySelector('[data-matrix-lineage-bar]');
      if (lineageBar) {
        lineageBar.innerHTML = `
          <div class="rhadai-lineage-bar" role="group" aria-label="Primary Lineage Categories">
            ${PeopleModel.LINEAGES.map(lin => {
              const isActive = PeopleModel.matrixLineage === lin.id;
              const cnt = lineageCounts[lin.id] || 0;
              const havCls = lin.id === 'havrannsu' ? 'is-havrannsu' : '';
              return `
                <button
                  type="button"
                  data-matrix-lineage="${lin.id}"
                  class="rhadai-lineage-card ${havCls} ${isActive ? 'is-active' : ''}"
                >
                  <div>
                    <div class="rhadai-lineage-title">${esc(lin.label)}</div>
                    <div class="rhadai-lineage-sub">${esc(lin.sub)}</div>
                  </div>
                  <span class="rhadai-lineage-badge">${cnt.toLocaleString()}</span>
                </button>
              `;
            }).join('')}
          </div>
        `;
      }

      // 2. Render Branch Sub-Filters (shown when Rihannsu or All is selected)
      const branchBar = root.querySelector('[data-matrix-branches]');
      if (branchBar) {
        if (PeopleModel.matrixLineage === 'havrannsu') {
          branchBar.innerHTML = `
            <div class="rhadai-branch-bar">
              <span class="rhadai-branch-pill is-active">Havrannsu / Reman Personnel &amp; Leaders <span>(${lineageCounts.havrannsu})</span></span>
            </div>
          `;
        } else {
          const branchPool = PeopleModel.getFilteredMatrix(visibleMatrix, { ignoreBranch: true, ignoreLetter: true });
          const countsByBranch = {};
          branchPool.forEach(m => {
            countsByBranch[m.branchKey] = (countsByBranch[m.branchKey] || 0) + 1;
          });
          const branchItems = PeopleModel.matrixLineage === 'all'
            ? [
                { id: 'all', label: 'All Branches', count: branchPool.length },
                ...PeopleModel.RIHANNSU_BRANCHES.slice(1).map(b => ({ id: b.id, label: b.label, count: countsByBranch[b.id] || 0 })),
                { id: 'havrannsu', label: 'Havrannsu / Reman', count: countsByBranch.havrannsu || 0 }
              ]
            : [
                { id: 'all', label: 'All Rihannsu Branches', count: branchPool.length },
                ...PeopleModel.RIHANNSU_BRANCHES.slice(1).map(b => ({ id: b.id, label: b.label, count: countsByBranch[b.id] || 0 }))
              ];

          branchBar.innerHTML = `
            <div class="rhadai-branch-bar" role="group" aria-label="Branch Sub-Filters">
              ${branchItems.map(b => `
                <button
                  type="button"
                  data-matrix-branch="${esc(b.id)}"
                  class="rhadai-branch-pill ${PeopleModel.matrixBranch === b.id ? 'is-active' : ''}"
                >
                  ${esc(b.label)} <span>(${b.count})</span>
                </button>
              `).join('')}
            </div>
          `;
        }
      }

      // 3. Render A-Z Ribbon (reflects available initials under active non-letter filters)
      const azPool = PeopleModel.getFilteredMatrix(visibleMatrix, { ignoreLetter: true });
      const activeInitials = new Set(azPool.map(m => ((m.name || '').trim()[0] || '').toUpperCase()));
      const letters = ['ALL', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];
      const azEl = root.querySelector('[data-matrix-az]');
      if (azEl) {
        azEl.innerHTML = letters.map(ch => {
          const disabled = ch !== 'ALL' && !activeInitials.has(ch);
          const isActive = PeopleModel.matrixLetter === ch;
          return `<button type="button" data-matrix-letter="${ch}" class="rhadai-az-btn ${isActive ? 'is-active' : ''}" ${disabled ? 'disabled' : ''}>${ch}</button>`;
        }).join('');
      }

      // 4. Filter & Paginate
      const filtered = PeopleModel.getFilteredMatrix(visibleMatrix);
      const pageSize = PeopleModel.matrixPageSize > 0 ? PeopleModel.matrixPageSize : Math.max(1, filtered.length);
      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      if (PeopleModel.matrixPage > totalPages) PeopleModel.matrixPage = totalPages;
      if (PeopleModel.matrixPage < 1) PeopleModel.matrixPage = 1;

      const startIdx = (PeopleModel.matrixPage - 1) * pageSize;
      const endIdx = Math.min(filtered.length, startIdx + pageSize);
      const pageItems = filtered.slice(startIdx, endIdx);

      // 5. Toolbar
      const toolbarEl = root.querySelector('[data-matrix-toolbar]');
      if (toolbarEl) {
        toolbarEl.innerHTML = `
          <div class="font-mono text-xs text-[#C0A36A]">
            DISPLAYING <strong>${filtered.length.toLocaleString()}</strong> OF <strong>${visibleMatrix.length.toLocaleString()}</strong> MATRIX PROFILES
            ${PeopleModel.matrixLetter !== 'ALL' ? ` • LETTER [${esc(PeopleModel.matrixLetter)}]` : ''}
          </div>
          <div class="rhadai-toolbar-controls">
            <div class="rhadai-view-toggle" role="group" aria-label="Matrix Layout">
              <button type="button" data-matrix-view="table" class="rhadai-view-btn ${PeopleModel.matrixView === 'table' ? 'is-active' : ''}">≡ Ledger Table</button>
              <button type="button" data-matrix-view="cards" class="rhadai-view-btn ${PeopleModel.matrixView === 'cards' ? 'is-active' : ''}">⊞ Dossier Cards</button>
            </div>
          </div>
        `;
      }

      const pagHtml = this.renderPaginationHtml(PeopleModel.matrixPage, totalPages, filtered.length, startIdx, endIdx);
      const pagTop = root.querySelector('[data-matrix-pagination-top]');
      const pagBot = root.querySelector('[data-matrix-pagination-bottom]');
      if (pagTop) pagTop.innerHTML = pagHtml;
      if (pagBot) pagBot.innerHTML = pagHtml;

      // 6. Render Results (Shiar Ledger Table or Cards Grid)
      const resultsEl = root.querySelector('[data-matrix-results]');
      if (!resultsEl) return;

      if (pageItems.length === 0) {
        resultsEl.innerHTML = `
          <div class="shiar-card rounded-xl p-8 text-center space-y-2">
            <div class="font-mono text-xs uppercase tracking-widest text-[#C0A36A]">No Biographical Records Match Current Filters</div>
            <p class="text-xs text-[#D8D5CA]/65">Try clearing your search query, switching Canon Mode, or resetting filters.</p>
          </div>
        `;
        return;
      }

      if (PeopleModel.matrixView === 'cards') {
        resultsEl.innerHTML = `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${pageItems.map(m => {
              const isHav = PeopleModel.isHavrannsuEntry(m);
              const isExpanded = PeopleModel.expandedMatrixId === m.id;
              const isHighlighted = PeopleModel.highlightedId === m.id;
              const linked = m.featuredDossierId ? featuredMap.get(m.featuredDossierId) : null;
              return `
                <article id="${esc(m.id)}" class="shiar-card rounded-xl p-5 flex flex-col justify-between space-y-3 ${isHighlighted ? 'border-[#C0A36A]' : ''}">
                  <div class="space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="px-2 py-0.5 rounded text-[10px] font-mono ${isHav ? 'badge-havrannsu' : 'badge-rihannsu'}">${esc(m.species.toUpperCase())}</span>
                      <div class="flex flex-wrap gap-1">${this.renderBadges(m.continuity, null, m.isSto)}</div>
                    </div>
                    <div>
                      <div class="flex flex-wrap items-center gap-2">
                        <h3 class="font-display text-base sm:text-lg font-bold text-[#E2CA96] tracking-wide">${esc(m.name)}</h3>
                        ${linked ? `<button type="button" data-open-featured-id="${esc(linked.id)}" class="badge-featured-link">★ Full Dossier</button>` : ''}
                      </div>
                      <div class="font-mono text-[11px] text-[#906824] mt-0.5">${esc(m.group)} • ${esc(m.era)}</div>
                      ${m.aliases && m.aliases.length ? `<div class="rhadai-aliases">AKA: ${esc(m.aliases.join(', '))}</div>` : ''}
                    </div>
                    <p class="text-xs sm:text-sm text-[#D8D5CA]/88 leading-relaxed">${esc(m.summary)}</p>
                    ${isExpanded && linked ? `
                      <div class="rhadai-featured-callout">
                        <blockquote class="italic text-xs text-[#D8D5CA]/90 border-l-2 border-[#C0A36A] pl-2.5">“${esc(linked.quote)}”</blockquote>
                        <div class="text-xs text-[#D8D5CA]/80"><strong class="font-mono text-[#C0A36A]">Assessment:</strong> ${esc(linked.details)}</div>
                      </div>
                    ` : ''}
                  </div>
                  <div class="pt-2.5 border-t border-[#5F5541]/40 flex flex-wrap items-center justify-between gap-2">
                    <div class="rhadai-source-list">
                      ${(m.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" class="rhadai-source-chip">${esc(s.label)} ↗</a>`).join('')}
                    </div>
                    ${linked ? `<button type="button" data-matrix-toggle="${esc(m.id)}" class="font-mono text-[11px] text-[#C0A36A] hover:underline">${isExpanded ? 'Hide Intel ▲' : 'Intel Preview ▼'}</button>` : ''}
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `;
        return;
      }

      // Default: Shiar Ledger Table
      resultsEl.innerHTML = `
        <div class="rhadai-table-wrap">
          <table class="rhadai-table">
            <thead>
              <tr>
                <th>Subject &amp; Lineage</th>
                <th>Branch</th>
                <th>Era</th>
                <th>Continuity</th>
                <th>Codex Summary</th>
              </tr>
            </thead>
            <tbody>
              ${pageItems.map(m => {
                const isHav = PeopleModel.isHavrannsuEntry(m);
                const isExpanded = PeopleModel.expandedMatrixId === m.id;
                const isHighlighted = PeopleModel.highlightedId === m.id;
                const shortBranch = m.branchKey === 'fleet'
                  ? 'Fleet Command'
                  : m.branchKey === 'senate'
                  ? 'Senate & State'
                  : m.branchKey === 'intelligence'
                  ? 'Tal Shiar / Intel'
                  : m.branchKey === 'havrannsu'
                  ? 'Havrannsu / Reman'
                  : 'Civilians & Exiles';
                return `
                  <tr
                    id="${esc(m.id)}"
                    data-matrix-toggle="${esc(m.id)}"
                    class="rhadai-row ${isExpanded ? 'is-expanded' : ''} ${isHighlighted ? 'is-highlighted' : ''}"
                    tabindex="0"
                    aria-expanded="${isExpanded ? 'true' : 'false'}"
                  >
                    <td class="rhadai-name-cell">
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <div class="rhadai-subject-name">${esc(m.name)}</div>
                          ${m.aliases && m.aliases.length ? `<div class="rhadai-aliases">aka ${esc(m.aliases.join(', '))}</div>` : ''}
                          <div class="mt-1 flex flex-wrap items-center gap-1">
                            <span class="px-1.5 py-0.5 rounded text-[10px] font-mono ${isHav ? 'badge-havrannsu' : 'badge-rihannsu'}">${esc(m.species)}</span>
                            ${m.featuredDossierId ? `<button type="button" data-open-featured-id="${esc(m.featuredDossierId)}" class="badge-featured-link" title="Open Full Featured Intelligence Dossier">★ Full Dossier</button>` : ''}
                          </div>
                        </div>
                        <span class="font-mono text-xs text-[#C0A36A]/70 shrink-0">${isExpanded ? '▲' : '▼'}</span>
                      </div>
                    </td>
                    <td class="font-mono text-xs text-[#C0A36A]/90 whitespace-nowrap">${esc(shortBranch)}</td>
                    <td class="font-mono text-xs text-[#D8D5CA]/80 whitespace-nowrap">${esc(m.era)}</td>
                    <td class="whitespace-nowrap">
                      <div class="flex flex-wrap gap-1">${this.renderBadges(m.continuity, null, m.isSto)}</div>
                    </td>
                    <td>
                      <div class="rhadai-summary-preview">${esc(m.summary)}</div>
                    </td>
                  </tr>
                  ${isExpanded ? `
                    <tr class="rhadai-detail-row">
                      <td colspan="5">${this.renderDetailPanel(m, featuredMap)}</td>
                    </tr>
                  ` : ''}
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    },

    renderContents(root, state, data) {
      if (!root || !data) return;
      const visiblePeople = PeopleModel.getVisiblePeople(data);
      const visibleMatrix = PeopleModel.getVisibleMatrix(data);

      this.renderControlPane(root, state, visiblePeople, visibleMatrix);

      const featuredEl = root.querySelector('[data-people-featured-view]');
      const matrixEl = root.querySelector('[data-people-matrix-view]');
      const isFeatured = PeopleModel.activeMode === 'featured';

      if (featuredEl) featuredEl.classList.toggle('hidden', !isFeatured);
      if (matrixEl) matrixEl.classList.toggle('hidden', isFeatured);

      if (isFeatured) {
        this.renderFeaturedView(root, state, data, visiblePeople);
      } else {
        this.renderMatrixView(root, state, data, visibleMatrix);
      }
    }
  };

  /* =========================================================================
     CONTROLLER: Route Lifecycle, Event Delegation & Deep Linking
     ========================================================================= */
  const PeopleController = {
    meta: {
      label: 'RHADAI // DOSSIERS & BIOGRAPHICAL MATRIX (IN-FRAME)',
      dividerTitle: 'DOSSIERS OF NOTABLE RIHAN FIGURES',
      viewReadout: 'RHADAI DOSSIERS',
      navMatch: 'people',
      eyebrow: 'DIRECTORY V • ROMULAN &amp; REMAN PEOPLE(S)',
      title: 'Dossiers of Notable<br/>Rihan Figures',
      subtext:
        'Curated Shiar intelligence profiles &amp; expanded 665-entry Rihannsu and Havrannsu Biographical Matrix filtered live by Canon Mode.',
      heroArt: 'default'
    },
    usesBezel: true,
    hostEl: null,

    mount(slots, ctx) {
      if (!slots || !slots.bezelBody) return;
      PeopleView.renderStandaloneHeader(slots.bezelBody, ctx.basePath);
      const panelEl = slots.bezelBody.querySelector('#people-console-root');
      this.mountPanel(panelEl, ctx.state, ctx.data);

      if (ctx.target && typeof ctx.target === 'string') {
        this.navigateTo(ctx.target);
      }
    },

    mountPanel(panelEl, state, data) {
      this.hostEl = panelEl || null;
      if (data) PeopleModel.latestData = data;
      this.renderAndBind(state, PeopleModel.latestData || data);
    },

    onContinuityChange(state, data) {
      if (data) PeopleModel.latestData = data;
      if (!this.hostEl) return;
      PeopleModel.matrixPage = 1;
      this.renderAndBind(state, PeopleModel.latestData || data);
    },

    bindShellEventsOnce(root) {
      // Featured search input
      const featuredSearch = root.querySelector('[data-people-search]');
      if (featuredSearch) {
        featuredSearch.addEventListener('input', e => {
          PeopleModel.searchQuery = e.target.value;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
        });
      }

      // Matrix search input
      const matrixSearch = root.querySelector('[data-matrix-search]');
      if (matrixSearch) {
        matrixSearch.addEventListener('input', e => {
          PeopleModel.matrixSearch = e.target.value;
          PeopleModel.matrixPage = 1;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
        });
      }

      const clearBtn = root.querySelector('[data-matrix-search-clear]');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          PeopleModel.matrixSearch = '';
          PeopleModel.matrixPage = 1;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
          if (matrixSearch) matrixSearch.focus();
        });
      }

      // Matrix dropdowns
      const eraSel = root.querySelector('[data-matrix-era]');
      if (eraSel) {
        eraSel.addEventListener('change', e => {
          PeopleModel.matrixEra = e.target.value;
          PeopleModel.matrixPage = 1;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
        });
      }

      const srcSel = root.querySelector('[data-matrix-source]');
      if (srcSel) {
        srcSel.addEventListener('change', e => {
          PeopleModel.matrixSource = e.target.value;
          PeopleModel.matrixPage = 1;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
        });
      }

      const psSel = root.querySelector('[data-matrix-pagesize]');
      if (psSel) {
        psSel.addEventListener('change', e => {
          PeopleModel.matrixPageSize = parseInt(e.target.value, 10) || 0;
          PeopleModel.matrixPage = 1;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
        });
      }

      const resetBtn = root.querySelector('[data-matrix-reset]');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          PeopleModel.resetMatrixFilters();
          PeopleModel.expandedMatrixId = null;
          PeopleModel.highlightedId = null;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
        });
      }

      // Delegated clicks inside root
      root.addEventListener('click', e => {
        // Ignore clicks on external links so they navigate normally
        if (e.target.closest('a[href]')) return;

        // 1. Control Pane Mode Toggle
        const modeBtn = e.target.closest('[data-rhadai-mode]');
        if (modeBtn) {
          const nextMode = modeBtn.getAttribute('data-rhadai-mode');
          if (nextMode && nextMode !== PeopleModel.activeMode) {
            PeopleModel.activeMode = nextMode;
            PeopleModel.highlightedId = null;
            this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
          }
          return;
        }

        // 2. Cross-link: Open Featured Dossier from Matrix
        const openFeaturedBtn = e.target.closest('[data-open-featured-id]');
        if (openFeaturedBtn) {
          e.stopPropagation();
          const pid = openFeaturedBtn.getAttribute('data-open-featured-id');
          if (pid) this.navigateTo(pid);
          return;
        }

        // 3. Cross-link: Open Matrix Entry from Featured Card
        const openMatrixBtn = e.target.closest('[data-open-matrix-id]');
        if (openMatrixBtn) {
          e.stopPropagation();
          const mid = openMatrixBtn.getAttribute('data-open-matrix-id');
          if (mid) this.navigateTo(mid);
          return;
        }

        // 4. Featured Faction Filter
        const facBtn = e.target.closest('[data-fac]');
        if (facBtn) {
          const fac = facBtn.getAttribute('data-fac') || 'All';
          if (
            fac === 'Measures of Accountability Figures' &&
            window.RatarCodex &&
            !window.RatarCodex.getState().trilogyMode
          ) {
            window.RatarCodex.toggleTrilogyMode(true);
          }
          PeopleModel.activeFaction = fac;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
          return;
        }

        // 5. Matrix 2-Category Lineage Switcher (All / Rihannsu / Havrannsu)
        const linBtn = e.target.closest('[data-matrix-lineage]');
        if (linBtn) {
          PeopleModel.matrixLineage = linBtn.getAttribute('data-matrix-lineage') || 'all';
          PeopleModel.matrixBranch = 'all';
          PeopleModel.matrixLetter = 'ALL';
          PeopleModel.matrixPage = 1;
          PeopleModel.expandedMatrixId = null;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
          return;
        }

        // 6. Matrix Branch Sub-Filter
        const branchBtn = e.target.closest('[data-matrix-branch]');
        if (branchBtn) {
          PeopleModel.matrixBranch = branchBtn.getAttribute('data-matrix-branch') || 'all';
          PeopleModel.matrixLetter = 'ALL';
          PeopleModel.matrixPage = 1;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
          return;
        }

        // 7. Matrix A-Z Letter Jump
        const azBtn = e.target.closest('[data-matrix-letter]');
        if (azBtn && !azBtn.disabled) {
          PeopleModel.matrixLetter = azBtn.getAttribute('data-matrix-letter') || 'ALL';
          PeopleModel.matrixPage = 1;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
          return;
        }

        // 8. Matrix View Switcher (Table / Cards)
        const viewBtn = e.target.closest('[data-matrix-view]');
        if (viewBtn) {
          PeopleModel.matrixView = viewBtn.getAttribute('data-matrix-view') || 'table';
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
          return;
        }

        // 9. Matrix Pagination
        const pageBtn = e.target.closest('[data-matrix-page]');
        if (pageBtn && !pageBtn.disabled) {
          const nextPage = parseInt(pageBtn.getAttribute('data-matrix-page'), 10);
          if (!Number.isNaN(nextPage)) {
            PeopleModel.matrixPage = nextPage;
            this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
            const anchor = root.querySelector('[data-matrix-toolbar]');
            if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }

        // 10. Expand / Collapse Matrix Row Dossier Readout
        const toggleEl = e.target.closest('[data-matrix-toggle]');
        if (toggleEl) {
          const id = toggleEl.getAttribute('data-matrix-toggle');
          PeopleModel.expandedMatrixId = PeopleModel.expandedMatrixId === id ? null : id;
          PeopleModel.highlightedId = null;
          this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
        }
      });

      // Keyboard Enter/Space toggle on table rows
      root.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const row = e.target.closest('tr[data-matrix-toggle]');
        if (!row || e.target.closest('button, a')) return;
        e.preventDefault();
        const id = row.getAttribute('data-matrix-toggle');
        PeopleModel.expandedMatrixId = PeopleModel.expandedMatrixId === id ? null : id;
        this.renderAndBind(window.RatarCodex.getState(), PeopleModel.latestData);
      });
    },

    renderAndBind(state, data) {
      if (!this.hostEl || !data) return;
      const freshShell = PeopleView.ensureShell(this.hostEl);
      if (freshShell) {
        this.bindShellEventsOnce(this.hostEl);
      }
      PeopleView.renderContents(this.hostEl, state, data);
    },

    unmount() {
      this.hostEl = null;
    },

    matchesTarget(hash) {
      return typeof hash === 'string' && (hash.startsWith('person-') || hash.startsWith('rhadai-'));
    },

    navigateTo(targetId) {
      const data = PeopleModel.latestData || (window.RatarCodex && window.RatarCodex.getActiveData());
      if (!data || !targetId || !this.hostEl) return;

      // Case A: Matrix Entry (#rhadai-*)
      if (targetId.startsWith('rhadai-')) {
        const rawMatrix = PeopleModel.getRawMatrix(data);
        const rawEntry = rawMatrix.find(m => m.id === targetId);
        if (rawEntry && window.RatarCodex && !window.RatarCodex.matchesContinuity(rawEntry.continuity)) {
          window.RatarCodex.setHistoricalMode('combined');
        }

        PeopleModel.activeMode = 'matrix';
        PeopleModel.resetMatrixFilters();
        const activeData = (window.RatarCodex && window.RatarCodex.getActiveData()) || data;
        const visibleMatrix = PeopleModel.getVisibleMatrix(activeData);
        const idx = visibleMatrix.findIndex(m => m.id === targetId);
        if (idx >= 0 && PeopleModel.matrixPageSize > 0) {
          PeopleModel.matrixPage = Math.floor(idx / PeopleModel.matrixPageSize) + 1;
        }
        PeopleModel.expandedMatrixId = targetId;
        PeopleModel.highlightedId = targetId;

        this.renderAndBind(window.RatarCodex.getState(), activeData);

        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 60);
        return;
      }

      // Case B: Featured Dossier (#person-*)
      const rawPerson = (data.raw && data.raw.people || []).find(p => p.id === targetId);
      if (
        rawPerson &&
        (rawPerson.continuity || []).includes('moa') &&
        window.RatarCodex &&
        !window.RatarCodex.getState().trilogyMode
      ) {
        window.RatarCodex.toggleTrilogyMode(true);
      }

      PeopleModel.activeMode = 'featured';
      PeopleModel.activeFaction = 'All';
      PeopleModel.searchQuery = '';
      PeopleModel.highlightedId = targetId;
      this.renderAndBind(window.RatarCodex.getState(), window.RatarCodex.getActiveData() || data);

      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  };

  window.RatarModules = window.RatarModules || {};
  window.RatarModules.people = {
    mountPanel: (panelEl, state, data) => PeopleController.mountPanel(panelEl, state, data),
    onContinuityChange: (state, data) => PeopleController.onContinuityChange(state, data),
    unmount: () => PeopleController.unmount(),
    navigateTo: targetId => PeopleController.navigateTo(targetId)
  };

  if (window.RatarCodex && typeof window.RatarCodex.registerModule === 'function') {
    window.RatarCodex.registerModule('people', PeopleController);
  }
})(window, document);
