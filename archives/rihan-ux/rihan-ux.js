/**
 * Rihan Warbird Tactical Operating Environment (UX Engine)
 * Powers all 7 authentic on-screen Romulan LCARS / Okudagram consoles:
 * 01. DS9: Warbird Controls (D'deridex Tactical & Singularity)
 * 02. DS9: Warbird Location (Fleet Astrometrics & Cartography)
 * 03. ENT: The Aenar Drone (Biolink Neural Waves & Camouflage Matrix)
 * 04. NEM: Valdore Tactical Panel (4-Quadrant Directional Shields)
 * 05. TOS: Bird of Prey Bridge (Plasma Envelope & Optical Periscope)
 * 06. TOS: Bird of Prey Systems (Reactor Burn & Cloak Harmonics)
 * 07. TNG: D'deridex Ship Console (Primary Helm & Relativistic Starfield)
 */

(function () {
  'use strict';

  const State = {
    activeStation: 'ds9-controls',
    alertStatus: 'green', // 'green' | 'yellow' | 'red' | 'cloaked'
    stardate: 54812.4,

    singularity: {
      containment: 99.8,
      output: 1.48, // Terawatts
      flux: 0.02
    },

    weapons: {
      disruptors: [100, 100, 100, 100],
      thermalAccum: 12,
      plasmaTube: { step: 0, armed: false, firing: false }
    },

    shields: {
      fore: 100,
      aft: 100,
      port: 100,
      starboard: 100,
      nutation: 342.6
    },

    helm: {
      warp: 0,
      speedLabel: 'IMPULSE'
    },

    drone: {
      camo: 'drone',
      neuralLink: 98.6,
      psionicAmp: 100
    },

    fleet: {
      waypoint: { x: 480, y: 190, label: 'OMARION NEBULA' },
      ships: [
        { name: "ChR Bloodwing", type: "Flagship", x: 380, y: 260 },
        { name: "ChR Belak", type: "Tal Shiar Cruiser", x: 440, y: 290 },
        { name: "ChR Terix", type: "Vanguard", x: 320, y: 240 },
        { name: "Keldon Trager", type: "Obsidian Order", x: 410, y: 340 },
        { name: "Keldon Koranak", type: "Obsidian Order", x: 350, y: 330 }
      ]
    }
  };

  const Anim = {};

  document.addEventListener('DOMContentLoaded', () => {
    initStationSwitcher();
    initGlobalTools();
    initStardate();
    initCanvases();
    initInteractionHandlers();
    startTelemetryLoop();
  });

  /* -------------------------------------------------------------
     STATION NAVIGATION
  ------------------------------------------------------------- */
  function initStationSwitcher() {
    const btns = document.querySelectorAll('[data-switch-station]');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-switch-station');
        setStation(target);
        if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('standard');
      });
    });

    if (window.location.hash) {
      const hash = window.location.hash.replace('#', '');
      const valid = document.getElementById(`station-${hash}`);
      if (valid) setStation(hash);
    }

    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === '1') setStation('ds9-controls');
      if (k === '2') setStation('ds9-location');
      if (k === '3') setStation('ent-drone');
      if (k === '4') setStation('nem-valdore');
      if (k === '5') setStation('bop-bridge');
      if (k === '6') setStation('bop-systems');
      if (k === '7') setStation('tng-ship');
      if (k === 'c') toggleCloak();
      if (k === 'a') cycleAlert();
      if (k === 'f') toggleFullscreen();
      if (k === 'm') {
        const snd = document.getElementById('btn-sound-toggle');
        if (snd) snd.click();
      }
    });
  }

  function setStation(stationId) {
    State.activeStation = stationId;

    document.querySelectorAll('[data-switch-station]').forEach(b => {
      const match = b.getAttribute('data-switch-station') === stationId;
      b.classList.toggle('active', match);
    });

    document.querySelectorAll('.console-station-frame').forEach(f => {
      const match = f.id === `station-${stationId}`;
      f.classList.toggle('active', match);
    });

    history.replaceState(null, '', `#${stationId}`);
    setTimeout(resizeCanvases, 50);
  }

  function initGlobalTools() {
    const sndBtn = document.getElementById('btn-sound-toggle');
    if (sndBtn) {
      sndBtn.addEventListener('click', () => {
        if (!window.RihanSoundSystem) return;
        const muted = window.RihanSoundSystem.toggleMute();
        sndBtn.textContent = muted ? 'AUDIO: MUTED' : 'AUDIO: LIVE';
        sndBtn.classList.toggle('gold', !muted);
        if (!muted) {
          window.RihanSoundSystem.playBeep('acknowledge');
          window.RihanSoundSystem.startSingularityHum();
        }
      });
    }

    const fsBtn = document.getElementById('btn-fs-toggle');
    if (fsBtn) {
      fsBtn.addEventListener('click', toggleFullscreen);
    }

    const cloakBtn = document.getElementById('btn-cloak-toggle');
    if (cloakBtn) {
      cloakBtn.addEventListener('click', toggleCloak);
    }

    const alertBtn = document.getElementById('btn-alert-toggle');
    if (alertBtn) {
      alertBtn.addEventListener('click', cycleAlert);
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  }

  function setAlert(level) {
    State.alertStatus = level;
    document.body.classList.remove('alert-green', 'alert-yellow', 'alert-red', 'alert-cloaked');
    document.body.classList.add(`alert-${level}`);

    const label = document.getElementById('telemetry-alert-label');
    if (label) {
      if (level === 'green') label.textContent = 'COND GREEN // NOMINAL';
      if (level === 'yellow') label.textContent = 'COND YELLOW // CAUTION';
      if (level === 'red') label.textContent = 'RED ALERT // BATTLE STATIONS';
      if (level === 'cloaked') label.textContent = 'PHASED CLOAK // EMISSIONS: ZERO';
    }

    if (window.RihanSoundSystem) {
      if (level === 'red') {
        window.RihanSoundSystem.toggleRedAlert(true);
      } else {
        window.RihanSoundSystem.toggleRedAlert(false);
      }
      if (level === 'cloaked') window.RihanSoundSystem.playCloakEngage();
    }
  }

  function cycleAlert() {
    const order = ['green', 'yellow', 'red', 'cloaked'];
    const idx = (order.indexOf(State.alertStatus) + 1) % order.length;
    setAlert(order[idx]);
  }

  function toggleCloak() {
    if (State.alertStatus === 'cloaked') {
      setAlert('green');
      if (window.RihanSoundSystem) window.RihanSoundSystem.playCloakDisengage();
    } else {
      setAlert('cloaked');
    }
  }

  function initStardate() {
    setInterval(() => {
      State.stardate += 0.001;
      const el = document.getElementById('telemetry-stardate');
      if (el) el.textContent = `SD: ${State.stardate.toFixed(2)}`;
    }, 1000);
  }

  /* -------------------------------------------------------------
     CANVAS RENDERERS
  ------------------------------------------------------------- */
  function initCanvases() {
    initWarbirdTacticalCanvas();
    initAstrometricsCanvas();
    initAenarNeuralCanvas();
    initValdoreTacticalCanvas();
    initPeriscopeCanvas();
    initCloakHarmonicsCanvas();
    initWarpStarfieldCanvas();

    window.addEventListener('resize', debounce(resizeCanvases, 150));
  }

  function resizeCanvases() {
    document.querySelectorAll('.center-canvas-wrap canvas').forEach(c => {
      const r = c.parentElement.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        c.width = Math.floor(r.width);
        c.height = Math.floor(r.height);
      }
    });
  }

  function debounce(fn, ms) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  }

  /**
   * 1. DS9 Warbird Tactical Canvas (D'deridex Wireframe + Singularity)
   */
  function initWarbirdTacticalCanvas() {
    const canvas = document.getElementById('canvas-ds9-warbird');
    if (!canvas) return;

    let disruptorDischarge = 0;
    let singularityAngle = 0;

    window.triggerWarbirdDisruptor = () => {
      disruptorDischarge = 1.0;
      if (window.RihanSoundSystem) window.RihanSoundSystem.playDisruptorFire();
      State.weapons.disruptors = State.weapons.disruptors.map(v => Math.max(0, v - 30));
      State.weapons.thermalAccum = Math.min(100, State.weapons.thermalAccum + 25);
    };

    function render() {
      if (canvas.offsetParent === null) {
        Anim.ds9Warbird = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      const w = canvas.width || 800;
      const h = canvas.height || 500;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Tactical Grid Lines
      ctx.strokeStyle = 'rgba(95, 85, 65, 0.25)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = 0; y < h; y += 40) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();

      // D'deridex Warbird Vector Wireframe
      ctx.save();
      ctx.translate(cx, cy);

      const cloakAlpha = State.alertStatus === 'cloaked' ? 0.35 : 0.9;
      ctx.strokeStyle = State.alertStatus === 'red' ? `rgba(239, 68, 68, ${cloakAlpha})` : `rgba(74, 222, 128, ${cloakAlpha})`;
      ctx.fillStyle = `rgba(20, 36, 16, ${cloakAlpha * 0.7})`;
      ctx.lineWidth = 2;

      // Outer Warp Nacelles & Double-Wing Arch
      ctx.beginPath();
      // Upper Wing Arch
      ctx.moveTo(-180, -90);
      ctx.quadraticCurveTo(0, -140, 180, -90);
      ctx.lineTo(210, -50);
      ctx.lineTo(190, 40);
      // Lower Wing Arch
      ctx.quadraticCurveTo(0, 130, -190, 40);
      ctx.lineTo(-210, -50);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();

      // Hollow Center Void
      ctx.fillStyle = '#020302';
      ctx.beginPath();
      ctx.ellipse(0, -5, 110, 45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Forward Command Beak / Raptor Head
      ctx.fillStyle = State.alertStatus === 'red' ? '#EF4444' : '#C0A36A';
      ctx.beginPath();
      ctx.moveTo(-40, -15);
      ctx.lineTo(0, -75); // Beak Tip
      ctx.lineTo(40, -15);
      ctx.lineTo(20, 15);
      ctx.lineTo(-20, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Quantum Singularity Micro-Black Hole in Hollow Core
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      // Singularity Accretion Glow
      const sGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, 38);
      sGrad.addColorStop(0, '#4ADE80');
      sGrad.addColorStop(0.5, 'rgba(192, 163, 106, 0.4)');
      sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();

      // Swirling Graviton Rings
      ctx.strokeStyle = '#C0A36A';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 28, singularityAngle, singularityAngle + Math.PI * 1.8);
      ctx.stroke();
      ctx.setLineDash([]);

      // Disruptor Beam Discharge Animation from Beak Tip
      if (disruptorDischarge > 0) {
        ctx.strokeStyle = `rgba(239, 68, 68, ${disruptorDischarge})`;
        ctx.lineWidth = 4 * disruptorDischarge;
        ctx.beginPath();
        ctx.moveTo(0, -75);
        ctx.lineTo(-60, -220);
        ctx.moveTo(0, -75);
        ctx.lineTo(60, -220);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${disruptorDischarge})`;
        ctx.beginPath();
        ctx.arc(0, -75, 8 * disruptorDischarge, 0, Math.PI * 2);
        ctx.fill();

        disruptorDischarge -= 0.05;
      }

      ctx.restore();

      singularityAngle += 0.04;
      Anim.ds9Warbird = requestAnimationFrame(render);
    }
    render();
  }

  /**
   * 2. DS9 Astrometrics Canvas (The Die is Cast)
   */
  function initAstrometricsCanvas() {
    const canvas = document.getElementById('canvas-ds9-astrometrics');
    if (!canvas) return;

    let radarSweep = 0;

    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      State.fleet.waypoint = { x, y, label: `TARGET [${Math.round(x)}, ${Math.round(y)}]` };
      if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('tactical');
    });

    function render() {
      if (canvas.offsetParent === null) {
        Anim.astrometrics = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      const w = canvas.width || 800;
      const h = canvas.height || 500;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Astrometric Range Rings
      ctx.strokeStyle = 'rgba(95, 85, 65, 0.35)';
      ctx.lineWidth = 1;
      for (let r = 50; r <= 320; r += 50) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Omarion Nebula Volumetric Cloud
      const nebGrad = ctx.createRadialGradient(cx + 120, cy - 60, 20, cx + 120, cy - 60, 160);
      nebGrad.addColorStop(0, 'rgba(192, 163, 106, 0.45)');
      nebGrad.addColorStop(0.5, 'rgba(20, 36, 16, 0.55)');
      nebGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nebGrad;
      ctx.beginPath();
      ctx.arc(cx + 120, cy - 60, 160, 0, Math.PI * 2);
      ctx.fill();

      // Threat Radar Sweep
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(radarSweep);
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(320, 0);
      ctx.stroke();
      ctx.restore();

      // Fleet Ships in Delta Formation
      State.fleet.ships.forEach((s) => {
        // Trajectory vector to active waypoint
        ctx.strokeStyle = '#C0A36A';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(State.fleet.waypoint.x, State.fleet.waypoint.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Warbird Chevron Icon
        ctx.fillStyle = '#4ADE80';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - 7);
        ctx.lineTo(s.x + 8, s.y + 6);
        ctx.lineTo(s.x, s.y + 2);
        ctx.lineTo(s.x - 8, s.y + 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#D8D5CA';
        ctx.font = '10px "Share Tech Mono"';
        ctx.fillText(s.name, s.x + 12, s.y + 4);
      });

      // Target Waypoint Reticle
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(State.fleet.waypoint.x, State.fleet.waypoint.y, 10, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#EF4444';
      ctx.font = '11px "Share Tech Mono"';
      ctx.fillText(State.fleet.waypoint.label, State.fleet.waypoint.x + 14, State.fleet.waypoint.y + 4);

      radarSweep += 0.025;
      Anim.astrometrics = requestAnimationFrame(render);
    }
    render();
  }

  /**
   * 3. Enterprise The Aenar Neural Wave Canvas
   */
  function initAenarNeuralCanvas() {
    const canvas = document.getElementById('canvas-aenar-waves');
    if (!canvas) return;

    let p = 0;

    function render() {
      if (canvas.offsetParent === null) {
        Anim.aenar = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      const w = canvas.width || 600;
      const h = canvas.height || 260;

      ctx.clearRect(0, 0, w, h);

      // Graticule
      ctx.strokeStyle = 'rgba(95, 85, 65, 0.2)';
      ctx.lineWidth = 1;
      for (let y = 0; y < h; y += 30) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();

      // Alpha Channel (Emerald)
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = h * 0.35 + Math.sin(x * 0.035 + p) * 24 + Math.sin(x * 0.07 - p) * 10;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Theta Psionic Channel (Gold)
      ctx.strokeStyle = '#C0A36A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = h * 0.7 + Math.cos(x * 0.025 + p * 1.3) * 32 + Math.sin(x * 0.09) * 8;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      p += 0.045;
      Anim.aenar = requestAnimationFrame(render);
    }
    render();
  }

  /**
   * 4. Nemesis Valdore Tactical Canvas (4-Quadrant Shields & Disruptors)
   */
  function initValdoreTacticalCanvas() {
    const canvas = document.getElementById('canvas-valdore-tactical');
    if (!canvas) return;

    let cannonDischarge = 0;

    window.triggerValdoreDisruptor = () => {
      cannonDischarge = 1.0;
      if (window.RihanSoundSystem) window.RihanSoundSystem.playDisruptorFire();
      State.weapons.thermalAccum = Math.min(100, State.weapons.thermalAccum + 20);
    };

    function render() {
      if (canvas.offsetParent === null) {
        Anim.valdore = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      const w = canvas.width || 800;
      const h = canvas.height || 500;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Valdore Warbird Wireframe
      ctx.save();
      ctx.translate(cx, cy);

      // 4-Quadrant Shield Arcs
      const drawArc = (color, start, end, label, pct) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 160, start, end);
        ctx.stroke();

        const mid = (start + end) / 2;
        const lx = Math.cos(mid) * 185;
        const ly = Math.sin(mid) * 185;
        ctx.fillStyle = color;
        ctx.font = '11px "Share Tech Mono"';
        ctx.textAlign = 'center';
        ctx.fillText(`${label}: ${pct}%`, lx, ly);
      };

      drawArc('#4ADE80', -Math.PI * 0.75, -Math.PI * 0.25, 'FORE', State.shields.fore);
      drawArc('#4ADE80', Math.PI * 0.25, Math.PI * 0.75, 'AFT', State.shields.aft);
      drawArc('#C0A36A', Math.PI * 0.75, Math.PI * 1.25, 'PORT', State.shields.port);
      drawArc('#C0A36A', -Math.PI * 0.25, Math.PI * 0.25, 'STBD', State.shields.starboard);

      // Valdore Hull Silhouette
      ctx.fillStyle = 'rgba(20, 36, 16, 0.9)';
      ctx.strokeStyle = '#C0A36A';
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(0, -90); // Forward Beak
      ctx.lineTo(25, -40);
      ctx.lineTo(135, 10); // Starboard Wingtip
      ctx.lineTo(110, 50);
      ctx.lineTo(35, 30);
      ctx.lineTo(0, 80); // Tail
      ctx.lineTo(-35, 30);
      ctx.lineTo(-110, 50);
      ctx.lineTo(-135, 10); // Port Wingtip
      ctx.lineTo(-25, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wing-Root Heavy Cannon Discharge
      if (cannonDischarge > 0) {
        ctx.strokeStyle = `rgba(239, 68, 68, ${cannonDischarge})`;
        ctx.lineWidth = 5 * cannonDischarge;
        ctx.beginPath();
        ctx.moveTo(-45, -20); ctx.lineTo(-45, -220);
        ctx.moveTo(45, -20); ctx.lineTo(45, -220);
        ctx.stroke();
        cannonDischarge -= 0.05;
      }

      ctx.restore();
      Anim.valdore = requestAnimationFrame(render);
    }
    render();
  }

  /**
   * 5. TOS Bird of Prey Optical Periscope Canvas
   */
  function initPeriscopeCanvas() {
    const canvas = document.getElementById('canvas-bop-periscope');
    if (!canvas) return;

    let targetX = 0;
    let dir = 0.5;

    function render() {
      if (canvas.offsetParent === null) {
        Anim.periscope = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      const w = canvas.width || 500;
      const h = canvas.height || 400;
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(cx, cy) - 20;

      ctx.clearRect(0, 0, w, h);

      // Circular Optical Mask
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = '#020603';
      ctx.fillRect(0, 0, w, h);

      // Target USS Enterprise in Crosshairs
      targetX += dir;
      if (targetX > 50 || targetX < -50) dir *= -1;

      ctx.save();
      ctx.translate(cx + targetX, cy);
      ctx.fillStyle = '#C0A36A';
      ctx.beginPath();
      ctx.ellipse(0, -6, 26, 8, 0, 0, Math.PI * 2);
      ctx.fillRect(-6, 2, 12, 12);
      ctx.fillRect(-22, 6, 5, 22);
      ctx.fillRect(17, 6, 5, 22);
      ctx.fill();
      ctx.restore();

      // Crosshairs & Graticules
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
      ctx.arc(cx, cy, 40, 0, Math.PI * 2);
      ctx.arc(cx, cy, 80, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

      // Brass Bezel Ring
      ctx.strokeStyle = '#C0A36A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      Anim.periscope = requestAnimationFrame(render);
    }
    render();
  }

  /**
   * 6. TOS Cloak Harmonics Wave Canvas
   */
  function initCloakHarmonicsCanvas() {
    const canvas = document.getElementById('canvas-bop-harmonics');
    if (!canvas) return;

    let p = 0;

    function render() {
      if (canvas.offsetParent === null) {
        Anim.cloakHarmonics = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      const w = canvas.width || 600;
      const h = canvas.height || 260;

      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(95, 85, 65, 0.2)';
      ctx.lineWidth = 1;
      for (let y = 0; y < h; y += 30) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();

      // Tachyon Nullification Waveform
      ctx.strokeStyle = State.alertStatus === 'cloaked' ? '#4ADE80' : '#C0A36A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = h * 0.5 + Math.sin(x * 0.05 + p) * 35 * Math.sin(x * 0.01);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      p += 0.05;
      Anim.cloakHarmonics = requestAnimationFrame(render);
    }
    render();
  }

  /**
   * 7. TNG Relativistic Starfield Canvas
   */
  function initWarpStarfieldCanvas() {
    const canvas = document.getElementById('canvas-tng-starfield');
    if (!canvas) return;

    const stars = [];
    for (let i = 0; i < 160; i++) {
      stars.push({
        x: (Math.random() - 0.5) * 800,
        y: (Math.random() - 0.5) * 600,
        z: Math.random() * 800,
        pz: 800
      });
    }

    function render() {
      if (canvas.offsetParent === null) {
        Anim.starfield = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      const w = canvas.width || 700;
      const h = canvas.height || 400;
      const cx = w / 2;
      const cy = h / 2;

      ctx.fillStyle = '#020302';
      ctx.fillRect(0, 0, w, h);

      const spd = State.helm.warp === 0 ? 1.5 : (State.helm.warp * 4.8);

      stars.forEach(s => {
        s.pz = s.z;
        s.z -= spd;
        if (s.z <= 0) {
          s.z = 800;
          s.pz = 800;
          s.x = (Math.random() - 0.5) * w * 1.5;
          s.y = (Math.random() - 0.5) * h * 1.5;
        }

        const k = 200 / s.z;
        const px = s.x * k + cx;
        const py = s.y * k + cy;

        const pk = 200 / s.pz;
        const ppx = s.x * pk + cx;
        const ppy = s.y * pk + cy;

        if (px >= 0 && px < w && py >= 0 && py < h) {
          ctx.strokeStyle = State.helm.warp > 3 ? '#4ADE80' : '#D8D5CA';
          ctx.lineWidth = Math.min(2.5, (1 - s.z / 800) * 3);
          ctx.beginPath();
          ctx.moveTo(ppx, ppy);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
      });

      Anim.starfield = requestAnimationFrame(render);
    }
    render();
  }

  /* -------------------------------------------------------------
     INTERACTION HANDLERS
  ------------------------------------------------------------- */
  function initInteractionHandlers() {
    // Valdore Shields
    document.querySelectorAll('[data-valdore-shield]').forEach(b => {
      b.addEventListener('click', () => {
        const arc = b.getAttribute('data-valdore-shield');
        if (arc === 'fore') {
          State.shields = { fore: 140, aft: 60, port: 100, starboard: 100, nutation: 342.6 };
        } else if (arc === 'balanced') {
          State.shields = { fore: 100, aft: 100, port: 100, starboard: 100, nutation: 342.6 };
        }
        if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('tactical');
      });
    });

    // Drone Camouflage
    document.querySelectorAll('[data-set-camo]').forEach(b => {
      b.addEventListener('click', () => {
        const camo = b.getAttribute('data-set-camo');
        State.drone.camo = camo;
        document.querySelectorAll('[data-set-camo]').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        const read = document.getElementById('drone-camo-readout');
        if (read) read.textContent = `EMISSION: ${camo.toUpperCase()}`;
        if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('standard');
      });
    });

    // TOS Plasma 3-Step Launcher
    const bopArmBtn = document.getElementById('btn-bop-arm');
    const bopFireBtn = document.getElementById('btn-bop-fire');
    if (bopArmBtn) {
      bopArmBtn.addEventListener('click', () => {
        State.weapons.plasmaTube.armed = true;
        bopArmBtn.classList.add('armed');
        if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('tactical');
        const st = document.getElementById('bop-tube-status');
        if (st) st.textContent = 'PLASMA ENVELOPE: ARMED [READY]';
      });
    }
    if (bopFireBtn) {
      bopFireBtn.addEventListener('click', () => {
        if (!State.weapons.plasmaTube.armed) return;
        State.weapons.plasmaTube.armed = false;
        if (bopArmBtn) bopArmBtn.classList.remove('armed');
        if (window.RihanSoundSystem) window.RihanSoundSystem.playPlasmaTorpedo();
        const st = document.getElementById('bop-tube-status');
        if (st) st.textContent = 'PLASMA DISCHARGED // RECHARGING';
        setTimeout(() => {
          if (st) st.textContent = 'PLASMA ENVELOPE: STANDBY';
        }, 8000);
      });
    }

    // TNG Warp Buttons
    document.querySelectorAll('[data-warp-val]').forEach(b => {
      b.addEventListener('click', () => {
        const w = parseFloat(b.getAttribute('data-warp-val'));
        State.helm.warp = w;
        document.querySelectorAll('[data-warp-val]').forEach(x => x.classList.remove('gold'));
        b.classList.add('gold');
        const r = document.getElementById('tng-warp-readout');
        if (r) r.textContent = w === 0 ? 'WARP: IMPULSE' : `WARP: FACTOR ${w}`;
        if (window.RihanSoundSystem) window.RihanSoundSystem.playWarpPulse();
      });
    });

    // Tomalak Hail
    const hailBtn = document.getElementById('btn-tomalak-hail');
    if (hailBtn) {
      hailBtn.addEventListener('click', () => {
        const box = document.getElementById('tomalak-hail-box');
        if (box) box.style.display = box.style.display === 'block' ? 'none' : 'block';
        if (window.RihanSoundSystem) window.RihanSoundSystem.playHailChime();
      });
    }
  }

  function startTelemetryLoop() {
    setInterval(() => {
      // Recharge disruptors
      State.weapons.disruptors = State.weapons.disruptors.map(v => Math.min(100, v + 2.5));
      if (State.weapons.thermalAccum > 10) State.weapons.thermalAccum -= 1.0;

      // Update right rail bars
      document.querySelectorAll('.bar-fill-disruptor').forEach((b, idx) => {
        b.style.width = `${State.weapons.disruptors[idx]}%`;
      });
      const th = document.getElementById('bar-thermal');
      if (th) th.style.width = `${State.weapons.thermalAccum}%`;

      // Fluctuate singularity
      const flux = (Math.random() - 0.5) * 0.15;
      State.singularity.containment = Math.max(98.5, Math.min(100, 99.8 + flux));
      const singEl = document.getElementById('telemetry-singularity');
      if (singEl) singEl.textContent = `SINGULARITY: ${State.singularity.containment.toFixed(2)}%`;

    }, 800);
  }

})();
