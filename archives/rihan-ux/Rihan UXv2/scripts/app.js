/**
 * Rihan Tactical UXv2 — Application Bootstrap & Orchestrator
 * Connects UI controls, keyboard hotkeys, and the Imperial Codex Database Terminal.
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initialize Imperial Database
    if (window.ImperialDatabase) {
      await window.ImperialDatabase.init();
      const statusVessels = document.getElementById('telemetry-vessels-count');
      const statusLexicon = document.getElementById('telemetry-lexicon-count');
      if (statusVessels) {
        statusVessels.textContent = window.ImperialDatabase.getVessels().length;
      }
      if (statusLexicon) {
        statusLexicon.textContent = window.ImperialDatabase.lexicon.entries.length;
      }
    }

    // 2. Initialize Sound System
    if (window.RihanSoundSystem) {
      window.RihanSoundSystem.init();
    }

    // 3. Initialize Consoles Graphics & Interaction Engine
    if (window.RihanConsolesEngine) {
      window.RihanConsolesEngine.init();
      // Set initial station vessel
      if (window.ImperialDatabase) {
        const vessels = window.ImperialDatabase.getVessels();
        if (vessels.length > 0) {
          window.RihanConsolesEngine.selectedVessel = vessels[0];
        }
      }
    }

    // 4. Bind Global Master Controls
    initStationSwitcher();
    initMasterToolButtons();
    initKeyboardShortcuts();
    initDatabaseTerminalModal();
  });

  /* -------------------------------------------------------------
     STATION SWITCHER
  ------------------------------------------------------------- */
  function initStationSwitcher() {
    const pills = document.querySelectorAll('[data-station]');
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        const stationId = pill.dataset.station;
        if (window.RihanConsolesEngine) {
          window.RihanConsolesEngine.switchStation(stationId);
        }
      });
    });
  }

  /* -------------------------------------------------------------
     MASTER TOOL CONTROLS
  ------------------------------------------------------------- */
  function initMasterToolButtons() {
    // Alert button
    const alertBtn = document.getElementById('btn-alert-cycle');
    if (alertBtn) {
      alertBtn.addEventListener('click', () => {
        if (window.RihanConsolesEngine) {
          window.RihanConsolesEngine.cycleAlertStatus();
        }
      });
    }

    // Cloak button
    const cloakBtn = document.getElementById('btn-cloak-toggle');
    if (cloakBtn) {
      cloakBtn.addEventListener('click', () => {
        if (window.RihanConsolesEngine) {
          window.RihanConsolesEngine.toggleCloak();
          cloakBtn.classList.toggle('active', window.RihanConsolesEngine.isCloaked);
        }
      });
    }

    // Sound button
    const soundBtn = document.getElementById('btn-sound-toggle');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        if (window.RihanSoundSystem) {
          const isLive = window.RihanSoundSystem.toggleMute();
          soundBtn.textContent = isLive ? 'AUDIO: LIVE' : 'AUDIO: MUTED';
        }
      });
    }

    // Fullscreen button
    const fsBtn = document.getElementById('btn-fullscreen-toggle');
    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      });
    }

    // Database button
    const dbBtn = document.getElementById('btn-database-open');
    if (dbBtn) {
      dbBtn.addEventListener('click', () => {
        openDatabaseModal();
      });
    }
  }

  /* -------------------------------------------------------------
     KEYBOARD SHORTCUTS (1-4 Stations, A Alert, C Cloak, M Audio, D Database, F Fullscreen)
  ------------------------------------------------------------- */
  function initKeyboardShortcuts() {
    window.addEventListener('keydown', e => {
      // Ignore if typing in search input
      if (e.target && e.target.tagName === 'INPUT') return;

      const key = e.key.toUpperCase();

      if (key === '1') {
        window.RihanConsolesEngine.switchStation('station-warbird-location');
      } else if (key === '2') {
        window.RihanConsolesEngine.switchStation('station-bop-bridge');
      } else if (key === '3') {
        window.RihanConsolesEngine.switchStation('station-bop-systems');
      } else if (key === '4') {
        window.RihanConsolesEngine.switchStation('station-nemesis-valdore');
      } else if (key === 'A') {
        window.RihanConsolesEngine.cycleAlertStatus();
      } else if (key === 'C') {
        window.RihanConsolesEngine.toggleCloak();
      } else if (key === 'M') {
        const isLive = window.RihanSoundSystem.toggleMute();
        const soundBtn = document.getElementById('btn-sound-toggle');
        if (soundBtn) soundBtn.textContent = isLive ? 'AUDIO: LIVE' : 'AUDIO: MUTED';
      } else if (key === 'D') {
        toggleDatabaseModal();
      } else if (key === 'F') {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      } else if (key === 'ESCAPE') {
        closeDatabaseModal();
      }
    });
  }

  /* -------------------------------------------------------------
     IMPERIAL CODEX DATABASE TERMINAL MODAL
  ------------------------------------------------------------- */
  let activeTab = 'all';

  function initDatabaseTerminalModal() {
    const modalBackdrop = document.getElementById('codex-database-modal');
    const closeBtn = document.getElementById('btn-modal-close');
    const searchInput = document.getElementById('modal-search-input');
    const tabBtns = document.querySelectorAll('[data-tab]');

    if (closeBtn) {
      closeBtn.addEventListener('click', closeDatabaseModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', e => {
        if (e.target === modalBackdrop) closeDatabaseModal();
      });
    }

    // Category Tabs
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active-tab'));
        btn.classList.add('active-tab');
        activeTab = btn.dataset.tab;
        renderSearchResults(searchInput ? searchInput.value : '');
        if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('glyph');
      });
    });

    // Search Input with live querying
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        renderSearchResults(searchInput.value);
      });
    }
  }

  function openDatabaseModal() {
    const modal = document.getElementById('codex-database-modal');
    if (modal) {
      modal.classList.add('modal-open');
      renderSearchResults('');
      if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('tactical');
    }
  }

  function closeDatabaseModal() {
    const modal = document.getElementById('codex-database-modal');
    if (modal) {
      modal.classList.remove('modal-open');
      if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('glyph');
    }
  }

  function toggleDatabaseModal() {
    const modal = document.getElementById('codex-database-modal');
    if (modal && modal.classList.contains('modal-open')) {
      closeDatabaseModal();
    } else {
      openDatabaseModal();
    }
  }

  function renderSearchResults(query = '') {
    const container = document.getElementById('modal-results-list');
    if (!container || !window.ImperialDatabase) return;

    container.innerHTML = '';

    const results = [];

    // Vessels
    if (activeTab === 'all' || activeTab === 'vessels') {
      const vessels = window.ImperialDatabase.getVessels();
      vessels.forEach(v => {
        if (!query || v.name.toLowerCase().includes(query.toLowerCase()) || v.classType.toLowerCase().includes(query.toLowerCase())) {
          results.push({ type: 'vessel', data: v, title: v.name, sub: v.classType, snippet: v.desc });
        }
      });
    }

    // Compendium
    if (activeTab === 'all' || activeTab === 'compendium') {
      const comp = window.ImperialDatabase.getCompendium();
      comp.forEach(c => {
        if (!query || c.title.toLowerCase().includes(query.toLowerCase()) || (c.summary && c.summary.toLowerCase().includes(query.toLowerCase()))) {
          results.push({ type: 'compendium', data: c, title: c.title, sub: `Section: ${c.sectionLabel || c.section}`, snippet: c.summary });
        }
      });
    }

    // Timeline
    if (activeTab === 'all' || activeTab === 'timeline') {
      const timeline = window.ImperialDatabase.getTimeline();
      timeline.forEach(t => {
        if (!query || t.title.toLowerCase().includes(query.toLowerCase()) || (t.desc && t.desc.toLowerCase().includes(query.toLowerCase()))) {
          results.push({ type: 'timeline', data: t, title: `${t.year} — ${t.title}`, sub: t.epochLabel, snippet: t.desc });
        }
      });
    }

    // Lexicon
    if (activeTab === 'all' || activeTab === 'lexicon') {
      const lex = window.ImperialDatabase.searchDictionary(query, 15);
      lex.forEach(l => {
        results.push({
          type: 'lexicon',
          data: l,
          title: (l.term || l.rihan || '').toUpperCase(),
          sub: `${l.pos || 'Term'} // ${l.tier || 'Canon'}`,
          snippet: l.translation || l.meaning || ''
        });
      });
    }

    if (results.length === 0) {
      container.innerHTML = `
        <div class="result-card-item">
          <div class="result-card-title">NO MATCHING ARCHIVAL ENTRIES</div>
          <div class="result-card-snippet">Query returned 0 telemetry records from the Rihan Codex Databank.</div>
        </div>
      `;
      return;
    }

    // Render cards
    results.forEach((res, index) => {
      const card = document.createElement('div');
      card.className = `result-card-item ${index === 0 ? 'selected-item' : ''}`;
      card.innerHTML = `
        <div class="result-card-title">${res.title}</div>
        <div class="result-card-meta"><span>${res.sub}</span> • <span>${res.type.toUpperCase()}</span></div>
        <div class="result-card-snippet">${(res.snippet || '').substring(0, 110)}...</div>
      `;

      card.addEventListener('click', () => {
        document.querySelectorAll('.result-card-item').forEach(c => c.classList.remove('selected-item'));
        card.classList.add('selected-item');
        renderDossierDetail(res);
        if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('glyph');
      });

      container.appendChild(card);
    });

    // Default select first result
    if (results.length > 0) {
      renderDossierDetail(results[0]);
    }
  }

  function renderDossierDetail(item) {
    const pane = document.getElementById('modal-dossier-pane');
    if (!pane) return;

    if (item.type === 'vessel') {
      const v = item.data;
      pane.innerHTML = `
        <div class="dossier-header-section">
          <div class="dossier-main-title">${v.name}</div>
          <div class="dossier-subtitle">${v.classType} // ${v.era}</div>
          <div class="dossier-badges-row">
            <span class="dossier-pill-badge cyan">${v.badge || 'Warbird'}</span>
            <span class="dossier-pill-badge emerald">COMMANDER: ${v.commander || 'CLASSIFIED'}</span>
            <span class="dossier-pill-badge gold">STATUS: ${v.status || 'OPERATIONAL'}</span>
          </div>
        </div>
        <div class="dossier-specs-grid">
          <div class="spec-cell">
            <span class="spec-cell-label">Singularity Output</span>
            <span class="spec-cell-value">${v.singularityOutput || '1.48 Terawatts'}</span>
          </div>
          <div class="spec-cell">
            <span class="spec-cell-label">Containment Flux</span>
            <span class="spec-cell-value">${v.containmentFlux || '0.02 µWb'}</span>
          </div>
          <div class="spec-cell">
            <span class="spec-cell-label">Max Velocity</span>
            <span class="spec-cell-value">Warp ${v.maxWarp || '9.82'}</span>
          </div>
          <div class="spec-cell">
            <span class="spec-cell-label">Primary Weapons</span>
            <span class="spec-cell-value">${v.weapons || 'Disruptor Banks & Torpedoes'}</span>
          </div>
        </div>
        <div class="dossier-summary-block">
          ${v.desc}
        </div>
        <div class="dossier-action-bar">
          <button type="button" class="tool-button btn-database" id="btn-load-vessel-tactical">
            LOAD VESSEL TO TACTICAL CONSOLE
          </button>
        </div>
      `;

      const loadBtn = document.getElementById('btn-load-vessel-tactical');
      if (loadBtn) {
        loadBtn.addEventListener('click', () => {
          if (window.RihanConsolesEngine) {
            window.RihanConsolesEngine.selectedVessel = v;
            window.RihanConsolesEngine.switchStation('station-warbird-location');
            closeDatabaseModal();
            if (window.RihanSoundSystem) window.RihanSoundSystem.playBeep('tactical');
          }
        });
      }
    } else if (item.type === 'compendium') {
      const c = item.data;
      pane.innerHTML = `
        <div class="dossier-header-section">
          <div class="dossier-main-title">${c.title}</div>
          <div class="dossier-subtitle">Section: ${c.sectionLabel || c.section} // Continuity: ${c.continuity || 'Canon'}</div>
          <div class="dossier-badges-row">
            ${(c.badges || []).map(b => `<span class="dossier-pill-badge cyan">${b}</span>`).join('')}
          </div>
        </div>
        <div class="dossier-summary-block">
          ${c.summary || ''}
        </div>
        ${c.facts && c.facts.length ? `
          <div class="dossier-specs-grid">
            ${c.facts.map(f => `
              <div class="spec-cell">
                <span class="spec-cell-label">${f.label}</span>
                <span class="spec-cell-value">${f.value}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      `;
    } else if (item.type === 'timeline') {
      const t = item.data;
      pane.innerHTML = `
        <div class="dossier-header-section">
          <div class="dossier-main-title">${t.year} — ${t.title}</div>
          <div class="dossier-subtitle">${t.epochLabel} // Continuity: ${t.continuity || 'Canon'}</div>
        </div>
        <div class="dossier-summary-block">
          ${t.desc}
        </div>
      `;
    } else if (item.type === 'lexicon') {
      const l = item.data;
      pane.innerHTML = `
        <div class="dossier-header-section">
          <div class="dossier-main-title">${(l.term || l.rihan || '').toUpperCase()}</div>
          <div class="dossier-subtitle">${l.pos || 'Term'} // Canon Tier: ${l.tier || 'Beta Duane'}</div>
        </div>
        <div class="dossier-summary-block">
          <strong>English Translation:</strong><br/>
          ${l.translation || l.meaning || ''}
        </div>
        <div class="dossier-specs-grid">
          <div class="spec-cell">
            <span class="spec-cell-label">Source Corpus</span>
            <span class="spec-cell-value">${l.source || 'Imperial Romulan Language Institute (IRLI)'}</span>
          </div>
        </div>
      `;
    }
  }
})();

