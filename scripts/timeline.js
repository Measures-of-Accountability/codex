/**
 * The Rihannsu Codex — Timeline Subframe Module (Layer 3 MVC)
 * Interactive 6-Epoch Shiar Timeline & Dynamic Range Scrubber
 * (Era 0: Pre-Sundering Antiquity through Era V: Supernova & Ni'Var).
 * Can run standalone ('timeline' route) or composed inside 'chronicles' via window.RatarModules.timeline.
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
     MODEL: Active Epoch Filter, Scrubber Index & Continuity Slicing
     ========================================================================= */
  const TimelineModel = {
    activeEpoch: 'all',
    activeEventIndex: 0,
    latestData: null,

    getVisibleEvents(data) {
      if (!data || !Array.isArray(data.timeline)) return [];
      if (!window.RatarCodex) return data.timeline;
      return data.timeline.filter(ev =>
        window.RatarCodex.matchesContinuity(ev.continuity, ev.bookNum, ev.book)
      );
    },

    getFilteredEvents(visibleEvents) {
      if (this.activeEpoch === 'all') return visibleEvents;
      return visibleEvents.filter(ev => ev.epochId === this.activeEpoch);
    },

    clampIndex(visibleEvents) {
      if (!visibleEvents.length) {
        this.activeEventIndex = 0;
        return;
      }
      if (this.activeEventIndex >= visibleEvents.length) {
        this.activeEventIndex = visibleEvents.length - 1;
      } else if (this.activeEventIndex < 0) {
        this.activeEventIndex = 0;
      }
    }
  };

  /* =========================================================================
     VIEW: Scrubber Slider + 6-Epoch Context + Chronological Spine
     ========================================================================= */
  const TimelineView = {
    renderBadges(layers, book) {
      const out = [];
      if ((layers || []).includes('alpha')) {
        out.push('<span class="px-2 py-0.5 rounded text-[10px] font-mono badge-alpha">ALPHA // SC</span>');
      }
      if ((layers || []).includes('beta')) {
        out.push('<span class="px-2 py-0.5 rounded text-[10px] font-mono badge-beta">BETA // BC</span>');
      }
      if ((layers || []).includes('moa')) {
        const bookLabel = book ? `TRILOGY // ${esc(book.toUpperCase())}` : 'TRILOGY // MOA';
        out.push(`<span class="px-2 py-0.5 rounded text-[10px] font-mono badge-moa">${bookLabel}</span>`);
      }
      return out.join(' ');
    },

    renderStandaloneHeader(container, basePath) {
      const bp = basePath || '';
      container.innerHTML = `
        <div id="frame-panel-timeline">
          <div class="mb-6 pb-4 border-b border-[#5F5541]/60 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="font-mono text-xs uppercase tracking-[0.22em] text-[#C0A36A]">
                DIRECTORY III // INTERACTIVE EPOCH TIMELINE
              </div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold gold-gradient-text uppercase tracking-wider mt-1">
                Sien'mheiset Timeline
              </h2>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <a
                href="${bp}index.html#chronicles"
                data-shell-route="chronicles"
                class="px-3 py-1.5 rounded bg-[#0B0D0A]/85 hover:bg-[#142410] text-[#D8D5CA]/80 hover:text-[#C0A36A] border border-[#5F5541]/70 font-mono text-xs uppercase tracking-wider transition-all"
              >
                Grand Epoch Chronicles
              </a>
            </div>
          </div>
          <div id="timeline-console-root" class="space-y-6"></div>
        </div>
      `;
    },

    renderScrubber(scrubberRoot, visibleEvents, epochs, activeEvent, selectedEpochMeta) {
      if (!scrubberRoot) return;
      const maxIndex = Math.max(0, visibleEvents.length - 1);

      scrubberRoot.innerHTML = `
        <div class="shiar-card rounded-xl overflow-hidden corner-ornament border border-[#C0A36A]/65">
          <div class="bronze-trim-bar"></div>
          <div class="p-5 sm:p-6 space-y-5">
            <!-- Header & Live Date Readout -->
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="w-2 h-2 rounded-full bg-[#4ADE80] emerald-beacon"></span>
                <span class="font-mono text-xs uppercase tracking-[0.2em] text-[#C0A36A]">
                  TAN SEM N’HAK KON RIHANNSU // THE RIHANNSU CHRONOLOGY
                </span>
              </div>
              <div class="flex items-center gap-2">
                <span id="scrubber-node-counter" class="px-2.5 py-0.5 rounded bg-[#0B0D0A] border border-[#5F5541] font-mono text-xs text-[#D8D5CA]/80">
                  NODE ${visibleEvents.length ? TimelineModel.activeEventIndex + 1 : 0} / ${visibleEvents.length}
                </span>
                <span id="scrubber-date-badge" class="px-3 py-0.5 rounded bg-[#142410] border border-[#C0A36A] font-mono text-xs text-[#C0A36A]">
                  ${esc(activeEvent ? activeEvent.year : selectedEpochMeta.dateSpan)}
                </span>
              </div>
            </div>

            <!-- Interactive Range Slider Control Row -->
            <div class="bg-[#0B0D0A]/85 p-4 rounded-xl border border-[#906824]/50 space-y-3">
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  id="scrubber-prev-btn"
                  class="px-2.5 py-1 rounded text-xs font-mono bg-[#142410] hover:bg-[#906824] text-[#C0A36A] hover:text-[#0B0D0A] border border-[#906824] transition-colors flex-shrink-0"
                  title="Previous Chronological Event"
                >
                  ◀ PREV
                </button>
                <div class="flex-grow px-1">
                  <input
                    type="range"
                    id="timeline-range-slider"
                    class="shiar-range-slider"
                    min="0"
                    max="${maxIndex}"
                    step="1"
                    value="${TimelineModel.activeEventIndex}"
                    aria-label="Scrub across Romulan historical timeline date range"
                  />
                </div>
                <button
                  type="button"
                  id="scrubber-next-btn"
                  class="px-2.5 py-1 rounded text-xs font-mono bg-[#142410] hover:bg-[#906824] text-[#C0A36A] hover:text-[#0B0D0A] border border-[#906824] transition-colors flex-shrink-0"
                  title="Next Chronological Event"
                >
                  NEXT ▶
                </button>
              </div>

              <!-- Date Range Scale Landmarks -->
              <div class="flex items-center justify-between font-mono text-[10px] text-[#C0A36A]/75 px-1">
                <span>c. 500,000 BCE (Old Vulcan)</span>
                <span class="hidden sm:inline">c. 370 CE (Sundering)</span>
                <span class="hidden md:inline">2156 CE (Earth War)</span>
                <span class="hidden sm:inline">2311 CE (Tomed)</span>
                <span class="hidden md:inline">2379 CE (Accountability)</span>
                <span>3189 CE (Ni’Var)</span>
              </div>
            </div>

            <!-- Dynamic Context Card (Updates in real time as user drags slider) -->
            <div id="scrubber-dynamic-card" class="p-4 sm:p-5 rounded-xl bg-[#0B0D0A]/90 border border-[#C0A36A]/60 space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span id="scrubber-context-year" class="px-2.5 py-0.5 rounded bg-[#142410] border border-[#906824] font-mono text-xs text-[#C0A36A]">
                    ${esc(activeEvent ? activeEvent.year : '—')}
                  </span>
                  <span id="scrubber-context-epoch" class="font-mono text-xs uppercase tracking-wider text-[#4ADE80]">
                    ${esc(activeEvent ? activeEvent.epochLabel : selectedEpochMeta.title)}
                  </span>
                </div>
                <div id="scrubber-context-badges" class="flex flex-wrap gap-1.5">
                  ${activeEvent ? this.renderBadges(activeEvent.continuity, activeEvent.book) : ''}
                </div>
              </div>

              <h3 id="scrubber-context-title" class="font-display text-base sm:text-xl font-bold gold-gradient-text uppercase tracking-wide">
                ${esc(activeEvent ? activeEvent.title : selectedEpochMeta.title)}
              </h3>

              <p id="scrubber-context-desc" class="text-xs sm:text-sm text-[#D8D5CA]/90 leading-relaxed">
                ${esc(activeEvent ? activeEvent.desc : selectedEpochMeta.summary)}
              </p>

              <div class="pt-2 border-t border-[#5F5541]/40 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <span id="scrubber-context-canon" class="text-[#C0A36A]/80">
                  SOURCE ATTRIBUTION: ${esc(activeEvent ? activeEvent.canon : 'Combined Archive')}
                </span>
                <button
                  type="button"
                  id="scrubber-jump-btn"
                  class="text-[#4ADE80] hover:underline uppercase tracking-wider"
                >
                  LOCATE IN FRAME SPINE ↓
                </button>
              </div>
            </div>

            <!-- 6-Epoch Filter Buttons + Epoch Context Bar -->
            <div class="space-y-3 pt-1">
              <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                <button
                  type="button"
                  data-epoch-select="all"
                  class="px-2.5 py-2 rounded text-xs font-mono transition-all ${
                    TimelineModel.activeEpoch === 'all'
                      ? 'border border-[#C0A36A] bg-[#142410] text-[#C0A36A] shadow'
                      : 'border border-[#5F5541]/60 bg-[#0B0D0A]/70 text-[#D8D5CA]/75 hover:border-[#C0A36A]'
                  }"
                >
                  ALL EPOCHS (${visibleEvents.length})
                </button>
                ${epochs
                  .map(ep => {
                    const count = visibleEvents.filter(ev => ev.epochId === ep.id).length;
                    const isSelected = TimelineModel.activeEpoch === ep.id;
                    return `
                      <button
                        type="button"
                        data-epoch-select="${esc(ep.id)}"
                        class="px-2.5 py-2 rounded text-xs font-mono transition-all ${
                          isSelected
                            ? 'border border-[#C0A36A] bg-[#142410] text-[#C0A36A] shadow'
                            : 'border border-[#5F5541]/60 bg-[#0B0D0A]/70 text-[#D8D5CA]/80 hover:border-[#C0A36A]'
                        }"
                      >
                        ${esc(ep.shortTitle)} <span class="opacity-60">(${count})</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>

              <div class="p-3 rounded-lg bg-[#142410]/45 border border-[#906824]/50 text-xs text-[#D8D5CA]/85">
                <strong id="scrubber-epoch-heading" class="text-[#C0A36A] font-display uppercase tracking-wider mr-1.5">${esc(selectedEpochMeta.title)} (${esc(selectedEpochMeta.dateSpan)}):</strong>
                <span id="scrubber-epoch-summary">${esc(selectedEpochMeta.summary)}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    },

    renderSpine(spineRoot, filteredEvents, activeEvent) {
      if (!spineRoot) return;
      spineRoot.innerHTML = `
        <div class="relative pl-6 sm:pl-8 border-l-2 border-[#906824]/60 space-y-5">
          ${
            filteredEvents.length
              ? filteredEvents
                  .map(ev => {
                    const isActiveNode = activeEvent && ev.id === activeEvent.id;
                    return `
                <div id="${esc(ev.id)}" data-timeline-node="${esc(ev.id)}" class="relative group">
                  <span data-timeline-marker="${esc(ev.id)}" class="absolute -left-[31px] sm:-left-[39px] top-4 w-3.5 h-3.5 rotate-45 bg-[#142410] border-2 border-[#C0A36A] group-hover:bg-[#C0A36A] transition-colors ${
                    isActiveNode ? 'timeline-marker-active' : ''
                  }"></span>
                  <div data-timeline-card="${esc(ev.id)}" class="shiar-card rounded-xl p-5 space-y-2 ${
                    isActiveNode ? 'timeline-node-active' : ''
                  }">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-2.5">
                        <span class="px-2.5 py-0.5 rounded bg-[#142410] border border-[#906824] font-mono text-xs text-[#C0A36A]">
                          ${esc(ev.year)}
                        </span>
                        <span class="font-mono text-xs uppercase tracking-wider text-[#906824]">
                          ${esc(ev.epochLabel)}
                        </span>
                      </div>
                      <div class="flex flex-wrap gap-1.5">
                        ${this.renderBadges(ev.continuity, ev.book)}
                      </div>
                    </div>
                    <h3 class="font-display text-base sm:text-lg font-bold text-[#D8D5CA] uppercase tracking-wide">
                      ${esc(ev.title)}
                    </h3>
                    <p class="text-xs sm:text-sm text-[#D8D5CA]/85 leading-relaxed">
                      ${esc(ev.desc)}
                    </p>
                    <div class="pt-1 font-mono text-[11px] text-[#C0A36A]/70">
                      SOURCE ATTRIBUTION: ${esc(ev.canon)}
                    </div>
                  </div>
                </div>
              `;
                  })
                  .join('')
              : `<div class="p-6 rounded-xl bg-[#0B0D0A]/80 border border-[#5F5541]/50 text-center font-mono text-xs text-[#C0A36A]">
                  No chronological nodes match this Epoch under the current Canon Mode. Enable TRILOGY MODE (+MOA) or switch to COMBINED Canon.
                </div>`
          }
        </div>
      `;
    },

    updateScrubberInPlace(scrubberRoot, spineRoot, visibleEvents, epochs, newIndex) {
      if (!visibleEvents.length) return false;
      TimelineModel.activeEventIndex = Math.max(0, Math.min(visibleEvents.length - 1, newIndex));
      const ev = visibleEvents[TimelineModel.activeEventIndex];
      if (!ev) return false;

      if (scrubberRoot) {
        const slider = scrubberRoot.querySelector('#timeline-range-slider');
        if (slider && Number(slider.value) !== TimelineModel.activeEventIndex) {
          slider.value = String(TimelineModel.activeEventIndex);
        }

        const setText = (sel, val) => {
          const el = scrubberRoot.querySelector(sel);
          if (el) el.textContent = val;
        };

        setText('#scrubber-node-counter', `NODE ${TimelineModel.activeEventIndex + 1} / ${visibleEvents.length}`);
        setText('#scrubber-date-badge', ev.year);
        setText('#scrubber-context-year', ev.year);
        setText('#scrubber-context-epoch', ev.epochLabel);
        const ctxBadges = scrubberRoot.querySelector('#scrubber-context-badges');
        if (ctxBadges) ctxBadges.innerHTML = this.renderBadges(ev.continuity, ev.book);
        setText('#scrubber-context-title', ev.title);
        setText('#scrubber-context-desc', ev.desc);
        setText('#scrubber-context-canon', `SOURCE ATTRIBUTION: ${ev.canon}`);

        const epMeta = epochs.find(e => e.id === ev.epochId);
        if (epMeta) {
          setText('#scrubber-epoch-heading', `${epMeta.title} (${epMeta.dateSpan}):`);
          setText('#scrubber-epoch-summary', epMeta.summary);
        }
      }

      // If an epoch filter was hiding this scrubbed event, caller re-renders all
      if (TimelineModel.activeEpoch !== 'all' && TimelineModel.activeEpoch !== ev.epochId) {
        TimelineModel.activeEpoch = 'all';
        return true;
      }

      if (spineRoot) {
        spineRoot.querySelectorAll('[data-timeline-card]').forEach(card => {
          card.classList.toggle('timeline-node-active', card.getAttribute('data-timeline-card') === ev.id);
        });
        spineRoot.querySelectorAll('[data-timeline-marker]').forEach(marker => {
          marker.classList.toggle('timeline-marker-active', marker.getAttribute('data-timeline-marker') === ev.id);
        });
      }
      return false;
    }
  };

  /* =========================================================================
     CONTROLLER: Route & Composition Orchestration
     ========================================================================= */
  const TimelineController = {
    meta: {
      label: 'SIEN\'MHEISET // INTERACTIVE EPOCH TIMELINE (IN-FRAME)',
      dividerTitle: 'SIEN\'MHEISET // INTERACTIVE EPOCH TIMELINE',
      viewReadout: 'SIEN\'MHEISET TIMELINE',
      navMatch: 'timeline',
      eyebrow: 'DIRECTORY III • INTERACTIVE EPOCH TIMELINE',
      title: 'Sien\'mheiset<br/>ch\'Rihan',
      subtext:
        'Navigate the six epochs of the Shiar ih’Saeihr across Pre-Sundering Old Vulcan, the Sundering Exodus, the Earth-Romulan War, the Tomed Isolation, <em>Measures of Accountability</em>, and 32nd-century Ni’Var.',
      heroArt: 'default'
    },
    usesBezel: true,
    scrubberHost: null,
    spineHost: null,
    slots: null,
    ctx: null,

    mount(slots, ctx) {
      if (!slots || !slots.bezelBody) return;
      this.slots = slots;
      this.ctx = ctx;

      let scrubberRoot = null;
      if (slots.auxTop) {
        slots.auxTop.classList.remove('hidden');
        slots.auxTop.innerHTML = '<div id="timeline-scrubber-root"></div>';
        scrubberRoot = slots.auxTop.querySelector('#timeline-scrubber-root');
      }

      TimelineView.renderStandaloneHeader(slots.bezelBody, ctx.basePath);
      const spineEl = slots.bezelBody.querySelector('#timeline-console-root');

      if (ctx.target && typeof ctx.target === 'object' && ctx.target.epochId) {
        TimelineModel.activeEpoch = ctx.target.epochId;
      }

      this.mountPanels(scrubberRoot, spineEl, ctx.state, ctx.data);

      if (ctx.target && typeof ctx.target === 'string') {
        this.navigateTo(ctx.target);
      }
    },

    mountPanels(scrubberEl, spineEl, state, data) {
      this.scrubberHost = scrubberEl || null;
      this.spineHost = spineEl || null;
      if (data) {
        TimelineModel.latestData = data;
      }
      this.renderBoth(state, TimelineModel.latestData || data);
    },

    onContinuityChange(state, data) {
      if (data) TimelineModel.latestData = data;
      if (!this.spineHost) return;
      this.renderBoth(state, TimelineModel.latestData || data);
    },

    renderBoth(_state, data) {
      if (!this.spineHost || !data || !data.timeline) return;

      const epochs = (data.meta && data.meta.epochs) || [];
      const visibleEvents = TimelineModel.getVisibleEvents(data);
      TimelineModel.clampIndex(visibleEvents);

      const filteredEvents = TimelineModel.getFilteredEvents(visibleEvents);
      const activeEvent = visibleEvents[TimelineModel.activeEventIndex] || visibleEvents[0] || null;
      const contextEpochId =
        TimelineModel.activeEpoch === 'all' && activeEvent
          ? activeEvent.epochId
          : TimelineModel.activeEpoch;

      const selectedEpochMeta = epochs.find(e => e.id === contextEpochId) || {
        title: 'All Historical Epochs (Pre-Sundering to 32nd Century)',
        dateSpan: 'c. 500,000 BCE – 3189 CE',
        summary:
          'Complete chronological trajectory of the Vulcanoid and Rihannsu peoples across Pre-Sundering Antiquity, the Sundering, the Shiar ih’Saeihr, and the Measures of Accountability era.'
      };

      TimelineView.renderScrubber(
        this.scrubberHost,
        visibleEvents,
        epochs,
        activeEvent,
        selectedEpochMeta
      );
      TimelineView.renderSpine(this.spineHost, filteredEvents, activeEvent);
      this.bindScrubberEvents(visibleEvents, epochs, data);
    },

    bindScrubberEvents(visibleEvents, epochs, data) {
      const scrubberRoot = this.scrubberHost;
      if (!scrubberRoot) return;

      const sliderEl = scrubberRoot.querySelector('#timeline-range-slider');
      const prevBtn = scrubberRoot.querySelector('#scrubber-prev-btn');
      const nextBtn = scrubberRoot.querySelector('#scrubber-next-btn');
      const jumpBtn = scrubberRoot.querySelector('#scrubber-jump-btn');

      const handleStep = idx => {
        const needsFullRender = TimelineView.updateScrubberInPlace(
          this.scrubberHost,
          this.spineHost,
          visibleEvents,
          epochs,
          idx
        );
        if (needsFullRender) {
          this.renderBoth(window.RatarCodex.getState(), data);
        }
      };

      if (sliderEl) {
        sliderEl.addEventListener('input', e => {
          handleStep(parseInt(e.target.value, 10));
        });
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => handleStep(TimelineModel.activeEventIndex - 1));
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => handleStep(TimelineModel.activeEventIndex + 1));
      }

      if (jumpBtn) {
        jumpBtn.addEventListener('click', () => {
          const ev = visibleEvents[TimelineModel.activeEventIndex];
          if (!ev) return;
          const targetNode = document.getElementById(ev.id);
          if (targetNode) {
            targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      }

      scrubberRoot.querySelectorAll('[data-epoch-select]').forEach(btn => {
        btn.addEventListener('click', () => {
          TimelineModel.activeEpoch = btn.getAttribute('data-epoch-select') || 'all';
          if (TimelineModel.activeEpoch !== 'all') {
            const firstIdx = visibleEvents.findIndex(
              ev => ev.epochId === TimelineModel.activeEpoch
            );
            if (firstIdx !== -1) TimelineModel.activeEventIndex = firstIdx;
          }
          this.renderBoth(window.RatarCodex.getState(), data);
        });
      });
    },

    unmount() {
      this.scrubberHost = null;
      this.spineHost = null;
      this.slots = null;
      this.ctx = null;
    },

    matchesTarget(hash) {
      return typeof hash === 'string' && hash.startsWith('tl-');
    },

    navigateTo(target) {
      const data = TimelineModel.latestData || (window.RatarCodex && window.RatarCodex.getActiveData());
      if (!data) return;
      const visibleEvents = TimelineModel.getVisibleEvents(data);

      if (target && typeof target === 'object' && target.epochId) {
        TimelineModel.activeEpoch = target.epochId || 'all';
        if (TimelineModel.activeEpoch !== 'all') {
          const firstIdx = visibleEvents.findIndex(ev => ev.epochId === TimelineModel.activeEpoch);
          if (firstIdx !== -1) TimelineModel.activeEventIndex = firstIdx;
        }
        this.renderBoth(window.RatarCodex.getState(), data);
        return;
      }

      if (typeof target === 'string' && target) {
        TimelineModel.activeEpoch = 'all';
        const idx = visibleEvents.findIndex(ev => ev.id === target);
        if (idx !== -1) {
          TimelineModel.activeEventIndex = idx;
        } else if (!window.RatarCodex.getState().trilogyMode) {
          // If the targeted timeline node belongs to Trilogy mode, auto-enable Trilogy mode cleanly
          const rawEv = (data.raw && data.raw.timeline || []).find(ev => ev.id === target);
          if (rawEv && (rawEv.continuity || []).includes('moa')) {
            window.RatarCodex.toggleTrilogyMode(true);
            return;
          }
        }
        this.renderBoth(window.RatarCodex.getState(), data);
        setTimeout(() => {
          const el = document.getElementById(target);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 60);
      }
    }
  };

  // Expose reusable hooks for Chronicles coordinator
  window.RatarModules = window.RatarModules || {};
  window.RatarModules.timeline = {
    mountPanels: (scrubberEl, spineEl, state, data) =>
      TimelineController.mountPanels(scrubberEl, spineEl, state, data),
    onContinuityChange: (state, data) => TimelineController.onContinuityChange(state, data),
    unmount: () => TimelineController.unmount(),
    navigateTo: target => TimelineController.navigateTo(target)
  };

  if (window.RatarCodex && typeof window.RatarCodex.registerModule === 'function') {
    window.RatarCodex.registerModule('timeline', TimelineController);
  }
})(window, document);
