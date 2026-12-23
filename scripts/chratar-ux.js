/**
 * ch'Ratar UX — Layer 4 Controller & Procedural Audio Engine (Bodies 01-55)
 * Wires ChRatarModel + ChRatarView + Web Audio synthesizer + DOM/keyboard interaction.
 * Works inside Archives MVC module (RatarCodex), in iframes (?embed=1), or standalone.
 */
(function (window, document) {
  'use strict';

  const SCRIPT_DIR = (function () {
    const cs = document.currentScript;
    if (cs && cs.src) {
      return cs.src.substring(0, cs.src.lastIndexOf('/') + 1);
    }
    return '';
  })();

  const DEFAULT_ASSET_BASE = (function () {
    if (SCRIPT_DIR) {
      try {
        return new URL('../assets/images/', SCRIPT_DIR).href;
      } catch (e) {
        return SCRIPT_DIR + '../assets/images/';
      }
    }
    return '../assets/images/';
  })();

  const DEFAULT_ARCHIVES_HREF = (function () {
    if (SCRIPT_DIR) {
      try {
        return new URL('../archives/index.html', SCRIPT_DIR).href;
      } catch (e) {
        return SCRIPT_DIR + '../archives/index.html';
      }
    }
    return 'index.html';
  })();

  const DEFAULT_RIHAN_BRIDGE_HREF = (function () {
    if (SCRIPT_DIR) {
      try {
        return new URL('../archives/rihan-ux/index.html', SCRIPT_DIR).href;
      } catch (e) {
        return SCRIPT_DIR + '../archives/rihan-ux/index.html';
      }
    }
    return '../rihan-ux/index.html';
  })();

  /* =========================================================================
     Procedural Web Audio Synthesizer (Zero External Assets)
     ========================================================================= */
  class ChRatarSound {
    constructor(hostWin) {
      this.win = hostWin || window;
      this.ctx = null;
      this.muted = false;
      this._destroyed = false;
    }

    ensure() {
      if (this.muted || this._destroyed) return null;
      const targetWin = this.win || window;
      const AudioCtx =
        (targetWin && (targetWin.AudioContext || targetWin.webkitAudioContext)) ||
        window.AudioContext ||
        window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        try {
          this.ctx = new AudioCtx();
        } catch (err) {
          return null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    }

    playForBody(body, isEngaged) {
      const ctx = this.ensure();
      if (!ctx || !body) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      let f1 = 680;
      let f2 = 520;
      let dur = 0.075;
      osc.type = 'sine';

      if (body.group === 'crown-strip') {
        f1 = 920;
        f2 = 640;
        dur = 0.09;
      } else if (body.group === 'crown-emblem') {
        osc.type = 'triangle';
        f1 = 440;
        f2 = 660;
        dur = 0.12;
      } else if (body.group === 'bezel-scroll') {
        f1 = body.id === 7 ? 740 : 880;
        f2 = body.id === 7 ? 560 : 1040;
        dur = 0.07;
      } else if (body.group === 'bezel-conduit') {
        osc.type = 'triangle';
        f1 = isEngaged ? 240 : 480;
        f2 = isEngaged ? 540 : 210;
        dur = 0.16;
      } else if (body.group === 'bezel-micro') {
        f1 = 1080 + (body.id - 9) * 55;
        f2 = f1 * 0.78;
        dur = 0.06;
      } else {
        const idx = body.id - 14;
        f1 = 480 + (idx % 10) * 42;
        f2 = isEngaged ? f1 * 1.18 : f1 * 0.82;
        dur = 0.065;
      }

      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, f2), now + dur);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.start(now);
      osc.stop(now + dur + 0.01);
    }

    destroy() {
      this._destroyed = true;
      const ctx = this.ctx;
      this.ctx = null;
      if (ctx && ctx.state !== 'closed' && typeof ctx.close === 'function') {
        try {
          Promise.resolve(ctx.close()).catch(function () {});
        } catch (err) {}
      }
    }
  }

  /* =========================================================================
     MVC Sub-Frame Controller
     ========================================================================= */
  class ChRatarController {
    constructor(hostEl, options) {
      if (!window.ChRatarModel || !window.ChRatarView) {
        throw new Error('ChRatarModel and ChRatarView must be loaded before ChRatarUX.');
      }

      this.host = hostEl;
      this.doc = (hostEl && hostEl.ownerDocument) || document;
      this.win = (this.doc && this.doc.defaultView) || window;
      const datasetAssetBase = hostEl ? hostEl.getAttribute('data-asset-base') : null;
      const datasetArchivesHref = hostEl ? hostEl.getAttribute('data-archives-href') : null;
      const datasetRihanHref = hostEl ? hostEl.getAttribute('data-rihan-href') : null;
      const datasetPlateMode = hostEl ? hostEl.getAttribute('data-plate-mode') : null;

      let defaultEmbedded = false;
      try {
        defaultEmbedded =
          this.win.self !== this.win.top ||
          /[?&](embed|subframe)=1/i.test((this.win.location && this.win.location.search) || '');
      } catch (err) {
        defaultEmbedded = true;
      }

      this.options = Object.assign(
        {
          assetBase: datasetAssetBase || DEFAULT_ASSET_BASE,
          archivesHref: datasetArchivesHref || DEFAULT_ARCHIVES_HREF,
          rihanBridgeHref: datasetRihanHref || DEFAULT_RIHAN_BRIDGE_HREF,
          plateMode: datasetPlateMode || 'transparent',
          showOutlines: false,
          showBadges: false,
          embedded: defaultEmbedded
        },
        options || {}
      );

      if (this.options.assetBase && !this.options.assetBase.endsWith('/')) {
        this.options.assetBase += '/';
      }

      this.model = new window.ChRatarModel({
        plateMode: this.options.plateMode,
        showOutlines: this.options.showOutlines,
        showBadges: this.options.showBadges
      });
      this.view = new window.ChRatarView(this.host, this.options);
      this.sound = new ChRatarSound(this.options.soundWin || this.win);
      this.keyHandler = null;
      this.fsHandler = null;
      this._fitCleanup = null;
      this._inlineFsFitCleanup = null;
      this._backdropCleanup = null;
      this._requestedFullscreen = false;
      this._fullscreenInPopout = false;

      if (this.options.embedded && this.doc && this.doc.body) {
        this.doc.body.classList.add('is-embedded-subframe');
      } else {
        this.mountFallbackParallax();
      }

      this.view.renderShell(this.model);
      this.unsubscribe = this.model.subscribe((_snap, reason) => {
        if (reason === 'hover') {
          this.view.syncHover(this.model);
        } else {
          this.view.syncState(this.model);
        }
      });

      this.bindEvents();
      this.view.syncState(this.model);
      this.view.startCanvases(this.model);

      if (this.options.fitViewport && !this.options.embedded && typeof ChRatarUX.bindStageFit === 'function') {
        this._fitCleanup = ChRatarUX.bindStageFit(
          this.host,
          this.win,
          this.doc,
          this.options.fitPadX,
          this.options.fitPadY
        );
      }
    }

    bindEvents() {
      this.view.hitButtons.forEach((btn, id) => {
        btn.addEventListener('pointerdown', () => {
          this.view.setPressed(id, true);
          this.sound.ensure();
        });
        btn.addEventListener('pointerup', () => this.view.setPressed(id, false));
        btn.addEventListener('pointercancel', () => this.view.setPressed(id, false));
        btn.addEventListener('mouseenter', () => {
          this.model.setHovered(id);
          this.emitCustomEvent('hover', this.model.getBody(id));
        });
        btn.addEventListener('mouseleave', () => {
          this.view.setPressed(id, false);
          this.model.setHovered(null);
        });
        btn.addEventListener('focus', () => {
          this.model.setHovered(id);
          this.emitCustomEvent('hover', this.model.getBody(id));
        });
        btn.addEventListener('blur', () => this.model.setHovered(null));
        btn.addEventListener('click', () => this.handleActivate(id));
      });

      this.view.matrixCells.forEach((cell, id) => {
        cell.addEventListener('mouseenter', () => {
          this.model.setHovered(id);
          this.emitCustomEvent('hover', this.model.getBody(id));
        });
        cell.addEventListener('mouseleave', () => this.model.setHovered(null));
        cell.addEventListener('click', () => this.handleActivate(id));
      });

      this.host.querySelectorAll('[data-plate-btn]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.model.setPlateMode(btn.getAttribute('data-plate-btn'));
        });
      });

      const outBtn = this.host.querySelector('#btn-toggle-outlines');
      if (outBtn) outBtn.addEventListener('click', () => this.model.toggleOutlines());

      const badgeBtn = this.host.querySelector('#btn-toggle-badges');
      if (badgeBtn) badgeBtn.addEventListener('click', () => this.model.toggleBadges());

      const audioBtn = this.host.querySelector('#btn-toggle-audio');
      if (audioBtn) {
        audioBtn.addEventListener('click', () => {
          this.sound.muted = !this.sound.muted;
          audioBtn.textContent = this.sound.muted ? 'Audio: MUTED' : 'Audio: ON';
          audioBtn.classList.toggle('is-on', !this.sound.muted);
        });
      }

      const resetBtn = this.host.querySelector('#btn-reset-bodies');
      if (resetBtn) resetBtn.addEventListener('click', () => this.model.reset());

      const switchArchivesBtn = this.host.querySelector('[data-chratar-archives-switch]');
      if (switchArchivesBtn && typeof this.options.onOpenArchives === 'function') {
        switchArchivesBtn.addEventListener('click', () => this.options.onOpenArchives());
      }

      const popOutBtn = this.host.querySelector('#btn-popout-chratar');
      if (popOutBtn && typeof this.options.onPopOut === 'function') {
        popOutBtn.addEventListener('click', () => this.options.onPopOut());
      }

      const fsBtn = this.host.querySelector('#btn-toggle-fullscreen');
      const syncFsUi = () => {
        if (!this.doc) return;
        const active = Boolean(this.doc.fullscreenElement);
        if (this.doc.body) {
          if (active && this._requestedFullscreen) {
            this.doc.body.classList.add('chratar-fullscreen-active');
            const inPopout =
              this._fullscreenInPopout ||
              this.doc.body.classList.contains('chratar-popout-active') ||
              this.doc.body.classList.contains('chratar-standalone');
            if (!inPopout) {
              this.doc.body.classList.add('chratar-fullscreen-inline');
              if (!this.options.fitViewport && !this._inlineFsFitCleanup && typeof ChRatarUX.bindStageFit === 'function') {
                this._inlineFsFitCleanup = ChRatarUX.bindStageFit(this.host, this.win, this.doc, 24, 12);
              }
            }
          } else if (!active) {
            this._requestedFullscreen = false;
            this._fullscreenInPopout = false;
            if (this._inlineFsFitCleanup) {
              this._inlineFsFitCleanup();
              this._inlineFsFitCleanup = null;
              if (this.host) this.host.style.maxWidth = '';
            }
            this.doc.body.classList.remove('chratar-fullscreen-active', 'chratar-fullscreen-inline');
          }
        }
        if (fsBtn) {
          fsBtn.classList.toggle('is-on', active);
          fsBtn.textContent = active ? '⛶ Exit Fullscreen' : '⛶ Fullscreen';
        }
      };
      if (fsBtn && this.doc) {
        fsBtn.addEventListener('click', () => this.toggleFullscreen());
        this.fsHandler = syncFsUi;
        this.doc.addEventListener('fullscreenchange', this.fsHandler);
        syncFsUi();
      }

      this.keyHandler = e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const rawKey = typeof e.key === 'string' ? e.key : '';
        if (!rawKey) return;

        const isHostVisible =
          this.host &&
          this.host.isConnected &&
          this.host.getClientRects().length > 0;
        if (!isHostVisible) return;

        const targetDoc = this.doc || document;
        const activeEl = targetDoc.activeElement;
        const activeTag = activeEl ? activeEl.tagName : '';
        if (
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag) ||
          (activeEl && activeEl.isContentEditable)
        ) {
          return;
        }

        const searchModal = targetDoc.getElementById('search-modal');
        const sidebar = targetDoc.getElementById('codex-sidebar');
        const isModalOpen = Boolean(searchModal && !searchModal.classList.contains('hidden'));
        const isSidebarOpen = Boolean(sidebar && !sidebar.classList.contains('-translate-x-full'));
        const isVista = Boolean(
          targetDoc.body && targetDoc.body.classList.contains('warbird-vista-active')
        );
        if (isModalOpen || isSidebarOpen) return;
        if (!(this.options && this.options.popoutMode) && isVista) return;

        const k = rawKey.toLowerCase();
        if (k === 'b') this.model.toggleOutlines();
        if (k === 'n') this.model.toggleBadges();
        if (k === 'r') {
          this.model.setPlateMode(
            this.model.plateMode === 'annotated' ? 'transparent' : 'annotated'
          );
        }
        if (k === 'a') this.model.cycleAlert();
        if (k === 'm') {
          const ab = this.host.querySelector('#btn-toggle-audio');
          if (ab) ab.click();
        }
        if (k === 'f' && fsBtn) {
          e.preventDefault();
          this.toggleFullscreen();
        }
        if (rawKey === 'ArrowRight' || rawKey === ']') {
          e.preventDefault();
          const b = this.model.stepBody(1, false);
          if (b) {
            this.sound.playForBody(b, this.model.engagedIds.has(b.id));
            this.emitCustomEvent('step', b);
          }
        }
        if (rawKey === 'ArrowLeft' || rawKey === '[') {
          e.preventDefault();
          const b = this.model.stepBody(-1, false);
          if (b) {
            this.sound.playForBody(b, this.model.engagedIds.has(b.id));
            this.emitCustomEvent('step', b);
          }
        }
        if (rawKey === 'Escape' && !targetDoc.fullscreenElement) {
          this.model.reset();
        }
      };

      const targetWin = this.win || window;
      targetWin.addEventListener('keydown', this.keyHandler, true);
    }

    mountFallbackParallax() {
      const doc = this.doc;
      const win = this.win;
      if (!doc || !doc.body || this.options.embedded) return;
      if (doc.getElementById('parallax-stage')) return;

      let stageEl = doc.getElementById('chratar-standalone-parallax');
      let created = false;
      if (!stageEl) {
        stageEl = doc.createElement('div');
        stageEl.id = 'chratar-standalone-parallax';
        stageEl.className = 'chratar-backdrop-parallax';
        stageEl.setAttribute('aria-hidden', 'true');
        stageEl.innerHTML =
          '<div class="chratar-backdrop-bg"></div>' +
          '<div class="chratar-backdrop-grid"></div>' +
          '<div class="chratar-backdrop-scrim"></div>';
        doc.body.insertBefore(stageEl, doc.body.firstChild || null);
        created = true;
      }

      const bgLayer = stageEl.querySelector('.chratar-backdrop-bg');
      const gridLayer = stageEl.querySelector('.chratar-backdrop-grid');
      const baseUrl = this.options.assetBase || DEFAULT_ASSET_BASE;
      const resolveAsset = name => {
        try {
          const winHref = win && win.location && win.location.href;
          const baseHref =
            winHref && !/^about:/i.test(winHref)
              ? winHref
              : doc.baseURI && !/^about:/i.test(doc.baseURI)
                ? doc.baseURI
                : window.location && window.location.href && !/^about:/i.test(window.location.href)
                  ? window.location.href
                  : undefined;
          return baseHref ? new URL(baseUrl + name, baseHref).href : baseUrl + name;
        } catch (err) {
          return baseUrl + name;
        }
      };

      const variants = {
        balanced: { url: resolveAsset('PanoramicRatar-balanced.jpeg'), w: 1024, h: 587, focusX: 0.5 },
        wide: { url: resolveAsset('PanoramicRatar.jpeg'), w: 1024, h: 587, focusX: 0.5 }
      };

      const ImageCtor = (win && win.Image) || window.Image;
      if (typeof ImageCtor === 'function') {
        Object.keys(variants).forEach(key => {
          try {
            const probe = new ImageCtor();
            probe.onload = () => {
              if (probe.naturalWidth && probe.naturalHeight) {
                variants[key].w = probe.naturalWidth;
                variants[key].h = probe.naturalHeight;
              }
            };
            probe.src = variants[key].url;
          } catch (err) { }
        });
      }

      let activeMode = null;
      let targetMouseX = 0;
      let targetMouseY = 0;
      let mouseX = 0;
      let mouseY = 0;
      let targetScrollX = 0;
      let currentScrollX = 0;
      let rafId = null;
      let destroyed = false;

      const renderFrame = immediate => {
        if (destroyed) return;
        if (immediate) {
          mouseX = targetMouseX;
          mouseY = targetMouseY;
          currentScrollX = targetScrollX;
        } else {
          mouseX += (targetMouseX - mouseX) * 0.06;
          mouseY += (targetMouseY - mouseY) * 0.06;
          currentScrollX += (targetScrollX - currentScrollX) * 0.12;
        }

        const docEl = doc.documentElement;
        const vpW = (win && win.innerWidth) || (docEl && docEl.clientWidth) || 1280;
        const vpH = (win && win.innerHeight) || (docEl && docEl.clientHeight) || 720;
        const useWide = vpW / Math.max(1, vpH) >= 1.8;
        const variant = useWide ? variants.wide : variants.balanced;

        const nextMode = useWide ? 'wide' : 'balanced';
        if (bgLayer && activeMode !== nextMode) {
          activeMode = nextMode;
          bgLayer.style.backgroundImage = 'url("' + variant.url.replace(/"/g, '\\"') + '")';
        }

        const scale = Math.max(vpW / variant.w, (vpH * 1.25) / variant.h);
        const imgW = variant.w * scale;
        const imgH = variant.h * scale;
        const slackX = Math.max(0, imgW - vpW);
        const slackY = Math.max(0, imgH - vpH);

        const centeredLeft = Math.max(-slackX, Math.min(0, vpW / 2 - variant.focusX * imgW));
        const pan = Math.max(-1, Math.min(1, mouseX + currentScrollX));
        const bgLeft =
          pan >= 0
            ? centeredLeft + pan * (-slackX - centeredLeft)
            : centeredLeft + -pan * (0 - centeredLeft);

        const mouseRangeY = Math.min(28, slackY * 0.4);
        const bgTop = Math.max(-slackY, Math.min(0, -slackY * 0.5 + mouseY * -mouseRangeY));

        if (bgLayer) {
          bgLayer.style.width = imgW.toFixed(1) + 'px';
          bgLayer.style.height = imgH.toFixed(1) + 'px';
          bgLayer.style.transform =
            'translate3d(' + bgLeft.toFixed(2) + 'px, ' + bgTop.toFixed(2) + 'px, 0)';
        }
        if (gridLayer) {
          const gx = mouseX * -28;
          const gy = mouseY * -24;
          gridLayer.style.transform =
            'translate3d(' + gx.toFixed(2) + 'px, ' + gy.toFixed(2) + 'px, 0)';
        }
      };

      const onMouseMove = e => {
        const docEl = doc.documentElement;
        const vpW = (win && win.innerWidth) || (docEl && docEl.clientWidth) || 1280;
        const vpH = (win && win.innerHeight) || (docEl && docEl.clientHeight) || 720;
        targetMouseX = (e.clientX - vpW / 2) / Math.max(1, vpW / 2);
        targetMouseY = (e.clientY - vpH / 2) / Math.max(1, vpH / 2);
      };

      const onWheel = e => {
        const deltaX = Math.abs(e.deltaX) > 0 ? e.deltaX : e.shiftKey ? e.deltaY : 0;
        if (deltaX !== 0) {
          targetScrollX = Math.max(0, Math.min(1, targetScrollX + deltaX * 0.0018));
        }
      };

      const onResize = () => renderFrame(true);

      if (win && typeof win.addEventListener === 'function') {
        win.addEventListener('mousemove', onMouseMove, { passive: true });
        win.addEventListener('wheel', onWheel, { passive: true });
        win.addEventListener('resize', onResize);
      }

      renderFrame(true);
      const tick = () => {
        if (destroyed) return;
        renderFrame(false);
        if (win && typeof win.requestAnimationFrame === 'function') {
          rafId = win.requestAnimationFrame(tick);
        }
      };
      if (win && typeof win.requestAnimationFrame === 'function') {
        rafId = win.requestAnimationFrame(tick);
      }

      this._backdropCleanup = () => {
        destroyed = true;
        if (rafId !== null && win && typeof win.cancelAnimationFrame === 'function') {
          win.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (win && typeof win.removeEventListener === 'function') {
          win.removeEventListener('mousemove', onMouseMove);
          win.removeEventListener('wheel', onWheel);
          win.removeEventListener('resize', onResize);
        }
        if (created && stageEl && stageEl.parentNode) {
          stageEl.parentNode.removeChild(stageEl);
        }
      };
    }

    toggleFullscreen() {
      const targetDoc = this.doc || document;
      if (!targetDoc) return;
      if (targetDoc.fullscreenElement) {
        if (typeof targetDoc.exitFullscreen === 'function') {
          try {
            Promise.resolve(targetDoc.exitFullscreen()).catch(() => {});
          } catch (err) { }
        }
        return;
      }
      const overlay = targetDoc.getElementById('chratar-popout-overlay');
      const hasParallax = Boolean(
        targetDoc.getElementById('parallax-stage') ||
          targetDoc.getElementById('chratar-standalone-parallax')
      );
      let target = null;
      if (typeof this.options.fullscreenTarget === 'function') {
        target = this.options.fullscreenTarget();
      } else if (this.options.fullscreenTarget) {
        target = this.options.fullscreenTarget;
      } else if (hasParallax) {
        target = targetDoc.documentElement;
      } else {
        target = overlay || this.host || targetDoc.documentElement;
      }
      if (target && typeof target.requestFullscreen === 'function') {
        this._requestedFullscreen = true;
        this._fullscreenInPopout = Boolean(
          overlay && ((this.host && overlay.contains(this.host)) || this.options.popoutMode === 'overlay')
        );
        try {
          Promise.resolve(target.requestFullscreen()).catch(() => {
            this._requestedFullscreen = false;
            this._fullscreenInPopout = false;
          });
        } catch (err) {
          this._requestedFullscreen = false;
          this._fullscreenInPopout = false;
        }
      }
    }

    handleActivate(id) {
      const res = this.model.activateBody(id);
      if (!res || !res.body) return;
      this.sound.playForBody(res.body, res.isEngaged);
      if (res.action === 'activate') {
        this.emitCustomEvent('activate', res.body);
      }
    }

    selectBody(id) {
      return this.model.selectBody(id);
    }

    emitCustomEvent(action, body) {
      if (!body) return;
      const snap = this.model.getSnapshot();
      const detail = {
        action,
        bodyId: body.id,
        paddedId: body.paddedId,
        group: body.group,
        title: body.title,
        engaged: snap.engagedIds.has(body.id),
        engagedList: Array.from(snap.engagedIds),
        activeCrownBay: snap.activeCrownId,
        alertStatus: snap.alertStatus
      };

      const targetDoc = this.doc || document;
      const targetWin = this.win || window;
      const EventCtor = targetWin.CustomEvent || window.CustomEvent;
      if (typeof EventCtor === 'function') {
        targetDoc.dispatchEvent(new EventCtor('chratar:interact', { detail }));
        if (targetDoc !== document) {
          document.dispatchEvent(new CustomEvent('chratar:interact', { detail }));
        }
      }
      if (targetWin.parent && targetWin.parent !== targetWin) {
        try {
          targetWin.parent.postMessage({ source: 'chratar-ux-subframe', detail }, '*');
        } catch (err) {}
      }
    }

    destroy() {
      const targetWin = this.win || window;
      const targetDoc = this.doc || document;
      const wasFullscreen = this._requestedFullscreen;
      this._requestedFullscreen = false;
      this._fullscreenInPopout = false;
      if (this._inlineFsFitCleanup) {
        this._inlineFsFitCleanup();
        this._inlineFsFitCleanup = null;
        if (this.host) this.host.style.maxWidth = '';
      }
      if (this._fitCleanup) {
        this._fitCleanup();
        this._fitCleanup = null;
      }
      if (this._backdropCleanup) {
        this._backdropCleanup();
        this._backdropCleanup = null;
      }
      if (
        wasFullscreen &&
        targetDoc &&
        targetDoc.fullscreenElement &&
        typeof targetDoc.exitFullscreen === 'function'
      ) {
        try {
          Promise.resolve(targetDoc.exitFullscreen()).catch(() => {});
        } catch (err) { }
      }
      if (targetDoc && targetDoc.body) {
        targetDoc.body.classList.remove('chratar-fullscreen-active', 'chratar-fullscreen-inline');
      }
      if (this.unsubscribe) {
        this.unsubscribe();
        this.unsubscribe = null;
      }
      if (this.keyHandler) {
        targetWin.removeEventListener('keydown', this.keyHandler, true);
        this.keyHandler = null;
      }
      if (this.fsHandler && targetDoc) {
        targetDoc.removeEventListener('fullscreenchange', this.fsHandler);
        this.fsHandler = null;
      }
      if (this.sound && typeof this.sound.destroy === 'function') {
        this.sound.destroy();
      }
      this.view.destroy();
      const idx = ChRatarUX.instances.indexOf(this);
      if (idx !== -1) ChRatarUX.instances.splice(idx, 1);
      if (targetDoc && targetDoc.body) {
        const sibling = ChRatarUX.instances.find(inst => inst && inst.doc === targetDoc);
        if (sibling && sibling.model) {
          targetDoc.body.setAttribute('data-chratar-plate', sibling.model.plateMode || 'transparent');
        } else {
          targetDoc.body.removeAttribute('data-chratar-plate');
        }
      }
    }
  }

  const ChRatarUX = {
    BODIES: (window.ChRatarManifest && window.ChRatarManifest.BODIES) || [],
    instances: [],
    bindStageFit(mountEl, hostWin, hostDoc, defaultPadX, defaultPadY) {
      const doc = hostDoc || (mountEl && mountEl.ownerDocument) || document;
      const win = hostWin || (doc && doc.defaultView) || window;
      if (!mountEl || !win) return () => {};

      const ASPECT = 2752 / 1536;
      const fallbackPadX = typeof defaultPadX === 'number' ? defaultPadX : 20;
      const fallbackPadY = typeof defaultPadY === 'number' ? defaultPadY : 10;
      const subframeEl = mountEl.querySelector('#chratar-subframe');
      const toolbarEl = mountEl.querySelector('.chratar-toolbar');

      const readStyle = el => {
        if (!el || typeof win.getComputedStyle !== 'function') return null;
        try {
          return win.getComputedStyle(el);
        } catch (err) {
          return null;
        }
      };

      const sumProps = (cs, props) => {
        if (!cs) return null;
        let total = 0;
        for (let i = 0; i < props.length; i++) {
          const val = parseFloat(cs[props[i]]);
          if (!Number.isFinite(val)) return null;
          total += val;
        }
        return total;
      };

      const measureToolbarHeight = availW => {
        const fallback = availW < 820 ? 78 : 50;
        if (!toolbarEl || typeof toolbarEl.getBoundingClientRect !== 'function') {
          return fallback;
        }
        try {
          const rect = toolbarEl.getBoundingClientRect();
          if (rect && rect.height > 0 && rect.height < 220) {
            return Math.ceil(rect.height);
          }
        } catch (err) { }
        return fallback;
      };

      const applyFit = () => {
        const docEl = doc && doc.documentElement;
        const vw = win.innerWidth || (docEl && docEl.clientWidth) || 1280;
        const vh = win.innerHeight || (docEl && docEl.clientHeight) || 800;

        const parentCs = readStyle(mountEl.parentElement);
        const hostCs = readStyle(mountEl);
        const subCs = readStyle(subframeEl);

        const pPadX = sumProps(parentCs, ['paddingLeft', 'paddingRight']);
        const pPadY = sumProps(parentCs, ['paddingTop', 'paddingBottom']);
        const parentPadX = pPadX !== null ? pPadX : fallbackPadX;
        const parentPadY = pPadY !== null ? pPadY : fallbackPadY;

        const hostPadX = sumProps(hostCs, ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth']) || 0;
        const hostPadY = sumProps(hostCs, ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth']) || 0;
        const subBoxX = sumProps(subCs, ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth']) || 0;
        const subBoxY = sumProps(subCs, ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth']) || 0;

        let gapY = 6;
        if (subCs) {
          const g = parseFloat(subCs.rowGap || subCs.gap);
          if (Number.isFinite(g) && g >= 0 && g < 32) gapY = Math.ceil(g);
        }

        const availW = Math.max(320, vw - parentPadX);
        const availH = Math.max(240, vh - parentPadY);

        const tbH1 = measureToolbarHeight(availW);
        let innerStageH = Math.max(180, availH - hostPadY - subBoxY - tbH1 - gapY);
        let targetW = Math.max(320, Math.min(availW, Math.floor(innerStageH * ASPECT + hostPadX + subBoxX)));
        mountEl.style.maxWidth = targetW + 'px';

        // Re-measure once in case narrower width wrapped toolbar controls onto another row
        const tbH2 = measureToolbarHeight(targetW);
        if (tbH2 > tbH1) {
          innerStageH = Math.max(180, availH - hostPadY - subBoxY - tbH2 - gapY);
          targetW = Math.max(320, Math.min(availW, Math.floor(innerStageH * ASPECT + hostPadX + subBoxX)));
          mountEl.style.maxWidth = targetW + 'px';
        }
      };

      const onFullscreenChange = () => {
        applyFit();
        if (typeof win.requestAnimationFrame === 'function') {
          win.requestAnimationFrame(applyFit);
        }
      };

      applyFit();

      if (typeof win.addEventListener === 'function') {
        win.addEventListener('resize', applyFit);
      }
      if (doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('fullscreenchange', onFullscreenChange);
      }

      let ro = null;
      if (toolbarEl && typeof win.ResizeObserver === 'function') {
        try {
          ro = new win.ResizeObserver(applyFit);
          ro.observe(toolbarEl);
        } catch (err) {
          ro = null;
        }
      }

      return () => {
        if (typeof win.removeEventListener === 'function') {
          win.removeEventListener('resize', applyFit);
        }
        if (doc && typeof doc.removeEventListener === 'function') {
          doc.removeEventListener('fullscreenchange', onFullscreenChange);
        }
        if (ro && typeof ro.disconnect === 'function') {
          try {
            ro.disconnect();
          } catch (err) { }
          ro = null;
        }
      };
    },
    mountSubframe(target, options) {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (!el) return null;
      const instance = new ChRatarController(el, options);
      this.instances.push(instance);
      return instance;
    }
  };

  window.ChRatarUX = ChRatarUX;

  // Standalone auto-mount fallback (when loaded outside RatarCodex SPA shell, e.g., ch'Ratar UX/index.html)
  document.addEventListener('DOMContentLoaded', () => {
    if (window.RatarCodex) return;
    const defaultMount = document.getElementById('chratar-subframe-mount');
    if (defaultMount) {
      ChRatarUX.mountSubframe(defaultMount, {
        fitViewport: true,
        fitPadX: 20,
        fitPadY: 16
      });
    }
  });
})(window, document);
