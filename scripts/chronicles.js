/**
 * The Rihannsu Codex — Grand Epoch Chronicles Timeline Module (Layer 3 MVC)
 * Presents the Six-Epoch Shiar Chronology (Sien'mheiset) inside the Chronicles
 * route by delegating to window.RatarModules.timeline.
 */
(function (window) {
  'use strict';

  const ChroniclesView = {
    renderLayout(bezelBody) {
      bezelBody.innerHTML = `
        <div id="frame-panel-chronicles" class="space-y-8">
          <div>
            <div class="mb-6 pb-4 border-b border-[#5F5541]/60 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div class="font-mono text-xs uppercase tracking-[0.22em] text-[#C0A36A]">
                  DIRECTORY III // SIX-EPOCH SHIAR CHRONOLOGY
                </div>
                <h2 class="font-display text-2xl sm:text-3xl font-bold gold-gradient-text uppercase tracking-wider mt-1">
                  Sien'mheiset Timeline
                </h2>
              </div>
            </div>
            <div id="chronicles-timeline-mount" class="space-y-6"></div>
          </div>
        </div>
      `;
    }
  };

  const ChroniclesController = {
    meta: {
      label: 'D\'SIEN\'PATHALIR CH\'RIHAN // GRAND EPOCH CHRONICLES (IN-FRAME)',
      dividerTitle: 'D\'SIEN\'PATHALIR CH\'RIHAN',
      viewReadout: 'D\'SIEN\'PATHALIR CONSOLE',
      navMatch: 'timeline',
      eyebrow: 'DIRECTORY III • GRAND EPOCH CHRONICLES',
      title: 'D\'Sien\'pathalir<br/>ch\'Rihan',
      subtext:
        'Interactive Six-Epoch Shiar Chronology scrubber &amp; event spine spanning Pre-Sundering Antiquity through the Reunification of Ni\'Var.',
      heroArt: 'default'
    },
    usesBezel: true,
    mounted: false,

    mount(slots, ctx) {
      if (!slots || !slots.bezelBody) return;
      this.mounted = true;

      let scrubberEl = null;
      if (slots.auxTop) {
        slots.auxTop.classList.remove('hidden');
        slots.auxTop.innerHTML = '<div id="timeline-scrubber-root"></div>';
        scrubberEl = slots.auxTop.querySelector('#timeline-scrubber-root');
      }

      ChroniclesView.renderLayout(slots.bezelBody);
      const tlMount = slots.bezelBody.querySelector('#chronicles-timeline-mount');

      if (window.RatarModules && window.RatarModules.timeline) {
        window.RatarModules.timeline.mountPanels(scrubberEl, tlMount, ctx.state, ctx.data);
      }

      if (ctx.target) {
        this.navigateTo(ctx.target);
      }
    },

    onContinuityChange(state, data) {
      if (!this.mounted) return;
      if (window.RatarModules && window.RatarModules.timeline) {
        window.RatarModules.timeline.onContinuityChange(state, data);
      }
    },

    unmount() {
      this.mounted = false;
      if (window.RatarModules && window.RatarModules.timeline) {
        window.RatarModules.timeline.unmount();
      }
    },

    navigateTo(target) {
      if (!target) return;
      if (
        (typeof target === 'object' && target.epochId) ||
        (typeof target === 'string' && target.startsWith('tl-'))
      ) {
        if (window.RatarModules && window.RatarModules.timeline) {
          window.RatarModules.timeline.navigateTo(target);
        }
      } else if (
        typeof target === 'string' &&
        target.startsWith('person-') &&
        window.RatarCodex &&
        typeof window.RatarCodex.selectPersonDossier === 'function'
      ) {
        window.RatarCodex.selectPersonDossier(target);
      }
    }
  };

  if (window.RatarCodex && typeof window.RatarCodex.registerModule === 'function') {
    window.RatarCodex.registerModule('chronicles', ChroniclesController);
  }
})(window);
