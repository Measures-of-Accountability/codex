/**
 * Rihan Tactical UXv2 — Consoles Engine
 * Powers the interactive rendering, canvas vector graphics, telemetry updates,
 * and user interactions for all 4 authentic Romulan consoles:
 * 01. DS9 Warbird Location Console (Fleet Astrometrics & Starmap)
 * 02. TOS Bird of Prey Bridge Control (Tactical Scope & Battles)
 * 03. TOS Bird of Prey Systems Console (Engineering Cutaway MSD)
 * 04. TNG Nemesis Valdore Tactical Panel (Hull Hardpoints & Lexicon)
 */

(function (window) {
  'use strict';

  class ConsolesEngine {
    constructor() {
      this.activeStation = 'station-warbird-location';
      this.alertStatus = 'green'; // 'green' | 'yellow' | 'red' | 'cloaked'
      this.isCloaked = false;
      this.stardate = 54812.4;

      // Selected entities
      this.selectedVessel = null;
      this.selectedBattle = null;
      this.selectedSubsystem = null;
      this.selectedHardpoint = null;

      // Canvas contexts & animations
      this.canvases = {};
      this.animFrameId = null;
      this.tick = 0;

      // Simulated ship telemetry
      this.shipState = {
        singularity: {
          output: 1.48, // Terawatts
          containment: 99.8,
          flux: 0.02
        },
        weapons: {
          disruptorCapacitors: [100, 100, 100, 100],
          plasmaLoaded: true,
          thermalAccum: 12
        },
        shields: {
          fore: 100,
          aft: 100,
          port: 100,
          starboard: 100,
          nutationFreq: 342.6
        }
      };
    }

    init() {
      this.initCanvases();
      this.bindKeypadEvents();
      this.startRenderLoop();
      this.startTelemetryClock();
    }

    /* -------------------------------------------------------------
       CANVAS INITIALIZATION
    ------------------------------------------------------------- */
    initCanvases() {
      const ids = [
        'canvas-warbird-location',
        'canvas-bop-scope',
        'canvas-bop-msd',
        'canvas-valdore-tactical'
      ];

      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          this.canvases[id] = {
            element: el,
            ctx: el.getContext('2d'),
            width: el.clientWidth || 800,
            height: el.clientHeight || 450
          };
          this.resizeCanvas(id);
        }
      });

      window.addEventListener('resize', () => {
        ids.forEach(id => this.resizeCanvas(id));
      });

      // Canvas Click Listeners
      this.initCanvasInteractions();
    }

    resizeCanvas(id) {
      const c = this.canvases[id];
      if (!c || !c.element) return;
      const rect = c.element.parentElement.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      c.width = rect.width;
      c.height = rect.height;
      c.element.width = rect.width * dpr;
      c.element.height = rect.height * dpr;
      c.ctx.scale(dpr, dpr);
    }

    /* -------------------------------------------------------------
       ANIMATION RENDER LOOP
    ------------------------------------------------------------- */
    startRenderLoop() {
      const render = () => {
        this.tick++;

        if (this.activeStation === 'station-warbird-location') {
          this.renderWarbirdLocation(this.canvases['canvas-warbird-location']);
        } else if (this.activeStation === 'station-bop-bridge') {
          this.renderBopBridgeScope(this.canvases['canvas-bop-scope']);
        } else if (this.activeStation === 'station-bop-systems') {
          this.renderBopSystemsMSD(this.canvases['canvas-bop-msd']);
        } else if (this.activeStation === 'station-nemesis-valdore') {
          this.renderValdoreTactical(this.canvases['canvas-valdore-tactical']);
        }

        this.animFrameId = requestAnimationFrame(render);
      };

      this.animFrameId = requestAnimationFrame(render);
    }

    /* -------------------------------------------------------------
       STATION 01: WARBIRD LOCATION CONSOLE (DS9 ASTROMETRICS)
    ------------------------------------------------------------- */
    renderWarbirdLocation(canvasObj) {
      if (!canvasObj) return;
      const { ctx, width, height } = canvasObj;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // 1. Perspective Coordinate Grid
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.22)';
      ctx.lineWidth = 1;

      // Horizontal lines
      const gridSteps = 10;
      for (let i = 0; i <= gridSteps; i++) {
        const y = (height / gridSteps) * i;
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(width - 40, y);
        ctx.stroke();
      }

      // Vertical lines
      for (let i = 0; i <= 14; i++) {
        const x = (width / 14) * i;
        ctx.beginPath();
        ctx.moveTo(x, 20);
        ctx.lineTo(x, height - 20);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Orbital Ellipses / Sensor Loci (Cyan & Mint)
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
      ctx.lineWidth = 1.8;

      // Orbit 1
      ctx.beginPath();
      ctx.ellipse(cx - 140, cy - 30, 110, 140, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Orbit 2
      ctx.strokeStyle = 'rgba(82, 195, 128, 0.45)';
      ctx.beginPath();
      ctx.ellipse(cx - 50, cy + 20, 130, 70, -0.2, 0, Math.PI * 2);
      ctx.stroke();

      // Orbit 3
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(cx - 10, cy + 30, 150, 45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 3. Central Sweep Radar Beam
      ctx.save();
      const sweepAngle = (this.tick * 0.015) % (Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 255, 136, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweepAngle) * 260, cy + Math.sin(sweepAngle) * 260);
      ctx.stroke();
      ctx.restore();

      // 4. Render Fleet Vessels from Database
      const vessels = window.ImperialDatabase ? window.ImperialDatabase.getVessels() : [];

      vessels.forEach((vessel, idx) => {
        // Compute position on canvas
        const baseX = (idx * 160 + 180) % (width - 240) + 120;
        const baseY = ((idx * 85 + 90) % (height - 180)) + 80;

        const isSelected = this.selectedVessel && this.selectedVessel.id === vessel.id;

        // Render Ship Icon
        ctx.save();
        ctx.translate(baseX, baseY);

        if (isSelected) {
          // Pulse targeting bracket
          ctx.strokeStyle = 'var(--rom-pink)';
          ctx.lineWidth = 2;
          const pulse = Math.sin(this.tick * 0.1) * 3;
          ctx.strokeRect(-24 - pulse, -24 - pulse, 48 + pulse * 2, 48 + pulse * 2);

          // Range / Vector Leader
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(cx, cy);
          ctx.strokeStyle = 'rgba(255, 42, 112, 0.4)';
          ctx.setLineDash([4, 4]);
          ctx.stroke();
        }

        // Draw Warbird Schematic Icon (Coral Pink / Mint)
        this.drawWarbirdIcon(ctx, isSelected ? '#ff2a70' : '#ff708a');

        // Ship Label
        ctx.fillStyle = isSelected ? '#ff2a70' : '#00e5ff';
        ctx.font = '10px "Share Tech Mono", monospace';
        ctx.fillText(vessel.name.split(' (')[0], -28, 30);
        ctx.restore();
      });

      // 5. Center Target Reticle on Selected Vessel
      if (this.selectedVessel) {
        this.updateWarbirdTelemetryHud(this.selectedVessel);
      }
    }

    drawWarbirdIcon(ctx, color) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.6;

      // Command Pod / Head
      ctx.beginPath();
      ctx.ellipse(0, -18, 5, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Forward Neck
      ctx.beginPath();
      ctx.moveTo(-2, -10);
      ctx.lineTo(-2, 0);
      ctx.lineTo(2, 0);
      ctx.lineTo(2, -10);
      ctx.fill();

      // Swept Feathered Wings Outline
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.quadraticCurveTo(24, 4, 32, 16);
      ctx.lineTo(22, 18);
      ctx.lineTo(0, 12);
      ctx.lineTo(-22, 18);
      ctx.lineTo(-32, 16);
      ctx.quadraticCurveTo(-24, 4, 0, -2);
      ctx.stroke();

      // Wing Ridge Lines
      ctx.beginPath();
      ctx.moveTo(-16, 8);
      ctx.lineTo(-12, 15);
      ctx.moveTo(16, 8);
      ctx.lineTo(12, 15);
      ctx.stroke();

      ctx.restore();
    }

    updateWarbirdTelemetryHud(vessel) {
      const hudL = document.getElementById('warbird-hud-left-data');
      const hudR = document.getElementById('warbird-hud-right-data');

      if (hudL) {
        hudL.innerHTML = `
          <strong>TARGET:</strong> ${vessel.name.toUpperCase()}<br/>
          <strong>CLASS:</strong> ${vessel.classType || 'WARBIRD'}<br/>
          <strong>SECTOR:</strong> ${vessel.tacticalSector || 'OMARION NEBULA // 48-OMEGA'}<br/>
          <strong>STATUS:</strong> ${vessel.status || 'ACTIVE NOMINAL'}
        `;
      }

      if (hudR) {
        hudR.innerHTML = `
          <strong>SINGULARITY:</strong> ${vessel.singularityOutput || '1.48 TW'}<br/>
          <strong>CONTAINMENT:</strong> ${vessel.containmentFlux || '0.02 µWb'}<br/>
          <strong>MAX WARP:</strong> WF ${vessel.maxWarp || '9.82'}<br/>
          <strong>CLOAK:</strong> ${vessel.cloaking ? 'HARMONICS LOCKED' : 'ONLINE'}
        `;
      }
    }

    /* -------------------------------------------------------------
       STATION 02: TOS BIRD OF PREY BRIDGE CONTROL (TACTICAL SCOPE)
    ------------------------------------------------------------- */
    renderBopBridgeScope(canvasObj) {
      if (!canvasObj) return;
      const { ctx, width, height } = canvasObj;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const maxR = Math.min(cx, cy) - 30;

      // 1. Concentric Range Rings (Green)
      ctx.save();
      ctx.strokeStyle = 'rgba(46, 187, 106, 0.45)';
      ctx.lineWidth = 1.5;

      const rings = [0.25, 0.5, 0.75, 1.0];
      rings.forEach(fraction => {
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * fraction, 0, Math.PI * 2);
        ctx.stroke();
      });

      // 2. Orthogonal Crosshairs
      ctx.beginPath();
      ctx.moveTo(cx - maxR, cy);
      ctx.lineTo(cx + maxR, cy);
      ctx.moveTo(cx, cy - maxR);
      ctx.lineTo(cx, cy + maxR);
      ctx.stroke();
      ctx.restore();

      // 3. Central Vertical Scan Ladder Corridor
      ctx.save();
      const corridorW = 80;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(cx - corridorW, cy - maxR);
      ctx.lineTo(cx - corridorW, cy + maxR);
      ctx.moveTo(cx + corridorW, cy - maxR);
      ctx.lineTo(cx + corridorW, cy + maxR);
      ctx.stroke();
      ctx.restore();

      // 4. Rotating Periscope Sweep
      ctx.save();
      const sweep = (this.tick * 0.02) % (Math.PI * 2);
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR);
      grad.addColorStop(0, 'rgba(46, 187, 106, 0.25)');
      grad.addColorStop(1, 'rgba(46, 187, 106, 0.0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, sweep - 0.35, sweep);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 5. Tactical Battle Contacts from Database Timeline
      const timelineEvents = window.ImperialDatabase ? window.ImperialDatabase.getTimeline() : [];

      timelineEvents.slice(0, 6).forEach((evt, i) => {
        const angle = (i * (Math.PI / 3)) + 0.4;
        const dist = maxR * (0.35 + (i % 3) * 0.22);
        const bx = cx + Math.cos(angle) * dist;
        const by = cy + Math.sin(angle) * dist;

        const isTargeted = this.selectedBattle && this.selectedBattle.id === evt.id;

        ctx.save();
        ctx.fillStyle = isTargeted ? '#ff2a70' : '#ffffff';
        ctx.shadowColor = isTargeted ? '#ff2a70' : '#2ebb6a';
        ctx.shadowBlur = 8;

        // Blip dot
        ctx.beginPath();
        ctx.arc(bx, by, isTargeted ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();

        if (isTargeted) {
          ctx.strokeStyle = '#ff2a70';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx - 12, by - 12, 24, 24);
        }

        ctx.font = '10px "Share Tech Mono", monospace';
        ctx.fillText(evt.year + ' ' + evt.title.substring(0, 16), bx + 10, by + 4);
        ctx.restore();
      });
    }

    /* -------------------------------------------------------------
       STATION 03: TOS BIRD OF PREY SYSTEMS CONSOLE (MSD CUTAWAY)
    ------------------------------------------------------------- */
    renderBopSystemsMSD(canvasObj) {
      if (!canvasObj) return;
      const { ctx, width, height } = canvasObj;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // 1. Grid Background
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.12)';
      ctx.lineWidth = 1;
      const step = 32;
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // 2. High-Fidelity Longitudinal Ship Cutaway (Emerald Vector Lines)
      ctx.save();
      ctx.translate(cx, cy);
      const scale = Math.min(width / 750, height / 380);
      ctx.scale(scale, scale);

      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
      ctx.shadowBlur = 6;

      // Outer Hull Longitudinal Silhouette
      ctx.beginPath();
      // Forward prow & bridge
      ctx.moveTo(-280, 0);
      ctx.quadraticCurveTo(-260, -50, -180, -65);
      ctx.lineTo(120, -65);
      // Aft dorsal fin
      ctx.quadraticCurveTo(240, -65, 270, -25);
      ctx.lineTo(270, 25);
      // Ventral curvature
      ctx.quadraticCurveTo(240, 65, 120, 65);
      ctx.lineTo(-180, 65);
      ctx.quadraticCurveTo(-260, 50, -280, 0);
      ctx.closePath();
      ctx.stroke();

      // Internal Decks (Horizontals)
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(0, 255, 136, 0.65)';
      const deckY = [-45, -25, -5, 15, 35, 50];
      deckY.forEach(dy => {
        ctx.beginPath();
        ctx.moveTo(-240, dy);
        ctx.lineTo(240, dy);
        ctx.stroke();
      });

      // Internal Vertical Bulkheads
      const bulkX = [-200, -140, -80, -20, 40, 100, 160, 220];
      bulkX.forEach(bx => {
        ctx.beginPath();
        ctx.moveTo(bx, -60);
        ctx.lineTo(bx, 60);
        ctx.stroke();
      });

      // 3. Subsystem Cores & Callout Hotspots
      const subsystems = [
        { id: 'bridge', label: 'COMMAND DECK', x: -220, y: -35, r: 16, color: '#00e5ff' },
        { id: 'torpedo', label: 'FORWARD PLASMA LAUNCHER', x: -250, y: 15, r: 14, color: '#ff5577' },
        { id: 'singularity', label: 'QUANTUM SINGULARITY CORE', x: -20, y: 0, r: 24, color: '#00ff88' },
        { id: 'cloak', label: 'PHASE CLOAK COILS', x: 80, y: -30, r: 18, color: '#b388ff' },
        { id: 'warp', label: 'WARP MANIFOLD', x: 180, y: 0, r: 20, color: '#e0bb50' },
        { id: 'disruptor', label: 'DISRUPTOR CAPACITOR', x: -100, y: 35, r: 16, color: '#ff2a70' }
      ];

      subsystems.forEach(sub => {
        const isSelected = this.selectedSubsystem && this.selectedSubsystem.id === sub.id;

        // Hotspot Circle
        ctx.save();
        ctx.beginPath();
        ctx.arc(sub.x, sub.y, sub.r, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? sub.color : 'rgba(0, 0, 0, 0.7)';
        ctx.strokeStyle = sub.color;
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.fill();
        ctx.stroke();

        // Pulsing core effect for singularity
        if (sub.id === 'singularity') {
          const pulse = Math.sin(this.tick * 0.15) * 5;
          ctx.beginPath();
          ctx.arc(sub.x, sub.y, Math.max(2, sub.r - 10 + pulse), 0, Math.PI * 2);
          ctx.fillStyle = '#000000';
          ctx.fill();
          ctx.strokeStyle = '#00ff88';
          ctx.stroke();
        }

        // Callout Line (Magenta)
        ctx.strokeStyle = 'rgba(255, 42, 112, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sub.x, sub.y < 0 ? sub.y - sub.r : sub.y + sub.r);
        const targetY = sub.y < 0 ? -110 : 110;
        ctx.lineTo(sub.x, targetY);
        ctx.lineTo(sub.x + (sub.x < 0 ? -25 : 25), targetY);
        ctx.stroke();

        // Callout Text Label
        ctx.fillStyle = '#ffffff';
        ctx.font = '9px "Share Tech Mono", monospace';
        ctx.fillText(sub.label, sub.x + (sub.x < 0 ? -110 : 30), targetY - 4);
        ctx.restore();
      });

      ctx.restore();
    }

    /* -------------------------------------------------------------
       STATION 04: TNG NEMESIS VALDORE TACTICAL PANEL
    ------------------------------------------------------------- */
    renderValdoreTactical(canvasObj) {
      if (!canvasObj) return;
      const { ctx, width, height } = canvasObj;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // 1. Tactical Grid
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 180, 216, 0.15)';
      ctx.lineWidth = 1;
      for (let y = 30; y < height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(30, y);
        ctx.lineTo(width - 30, y);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Valdore Dorsal Warbird Plan-View (Emerald / Teal Winged Predator)
      ctx.save();
      ctx.translate(cx, cy - 20);
      const scale = Math.min(width / 680, height / 440);
      ctx.scale(scale, scale);

      ctx.shadowColor = 'rgba(0, 229, 255, 0.4)';
      ctx.shadowBlur = 10;

      // Left Swept Wing
      ctx.beginPath();
      ctx.moveTo(0, -90);
      ctx.quadraticCurveTo(-120, -50, -220, -110); // Wingtip nacelle
      ctx.lineTo(-240, -90);
      ctx.lineTo(-220, 20);
      ctx.quadraticCurveTo(-140, 50, 0, 70);
      ctx.fillStyle = 'rgba(0, 77, 38, 0.85)';
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2.5;
      ctx.fill();
      ctx.stroke();

      // Right Swept Wing
      ctx.beginPath();
      ctx.moveTo(0, -90);
      ctx.quadraticCurveTo(120, -50, 220, -110); // Wingtip nacelle
      ctx.lineTo(240, -90);
      ctx.lineTo(220, 20);
      ctx.quadraticCurveTo(140, 50, 0, 70);
      ctx.fill();
      ctx.stroke();

      // Central Command Prow & Hull Spine
      ctx.beginPath();
      ctx.moveTo(0, -130);
      ctx.lineTo(22, -90);
      ctx.lineTo(16, 50);
      ctx.lineTo(0, 80);
      ctx.lineTo(-16, 50);
      ctx.lineTo(-22, -90);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 204, 102, 0.85)';
      ctx.strokeStyle = '#52c380';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      // Wing Armor Feather Facets
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.5)';
      ctx.lineWidth = 1.2;
      [-160, -100, -50, 50, 100, 160].forEach(wx => {
        ctx.beginPath();
        ctx.moveTo(wx, -40);
        ctx.lineTo(wx * 1.15, 30);
        ctx.stroke();
      });

      // 3. Hardpoint Sensor Nodes (Clickable Weapons & Hardpoints)
      const hardpoints = [
        { id: 'disruptor-port', label: 'PORT HEAVY DISRUPTOR', x: -225, y: -100, color: '#ff2a70' },
        { id: 'disruptor-starboard', label: 'STARBOARD HEAVY DISRUPTOR', x: 225, y: -100, color: '#ff2a70' },
        { id: 'torpedo-dorsal', label: 'DORSAL PLASMA EMITTER', x: 0, y: -125, color: '#ff5577' },
        { id: 'bridge-core', label: 'PRIMARY COMMAND DECK', x: 0, y: -60, color: '#00e5ff' },
        { id: 'singularity-vent', label: 'SINGULARITY SIPHON', x: 0, y: 35, color: '#00ff88' },
        { id: 'shield-fore', label: 'FORE DEFLECTOR ARRAY', x: 0, y: -150, color: '#e0bb50' }
      ];

      hardpoints.forEach(hp => {
        const isSelected = this.selectedHardpoint && this.selectedHardpoint.id === hp.id;

        // Routing line
        ctx.strokeStyle = 'rgba(136, 102, 170, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hp.x, hp.y);
        ctx.lineTo(hp.x, hp.y < 0 ? hp.y - 30 : hp.y + 30);
        ctx.stroke();

        // Node square
        ctx.fillStyle = isSelected ? '#ffffff' : hp.color;
        ctx.fillRect(hp.x - 7, hp.y - 7, 14, 14);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hp.x - 7, hp.y - 7, 14, 14);

        if (isSelected) {
          ctx.fillStyle = '#ff2a70';
          ctx.font = '10px "Share Tech Mono", monospace';
          ctx.fillText(hp.label, hp.x - 40, hp.y - 14);
        }
      });

      ctx.restore();
    }

    /* -------------------------------------------------------------
       INTERACTIVE CANVAS EVENT HANDLERS
    ------------------------------------------------------------- */
    initCanvasInteractions() {
      // Station 01 (Warbird Location): Clicking ships on canvas
      const wLocCanvas = this.canvases['canvas-warbird-location'];
      if (wLocCanvas && wLocCanvas.element) {
        wLocCanvas.element.addEventListener('click', e => {
          const rect = wLocCanvas.element.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const clickY = e.clientY - rect.top;

          const vessels = window.ImperialDatabase ? window.ImperialDatabase.getVessels() : [];
          for (let idx = 0; idx < vessels.length; idx++) {
            const baseX = (idx * 160 + 180) % (wLocCanvas.width - 240) + 120;
            const baseY = ((idx * 85 + 90) % (wLocCanvas.height - 180)) + 80;

            const dist = Math.hypot(clickX - baseX, clickY - baseY);
            if (dist < 35) {
              this.selectedVessel = vessels[idx];
              if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('tactical');
              return;
            }
          }
        });
      }

      // Station 03 (BOP Systems MSD): Clicking subsystem hotspots
      const msdCanvas = this.canvases['canvas-bop-msd'];
      if (msdCanvas && msdCanvas.element) {
        msdCanvas.element.addEventListener('click', e => {
          const rect = msdCanvas.element.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const clickY = e.clientY - rect.top;

          const cx = msdCanvas.width / 2;
          const cy = msdCanvas.height / 2;
          const scale = Math.min(msdCanvas.width / 750, msdCanvas.height / 380);

          const subsystems = [
            { id: 'bridge', title: 'Command Bridge Deck', desc: 'Central tactical nerve center and neural telepresence helm.' },
            { id: 'torpedo', title: 'High-Yield Plasma Torpedo Launcher', desc: 'Magnetic containment coils powering Romulan heavy plasma torpedoes.' },
            { id: 'singularity', title: 'Artificial Quantum Singularity Core', desc: 'Micro-gravitational event horizon generating 1.48 Terawatts of continuous power.' },
            { id: 'cloak', title: 'Molecular Phase Cloaking Array', desc: 'Gravimetric field inverter rendering the vessel undetectable across EM spectra.' },
            { id: 'warp', title: 'Warp Nacelle Manifold', desc: 'Harmonic subspace driver enabling sustained FTL void transit.' },
            { id: 'disruptor', title: 'Heavy Disruptor Capacitor', desc: 'Class-IX phased particle banks with 100% capacitor charge readiness.' }
          ];

          for (const sub of subsystems) {
            const sx = cx + sub.x * scale;
            const sy = cy + sub.y * scale;
            if (Math.hypot(clickX - sx, clickY - sy) < 30 * scale) {
              this.selectedSubsystem = sub;
              this.updateSubsystemCard(sub);
              if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('glyph');
              return;
            }
          }
        });
      }

      // Station 04 (Valdore): Clicking hardpoints
      const valdoreCanvas = this.canvases['canvas-valdore-tactical'];
      if (valdoreCanvas && valdoreCanvas.element) {
        valdoreCanvas.element.addEventListener('click', e => {
          const rect = valdoreCanvas.element.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const clickY = e.clientY - rect.top;

          const cx = valdoreCanvas.width / 2;
          const cy = valdoreCanvas.height / 2 - 20;
          const scale = Math.min(valdoreCanvas.width / 680, valdoreCanvas.height / 440);

          const hardpoints = [
            { id: 'disruptor-port', title: 'Port Heavy Disruptor Cannon', type: 'weapon' },
            { id: 'disruptor-starboard', title: 'Starboard Heavy Disruptor Cannon', type: 'weapon' },
            { id: 'torpedo-dorsal', title: 'Dorsal Plasma Torpedo Launcher', type: 'torpedo' },
            { id: 'bridge-core', title: 'Primary Command Deck', type: 'bridge' },
            { id: 'singularity-vent', title: 'Singularity Vent / Manifold', type: 'core' },
            { id: 'shield-fore', title: 'Fore Directional Shield Grid', type: 'shield' }
          ];

          for (const hp of hardpoints) {
            const hx = cx + hp.x * scale;
            const hy = cy + hp.y * scale;
            if (Math.hypot(clickX - hx, clickY - hy) < 24 * scale) {
              this.selectedHardpoint = hp;
              if (hp.type === 'weapon') {
                if (window.RihanSoundSystem) window.RihanSoundSystem.playDisruptor();
              } else if (hp.type === 'torpedo') {
                if (window.RihanSoundSystem) window.RihanSoundSystem.playPlasmaTorpedo();
              } else {
                if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('tactical');
              }
              return;
            }
          }
        });
      }
    }

    updateSubsystemCard(sub) {
      const card = document.getElementById('msd-selected-card');
      if (!card) return;
      card.innerHTML = `
        <div class="msd-card-title">${sub.title.toUpperCase()}</div>
        <div class="msd-card-desc">${sub.desc}</div>
        <div class="msd-card-stats">
          <span>EFFICIENCY: 99.8%</span>
          <span>FLUX: 0.02 µWb</span>
          <span>STATUS: NOMINAL</span>
        </div>
      `;
    }

    /* -------------------------------------------------------------
       KEYPAD BINDINGS & AUDITORY FEEDBACK
    ------------------------------------------------------------- */
    bindKeypadEvents() {
      // Find all Romulan touch buttons
      const buttons = document.querySelectorAll('.rom-key');
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          btn.classList.add('key-active');
          setTimeout(() => btn.classList.remove('key-active'), 150);

          const soundType = btn.dataset.sound || 'glyph';
          if (window.RihanSoundSystem) {
            window.RihanSoundSystem.playBeep(soundType);
          }

          // If button has a word data attribute, look up in Lexicon
          const term = btn.dataset.word;
          if (term && window.ImperialDatabase) {
            const results = window.ImperialDatabase.searchDictionary(term, 1);
            if (results && results.length > 0) {
              this.displayTranslatorTerm(results[0]);
            }
          }
        });
      });
    }

    displayTranslatorTerm(entry) {
      const termEl = document.getElementById('translator-term');
      const transEl = document.getElementById('translator-trans');
      const metaEl = document.getElementById('translator-meta');

      if (termEl) termEl.textContent = (entry.term || entry.rihan || '').toUpperCase();
      if (transEl) transEl.textContent = entry.translation || entry.meaning || '';
      if (metaEl) metaEl.textContent = `${entry.pos || 'Term'} // Canon: ${entry.tier || 'Beta Duane'}`;
    }

    /* -------------------------------------------------------------
       TELEMETRY CLOCK
    ------------------------------------------------------------- */
    startTelemetryClock() {
      setInterval(() => {
        this.stardate += 0.01;
        const sdEl = document.getElementById('telemetry-stardate');
        if (sdEl) {
          sdEl.textContent = `SD: ${this.stardate.toFixed(2)}`;
        }
      }, 1000);
    }

    /* -------------------------------------------------------------
       SWITCH ACTIVE CONSOLE STATION
    ------------------------------------------------------------- */
    switchStation(stationId) {
      if (this.activeStation === stationId) return;
      this.activeStation = stationId;

      // Update panels visibility
      const panels = document.querySelectorAll('.console-station-panel');
      panels.forEach(p => {
        if (p.id === stationId) {
          p.classList.add('active-station');
        } else {
          p.classList.remove('active-station');
        }
      });

      // Update pills
      const pills = document.querySelectorAll('.station-pill');
      pills.forEach(pill => {
        if (pill.dataset.station === stationId) {
          pill.classList.add('active');
        } else {
          pill.classList.remove('active');
        }
      });

      // Play station switch sweep and switch ambient audio loop
      if (window.RihanSoundSystem) {
        window.RihanSoundSystem.playBeep('station');
        window.RihanSoundSystem.switchStationAmbience(stationId);
      }

      // Re-measure canvas sizes
      setTimeout(() => {
        Object.keys(this.canvases).forEach(id => this.resizeCanvas(id));
      }, 50);
    }

    /* -------------------------------------------------------------
       ALERT CONDITIONS (GREEN, YELLOW, RED, CLOAKED)
    ------------------------------------------------------------- */
    cycleAlertStatus() {
      const order = ['green', 'yellow', 'red', 'cloaked'];
      const nextIdx = (order.indexOf(this.alertStatus) + 1) % order.length;
      this.setAlertStatus(order[nextIdx]);
    }

    setAlertStatus(status) {
      this.alertStatus = status;

      // Update body classes
      document.body.className = `alert-${status}`;

      // Update alert button text
      const alertBtn = document.getElementById('btn-alert-cycle');
      if (alertBtn) {
        alertBtn.textContent = `COND: ${status.toUpperCase()}`;
      }

      const statusTag = document.getElementById('telemetry-alert-tag');
      if (statusTag) {
        statusTag.textContent = `ALERT: ${status.toUpperCase()}`;
        statusTag.className = `tag-val ${status === 'green' ? 'emerald' : status === 'yellow' ? 'gold' : status === 'red' ? 'pink' : 'cyan'}`;
      }

      // Auditory alerts
      if (window.RihanSoundSystem) {
        if (status === 'red') {
          window.RihanSoundSystem.setRedAlert(true);
        } else {
          window.RihanSoundSystem.setRedAlert(false);
          window.RihanSoundSystem.playBeep('alert');
        }
      }
    }

    toggleCloak() {
      this.isCloaked = !this.isCloaked;
      if (this.isCloaked) {
        this.setAlertStatus('cloaked');
        if (window.RihanSoundSystem) window.RihanSoundSystem.playCloakPhase(true);
      } else {
        this.setAlertStatus('green');
        if (window.RihanSoundSystem) window.RihanSoundSystem.playCloakPhase(false);
      }
    }
  }

  // Export singleton
  window.RihanConsolesEngine = new ConsolesEngine();
})(window);

