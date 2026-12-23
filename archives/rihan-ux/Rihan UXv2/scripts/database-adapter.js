/**
 * Rihan Tactical UXv2 — Imperial Database Adapter
 * Bridges the LCARS bridge consoles with the Codex Lore & Linguistic Databanks:
 * 1. lore-metadata.json (Compendium, Fleet Vessels, Timeline, People, Archives)
 * 2. rihan-dictionary.json / rihannsu-lexicon-data.js (4,101 Rihannsu terms & translations)
 *
 * Fully resilient: supports both fetch() over HTTP/HTTPS and direct preloaded payloads
 * under file:// protocol. Zero external dependencies.
 */

(function (window) {
  'use strict';

  class ImperialDatabaseAdapter {
    constructor() {
      this.isLoaded = false;
      this.loadPromise = null;

      // In-memory indexed datasets
      this.lore = {
        meta: {},
        vessels: [],
        compendium: [],
        timeline: [],
        people: [],
        techSystems: []
      };

      this.lexicon = {
        meta: {},
        entries: [],
        lookupByTerm: new Map(),
        lookupByEnglish: new Map()
      };
    }

    /**
     * Initializes and loads both lore and lexicon databases
     */
    async init() {
      if (this.isLoaded) return true;
      if (this.loadPromise) return this.loadPromise;

      this.loadPromise = (async () => {
        try {
          await Promise.all([this.loadLoreData(), this.loadLexiconData()]);
          this.indexData();
          this.isLoaded = true;
          return true;
        } catch (err) {
          console.warn('[DatabaseAdapter] Async fetch failed, attempting fallback payload:', err);
          this.applyFallbacks();
          this.indexData();
          this.isLoaded = true;
          return true;
        }
      })();

      return this.loadPromise;
    }

    /**
     * Loads master lore metadata
     */
    async loadLoreData() {
      // If window.RATAR_LORE_PAYLOAD is already present (e.g. from lore-data.js script tag)
      if (window.RATAR_LORE_PAYLOAD) {
        this.parseLorePayload(window.RATAR_LORE_PAYLOAD);
        return;
      }

      // Otherwise fetch from assets/data/lore-metadata.json
      const paths = [
        '../../assets/data/lore-metadata.json',
        '../assets/data/lore-metadata.json',
        '/assets/data/lore-metadata.json'
      ];

      for (const p of paths) {
        try {
          const res = await fetch(p);
          if (res.ok) {
            const data = await res.json();
            this.parseLorePayload(data);
            return;
          }
        } catch (_) {
          // continue to next path
        }
      }

      throw new Error('Could not fetch lore-metadata.json');
    }

    /**
     * Loads Rihannsu dictionary / lexicon data
     */
    async loadLexiconData() {
      // Check preloaded global
      if (window.RIHANNSU_LEXICON_DATABASE) {
        this.parseLexiconPayload(window.RIHANNSU_LEXICON_DATABASE);
        return;
      }

      const paths = [
        '../../assets/data/rihan-dictionary.json',
        '../assets/data/rihan-dictionary.json',
        '/assets/data/rihan-dictionary.json'
      ];

      for (const p of paths) {
        try {
          const res = await fetch(p);
          if (res.ok) {
            const data = await res.json();
            this.parseLexiconPayload(data);
            return;
          }
        } catch (_) {
          // continue
        }
      }

      throw new Error('Could not fetch rihan-dictionary.json');
    }

    applyFallbacks() {
      if (window.RATAR_LORE_PAYLOAD) {
        this.parseLorePayload(window.RATAR_LORE_PAYLOAD);
      } else {
        // Built-in tactical essentials fallback
        this.lore.vessels = this.getTacticalVesselsFallback();
      }

      if (window.RIHANNSU_LEXICON_DATABASE) {
        this.parseLexiconPayload(window.RIHANNSU_LEXICON_DATABASE);
      } else {
        this.lexicon.entries = this.getLexiconFallback();
      }
    }

    parseLorePayload(data) {
      if (!data) return;
      this.lore.meta = data.meta || {};
      this.lore.compendium = data.compendium || [];
      this.lore.timeline = data.timeline || [];
      this.lore.people = data.people || [];

      // Extract archives vessels
      const arcVessels = (data.archives && data.archives.vessels) ? data.archives.vessels : [];
      // Combine with tactical flagship specs
      this.lore.vessels = this.enrichVessels(arcVessels);

      // Filter technology dossiers for Station 03 (Engineering Cutaway)
      this.lore.techSystems = this.lore.compendium.filter(item => {
        const title = (item.title || '').toLowerCase();
        const summary = (item.summary || '').toLowerCase();
        return (
          title.includes('singularity') ||
          title.includes('cloak') ||
          title.includes('torpedo') ||
          title.includes('disruptor') ||
          title.includes('psionic') ||
          title.includes('shield') ||
          summary.includes('singularity') ||
          summary.includes('propulsion') ||
          summary.includes('weapon')
        );
      });
    }

    parseLexiconPayload(data) {
      if (!data) return;
      this.lexicon.meta = data.meta || {};

      if (Array.isArray(data.entries)) {
        this.lexicon.entries = data.entries;
      } else if (data.lexicon && Array.isArray(data.lexicon)) {
        this.lexicon.entries = data.lexicon;
      } else if (data.phrasebook && Array.isArray(data.phrasebook)) {
        this.lexicon.entries = data.phrasebook;
      } else {
        this.lexicon.entries = this.getLexiconFallback();
      }
    }

    indexData() {
      // Build fast dictionary lookup maps
      this.lexicon.lookupByTerm.clear();
      this.lexicon.lookupByEnglish.clear();

      for (const entry of this.lexicon.entries) {
        const term = (entry.term || entry.rihan || '').toLowerCase().trim();
        const eng = (entry.translation || entry.meaning || entry.eng || '').toLowerCase().trim();

        if (term) this.lexicon.lookupByTerm.set(term, entry);
        if (eng) this.lexicon.lookupByEnglish.set(eng, entry);
      }
    }

    enrichVessels(baseVessels) {
      // Augmented tactical telemetry for consoles
      const tacticalOverlay = {
        'chr-ratar': {
          singularityOutput: '1.48 Terawatts',
          containmentFlux: '0.02 µWb',
          maxWarp: '9.82',
          weapons: '4x Heavy Disruptor Banks (Class-IX), 2x High-Yield Plasma Launchers',
          shields: 'Regenerative Trinary Phase Envelope (342.6 MHz)',
          cloaking: 'Phased Gravimetric Shroud (Zero Emission)',
          tacticalSector: 'Omarion Sector // Grid 48-Omega',
          coordinates: { x: 380, y: 260 },
          status: 'OPERATIONAL // CLOAKED STANDBY'
        },
        'dderidex': {
          singularityOutput: '2.85 Terawatts',
          containmentFlux: '0.04 µWb',
          maxWarp: '9.6',
          weapons: '6x Wing-Mount Disruptors, 2x Fore Torpedo Tubes',
          shields: 'Multi-Resonant Polarized Plating',
          cloaking: 'Standard Military Class-4 Cloak',
          tacticalSector: 'Romulan Neutral Zone // Subsector 31',
          coordinates: { x: 440, y: 290 },
          status: 'PATROL VECTOR ENGAGED'
        },
        'bloodwing': {
          singularityOutput: '0.85 Terawatts',
          containmentFlux: '0.01 µWb',
          maxWarp: '8.4',
          weapons: '2x Forward Plasma Torpedo Launchers, 4x Pulse Disruptors',
          shields: 'Monotitanium Deflector Screen',
          cloaking: 'Type-II Optical/Subspace Inversion',
          tacticalSector: 'Cheron Debris Belt',
          coordinates: { x: 320, y: 240 },
          status: 'FLAGSHIP INTERCEPT BEARING'
        },
        'gal-gaththong': {
          singularityOutput: '0.52 Terawatts',
          containmentFlux: '0.01 µWb',
          maxWarp: '6.0',
          weapons: '1x Central High-Yield Plasma Torpedo Tube',
          shields: 'Deflector Screen (Vulnerable when firing)',
          cloaking: 'First-Generation Plasma Shroud',
          tacticalSector: 'Federation Neutral Zone Outpost 4',
          coordinates: { x: 280, y: 340 },
          status: 'DEEP INCURSION VECTOR'
        }
      };

      return baseVessels.map(v => {
        const id = v.id || '';
        const extra = tacticalOverlay[id] || {
          singularityOutput: '1.10 Terawatts',
          containmentFlux: '0.03 µWb',
          maxWarp: '9.2',
          weapons: 'Standard Imperial Disruptors & Torpedo Array',
          shields: 'Directional Particle Shields',
          cloaking: 'Class-III Imperial Cloak',
          tacticalSector: 'Imperial March Perimeter',
          coordinates: { x: 350, y: 310 },
          status: 'TACTICAL PATROL'
        };
        return Object.assign({}, v, extra);
      });
    }

    /* -------------------------------------------------------------
       PUBLIC QUERY METHODS
    ------------------------------------------------------------- */

    getVessels() {
      return this.lore.vessels;
    }

    getVesselById(id) {
      return this.lore.vessels.find(v => v.id === id) || this.lore.vessels[0];
    }

    getCompendium(filterSection) {
      if (!filterSection || filterSection === 'all') {
        return this.lore.compendium;
      }
      return this.lore.compendium.filter(c => c.section === filterSection);
    }

    getTechSystems() {
      return this.lore.techSystems;
    }

    getTimeline() {
      return this.lore.timeline;
    }

    getPeople() {
      return this.lore.people;
    }

    searchDictionary(query, maxResults = 25) {
      if (!query || !query.trim()) {
        return this.lexicon.entries.slice(0, maxResults);
      }

      const q = query.toLowerCase().trim();
      const results = [];

      for (const item of this.lexicon.entries) {
        const term = (item.term || item.rihan || '').toLowerCase();
        const trans = (item.translation || item.meaning || '').toLowerCase();
        const pos = (item.pos || '').toLowerCase();

        if (term.includes(q) || trans.includes(q) || pos.includes(q)) {
          results.push(item);
          if (results.length >= maxResults) break;
        }
      }

      return results;
    }

    searchGlobal(query) {
      if (!query || !query.trim()) return { vessels: [], compendium: [], timeline: [], lexicon: [] };
      const q = query.toLowerCase().trim();

      const vessels = this.lore.vessels.filter(v =>
        (v.name && v.name.toLowerCase().includes(q)) ||
        (v.classType && v.classType.toLowerCase().includes(q)) ||
        (v.desc && v.desc.toLowerCase().includes(q))
      );

      const compendium = this.lore.compendium.filter(c =>
        (c.title && c.title.toLowerCase().includes(q)) ||
        (c.summary && c.summary.toLowerCase().includes(q))
      );

      const timeline = this.lore.timeline.filter(t =>
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.desc && t.desc.toLowerCase().includes(q)) ||
        (t.year && String(t.year).includes(q))
      );

      const lexicon = this.searchDictionary(query, 10);

      return { vessels, compendium, timeline, lexicon };
    }

    /* -------------------------------------------------------------
       TACTICAL FALLBACKS (Used if JSON is unreachable)
    ------------------------------------------------------------- */
    getTacticalVesselsFallback() {
      return [
        {
          id: 'chr-ratar',
          name: "ChR Ra'tar (NCC/IRW Registry Classified)",
          classType: "Modified Valdore/Mogai Reconnaissance Warbird",
          era: "2378–2384 CE (SD 54812.4)",
          commander: "Ra'tar Command / Node 01 Arbiter",
          badge: "Ra'tar Node 01 Flagship",
          desc: "Autonomous deep-reconnaissance and cryptographic command warbird serving as the mobile nexus of the Rihan Codex Database. Fitted with a dual-harmonic singularity core, low-observable hull plating, and an air-gapped Pre-Sundering/Imperial memory vault.",
          singularityOutput: "1.48 Terawatts",
          containmentFlux: "0.02 µWb",
          maxWarp: "9.82",
          weapons: "4x Heavy Disruptor Banks (Class-IX), 2x High-Yield Plasma Launchers",
          shields: "Regenerative Trinary Phase Envelope (342.6 MHz)",
          cloaking: "Phased Gravimetric Shroud (Zero Emission)",
          tacticalSector: "Omarion Sector // Grid 48-Omega",
          coordinates: { x: 380, y: 260 },
          status: "OPERATIONAL // CLOAKED STANDBY"
        },
        {
          id: 'dderidex',
          name: "D'deridex-class Cruiser",
          classType: "Warbird-class Capital Starship",
          era: "24th Century AD",
          commander: "Tal Shiar / Imperial Navy Combined Fleet",
          badge: "Fleet Capital Cruiser",
          desc: "The imposing green-hulled warbird spanning over 1,000 meters in length, featuring a hollow split-hull design powered by an artificial quantum singularity.",
          singularityOutput: "2.85 Terawatts",
          containmentFlux: "0.04 µWb",
          maxWarp: "9.6",
          weapons: "6x Wing-Mount Disruptors, 2x Fore Torpedo Tubes",
          shields: "Multi-Resonant Polarized Plating",
          cloaking: "Standard Military Class-4 Cloak",
          tacticalSector: "Romulan Neutral Zone // Subsector 31",
          coordinates: { x: 440, y: 290 },
          status: "PATROL VECTOR ENGAGED"
        },
        {
          id: 'bloodwing',
          name: "ChR Bloodwing (ChR 63)",
          classType: "Vas Hatham-class Warbird",
          era: "2270s AD",
          commander: "Ael t'Rllaillieu",
          badge: "Legendary Vanguard Cruiser",
          desc: "Flagship of Commander Ael t'Rllaillieu during the Bloodwing Incursion, defying Senate corruption beneath the raptor's honor code.",
          singularityOutput: "0.85 Terawatts",
          containmentFlux: "0.01 µWb",
          maxWarp: "8.4",
          weapons: "2x Forward Plasma Torpedo Launchers, 4x Pulse Disruptors",
          shields: "Monotitanium Deflector Screen",
          cloaking: "Type-II Optical/Subspace Inversion",
          tacticalSector: "Cheron Debris Belt",
          coordinates: { x: 320, y: 240 },
          status: "FLAGSHIP INTERCEPT BEARING"
        },
        {
          id: 'gal-gaththong',
          name: "ChR Gal Gath'thong",
          classType: "23rd C. Romulan Bird-of-Prey",
          era: "2266 AD",
          commander: "The Commander (Mark Lenard)",
          badge: "Neutral Zone Incursion Raider",
          desc: "Prow-painted raptor vessel equipped with the prototype cloaking device and devastating plasma torpedo that probed Federation defenses along Outpost 4.",
          singularityOutput: "0.52 Terawatts",
          containmentFlux: "0.01 µWb",
          maxWarp: "6.0",
          weapons: "1x Central High-Yield Plasma Torpedo Tube",
          shields: "Deflector Screen (Vulnerable when firing)",
          cloaking: "First-Generation Plasma Shroud",
          tacticalSector: "Federation Neutral Zone Outpost 4",
          coordinates: { x: 280, y: 340 },
          status: "DEEP INCURSION VECTOR"
        }
      ];
    }

    getLexiconFallback() {
      return [
        { term: "mnhei'sahe", pos: "Noun", translation: "The ruling code of honor; personal status; honor debt", tier: "Beta Duane" },
        { term: "jolan'tru", pos: "Greeting", translation: "Peace and honor be upon you; standard greeting", tier: "Alpha Screen" },
        { term: "dhael", pos: "Noun", translation: "Will; imperial command; sovereign decree", tier: "Beta Duane" },
        { term: "rihannsu", pos: "Noun / Adj", translation: "The Declared; the Romulan people; our nation", tier: "Beta Duane" },
        { term: "ch'rihan", pos: "Proper Noun", translation: "Of the Declared; Romulus (homeworld)", tier: "Beta Duane" },
        { term: "ch'havran", pos: "Proper Noun", translation: "Of the Travelers; Remus (twin world)", tier: "Beta Duane" },
        { term: "enriov", pos: "Title / Rank", translation: "Fleet Commander / Admiral of the High Navy", tier: "Beta Duane" },
        { term: "riov", pos: "Title / Rank", translation: "Ship Commander / Captain", tier: "Beta Duane" },
        { term: "arrain", pos: "Title / Rank", translation: "Sub-commander; Executive Officer", tier: "Beta Duane" },
        { term: "daise'erein", pos: "Title / Rank", translation: "Centurion; Senior Tactical Officer", tier: "Beta Duane" },
        { term: "khellian", pos: "Noun", translation: "Bloodhound; hunter; Tal Shiar field operative", tier: "Beta Duane" },
        { term: "hass'hin", pos: "Noun", translation: "Disruptor beam / heavy directed energy cannon", tier: "IRLI / Fan" },
        { term: "tr'hfirh", pos: "Noun", translation: "Singularity core; micro-quantum gravitational vortex", tier: "IRLI / Fan" },
        { term: "llhai", pos: "Particle", translation: "Affirmative; as you will; formal concurrence", tier: "Beta Duane" }
      ];
    }
  }

  // Export as global singleton
  window.ImperialDatabase = new ImperialDatabaseAdapter();
})(window);

