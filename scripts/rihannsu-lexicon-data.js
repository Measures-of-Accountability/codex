/**
 * The Rihan Codex — Rihannsu Lexicon Payload Compatibility Bridge
 * Exposes the lexicon handbook consolidated inside scripts/lore-data.js
 * on legacy global bindings without duplicating the ~1.1 MB payload.
 */
(function (root) {
  'use strict';

  const lexicon =
    root && root.RATAR_LORE_PAYLOAD && root.RATAR_LORE_PAYLOAD.lexiconHandbook;
  if (!lexicon) return;

  if (!root.RIHANNSU_LEXICON_DATABASE) {
    root.RIHANNSU_LEXICON_DATABASE = lexicon;
  }
  if (!root.RIHAN_LEXICON_DATABASE) {
    root.RIHAN_LEXICON_DATABASE = lexicon;
  }
})(typeof window !== 'undefined' ? window : globalThis);

