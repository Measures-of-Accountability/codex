/**
 * The Rihannsu Codex — Rihannsu Rosetta V4.2 Subframe Module (Layer 3 MVC)
 * Master Linguistic & Cultural Handbook Engine powered by RIHANNSU_LEXICON_DATABASE /
 * assets/data/rihannsu-lexicon.json with full 5-tab navigation & phrase synthesizer.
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
     MODEL: Lexicon Database State, Active Tabs, Filters & Slug Lookup
     ========================================================================= */
  const LexiconModel = {
    db: null,
    activeTab: 'lexicon',
    activeGrammarSection: 'phonology',
    activeHierarchyCategory: 'galae',
    searchQuery: '',
    selectedTier: '',
    selectedPos: '',
    synthPart1: 'Jolan tru',
    synthPart2: 'ssuaj',
    synthPart3: 'rha.',

    resolveSyncDatabase(ctx) {
      if (this.db) return this.db;
      if (ctx && ctx.data && ctx.data.lexiconHandbook) {
        this.db = ctx.data.lexiconHandbook;
        return this.db;
      }
      if (window.RIHANNSU_LEXICON_DATABASE) {
        this.db = window.RIHANNSU_LEXICON_DATABASE;
        return this.db;
      }
      if (window.RATAR_LORE_PAYLOAD && window.RATAR_LORE_PAYLOAD.lexiconHandbook) {
        this.db = window.RATAR_LORE_PAYLOAD.lexiconHandbook;
        return this.db;
      }
      return null;
    },

    loadDatabase(ctx) {
      const syncDb = this.resolveSyncDatabase(ctx);
      if (syncDb) return Promise.resolve(syncDb);
      const basePath = (ctx && ctx.basePath) || (window.RatarCodex && window.RatarCodex.basePath) || '';
      return fetch(basePath + 'assets/data/rihannsu-lexicon.json')
        .then(res => (res.ok ? res.json() : null))
        .then(json => {
          if (json) this.db = json;
          return this.db;
        })
        .catch(err => {
          console.error('Error fetching rihannsu-lexicon.json:', err);
          return null;
        });
    },

    resolveSearchFromHash(hash) {
      if (!hash || typeof hash !== 'string') return '';
      let raw = hash.replace(/^lex-/, '');
      try {
        raw = decodeURIComponent(raw);
      } catch (e) {}

      const slugTarget = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const entries = (this.db && this.db.lexicon) || [];
      const exactMatch = entries.find(item => {
        const itemSlug = (item.term || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return itemSlug === slugTarget;
      });
      if (exactMatch) return exactMatch.term;
      return raw.replace(/-/g, ' ').trim();
    }
  };

  /* =========================================================================
     VIEW: Rosetta V4.2 Outer Bezel Header + 5 Tab Panels
     ========================================================================= */
  const LexiconView = {
    renderFrameShell(bezelBody, basePath) {
      const bp = basePath || '';
      bezelBody.innerHTML = `
        <div id="frame-panel-lexicon">
          <div class="mb-6 pb-4 border-b border-[#5F5541]/60 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="font-mono text-xs uppercase tracking-[0.22em] text-[#C0A36A]">
                LINGUISTICS // D'DOAEGE CH'RIHAN HANDBOOK (IN-FRAME)
              </div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold gold-gradient-text uppercase tracking-wider mt-1">
                D'Doaege ch'Rihan Lexicon
              </h2>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <a
                href="${bp}rihannsu_lexicon_handbook.html"
                target="_blank"
                rel="noopener noreferrer"
                class="px-3 py-1.5 rounded bg-[#0B0D0A]/85 hover:bg-[#142410] text-[#C0A36A] border border-[#906824]/60 font-mono text-xs transition-colors"
              >
                Standalone Edition ↗
              </a>
              <a
                href="${bp}index.html#archives"
                data-shell-route="archives"
                class="px-3 py-1.5 rounded bg-[#142410] hover:bg-[#906824] text-[#4ADE80] hover:text-[#0B0D0A] border border-[#4ADE80]/60 font-mono text-xs uppercase tracking-wider transition-all"
              >
                ch’Ratar &amp; Fleet Archives →
              </a>
            </div>
          </div>
          <div id="lexicon-console-root" class="space-y-6">
            <div class="p-8 text-center font-mono text-xs text-[#C0A36A]">
              Loading D'Doaege ch'Rihan V4.2 Databank...
            </div>
          </div>
        </div>
      `;
    },

    renderRosettaHeader() {
      const activeTab = LexiconModel.activeTab;
      const tabs = [
        { id: 'lexicon', label: 'Lexicon' },
        { id: 'grammar', label: 'Grammar' },
        { id: 'military', label: 'Hierarchy' },
        { id: 'culture', label: 'Culture' },
        { id: 'phrasebook', label: 'Phrasebook' }
      ];

      return `
        <div class="bg-[#0B0D0A]/90 border border-[#906824]/50 rounded-xl p-4 sm:p-5 shadow-lg mb-6">
          <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <div class="w-3.5 h-10 bg-[#C0A36A] rounded-sm shadow-[0_0_12px_rgba(192,163,106,0.6)]"></div>
              <div class="w-2 h-10 bg-[#4ADE80] rounded-sm shadow-[0_0_12px_rgba(74,222,128,0.5)]"></div>
              <div>
                <h2 class="font-display text-xl sm:text-2xl font-bold tracking-wider text-[#D8D5CA] flex items-center gap-2">
                  RIHANNSU <span class="text-[#C0A36A] text-sm sm:text-lg font-mono">D'DOAEGE V4.2</span>
                </h2>
                <p class="text-xs text-[#D8D5CA]/70 font-mono">Imperial Linguistic Databank // Alpha &amp; Beta Canon Archival Unit</p>
              </div>
            </div>

            <nav class="flex flex-wrap items-center gap-1.5 sm:gap-2" aria-label="Lexicon Sections">
              ${tabs
                .map(
                  t => `
                <button
                  type="button"
                  data-lexicon-tab="${t.id}"
                  class="lex-tab-btn px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-all ${
                    activeTab === t.id
                      ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                      : 'bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60'
                  }"
                >
                  ${t.label}
                </button>`
                )
                .join('')}
            </nav>
          </div>
        </div>
      `;
    },

    renderLexiconTab(data) {
      const rawList = (data && data.lexicon) || [];
      const q = LexiconModel.searchQuery.toLowerCase().trim();

      const filtered = rawList.filter(item => {
        const term = (item.term || '').toLowerCase();
        const trans = (item.translation || '').toLowerCase();
        const src = (item.source || '').toLowerCase();
        const matchQuery = !q || term.includes(q) || trans.includes(q) || src.includes(q);
        const matchTier = !LexiconModel.selectedTier || item.tier === LexiconModel.selectedTier;
        const matchPos = !LexiconModel.selectedPos || (item.pos || '').includes(LexiconModel.selectedPos);
        return matchQuery && matchTier && matchPos;
      });

      const tierOptions = (data.meta && data.meta.canonTiers) || [
        { id: 'Alpha Screen', name: 'Alpha Canon (Screen)' },
        { id: 'Beta Duane', name: 'Beta Canon (Diane Duane)' },
        { id: 'Beta Litverse', name: 'Beta Canon (Extended Litverse)' },
        { id: 'Beta FASA/LUG', name: 'Beta Canon (FASA / LUG RPG)' },
        { id: 'IRLI / Fan', name: 'IRLI / Fan-Expanded Derivative' }
      ];

      const posOptions = (data.meta && data.meta.partsOfSpeech) || [
        'Noun',
        'Verb',
        'Adjective',
        'Interjection',
        'Phrase / Idiom',
        'Prefix / Suffix'
      ];

      return `
        <section class="space-y-6">
          <div class="bg-[#0B0D0A]/95 border border-[#5F5541]/60 rounded-xl p-4 sm:p-6 shadow-xl">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h3 class="font-display text-xl font-bold text-[#D8D5CA] flex items-center gap-2">
                  <span class="text-[#C0A36A]">◈</span> Master Lexicon Database
                </h3>
                <p class="text-xs sm:text-sm text-[#D8D5CA]/70 mt-1">
                  Search screened and literary Romulan/Rihannsu vocabulary across all canon tiers.
                </p>
              </div>
              <div id="lexicon-stats-badge" class="text-xs font-mono bg-[#142410] px-3 py-1.5 rounded border border-[#906824]/60 text-[#C0A36A]">
                Displaying ${filtered.length.toLocaleString()} of ${rawList.length.toLocaleString()} Lexical Entries
              </div>
            </div>

            <!-- Filters & Search Bar -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              <div class="relative">
                <input
                  type="text"
                  id="lex-search-input"
                  value="${esc(LexiconModel.searchQuery)}"
                  placeholder="Search term, translation, source..."
                  class="w-full bg-[#0B0D0A] border border-[#5F5541]/70 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#D8D5CA] placeholder-[#D8D5CA]/40 focus:outline-none focus:border-[#C0A36A]"
                />
              </div>
              <div>
                <select
                  id="lex-tier-select"
                  class="w-full bg-[#0B0D0A] border border-[#5F5541]/70 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#D8D5CA] focus:outline-none focus:border-[#C0A36A]"
                >
                  <option value="">All Canon Tiers</option>
                  ${tierOptions
                    .map(
                      t =>
                        `<option value="${esc(t.id)}" ${LexiconModel.selectedTier === t.id ? 'selected' : ''}>${esc(t.name)}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div>
                <select
                  id="lex-pos-select"
                  class="w-full bg-[#0B0D0A] border border-[#5F5541]/70 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#D8D5CA] focus:outline-none focus:border-[#C0A36A]"
                >
                  <option value="">All Parts of Speech</option>
                  ${posOptions
                    .map(
                      p =>
                        `<option value="${esc(p)}" ${LexiconModel.selectedPos === p ? 'selected' : ''}>${esc(p)}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div>
                <button
                  type="button"
                  id="lex-reset-filters-btn"
                  class="w-full bg-[#142410] hover:bg-[#1d3317] border border-[#5F5541] hover:border-[#C0A36A] text-[#C0A36A] font-semibold text-xs sm:text-sm py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <span>↺</span> Reset Filters
                </button>
              </div>
            </div>

            <!-- Table Container -->
            <div class="overflow-x-auto rounded-lg border border-[#5F5541]/60">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-[#142410]/70 text-xs font-mono text-[#C0A36A] uppercase border-b border-[#5F5541]/70">
                    <th class="p-3">Term</th>
                    <th class="p-3">Part of Speech</th>
                    <th class="p-3">Translation / Meaning</th>
                    <th class="p-3">Canon Tier / Source</th>
                  </tr>
                </thead>
                <tbody id="lex-table-body" class="divide-y divide-[#5F5541]/40 text-xs sm:text-sm">
                  ${
                    filtered.length === 0
                      ? `<tr><td colspan="4" class="p-6 text-center text-[#D8D5CA]/60 font-mono text-xs">No lexical entries match the specified search criteria.</td></tr>`
                      : filtered
                          .map(
                            item => `
                    <tr id="lex-row-${esc(item.id)}" class="hover:bg-[#142410]/40 transition-colors">
                      <td class="p-3 font-mono font-bold text-[#D8D5CA] text-sm">${esc(item.term)}</td>
                      <td class="p-3">
                        <span class="px-2 py-0.5 rounded text-[11px] font-mono bg-[#0B0D0A] border border-[#5F5541]/60 text-[#D8D5CA]/80">
                          ${esc(item.pos)}
                        </span>
                      </td>
                      <td class="p-3 text-[#D8D5CA]/90">${esc(item.translation)}</td>
                      <td class="p-3 text-xs font-mono">
                        <span class="text-[#C0A36A] font-semibold">${esc(item.tier)}</span><br />
                        <span class="text-[#D8D5CA]/60">${esc(item.source)}</span>
                      </td>
                    </tr>`
                          )
                          .join('')
                  }
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `;
    },

    renderGrammarTab(data) {
      const grammar = (data && data.grammar) || {};
      const phonology = grammar.phonology || {};
      const verbs = grammar.verbs || {};
      const nouns = grammar.nouns || {};
      const syntax = grammar.syntax || {};
      const activeSec = LexiconModel.activeGrammarSection;

      const secBtns = [
        { id: 'phonology', label: '◈ Phonology &amp; Orthography' },
        { id: 'verbs', label: '◈ Verb Conjugations' },
        { id: 'nouns', label: '◈ Nouns &amp; Patronymics' },
        { id: 'syntax', label: '◈ Sentence Structure (SOV)' }
      ];

      return `
        <section class="space-y-6">
          <div class="bg-[#0B0D0A]/95 border border-[#5F5541]/60 rounded-xl p-4 sm:p-6 shadow-xl">
            <div class="border-l-4 border-[#C0A36A] pl-4 mb-6">
              <h3 class="font-display text-xl font-bold text-[#D8D5CA]">Grammar &amp; Syntax Manual</h3>
              <p class="text-xs sm:text-sm text-[#D8D5CA]/70 mt-1">
                Morphology, verb conjugations, case declensions, and sentence structures of Rihannsu (Diane Duane Corpus) and Modern Screen Conlang.
              </p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div class="space-y-2 lg:col-span-1">
                ${secBtns
                  .map(
                    b => `
                  <button
                    type="button"
                    data-grammar-section="${b.id}"
                    class="w-full text-left px-4 py-3 rounded-lg text-xs sm:text-sm flex items-center justify-between transition-all ${
                      activeSec === b.id
                        ? 'bg-[#142410] border border-[#C0A36A] text-[#C0A36A] font-bold shadow'
                        : 'bg-[#0B0D0A] border border-[#5F5541]/60 text-[#D8D5CA]/80 hover:text-[#D8D5CA] hover:bg-[#142410]/50'
                    }"
                  >
                    <span>${b.label}</span>
                    <span class="font-mono text-xs">→</span>
                  </button>`
                  )
                  .join('')}
              </div>

              <div class="lg:col-span-2 bg-[#0B0D0A] border border-[#5F5541]/60 rounded-xl p-5 sm:p-6 space-y-4">
                <div id="gsec-phonology" class="${activeSec === 'phonology' ? '' : 'hidden'} space-y-4">
                  <h4 class="font-display text-lg font-bold text-[#D8D5CA] border-b border-[#5F5541]/50 pb-2">
                    ${esc(phonology.title || 'Phonology & Orthography')}
                  </h4>
                  <p class="text-xs sm:text-sm text-[#D8D5CA]/90 leading-relaxed">${esc(phonology.summary || '')}</p>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    ${(phonology.concepts || [])
                      .map(
                        c => `
                      <div class="bg-[#142410]/50 p-4 rounded-lg border border-[#5F5541]/60">
                        <h5 class="font-semibold text-[#C0A36A] text-xs sm:text-sm mb-1">${esc(c.title)}</h5>
                        <p class="text-xs text-[#D8D5CA]/75 leading-relaxed">${esc(c.description)}</p>
                      </div>`
                      )
                      .join('')}
                  </div>
                </div>

                <div id="gsec-verbs" class="${activeSec === 'verbs' ? '' : 'hidden'} space-y-4">
                  <h4 class="font-display text-lg font-bold text-[#D8D5CA] border-b border-[#5F5541]/50 pb-2">
                    ${esc(verbs.title || 'Verb Conjugation & Moods')}
                  </h4>
                  <p class="text-xs sm:text-sm text-[#D8D5CA]/90 leading-relaxed">${esc(verbs.summary || '')}</p>
                  <div class="overflow-x-auto">
                    <table class="w-full text-xs text-left border border-[#5F5541]/60">
                      <thead>
                        <tr class="bg-[#142410] text-[#C0A36A] font-mono uppercase border-b border-[#5F5541]/70">
                          <th class="p-2.5">Root Verb</th>
                          <th class="p-2.5">Meaning</th>
                          <th class="p-2.5">Imperative / Inflected Form</th>
                          <th class="p-2.5">Usage Note</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-[#5F5541]/40">
                        ${(verbs.table || [])
                          .map(
                            v => `
                          <tr>
                            <td class="p-2.5 font-mono text-[#C0A36A] font-bold">${esc(v.root)}</td>
                            <td class="p-2.5 text-[#D8D5CA]">${esc(v.meaning)}</td>
                            <td class="p-2.5 font-mono text-[#D8D5CA]/90">${esc(v.inflected)}</td>
                            <td class="p-2.5 text-[#D8D5CA]/60">${esc(v.note)}</td>
                          </tr>`
                          )
                          .join('')}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div id="gsec-nouns" class="${activeSec === 'nouns' ? '' : 'hidden'} space-y-4">
                  <h4 class="font-display text-lg font-bold text-[#D8D5CA] border-b border-[#5F5541]/50 pb-2">
                    ${esc(nouns.title || 'Nouns & Patronymic Prefixes')}
                  </h4>
                  <p class="text-xs sm:text-sm text-[#D8D5CA]/90 leading-relaxed">${esc(nouns.summary || '')}</p>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    ${(nouns.prefixes || [])
                      .map(
                        p => `
                      <div class="bg-[#142410]/50 p-3.5 rounded-lg border border-[#5F5541]/60">
                        <span class="font-mono text-base text-[#C0A36A] font-bold">${esc(p.prefix)}</span>
                        <h5 class="text-[#D8D5CA] font-semibold text-xs sm:text-sm mt-1">${esc(p.title)}</h5>
                        <p class="text-xs text-[#D8D5CA]/75 mt-1 leading-relaxed">${esc(p.description)}</p>
                      </div>`
                      )
                      .join('')}
                  </div>
                </div>

                <div id="gsec-syntax" class="${activeSec === 'syntax' ? '' : 'hidden'} space-y-4">
                  <h4 class="font-display text-lg font-bold text-[#D8D5CA] border-b border-[#5F5541]/50 pb-2">
                    ${esc(syntax.title || 'Sentence Structure & Syntax')}
                  </h4>
                  <p class="text-xs sm:text-sm text-[#D8D5CA]/90 leading-relaxed">${esc(syntax.summary || '')}</p>
                  ${
                    syntax.sampleClause
                      ? `
                    <div class="bg-[#142410]/60 p-4 rounded-lg border border-[#5F5541]/60 space-y-2">
                      <div class="text-xs font-mono text-[#C0A36A]">SAMPLE CLAUSE BREAKDOWN:</div>
                      <div class="text-sm text-[#D8D5CA] font-mono bg-[#0B0D0A] p-3 rounded border border-[#5F5541]/60">
                        "${esc(syntax.sampleClause.text)}" <span class="text-[#D8D5CA]/60 text-xs">(${esc(syntax.sampleClause.translation)})</span>
                      </div>
                      <ul class="text-xs text-[#D8D5CA]/85 space-y-1 pl-4 list-disc">
                        ${(syntax.sampleClause.breakdown || [])
                          .map(
                            b =>
                              `<li><strong class="text-[#C0A36A] font-mono">${esc(b.element)}:</strong> ${esc(b.role)}</li>`
                          )
                          .join('')}
                      </ul>
                    </div>`
                      : ''
                  }
                </div>
              </div>
            </div>
          </div>
        </section>
      `;
    },

    renderMilitaryTab(data) {
      const hierarchy = (data && data.hierarchy) || {};
      const categories = hierarchy.categories || [
        { id: 'galae', title: "Galae'Rihan (Star Navy)" },
        { id: 'talshiar', title: 'Tal Shiar & Zhat Vash' },
        { id: 'senate', title: 'Imperial Senate & Nobility' }
      ];
      const ranks = (hierarchy.ranks && hierarchy.ranks[LexiconModel.activeHierarchyCategory]) || [];

      return `
        <section class="space-y-6">
          <div class="bg-[#0B0D0A]/95 border border-[#5F5541]/60 rounded-xl p-4 sm:p-6 shadow-xl">
            <div class="border-l-4 border-[#C0A36A] pl-4 mb-6">
              <h3 class="font-display text-xl font-bold text-[#D8D5CA]">Comparative Military &amp; Civil Hierarchy</h3>
              <p class="text-xs sm:text-sm text-[#D8D5CA]/70 mt-1">
                Rank structure across the Galae'Rihan (Star Navy), Tal Shiar intelligence apparatus, Imperial Senate, and noble Houses.
              </p>
            </div>

            <div class="flex flex-wrap gap-2 mb-6">
              ${categories
                .map(
                  cat => `
                <button
                  type="button"
                  data-hierarchy-cat="${esc(cat.id)}"
                  class="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                    LexiconModel.activeHierarchyCategory === cat.id
                      ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                      : 'bg-[#0B0D0A] border border-[#5F5541]/60 text-[#D8D5CA]/75 hover:text-[#D8D5CA]'
                  }"
                >
                  ${esc(cat.title)}
                </button>`
                )
                .join('')}
            </div>

            <div class="overflow-x-auto rounded-lg border border-[#5F5541]/60">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-[#142410] text-xs font-mono text-[#C0A36A] uppercase border-b border-[#5F5541]/70">
                    <th class="p-3">Rank / Title</th>
                    <th class="p-3">Starfleet Equivalent</th>
                    <th class="p-3">Operational Role / Command Level</th>
                    <th class="p-3">Source / Canon Tier</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#5F5541]/40 text-xs sm:text-sm">
                  ${
                    ranks.length === 0
                      ? `<tr><td colspan="4" class="p-4 text-center text-[#D8D5CA]/60 font-mono">No ranks found for this category.</td></tr>`
                      : ranks
                          .map(
                            r => `
                    <tr class="hover:bg-[#142410]/40 transition-colors">
                      <td class="p-3 font-mono font-bold text-[#D8D5CA]">${esc(r.rank)}</td>
                      <td class="p-3 text-[#D8D5CA]/90">${esc(r.eq)}</td>
                      <td class="p-3 text-[#D8D5CA]/80">${esc(r.role)}</td>
                      <td class="p-3 text-xs font-mono text-[#C0A36A]">${esc(r.source)}</td>
                    </tr>`
                          )
                          .join('')
                  }
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `;
    },

    renderCultureTab(data) {
      const culture = (data && data.culture) || {};
      const tenets = culture.tenets || [];
      const chrono = culture.chronometry || {};
      const units = chrono.units || [];

      return `
        <section class="space-y-6">
          <div class="bg-[#0B0D0A]/95 border border-[#5F5541]/60 rounded-xl p-4 sm:p-6 shadow-xl">
            <div class="border-l-4 border-[#C0A36A] pl-4 mb-6">
              <h3 class="font-display text-xl font-bold text-[#D8D5CA]">Cultural Context &amp; Philosophy</h3>
              <p class="text-xs sm:text-sm text-[#D8D5CA]/70 mt-1">
                Core philosophical tenets, meditation protocols, planetary calendar systems, and temporal units.
              </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              ${tenets
                .map(
                  t => `
                <div class="bg-[#0B0D0A] border border-[#5F5541]/60 rounded-xl p-5 sm:p-6 space-y-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-lg bg-[#142410] border border-[#906824] flex items-center justify-center text-[#C0A36A] font-bold text-base">
                      ◈
                    </div>
                    <div>
                      <h4 class="text-base sm:text-lg font-bold text-[#D8D5CA]">${esc(t.title)}</h4>
                      <p class="text-xs text-[#C0A36A] font-mono">${esc(t.subtitle)}</p>
                    </div>
                  </div>
                  <p class="text-xs sm:text-sm text-[#D8D5CA]/90 leading-relaxed">${esc(t.description)}</p>
                </div>`
                )
                .join('')}
            </div>

            <div class="bg-[#0B0D0A] border border-[#5F5541]/60 rounded-xl p-5 sm:p-6 space-y-4">
              <h4 class="text-sm sm:text-base font-bold text-[#D8D5CA] flex items-center gap-2">
                <span class="text-[#C0A36A]">⏱</span> ${esc(chrono.systemName || 'Rihannsu Chronometric System')}
              </h4>
              <p class="text-xs text-[#D8D5CA]/70">${esc(chrono.description || '')}</p>

              <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-2">
                ${units
                  .map(
                    u => `
                  <div class="bg-[#142410]/50 p-3 rounded-lg border border-[#5F5541]/60 text-center">
                    <div class="text-xs text-[#C0A36A] font-mono font-bold">${esc(u.name)}</div>
                    <div class="text-xs sm:text-sm font-bold text-[#D8D5CA] mt-1">${esc(u.standard)}</div>
                    <div class="text-[10px] text-[#D8D5CA]/60 mt-0.5">${esc(u.conversion)}</div>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </section>
      `;
    },

    renderPhrasebookTab(data) {
      const phrasebook = (data && data.phrasebook) || {};
      const categories = phrasebook.categories || [];
      const synth = phrasebook.synthesizer || { part1: [], part2: [], part3: [] };
      const outputSentence = `${LexiconModel.synthPart1} ${LexiconModel.synthPart2} ${LexiconModel.synthPart3}`.trim();

      return `
        <section class="space-y-6">
          <div class="bg-[#0B0D0A]/95 border border-[#5F5541]/60 rounded-xl p-4 sm:p-6 shadow-xl">
            <div class="border-l-4 border-[#C0A36A] pl-4 mb-6">
              <h3 class="font-display text-xl font-bold text-[#D8D5CA]">Interactive Phrasebook &amp; Translator Simulator</h3>
              <p class="text-xs sm:text-sm text-[#D8D5CA]/70 mt-1">
                Quick-reference conversational phrases, tactical bridge commands, insults, and an interactive sentence builder.
              </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              ${categories
                .map(
                  cat => `
                <div class="bg-[#0B0D0A] border border-[#5F5541]/60 rounded-xl p-4 space-y-3">
                  <div class="text-xs font-mono text-[#C0A36A] uppercase font-bold flex items-center gap-2">
                    <span>◈</span> ${esc(cat.title)}
                  </div>
                  <div class="space-y-2 text-xs sm:text-sm">
                    ${(cat.phrases || [])
                      .map(
                        ph => `
                      <div class="bg-[#142410]/50 p-2.5 rounded border border-[#5F5541]/50">
                        <div class="font-bold text-[#D8D5CA] font-mono">${esc(ph.phrase)}</div>
                        <div class="text-xs text-[#D8D5CA]/60 mt-0.5">${esc(ph.meaning)}</div>
                      </div>`
                      )
                      .join('')}
                  </div>
                </div>`
                )
                .join('')}
            </div>

            <div class="bg-[#0B0D0A] border border-[#5F5541]/60 rounded-xl p-5 sm:p-6 space-y-4">
              <h4 class="text-sm sm:text-base font-bold text-[#D8D5CA] flex items-center gap-2">
                <span class="text-[#C0A36A]">✦</span> Interactive Rihannsu Sentence Synthesizer
              </h4>
              <p class="text-xs text-[#D8D5CA]/70">
                Select grammatical components to construct a syntactically verified Rihannsu phrase:
              </p>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label class="block text-xs font-mono text-[#C0A36A] mb-1">1. Subject / Pronoun / Greeting</label>
                  <select id="synth-part1" class="w-full bg-[#142410]/70 border border-[#5F5541]/70 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#D8D5CA] focus:outline-none focus:border-[#C0A36A]">
                    ${(synth.part1 || [])
                      .map(
                        opt =>
                          `<option value="${esc(opt.value)}" ${LexiconModel.synthPart1 === opt.value ? 'selected' : ''}>${esc(opt.label)}</option>`
                      )
                      .join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-mono text-[#C0A36A] mb-1">2. Action / State / Object</label>
                  <select id="synth-part2" class="w-full bg-[#142410]/70 border border-[#5F5541]/70 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#D8D5CA] focus:outline-none focus:border-[#C0A36A]">
                    ${(synth.part2 || [])
                      .map(
                        opt =>
                          `<option value="${esc(opt.value)}" ${LexiconModel.synthPart2 === opt.value ? 'selected' : ''}>${esc(opt.label)}</option>`
                      )
                      .join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-mono text-[#C0A36A] mb-1">3. Particle / Suffix / Modifier</label>
                  <select id="synth-part3" class="w-full bg-[#142410]/70 border border-[#5F5541]/70 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#D8D5CA] focus:outline-none focus:border-[#C0A36A]">
                    ${(synth.part3 || [])
                      .map(
                        opt =>
                          `<option value="${esc(opt.value)}" ${LexiconModel.synthPart3 === opt.value ? 'selected' : ''}>${esc(opt.label)}</option>`
                      )
                      .join('')}
                  </select>
                </div>
              </div>

              <div class="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#142410]/60 p-4 rounded-lg border border-[#5F5541]/60">
                <div>
                  <div class="text-xs text-[#C0A36A] font-mono">COMPOSED OUTPUT STRING:</div>
                  <div id="synth-output-text" class="text-base sm:text-lg font-mono text-[#D8D5CA] font-bold mt-1">
                    ${esc(outputSentence)}
                  </div>
                </div>
                <button
                  type="button"
                  id="synth-compile-btn"
                  class="w-full sm:w-auto px-5 py-2.5 bg-[#142410] hover:bg-[#1d3317] border border-[#C0A36A] text-[#C0A36A] font-semibold text-xs sm:text-sm rounded-lg transition-all shadow"
                >
                  Compile String
                </button>
              </div>
            </div>
          </div>
        </section>
      `;
    },

    renderTabContent(data) {
      switch (LexiconModel.activeTab) {
        case 'grammar':
          return this.renderGrammarTab(data);
        case 'military':
          return this.renderMilitaryTab(data);
        case 'culture':
          return this.renderCultureTab(data);
        case 'phrasebook':
          return this.renderPhrasebookTab(data);
        case 'lexicon':
        default:
          return this.renderLexiconTab(data);
      }
    }
  };

  /* =========================================================================
     CONTROLLER: Lifecycle, Events & Route Registration
     ========================================================================= */
  const LexiconController = {
    meta: {
      label: 'D\'DOAEGE CH\'RIHAN V4.2 // LINGUISTIC & CULTURAL HANDBOOK (IN-FRAME)',
      dividerTitle: 'D\'DOAEGE CH\'RIHAN LEXICON V4.2',
      viewReadout: 'D\'DOAEGE HANDBOOK',
      navMatch: 'lexicon',
      eyebrow: 'XENOLINGUISTIC DATABANK // 4,164 ENTRIES',
      title: 'D\'Doaege<br/>ch\'Rihan V4.2',
      subtext:
        'Comprehensive lexicographical corpus across five canon tiers, phonology, verb conjugation, Galae/Tal Shiar hierarchy, and interactive sentence synthesis.',
      heroArt: 'default'
    },
    usesBezel: true,
    mountRoot: null,

    mount(slots, ctx) {
      if (!slots || !slots.bezelBody) return;
      LexiconView.renderFrameShell(slots.bezelBody, ctx.basePath);
      this.mountRoot = slots.bezelBody.querySelector('#lexicon-console-root');

      const syncDb = LexiconModel.resolveSyncDatabase(ctx);
      if (syncDb) {
        if (ctx.target) {
          this.applyTargetState(ctx.target);
        }
        this.renderConsole();
        if (ctx.target) {
          this.scrollToTable();
        }
        return;
      }

      LexiconModel.loadDatabase(ctx).then(db => {
        if (!db || !this.mountRoot) return;
        if (ctx.target) {
          this.applyTargetState(ctx.target);
        }
        this.renderConsole();
        if (ctx.target) {
          this.scrollToTable();
        }
      });
    },

    onContinuityChange(_state, data) {
      if (data && data.lexiconHandbook && !LexiconModel.db) {
        LexiconModel.db = data.lexiconHandbook;
        if (this.mountRoot) this.renderConsole();
      }
    },

    renderConsole() {
      const root = this.mountRoot;
      const db = LexiconModel.db;
      if (!root || !db) return;

      root.innerHTML = `
        <div class="space-y-6">
          ${LexiconView.renderRosettaHeader()}
          <div id="lexicon-tab-content">${LexiconView.renderTabContent(db)}</div>
        </div>
      `;
      this.bindEvents();
    },

    refreshTabPanel() {
      const root = this.mountRoot;
      const db = LexiconModel.db;
      if (!root || !db) return;
      const container = root.querySelector('#lexicon-tab-content');
      if (container) {
        container.innerHTML = LexiconView.renderTabContent(db);
        this.bindEvents();
      }
    },

    bindEvents() {
      const root = this.mountRoot;
      if (!root) return;

      root.querySelectorAll('[data-lexicon-tab]').forEach(btn => {
        btn.addEventListener('click', e => {
          const tab = e.currentTarget.getAttribute('data-lexicon-tab');
          if (tab && tab !== LexiconModel.activeTab) {
            LexiconModel.activeTab = tab;
            this.renderConsole();
          }
        });
      });

      const searchInput = root.querySelector('#lex-search-input');
      if (searchInput) {
        searchInput.addEventListener('input', e => {
          LexiconModel.searchQuery = e.target.value;
          this.refreshTabPanel();
          const nextInput = root.querySelector('#lex-search-input');
          if (nextInput) {
            nextInput.focus();
            const len = nextInput.value.length;
            try {
              nextInput.setSelectionRange(len, len);
            } catch (err) {}
          }
        });
      }

      const tierSelect = root.querySelector('#lex-tier-select');
      if (tierSelect) {
        tierSelect.addEventListener('change', e => {
          LexiconModel.selectedTier = e.target.value;
          this.refreshTabPanel();
        });
      }

      const posSelect = root.querySelector('#lex-pos-select');
      if (posSelect) {
        posSelect.addEventListener('change', e => {
          LexiconModel.selectedPos = e.target.value;
          this.refreshTabPanel();
        });
      }

      const resetBtn = root.querySelector('#lex-reset-filters-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          LexiconModel.searchQuery = '';
          LexiconModel.selectedTier = '';
          LexiconModel.selectedPos = '';
          this.refreshTabPanel();
        });
      }

      root.querySelectorAll('[data-grammar-section]').forEach(btn => {
        btn.addEventListener('click', e => {
          LexiconModel.activeGrammarSection = e.currentTarget.getAttribute('data-grammar-section');
          this.refreshTabPanel();
        });
      });

      root.querySelectorAll('[data-hierarchy-cat]').forEach(btn => {
        btn.addEventListener('click', e => {
          LexiconModel.activeHierarchyCategory = e.currentTarget.getAttribute('data-hierarchy-cat');
          this.refreshTabPanel();
        });
      });

      const part1Sel = root.querySelector('#synth-part1');
      const part2Sel = root.querySelector('#synth-part2');
      const part3Sel = root.querySelector('#synth-part3');
      const compileBtn = root.querySelector('#synth-compile-btn');
      const outputEl = root.querySelector('#synth-output-text');

      const updateSynthOutput = () => {
        if (part1Sel) LexiconModel.synthPart1 = part1Sel.value;
        if (part2Sel) LexiconModel.synthPart2 = part2Sel.value;
        if (part3Sel) LexiconModel.synthPart3 = part3Sel.value;
        if (outputEl) {
          outputEl.textContent =
            `${LexiconModel.synthPart1} ${LexiconModel.synthPart2} ${LexiconModel.synthPart3}`.trim();
        }
      };

      if (part1Sel) part1Sel.addEventListener('change', updateSynthOutput);
      if (part2Sel) part2Sel.addEventListener('change', updateSynthOutput);
      if (part3Sel) part3Sel.addEventListener('change', updateSynthOutput);
      if (compileBtn) compileBtn.addEventListener('click', updateSynthOutput);
    },

    applyTargetState(hash) {
      if (typeof hash !== 'string') return;
      if (hash.startsWith('lex-tab-')) {
        const tab = hash.replace('lex-tab-', '');
        if (['lexicon', 'grammar', 'military', 'culture', 'phrasebook'].includes(tab)) {
          LexiconModel.activeTab = tab;
          return;
        }
      }
      LexiconModel.activeTab = 'lexicon';
      LexiconModel.selectedTier = '';
      LexiconModel.selectedPos = '';
      LexiconModel.searchQuery = LexiconModel.resolveSearchFromHash(hash);
    },

    scrollToTable() {
      if (!this.mountRoot) return;
      setTimeout(() => {
        const table = this.mountRoot && this.mountRoot.querySelector('#lex-table-body');
        if (table) table.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    },

    unmount() {
      this.mountRoot = null;
    },

    matchesTarget(hash) {
      return typeof hash === 'string' && hash.startsWith('lex-');
    },

    navigateTo(hash) {
      const syncDb = LexiconModel.resolveSyncDatabase(null);
      if (syncDb) {
        if (!this.mountRoot) return;
        this.applyTargetState(hash);
        this.renderConsole();
        this.scrollToTable();
        return;
      }
      LexiconModel.loadDatabase(null).then(db => {
        if (!db || !this.mountRoot) return;
        this.applyTargetState(hash);
        this.renderConsole();
        this.scrollToTable();
      });
    }
  };

  if (window.RatarCodex && typeof window.RatarCodex.registerModule === 'function') {
    window.RatarCodex.registerModule('lexicon', LexiconController);
  }
})(window, document);
