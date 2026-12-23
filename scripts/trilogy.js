/**
 * The Rihan Codex — Measures of Accountability Trilogy Hub (Layer 3 MVC)
 * Extracted from core.js: renders volume overviews, linked epochs, companion deep-links,
 * and integrates dynamically with Layer 2's Outer-Frame Canon Mode & Spoiler Guard.
 */
(function (window) {
  'use strict';

  /* =========================================================================
     MODEL: Volume Filter State & Epoch Mapping
     ========================================================================= */
  const TrilogyModel = {
    epochLabels: {
      'era-0': 'Era 0: Pre-Sundering',
      'era-i': 'Era I: Sundering',
      'era-ii': 'Era II: Earth War',
      'era-iii': 'Era III: Tomed',
      'era-iv': 'Era IV: Accountability',
      'era-v': 'Era V: Supernova & Ni’Var'
    },

    getVisibleVolumes(data, state) {
      const vols = (data && data.trilogy && data.trilogy.volumes) || [];
      const guard = (state && state.spoilerGuard) || 'all';
      if (guard === 'all') return vols;
      const maxNum = guard === 'Book I' ? 1 : guard === 'Book II' ? 2 : 3;
      return vols.filter(v => {
        const key = v.bookKey || v.book || 'Book I';
        const num = key === 'Book I' ? 1 : key === 'Book II' ? 2 : 3;
        if (guard === 'Book III') return num === 3;
        return num <= maxNum;
      });
    }
  };

  /* =========================================================================
     VIEW: Trilogy Panel Markup
     ========================================================================= */
  const TrilogyView = {
    render(container, state, data) {
      if (!container) return;
      const vols = TrilogyModel.getVisibleVolumes(data, state);
      const totalVols = (data && data.trilogy && data.trilogy.volumes && data.trilogy.volumes.length) || 3;
      const activeGuard = (state && state.spoilerGuard) || 'all';

      container.innerHTML = `
        <div id="frame-panel-trilogy">
          <div class="mb-6 pb-4 border-b border-[#4ADE80]/40 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="font-mono text-xs uppercase tracking-[0.22em] text-[#4ADE80]">
                DIRECTORY VI // LITERARY TRILOGY &amp; CONTINUITY OVERLAY (IN-FRAME)
              </div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold gold-gradient-text uppercase tracking-wider mt-1">
                Measures of Accountability: A Star Trek Trilogy
              </h2>
              <p class="font-mono text-xs text-[#D8D5CA]/70 mt-1">
                SHOWING ${vols.length} / ${totalVols} VOLUMES UNDER SPOILER GUARD: <span class="text-[#4ADE80]">${activeGuard.toUpperCase()}</span>
                ${state && !state.trilogyMode ? ' &bull; ENABLE TRILOGY MODE (+MOA) ABOVE TO INJECT MOA RECORDS ACROSS ALL MODULES' : ''}
              </p>
            </div>
            <button type="button" data-panel-trilogy-toggle class="inline-flex items-center gap-2 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider ${
              state && state.trilogyMode
                ? 'bg-gradient-to-r from-[#142410] to-[#1f3819] text-[#4ADE80] border border-[#4ADE80]'
                : 'bg-[#0B0D0A]/85 text-[#D8D5CA]/75 hover:text-[#C0A36A] border border-[#5F5541]/70 hover:border-[#C0A36A]'
            }">
              <span class="w-2 h-2 rounded-full ${state && state.trilogyMode ? 'bg-[#4ADE80] animate-ping' : 'bg-[#906824]'}"></span>
              <span>${state && state.trilogyMode ? 'TRILOGY MODE: ACTIVE (+MOA)' : 'TRILOGY MODE: OFF'}</span>
            </button>
          </div>

          <div id="trilogy-console-root" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            ${vols
              .map(v => {
                const badgeText = `${v.book} // ${v.stardate}`;
                const epochChips = (v.linkedEpochs || [])
                  .map(
                    epId => `
                  <button
                    type="button"
                    data-trilogy-epoch="${epId}"
                    class="px-2 py-0.5 rounded bg-[#0B0D0A]/90 hover:bg-[#142410] border border-[#906824]/60 hover:border-[#C0A36A] font-mono text-[11px] text-[#C0A36A] transition-colors"
                    title="Jump to ${TrilogyModel.epochLabels[epId] || epId} in Shiar Timeline"
                  >
                    ${TrilogyModel.epochLabels[epId] || epId} ↗
                  </button>`
                  )
                  .join('');

                return `
              <article id="moa-vol-${(v.bookKey || v.book || '').toLowerCase().replace(/\s+/g, '-')}" class="shiar-card rounded-xl overflow-hidden corner-ornament flex flex-col justify-between">
                <div>
                  <div class="bronze-trim-bar"></div>
                  <div class="p-6 sm:p-7 space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="px-2.5 py-0.5 rounded bg-[#142410] border border-[#4ADE80]/50 font-mono text-xs text-[#4ADE80]">
                        ${badgeText}
                      </span>
                    </div>
                    <h3 class="font-display text-xl sm:text-2xl font-bold gold-gradient-text uppercase tracking-wider">
                      ${v.title}
                    </h3>
                    <p class="font-mono text-xs text-[#C0A36A] uppercase tracking-wider">
                      Focus: ${v.focus}
                    </p>
                    <p class="text-sm text-[#D8D5CA]/85 leading-relaxed pt-2 border-t border-[#5F5541]/40">
                      ${v.synopsis}
                    </p>

                    <div class="pt-2 flex flex-wrap items-center gap-1.5">
                      <span class="font-mono text-[10px] uppercase tracking-wider text-[#906824] mr-1">LINKED ERAS:</span>
                      ${epochChips}
                    </div>

                    <div class="pt-3 border-t border-[#5F5541]/40 space-y-2">
                      <div class="font-mono text-[10px] uppercase tracking-wider text-[#4ADE80]">
                        COMPANION DEEP-LINKS (AUTO-ENABLES TRILOGY MODE):
                      </div>
                      <div class="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          data-trilogy-deeplink="dossier"
                          data-book="${v.bookKey || v.book || 'all'}"
                          data-target="${v.linkedDossierId || 'moa-ratar-directive'}"
                          class="px-2.5 py-1.5 rounded text-xs font-mono bg-[#142410] hover:bg-[#906824] text-[#4ADE80] hover:text-[#0B0D0A] border border-[#4ADE80]/60 transition-colors"
                        >
                          Inspect ${v.book || 'Volume'} Dossier →
                        </button>
                        <button
                          type="button"
                          data-trilogy-deeplink="person"
                          data-book="${v.bookKey || v.book || 'all'}"
                          data-target="${v.linkedPersonId || 'person-vreenak'}"
                          class="px-2.5 py-1.5 rounded text-xs font-mono bg-[#0B0D0A]/85 hover:bg-[#142410] text-[#C0A36A] border border-[#906824]/60 hover:border-[#C0A36A] transition-colors"
                        >
                          Rhadai Profile →
                        </button>
                        <button
                          type="button"
                          data-trilogy-deeplink="timeline"
                          data-book="${v.bookKey || v.book || 'all'}"
                          data-target="${v.linkedTimelineId || 'tl-era4-moa-charter'}"
                          class="px-2.5 py-1.5 rounded text-xs font-mono bg-[#0B0D0A]/85 hover:bg-[#142410] text-[#C0A36A] border border-[#906824]/60 hover:border-[#C0A36A] transition-colors"
                        >
                          Timeline Event →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="px-6 py-3 bg-[#0B0D0A]/80 border-t border-[#5F5541]/40 flex items-center justify-between font-mono text-[11px] text-[#C0A36A]">
                  <span>CONTINUITY: MOA OVERLAY</span>
                  <span>BY TIDUS PHOENIX</span>
                </div>
              </article>`;
              })
              .join('')}
          </div>
        </div>
      `;
    }
  };

  /* =========================================================================
     CONTROLLER: Lifecycle, Deep-Links & Route Registration
     ========================================================================= */
  const TrilogyController = {
    meta: {
      label: 'MEASURES OF ACCOUNTABILITY TRILOGY (IN-FRAME)',
      dividerTitle: 'MEASURES OF ACCOUNTABILITY TRILOGY',
      viewReadout: 'MEASURES OF ACCOUNTABILITY TRILOGY (IN-FRAME)',
      navMatch: 'trilogy',
      eyebrow: 'LITERARY CONTINUITY OVERLAY · BY TIDUS PHOENIX',
      title: 'Measures of<br/>Accountability',
      subtext:
        'Explore the three-volume narrative overlay chronicling covert Senate reckonings, the Ra’tar Cell protocols, and the shadow war within the Shiar ih’Saeihr.',
      heroArt: 'trilogy'
    },
    usesBezel: true,
    mountedEl: null,

    mount(slots, ctx) {
      if (!slots || !slots.bezelBody) return;
      this.mountedEl = slots.bezelBody;
      this.renderAndBind(ctx.state, ctx.data);
    },

    onContinuityChange(state, data) {
      if (!this.mountedEl) return;
      this.renderAndBind(state, data);
    },

    renderAndBind(state, data) {
      if (!this.mountedEl) return;
      TrilogyView.render(this.mountedEl, state, data);

      const panelToggle = this.mountedEl.querySelector('[data-panel-trilogy-toggle]');
      if (panelToggle) {
        panelToggle.addEventListener('click', () => {
          window.RatarCodex.toggleTrilogyMode();
        });
      }

      this.mountedEl.querySelectorAll('[data-trilogy-epoch]').forEach(chip => {
        chip.addEventListener('click', () => {
          const epId = chip.getAttribute('data-trilogy-epoch');
          if (!window.RatarCodex.getState().trilogyMode) {
            window.RatarCodex.toggleTrilogyMode(true);
          }
          window.RatarCodex.openShellDirectory('timeline', true, { epochId: epId });
        });
      });

      this.mountedEl.querySelectorAll('[data-trilogy-deeplink]').forEach(btn => {
        btn.addEventListener('click', () => {
          const kind = btn.getAttribute('data-trilogy-deeplink');
          const bookKey = btn.getAttribute('data-book') || 'all';
          const targetId = btn.getAttribute('data-target');

          if (!window.RatarCodex.getState().trilogyMode) {
            window.RatarCodex.toggleTrilogyMode(true);
          }
          window.RatarCodex.setSpoilerGuard(bookKey);

          if (kind === 'dossier') {
            window.RatarCodex.openShellDirectory('compendium', true, targetId);
          } else if (kind === 'person') {
            window.RatarCodex.openShellDirectory('people', true, targetId);
          } else if (kind === 'timeline') {
            window.RatarCodex.openShellDirectory('timeline', true, targetId);
          }
        });
      });
    },

    unmount() {
      this.mountedEl = null;
    },

    matchesTarget(hash) {
      return typeof hash === 'string' && hash.startsWith('moa-vol-');
    }
  };

  if (window.RatarCodex && typeof window.RatarCodex.registerModule === 'function') {
    window.RatarCodex.registerModule('trilogy', TrilogyController);
  }
})(window);
