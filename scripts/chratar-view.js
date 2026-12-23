/**
 * ch'Ratar UX — Layer 4 View (DOM Console Stage & Live Canvas Sub-Renderers)
 * Pure presentation layer driven by ChRatarModel snapshots.
 */
(function (window, document) {
  'use strict';

  class ChRatarView {
    constructor(hostEl, options) {
      this.host = hostEl;
      this.options = options || {};
      this.animTick = 0;
      this.rafId = null;

      this.stage = null;
      this.subframeEl = null;
      this.plateImg = null;
      this.svgPolys = new Map();
      this.hitButtons = new Map();
      this.badges = new Map();
      this.matrixCells = new Map();
    }

    getDoc() {
      return (this.host && this.host.ownerDocument) || document;
    }

    getWin() {
      const doc = this.getDoc();
      return (doc && doc.defaultView) || window;
    }

    assetUrl(filename) {
      const base = this.options.assetBase || '';
      return base + filename;
    }

    getPlateSrc(mode) {
      if (mode === 'transparent') return this.assetUrl('Rihan_interface_clean.png');
      if (mode === 'annotated') return this.assetUrl('Rihan_interactionareas.jpeg');
      return this.assetUrl('chRatar_interface_clean.jpeg');
    }

    renderShell(model) {
      const snap = model.getSnapshot();
      const bodies = model.bodies;

      const svgPolysHtml = bodies
        .map(b => {
          const pts = b.points.map(p => `${p[0]},${p[1]}`).join(' ');
          const conduitCls = b.group === 'bezel-conduit' ? ' is-conduit' : '';
          return `<polygon class="chratar-svg-poly${conduitCls}" data-body-id="${b.id}" points="${pts}"></polygon>`;
        })
        .join('');

      const hitBtnsHtml = bodies
        .map(b => {
          const aboveHint = b.badgePos === 'above' ? ' (marker above body)' : '';
          return (
            `<button type="button" ` +
            `id="chratar-body-${b.paddedId}" ` +
            `class="chratar-body chratar-body-${b.paddedId}" ` +
            `data-body-id="${b.id}" ` +
            `data-group="${b.group}" ` +
            `data-badge-pos="${b.badgePos}" ` +
            `aria-label="Interactive Body ${b.paddedId}: ${b.title} — ${b.role}${aboveHint}" ` +
            `title="Body ${b.paddedId}: ${b.title} [${b.code}]${aboveHint}"></button>`
          );
        })
        .join('');

      const badgesHtml = bodies
        .map(
          b =>
            `<span class="chratar-badge chratar-badge-${b.paddedId}" data-body-id="${b.id}" data-badge-pos="${b.badgePos}" aria-hidden="true">${b.id}</span>`
        )
        .join('');

      const matrixHtml = bodies
        .map(
          b =>
            `<button type="button" class="vp-matrix-cell" data-matrix-id="${b.id}" title="Select Body ${b.paddedId}: ${b.title}">${b.id}</button>`
        )
        .join('');

      const showFullscreen =
        (this.options.allowFullscreen || this.options.popoutMode === 'overlay') &&
        !this.options.embedded &&
        this.options.popoutMode !== 'pip';

      const fullscreenBtnHtml = showFullscreen
        ? `<button type="button" class="chratar-ctrl-btn chratar-fs-btn" id="btn-toggle-fullscreen" title="Toggle Fullscreen Mode (F)">⛶ Fullscreen</button>`
        : '';

      const showPopOut =
        typeof this.options.onPopOut === 'function' &&
        !this.options.embedded &&
        !this.options.popoutMode;

      const popOutBtnHtml = showPopOut
        ? `<button type="button" class="chratar-ctrl-btn chratar-popout-btn" id="btn-popout-chratar" data-chratar-popout title="Pop Out ch'Ratar Console Window">⧉ Pop Out</button>`
        : '';

      const archivesTitle =
        this.options.archivesTitle || 'Switch to Warbird Registry Terminals';

      const archivesBtnHtml = this.options.archivesLabel
        ? `<button type="button" class="chratar-ctrl-btn chratar-archives-link" data-chratar-archives-switch title="${archivesTitle}">${this.options.archivesLabel}</button>`
        : `<a href="${this.options.archivesHref}" class="chratar-ctrl-btn chratar-archives-link" title="Open Shiar Archives">Archives ↗</a>`;

      const rihanBridgeHtml = this.options.rihanBridgeHref
        ? `<a href="${this.options.rihanBridgeHref}" target="_blank" rel="noopener noreferrer" class="chratar-ctrl-btn chratar-rihan-link" data-rihan-bridge-link title="Open Interactive Rihan Warbird Tactical Consoles">⚡ Rihan Bridge UX ↗</a>`
        : '';

      this.host.innerHTML =
        `<section id="chratar-subframe" class="chratar-subframe" data-subframe="chratar-ux" data-alert="${snap.alertStatus}" aria-label="ch'Ratar Interactive Interface Sub-Frame">` +
          `<header class="chratar-toolbar">` +
            `<div class="chratar-toolbar-brand">` +
              `<span class="chratar-beacon" aria-hidden="true"></span>` +
              `<span class="chratar-toolbar-title">ch'Ratar UX // Sub-Frame [01-55]</span>` +
              `<span class="chratar-toolbar-readout" id="chratar-live-readout">READY // 55 BODIES MAPPED (54 &amp; 55 ABOVE CONDUITS)</span>` +
            `</div>` +
            `<div class="chratar-toolbar-controls">` +
              `<button type="button" class="chratar-ctrl-btn is-on" data-plate-btn="transparent" title="Actual Clean Console Interface (Rihan_interface_clean.png)">Console</button>` +
              `<button type="button" class="chratar-ctrl-btn" data-plate-btn="clean" title="Clean Dark Backdrop Plate (chRatar_interface_clean.jpeg)">Dark Plate</button>` +
              `<button type="button" class="chratar-ctrl-btn" data-plate-btn="annotated" title="Compare Annotated 1-55 Diagram (R)">Ref 1-55</button>` +
              `<button type="button" class="chratar-ctrl-btn" id="btn-toggle-outlines" title="Toggle Vector Interaction Lines (B)">Lines: OFF</button>` +
              `<button type="button" class="chratar-ctrl-btn" id="btn-toggle-badges" title="Toggle 1-55 Number Badges (N)">1-55: OFF</button>` +
              `<button type="button" class="chratar-ctrl-btn is-gold is-on" id="btn-toggle-audio" title="Toggle Console Audio (M)">Audio: ON</button>` +
              `<button type="button" class="chratar-ctrl-btn" id="btn-reset-bodies" title="Reset Engaged States (Esc)">Reset</button>` +
              fullscreenBtnHtml +
              popOutBtnHtml +
              archivesBtnHtml +
              rihanBridgeHtml +
            `</div>` +
          `</header>` +

          `<div class="chratar-stage-wrap">` +
            `<div id="chratar-console-stage" class="chratar-console-stage" data-plate="${snap.plateMode}">` +
              `<img id="chratar-plate-img" class="chratar-plate-img" src="${this.getPlateSrc(snap.plateMode)}" alt="ch'Ratar Romulan Console Interface" />` +

              `<div class="chratar-viewport-mask" aria-hidden="true">` +
                `<canvas id="chratar-viewport-canvas" class="chratar-viewport-canvas"></canvas>` +
              `</div>` +
              `<div class="chratar-viewport-safe" role="region" aria-label="Expanded Bay Information and Interactivity">` +
                `<div class="vp-header">` +
                  `<div>` +
                    `<div class="vp-bay-tag" id="vp-bay-tag">BAY 03 // ASTROMETRICS</div>` +
                    `<div class="vp-bay-title" id="vp-bay-title">Expanded Bay Information &amp; Interactivity</div>` +
                  `</div>` +
                  `<div class="vp-status-pill" id="vp-status-pill">COND: GREEN // ENGAGED: 5</div>` +
                `</div>` +
                `<div class="vp-grid">` +
                  `<div class="vp-card">` +
                    `<div class="vp-card-label">ACTIVE INTERACTION BODY INSPECTOR</div>` +
                    `<div class="vp-body-headline" id="vp-body-headline">Body 54 — Port Conduit 54</div>` +
                    `<div class="vp-body-code" id="vp-body-code">PORT SINGULARITY FEED // GROUP: BEZEL-CONDUIT</div>` +
                    `<div class="vp-body-meta" id="vp-body-meta">Left Stepped Conduit (Number Above Body).</div>` +
                    `<div class="vp-selector-box" id="vp-selector-box">CSS: .chratar-body-54 | Badge: ABOVE CONDUIT | State: ENGAGED</div>` +
                  `</div>` +
                  `<div class="vp-card">` +
                    `<div class="vp-card-label">ALL 55 INTERACTIVE BODIES MATRIX (BIDIRECTIONAL SYNC)</div>` +
                    `<div class="vp-matrix-grid" id="vp-matrix-grid">${matrixHtml}</div>` +
                  `</div>` +
                `</div>` +
                `<div class="vp-footer">` +
                  `<span id="vp-coords-readout">COORDS [2752x1536]: [1309, 728] -> [1351, 838]</span>` +
                  `<span id="vp-interaction-count">EVENTS: 0 // KEYS: [B] LINES [N] 1-55 [R] REF [←/→] STEP</span>` +
                `</div>` +
              `</div>` +

              `<div class="chratar-triangle-mask" aria-hidden="true">` +
                `<canvas id="chratar-triangle-canvas" class="tri-canvas"></canvas>` +
              `</div>` +
              `<div class="chratar-triangle-safe" aria-live="polite">` +
                `<div class="tri-title">TERMINAL BAY INFOGRAPHICS</div>` +
                `<div class="tri-readout" id="tri-readout">BODY #54</div>` +
                `<div class="tri-sub" id="tri-sub">CONDUITS: 54[ON] 55[ON]</div>` +
              `</div>` +

              `<svg class="chratar-svg-layer" viewBox="0 0 ${model.stageWidth} ${model.stageHeight}" preserveAspectRatio="none" aria-hidden="true">` +
                svgPolysHtml +
              `</svg>` +

              `<div class="chratar-hit-layer">${hitBtnsHtml}</div>` +
              `<div class="chratar-badge-layer">${badgesHtml}</div>` +
              `<div class="chratar-scanlines" aria-hidden="true"></div>` +
            `</div>` +
          `</div>` +
        `</section>`;

      this.stage = this.host.querySelector('#chratar-console-stage');
      this.subframeEl = this.host.querySelector('#chratar-subframe');
      this.plateImg = this.host.querySelector('#chratar-plate-img');

      this.svgPolys.clear();
      this.host.querySelectorAll('.chratar-svg-poly').forEach(el => {
        this.svgPolys.set(Number(el.dataset.bodyId), el);
      });

      this.hitButtons.clear();
      this.host.querySelectorAll('.chratar-body').forEach(el => {
        this.hitButtons.set(Number(el.dataset.bodyId), el);
      });

      this.badges.clear();
      this.host.querySelectorAll('.chratar-badge').forEach(el => {
        this.badges.set(Number(el.dataset.bodyId), el);
      });

      this.matrixCells.clear();
      this.host.querySelectorAll('.vp-matrix-cell').forEach(el => {
        this.matrixCells.set(Number(el.dataset.matrixId), el);
      });

      if (this.options.embedded) {
        const archLink = this.host.querySelector('.chratar-archives-link');
        if (archLink) archLink.style.display = 'none';
        const rihanLink = this.host.querySelector('.chratar-rihan-link');
        if (rihanLink) rihanLink.style.display = 'none';
        const fsBtn = this.host.querySelector('.chratar-fs-btn');
        if (fsBtn) fsBtn.style.display = 'none';
        const popBtn = this.host.querySelector('.chratar-popout-btn');
        if (popBtn) popBtn.style.display = 'none';
      }
    }

    setPressed(id, isPressed) {
      const btn = this.hitButtons.get(id);
      const poly = this.svgPolys.get(id);
      if (btn) btn.classList.toggle('is-pressed', isPressed);
      if (poly) poly.classList.toggle('is-pressed', isPressed);
    }

    syncHover(model) {
      const hov = model.hoveredBodyId;
      model.bodies.forEach(b => {
        const isHov = b.id === hov;
        const poly = this.svgPolys.get(b.id);
        const btn = this.hitButtons.get(b.id);
        const badge = this.badges.get(b.id);
        if (poly) poly.classList.toggle('is-hovered', isHov);
        if (btn) btn.classList.toggle('is-hovered', isHov);
        if (badge) badge.classList.toggle('is-hovered', isHov);
      });
      this.updateInspector(model, hov || model.selectedBodyId, Boolean(hov));
    }

    syncState(model) {
      const snap = model.getSnapshot();
      const doc = this.getDoc();

      // Alert classes
      if (doc && doc.body) {
        doc.body.classList.remove('alert-green', 'alert-yellow', 'alert-red', 'alert-cloaked');
        doc.body.classList.add('alert-' + snap.alertStatus);
      }
      if (this.subframeEl) {
        this.subframeEl.setAttribute('data-alert', snap.alertStatus);
      }

      // Plate mode
      if (this.plateImg) {
        const nextSrc = this.getPlateSrc(snap.plateMode);
        if (!this.plateImg.getAttribute('src') || this.plateImg.getAttribute('data-mode') !== snap.plateMode) {
          this.plateImg.src = nextSrc;
          this.plateImg.setAttribute('data-mode', snap.plateMode);
        }
      }
      if (this.stage) this.stage.setAttribute('data-plate', snap.plateMode);
      if (this.subframeEl) this.subframeEl.setAttribute('data-plate', snap.plateMode);
      if (doc && doc.body) {
        doc.body.setAttribute('data-chratar-plate', snap.plateMode);
      }

      this.host.querySelectorAll('[data-plate-btn]').forEach(btn => {
        btn.classList.toggle('is-on', btn.getAttribute('data-plate-btn') === snap.plateMode);
      });

      // Outlines & badges toggles
      if (this.stage) {
        this.stage.classList.toggle('show-outlines', snap.showOutlines);
        this.stage.classList.toggle('show-badges', snap.showBadges);
      }
      const outBtn = this.host.querySelector('#btn-toggle-outlines');
      if (outBtn) {
        outBtn.textContent = 'Lines: ' + (snap.showOutlines ? 'ON' : 'OFF');
        outBtn.classList.toggle('is-on', snap.showOutlines);
      }
      const badgeBtn = this.host.querySelector('#btn-toggle-badges');
      if (badgeBtn) {
        badgeBtn.textContent = '1-55: ' + (snap.showBadges ? 'ON' : 'OFF');
        badgeBtn.classList.toggle('is-on', snap.showBadges);
      }

      // Bodies & Matrix selections
      model.bodies.forEach(b => {
        const isSel = b.id === snap.selectedBodyId;
        const isEng = snap.engagedIds.has(b.id);
        const poly = this.svgPolys.get(b.id);
        const btn = this.hitButtons.get(b.id);
        const badge = this.badges.get(b.id);
        const cell = this.matrixCells.get(b.id);

        if (poly) {
          poly.classList.toggle('is-selected', isSel);
          poly.classList.toggle('is-engaged', isEng);
        }
        if (btn) {
          btn.classList.toggle('is-selected', isSel);
          btn.classList.toggle('is-engaged', isEng);
          btn.setAttribute('aria-pressed', isEng ? 'true' : 'false');
        }
        if (badge) {
          badge.classList.toggle('is-selected', isSel);
          badge.classList.toggle('is-engaged', isEng);
        }
        if (cell) {
          cell.classList.toggle('is-selected', isSel);
          cell.classList.toggle('is-engaged', isEng);
        }
      });

      this.updateInspector(model, snap.hoveredBodyId || snap.selectedBodyId, Boolean(snap.hoveredBodyId));
    }

    updateInspector(model, bodyId, isHovering) {
      const b = model.getBody(bodyId);
      if (!b) return;
      const snap = model.getSnapshot();
      const bay = snap.activeBay;
      const isEng = snap.engagedIds.has(b.id);
      const badgeNote = b.badgePos === 'above' ? 'ABOVE BODY' : 'CENTERED';

      const readoutEl = this.host.querySelector('#chratar-live-readout');
      if (readoutEl) {
        readoutEl.textContent =
          (isHovering ? 'HOVER' : 'ACTIVE') +
          ' // BODY ' + b.paddedId + ' (' + b.code + ') // ' +
          (isEng ? 'ENGAGED' : 'STANDBY');
      }

      const bayTag = this.host.querySelector('#vp-bay-tag');
      const bayTitle = this.host.querySelector('#vp-bay-title');
      const statusPill = this.host.querySelector('#vp-status-pill');
      if (bayTag) bayTag.textContent = bay.tag;
      if (bayTitle) bayTitle.textContent = bay.title;
      if (statusPill) {
        statusPill.textContent =
          'COND: ' + snap.alertStatus.toUpperCase() + ' // ENGAGED: ' + snap.engagedIds.size + '/55';
      }

      const headline = this.host.querySelector('#vp-body-headline');
      const codeEl = this.host.querySelector('#vp-body-code');
      const metaEl = this.host.querySelector('#vp-body-meta');
      const selBox = this.host.querySelector('#vp-selector-box');
      const coordsEl = this.host.querySelector('#vp-coords-readout');
      const countEl = this.host.querySelector('#vp-interaction-count');

      if (headline) headline.textContent = 'Body ' + b.paddedId + ' — ' + b.title;
      if (codeEl) codeEl.textContent = b.code + ' // GROUP: ' + b.group.toUpperCase();
      if (metaEl) {
        metaEl.textContent =
          b.role + '. ' +
          (b.badgePos === 'above'
            ? 'Exception marker #' + b.id + ' sits directly above this interaction body.'
            : 'Click to toggle state or use #07/#08 to scroll through all 55 bodies.');
      }
      if (selBox) {
        selBox.textContent =
          'CSS: .chratar-body-' + b.paddedId +
          ' | Marker: ' + badgeNote +
          ' | State: ' + (isEng ? 'ENGAGED' : 'STANDBY');
      }
      if (coordsEl) {
        coordsEl.textContent =
          'COORDS [2752x1536]: [' + b.bbox[0] + ', ' + b.bbox[1] + '] -> [' + b.bbox[2] + ', ' + b.bbox[3] + ']';
      }
      if (countEl) {
        countEl.textContent = 'EVENTS: ' + snap.interactionCount + ' // KEYS: [B] LINES [N] 1-55 [R] REF [←/→] STEP';
      }

      const triReadout = this.host.querySelector('#tri-readout');
      const triSub = this.host.querySelector('#tri-sub');
      if (triReadout) triReadout.textContent = 'BODY #' + b.paddedId + (isEng ? ' [ON]' : '');
      if (triSub) {
        const c54 = snap.engagedIds.has(54) ? 'ON' : 'OFF';
        const c55 = snap.engagedIds.has(55) ? 'ON' : 'OFF';
        triSub.textContent = 'CONDUITS: 54[' + c54 + '] 55[' + c55 + ']';
      }
    }

    startCanvases(model) {
      const vpCanvas = this.host.querySelector('#chratar-viewport-canvas');
      const triCanvas = this.host.querySelector('#chratar-triangle-canvas');
      const win = this.getWin();
      if (!win || typeof win.requestAnimationFrame !== 'function') return;

      const draw = () => {
        this.animTick += 1;
        const snap = model.getSnapshot();

        if (vpCanvas) {
          const rect = vpCanvas.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            if (vpCanvas.width !== Math.floor(rect.width) || vpCanvas.height !== Math.floor(rect.height)) {
              vpCanvas.width = Math.floor(rect.width);
              vpCanvas.height = Math.floor(rect.height);
            }
            this.renderViewportCanvas(vpCanvas, snap);
          }
        }

        if (triCanvas) {
          const rect = triCanvas.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            if (triCanvas.width !== Math.floor(rect.width) || triCanvas.height !== Math.floor(rect.height)) {
              triCanvas.width = Math.floor(rect.width);
              triCanvas.height = Math.floor(rect.height);
            }
            this.renderTriangleCanvas(triCanvas, snap);
          }
        }

        this.rafId = win.requestAnimationFrame(draw);
      };

      this.rafId = win.requestAnimationFrame(draw);
    }

    renderViewportCanvas(canvas, snap) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(192, 163, 106, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x += 36) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += 28) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      const t = this.animTick * 0.035;
      const modeColor =
        snap.alertStatus === 'red' ? 'rgba(239, 68, 68, 0.45)' :
        snap.alertStatus === 'yellow' ? 'rgba(245, 158, 11, 0.42)' :
        snap.alertStatus === 'cloaked' ? 'rgba(56, 189, 248, 0.45)' :
        'rgba(74, 222, 128, 0.35)';

      ctx.strokeStyle = modeColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const amp = snap.activeCrownId === 4 ? 18 : 11;
        const y = h * 0.88 + Math.sin(x * 0.025 + t) * amp * Math.cos(x * 0.007 - t * 0.5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    renderTriangleCanvas(canvas, snap) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.38;
      ctx.clearRect(0, 0, w, h);

      const t = this.animTick * 0.03;
      const rMax = Math.min(w, h) * 0.36;

      ctx.strokeStyle = 'rgba(192, 163, 106, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, rMax, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = snap.engagedIds.has(54) ? 'rgba(74, 222, 128, 0.7)' : 'rgba(95, 85, 65, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, rMax * 0.72, t, t + Math.PI * 0.9);
      ctx.stroke();

      ctx.strokeStyle = snap.engagedIds.has(55) ? 'rgba(56, 189, 248, 0.75)' : 'rgba(95, 85, 65, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, cy, rMax * 0.72, t + Math.PI, t + Math.PI * 1.9);
      ctx.stroke();
    }

    destroy() {
      const doc = this.getDoc();
      const win = this.getWin();
      if (this.rafId && win && typeof win.cancelAnimationFrame === 'function') {
        win.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (doc && doc.body) {
        doc.body.classList.remove('alert-green', 'alert-yellow', 'alert-red', 'alert-cloaked');
        doc.body.removeAttribute('data-chratar-plate');
      }
      if (this.host) {
        this.host.innerHTML = '';
      }
    }
  }

  window.ChRatarView = ChRatarView;
})(window, document);

