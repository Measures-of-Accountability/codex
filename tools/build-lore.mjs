#!/usr/bin/env node
/**
 * The Rihan Codex — Modular Lore Bundle Generator
 *
 * Compiles containerized JSON sources under assets/data/lore/ into:
 *   Per-section bundles:
 *     - assets/data/lore-dossiers.json     (Rhadai personnel dossiers)
 *     - assets/data/lore-events.json       (Epoch timeline events)
 *     - assets/data/lore-ships.json        (Fleet vessels + Exodus Arks)
 *     - assets/data/lore-lexicon.json      (Full Rosetta / D'Doaege ch'Rihan handbook)
 *   Combined & compatibility runtime bundles:
 *     - assets/data/lore-metadata.json     (HTTP canonical payload for scripts/core.js)
 *     - assets/data/rihannsu-lexicon.json  (Standalone lexicon fetch target for scripts/lexicon.js)
 *     - scripts/lore-data.js               (Offline file:// & fallback RATAR_LORE_PAYLOAD bundle)
 *
 * Usage:
 *   node tools/build-lore.mjs          # Rebuild all generated payloads
 *   node tools/build-lore.mjs --check  # Verify all generated payloads are up to date
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CODEX_ROOT = path.resolve(__dirname, '..');
const LORE_SRC_DIR = path.join(CODEX_ROOT, 'assets', 'data', 'lore');

const OUTPUTS = {
  loreDossiers: path.join(CODEX_ROOT, 'assets', 'data', 'lore-dossiers.json'),
  loreEvents: path.join(CODEX_ROOT, 'assets', 'data', 'lore-events.json'),
  loreShips: path.join(CODEX_ROOT, 'assets', 'data', 'lore-ships.json'),
  loreLexicon: path.join(CODEX_ROOT, 'assets', 'data', 'lore-lexicon.json'),
  loreMetadata: path.join(CODEX_ROOT, 'assets', 'data', 'lore-metadata.json'),
  rihannsuLexicon: path.join(CODEX_ROOT, 'assets', 'data', 'rihannsu-lexicon.json'),
  loreDataJs: path.join(CODEX_ROOT, 'scripts', 'lore-data.js'),
};

const ARCHIVES_EXTRA_FILES = [
  ['culturalPillars', 'cultural-pillars.json'],
  ['lexicon', 'lexicon.json'],
  ['picardDialectLexicon', 'picard-dialect-lexicon.json'],
  ['ranks', 'ranks.json'],
  ['zhalSteps', 'zhal-steps.json'],
];

const LEXICON_PART_FILES = [
  ['meta', 'meta.json'],
  ['grammar', 'grammar.json'],
  ['culture', 'culture.json'],
  ['hierarchy', 'hierarchy.json'],
  ['phrasebook', 'phrasebook.json'],
];

function readJson(filePath) {
  const rel = path.relative(CODEX_ROOT, filePath);
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    throw new Error(`Invalid JSON in ${rel}: ${err.message}`);
  }
}

/**
 * Recursively collects all *.json files under a directory in deterministic
 * lexicographic order (numeric prefixes like 01-, 02- control ordering).
 */
function listJsonFiles(dirPath) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...listJsonFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Loads a modular directory where each JSON file may contain either:
 * - a single record object { ... }
 * - an array of record objects [ { ... }, ... ]
 */
function loadRecordDirectory(dirPath) {
  const files = listJsonFiles(dirPath);
  const items = [];
  for (const file of files) {
    const parsed = readJson(file);
    if (Array.isArray(parsed)) {
      items.push(...parsed);
    } else if (parsed && typeof parsed === 'object') {
      items.push(parsed);
    } else {
      throw new Error(
        `Expected object or array in ${path.relative(CODEX_ROOT, file)}`
      );
    }
  }
  return { items, fileCount: files.length };
}

function assertUniqueIds(label, items, requiredFields = ['id']) {
  const seen = new Set();
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    for (const field of requiredFields) {
      if (item[field] == null || item[field] === '') {
        throw new Error(`${label}[${i}] is missing required field "${field}"`);
      }
    }
    if (seen.has(item.id)) {
      throw new Error(`Duplicate id "${item.id}" in ${label}`);
    }
    seen.add(item.id);
  }
}

function sortLexiconEntries(entries) {
  return [...entries].sort((a, b) => {
    const ta = String(a.term || '');
    const tb = String(b.term || '');
    const cmp = ta.localeCompare(tb, 'en', { sensitivity: 'base' });
    if (cmp !== 0) return cmp;
    if (ta !== tb) return ta < tb ? -1 : 1;
    return String(a.id || '').localeCompare(String(b.id || ''), 'en');
  });
}

function sortMatrixEntries(entries) {
  return [...entries].sort((a, b) => {
    const na = String(a.name || '');
    const nb = String(b.name || '');
    const cmp = na.localeCompare(nb, 'en', { sensitivity: 'base' });
    if (cmp !== 0) return cmp;
    if (na !== nb) return na < nb ? -1 : 1;
    return String(a.id || '').localeCompare(String(b.id || ''), 'en');
  });
}

function buildPayload() {
  const meta = readJson(path.join(LORE_SRC_DIR, 'meta.json'));
  const trilogy = readJson(path.join(LORE_SRC_DIR, 'trilogy.json'));

  const { items: compendium, fileCount: compendiumFiles } = loadRecordDirectory(
    path.join(LORE_SRC_DIR, 'compendium')
  );
  const { items: timeline, fileCount: eventFiles } = loadRecordDirectory(
    path.join(LORE_SRC_DIR, 'events')
  );
  const { items: people, fileCount: dossierFiles } = loadRecordDirectory(
    path.join(LORE_SRC_DIR, 'dossiers', 'featured')
  );
  const { items: rawMatrix, fileCount: matrixFiles } = loadRecordDirectory(
    path.join(LORE_SRC_DIR, 'dossiers', 'matrix')
  );
  const rhadaiMatrix = sortMatrixEntries(rawMatrix);

  // Ships (vessels + exodus arks) feed both lore-ships.json and archives.*
  const { items: vessels, fileCount: vesselFiles } = loadRecordDirectory(
    path.join(LORE_SRC_DIR, 'ships', 'vessels')
  );
  const { items: exodusShips, fileCount: arkFiles } = loadRecordDirectory(
    path.join(LORE_SRC_DIR, 'ships', 'exodus-arks')
  );

  const archives = {
    vessels,
    culturalPillars: null,
    exodusShips,
    lexicon: null,
    picardDialectLexicon: null,
    ranks: null,
    zhalSteps: null,
  };
  for (const [key, filename] of ARCHIVES_EXTRA_FILES) {
    archives[key] = readJson(path.join(LORE_SRC_DIR, 'archives', filename));
  }

  // Lexicon Handbook (metadata/grammar/culture/hierarchy/phrasebook + entries/**)
  const lexiconDir = path.join(LORE_SRC_DIR, 'lexicon');
  const lexiconParts = {};
  for (const [key, filename] of LEXICON_PART_FILES) {
    lexiconParts[key] = readJson(path.join(lexiconDir, filename));
  }
  const { items: rawLexiconEntries, fileCount: lexiconEntryFiles } =
    loadRecordDirectory(path.join(lexiconDir, 'entries'));
  const lexiconEntries = sortLexiconEntries(rawLexiconEntries);

  const lexiconHandbook = {
    meta: lexiconParts.meta,
    lexicon: lexiconEntries,
    grammar: lexiconParts.grammar,
    culture: lexiconParts.culture,
    hierarchy: lexiconParts.hierarchy,
    phrasebook: lexiconParts.phrasebook,
  };

  if (lexiconHandbook.meta) {
    lexiconHandbook.meta.totalEntries = lexiconEntries.length;
  }

  // Integrity checks
  assertUniqueIds('compendium', compendium, ['id', 'section', 'title']);
  assertUniqueIds('events', timeline, ['id', 'epochId', 'title']);
  assertUniqueIds('dossiers/featured', people, ['id', 'name', 'faction']);
  assertUniqueIds('dossiers/matrix', rhadaiMatrix, ['id', 'name', 'species', 'group', 'summary']);
  assertUniqueIds('ships/vessels', vessels, ['id', 'name']);
  assertUniqueIds('lexicon/entries', lexiconEntries, ['id', 'term']);

  const featuredIdSet = new Set(people.map(p => p.id));
  for (const m of rhadaiMatrix) {
    if (m.featuredDossierId && !featuredIdSet.has(m.featuredDossierId)) {
      throw new Error(
        `Matrix entry "${m.id}" references unknown featuredDossierId "${m.featuredDossierId}"`
      );
    }
  }

  const dossiersBundle = {
    featured: people,
    matrix: rhadaiMatrix,
    counts: {
      featured: people.length,
      matrix: rhadaiMatrix.length,
      rihannsu: rhadaiMatrix.filter(m => m.species === 'Rihannsu').length,
      havrannsu: rhadaiMatrix.filter(m => m.species === 'Havrannsu / Reman').length,
      hybrid: rhadaiMatrix.filter(m => m.species.includes('Hybrid')).length,
    },
  };

  const payload = {
    meta,
    compendium,
    timeline,
    people,
    rhadaiMatrix,
    archives,
    trilogy,
    lexiconHandbook,
  };

  return {
    payload,
    dossiersBundle,
    shipsBundle: { vessels, exodusShips },
    stats: {
      dossiers: people.length,
      dossierFiles,
      matrix: rhadaiMatrix.length,
      matrixFiles,
      events: timeline.length,
      eventFiles,
      vessels: vessels.length,
      vesselFiles,
      exodusArks: exodusShips.length,
      arkFiles,
      compendium: compendium.length,
      compendiumFiles,
      lexicon: lexiconEntries.length,
      lexiconEntryFiles,
    },
  };
}

function formatOutputs(payload, dossiersBundle, shipsBundle) {
  const loreDossiersText = JSON.stringify(dossiersBundle, null, 2) + '\n';
  const loreEventsText = JSON.stringify(payload.timeline, null, 2) + '\n';
  const loreShipsText = JSON.stringify(shipsBundle, null, 2) + '\n';
  const loreLexiconText = JSON.stringify(payload.lexiconHandbook, null, 2) + '\n';
  const loreMetadataText = JSON.stringify(payload, null, 2) + '\n';
  const loreDataJsText =
    '/**\n' +
    ' * The Rihan Codex Master Lore & Metadata Payload\n' +
    ' * AUTO-GENERATED from assets/data/lore/ by tools/build-lore.mjs — DO NOT EDIT DIRECTLY.\n' +
    ' */\n' +
    'window.RATAR_LORE_PAYLOAD = ' +
    JSON.stringify(payload, null, 2) +
    ';\n';

  return [
    [OUTPUTS.loreDossiers, loreDossiersText],
    [OUTPUTS.loreEvents, loreEventsText],
    [OUTPUTS.loreShips, loreShipsText],
    [OUTPUTS.loreLexicon, loreLexiconText],
    [OUTPUTS.loreMetadata, loreMetadataText],
    [OUTPUTS.rihannsuLexicon, loreLexiconText],
    [OUTPUTS.loreDataJs, loreDataJsText],
  ];
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const { payload, dossiersBundle, shipsBundle, stats } = buildPayload();
  const rendered = formatOutputs(payload, dossiersBundle, shipsBundle);

  if (checkOnly) {
    const stale = [];
    for (const [targetPath, expected] of rendered) {
      const current = fs.existsSync(targetPath)
        ? fs.readFileSync(targetPath, 'utf8')
        : null;
      if (current !== expected) {
        stale.push(path.relative(CODEX_ROOT, targetPath));
      }
    }
    if (stale.length > 0) {
      console.error(
        `Stale generated lore files (run "node tools/build-lore.mjs"):\n  - ${stale.join('\n  - ')}`
      );
      process.exit(1);
    }
    console.log('All 7 generated lore payloads are up to date.');
    return;
  }

  for (const [targetPath, content] of rendered) {
    fs.writeFileSync(targetPath, content, 'utf8');
    const kb = (Buffer.byteLength(content, 'utf8') / 1024).toFixed(1);
    console.log(`Generated ${path.relative(CODEX_ROOT, targetPath)} (${kb} KB)`);
  }

  console.log(
    `Built Codex lore: ${stats.dossiers} featured dossiers (${stats.dossierFiles} files) + ` +
      `${stats.matrix} matrix entries (${stats.matrixFiles} files), ` +
      `${stats.events} events (${stats.eventFiles} files), ` +
      `${stats.vessels} vessels + ${stats.exodusArks} exodus arks (${stats.vesselFiles + stats.arkFiles} files), ` +
      `${stats.compendium} compendium slides (${stats.compendiumFiles} files), ` +
      `${stats.lexicon} lexicon entries (${stats.lexiconEntryFiles} files).`
  );
}

main();
