/**
 * The Rihannsu Codex — Compendium Subframe Module (Layer 3 MVC)
 * Preserves the full Compendium layout (Subframe 1 Overview, Page Tabs, Search,
 * Expandable Chapter Accordions, Fact Cards, Source Chips, Archivist's Notes,
 * Bibliography, Embedded Lexicon & PPTX Export/OpenXML Patcher Engine) while
 * registering cleanly as an in-frame route module with Layer 1/Layer 2.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // COMPENDIUM MARKUP
  // The shell is split into labeled blocks (one per top-level section) and joined
  // below. Keep each block as plain, indented HTML.
  // ---------------------------------------------------------------------------

  // Top pills bar (enveloped at top of frame)
  const COMPENDIUM_TOP_PILLS_HTML = `
    <!-- COMPENDIUM TOP PILLS BAR (ENVELOPED AT TOP OF FRAME) -->
    <div class="hero-meta comp-top-pills" id="compendium-top">
      <label for="tab-era-0" data-page="era-0" data-scroll="true" role="button" tabindex="0">
        Pre-Sundering Antiquity
      </label>
      <label for="tab-era-i" data-page="era-i" data-scroll="true" role="button" tabindex="0">
        Three historical eras
      </label>
      <label for="tab-era-ii" data-page="era-ii" data-scroll="true" role="button" tabindex="0">
        Culture &amp; Power
      </label>
      <label for="tab-lexicon" data-page="lexicon" data-scroll="true" role="button" tabindex="0" title="Jump to Rihan Lexicon">
        Language
      </label>
      <label for="tab-tomed-dossier" data-page="tomed-dossier" data-scroll="true" role="button" tabindex="0">
        Tomed source dossier
      </label>
      <label for="tab-sources" data-page="sources" data-scroll="true" role="button" tabindex="0">
        Canon-aware archive
      </label>
    </div>
  `;

  // Intro strip
  const COMPENDIUM_INTRO_HTML = `
    <!-- INTRO STRIP -->
    <div class="intro-strip">
      <div class="intro-copy">
        <strong>Beyond the bird-of-prey silhouette lies a civilization.</strong> This archive brings together Pre-Sundering Antiquity, the 46-slide <em>Hitchhiker’s Guide to the Romulans</em>, and the 19-slide Tomed source appendix as one browsable reference. The original notes are preserved as expandable context, and source identifiers link to the supplied bibliography.
      </div>
      <div class="intro-aside">
        <strong>Why “Ra’tar”?</strong><br/>The identity takes its name from the Ra’tar: a large, nocturnal predatory bird-of-prey native to Romulus.
      </div>
    </div>
  `;

  // Metrics
  const COMPENDIUM_METRICS_HTML = `
    <!-- METRICS -->
    <div class="metrics">
      <div class="metric corner-ornament"><b id="comp-metric-eras">4</b><span>Historical eras</span></div>
      <div class="metric corner-ornament">
        <b id="comp-metric-slides">71</b><span>Source slides combined</span>
      </div>
      <div class="metric corner-ornament"><b id="comp-metric-layers">3</b><span>Continuity layers</span></div>
      <div class="metric corner-ornament"><b>37</b><span>Linked references</span></div>
    </div>
  `;

  // Long arc timeline
  const COMPENDIUM_LONG_ARC_HTML = `
    <!-- LONG ARC TIMELINE -->
    <div class="timeline-panel corner-ornament comp-long-arc-panel">
      <div class="section-kicker">THE LONG ARC // SHIAR CHRONOLOGY</div>
      <h3>One people. Three historical lives.</h3>
      <div class="timeline">
        <div class="timeline-item">
          <div class="timeline-date">Ancient Vulcan</div>
          <div class="timeline-copy">
            <strong>Awakening &amp; Sundering</strong>
            <p>The split predates the interstellar Empire; precise screen chronology remains uncertain.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-date">2152</div>
          <div class="timeline-copy">
            <strong>First contact with Earth</strong>
            <p>Enterprise’s “Minefield” establishes the first contact.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-date">2156–2160</div>
          <div class="timeline-copy">
            <strong>Earth–Romulan War</strong>
            <p>The conflict shapes the postwar border and regional security order.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-date">c. 2311</div>
          <div class="timeline-copy">
            <strong>Tomed &amp; Algeron</strong>
            <p>
              Tomed is chronologically placed around 2311; the Treaty of Algeron is explicitly dated to 2311.
            </p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-date">2364</div>
          <div class="timeline-copy">
            <strong>Contact resumes</strong>
            <p>“The Neutral Zone” ends the 53-year diplomatic silence.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-date">2370s</div>
          <div class="timeline-copy">
            <strong>War and fracture</strong>
            <p>The Dominion War, Reman crisis, and internal imperial instability reshape the Empire.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-date">2385–2387</div>
          <div class="timeline-copy">
            <strong>Mars &amp; the supernova</strong>
            <p>The rescue effort collapses after the Mars attack; Romulus is destroyed in 2387.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-date">2399–32nd century</div>
          <div class="timeline-copy">
            <strong>Diaspora &amp; Ni’Var</strong>
            <p>
              Romulan communities survive beyond the Empire; Vulcan and Romulan identities eventually share Ni’Var.
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Pure-CSS archive page-state radios
  const COMPENDIUM_PAGE_STATE_HTML = `
    <!-- PURE CSS ARCHIVE PAGE STATE RADIOS -->
    <input
      type="radio"
      name="archive-tab"
      id="tab-orientation"
      class="archive-tab-radio"
      data-page-radio="orientation"
      checked="checked"
    />
    <input type="radio" name="archive-tab" id="tab-era-0" class="archive-tab-radio" data-page-radio="era-0"/>
    <input type="radio" name="archive-tab" id="tab-era-i" class="archive-tab-radio" data-page-radio="era-i"/>
    <input
      type="radio"
      name="archive-tab"
      id="tab-era-ii"
      class="archive-tab-radio"
      data-page-radio="era-ii"
    />
    <input
      type="radio"
      name="archive-tab"
      id="tab-era-iii"
      class="archive-tab-radio"
      data-page-radio="era-iii"
    />
    <input
      type="radio"
      name="archive-tab"
      id="tab-tomed-dossier"
      class="archive-tab-radio"
      data-page-radio="tomed-dossier"
    />
    <input type="radio" name="archive-tab" id="tab-moa" class="archive-tab-radio" data-page-radio="moa"/>
    <input
      type="radio"
      name="archive-tab"
      id="tab-sources"
      class="archive-tab-radio"
      data-page-radio="sources"
    />
    <input
      type="radio"
      name="archive-tab"
      id="tab-lexicon"
      class="archive-tab-radio"
      data-page-radio="lexicon"
    />
    <input
      type="radio"
      name="archive-tab"
      id="tab-closing"
      class="archive-tab-radio"
      data-page-radio="closing"
    />
  `;

  // Main archive workspace (all chapter pages)
  const COMPENDIUM_WORKSPACE_HTML = `
    <!-- MAIN ARCHIVE WORKSPACE -->
    <div class="layout" id="archiveWorkspace">
      <aside class="sidebar" id="sidebar">
        <div class="side-label">Open an archive page</div>
        <label for="tab-orientation" aria-label="Orientation" class="side-link" data-page="orientation" role="button" tabindex="0"><span class="roman">00</span> Orientation</label>
    <label for="tab-era-0" aria-label="Pre-Sundering Antiquity" class="side-link" data-page="era-0" role="button" tabindex="0"><span class="roman">0</span> Pre-Sundering Antiquity</label>
    <label for="tab-era-i" aria-label="Pre-Awakening &amp; Sundering" class="side-link" data-page="era-i" role="button" tabindex="0"><span class="roman">I</span> Pre-Awakening &amp; Sundering</label>
    <label for="tab-era-ii" aria-label="The Star Empire" class="side-link" data-page="era-ii" role="button" tabindex="0"><span class="roman">II</span> The Star Empire</label>
    <label for="tab-era-iii" aria-label="Tomed to Picard era" class="side-link" data-page="era-iii" role="button" tabindex="0"><span class="roman">III</span> Tomed to Picard era</label>
    <label for="tab-tomed-dossier" aria-label="Tomed dossier" class="side-link" data-page="tomed-dossier" role="button" tabindex="0"><span class="roman">2311</span> Tomed dossier</label>
    <label for="tab-moa" aria-label="Measures of Accountability" class="side-link" id="comp-side-moa" data-page="moa" role="button" tabindex="0"><span class="roman">MOA</span> Trilogy Dossiers</label>
    <label for="tab-sources" aria-label="Sources &amp; field library" class="side-link" data-page="sources" role="button" tabindex="0"><span class="roman">REF</span> Sources &amp; field library</label>
    <label for="tab-lexicon" aria-label="Rihan Lexicon" class="side-link" data-page="lexicon" role="button" tabindex="0"><span class="roman">LEX</span> Rihan Lexicon</label>
    <label for="tab-closing" aria-label="Final perspective" class="side-link" data-page="closing" role="button" tabindex="0"><span class="roman">END</span> Final perspective</label>
        <div class="side-rule"></div>
        <div class="side-label">Shiar Editions (.PPTX)</div>
        <button type="button" class="side-download" id="sidebarBuildGuide">↓ Build Themed Guide (.pptx)</button>
    <button type="button" class="side-download" id="sidebarBuildTomed">↓ Build Themed Tomed (.pptx)</button>
    <button type="button" class="side-download" id="sidebarOpenConverter">⚙ Convert Existing .pptx File</button>
      </aside>
      <main class="main" id="archiveMain">
        <div class="quick-page-tabs" role="tablist" aria-label="Archive Pages">
          <label for="tab-orientation" class="quick-tab-btn" data-page="orientation" role="tab" tabindex="0">
            <span class="tab-num">00</span>Orientation
          </label>
          <label for="tab-era-0" class="quick-tab-btn" data-page="era-0" role="tab" tabindex="0">
            <span class="tab-num">0</span>Pre-Sundering
          </label>
          <label for="tab-era-i" class="quick-tab-btn" data-page="era-i" role="tab" tabindex="0">
            <span class="tab-num">I</span>Sundering
          </label>
          <label for="tab-era-ii" class="quick-tab-btn" data-page="era-ii" role="tab" tabindex="0">
            <span class="tab-num">II</span>Star Empire
          </label>
          <label for="tab-era-iii" class="quick-tab-btn" data-page="era-iii" role="tab" tabindex="0">
            <span class="tab-num">III</span>Picard Era
          </label>
          <label
            for="tab-tomed-dossier"
            class="quick-tab-btn"
            data-page="tomed-dossier"
            role="tab"
            tabindex="0"
          >
            <span class="tab-num">2311</span>Tomed Dossier
          </label>
          <label
            for="tab-moa"
            class="quick-tab-btn"
            id="comp-quick-moa"
            data-page="moa"
            role="tab"
            tabindex="0"
          >
            <span class="tab-num">MOA</span>Trilogy
          </label>
          <label for="tab-sources" class="quick-tab-btn" data-page="sources" role="tab" tabindex="0">
            <span class="tab-num">REF</span>Sources
          </label>
          <label for="tab-lexicon" class="quick-tab-btn" data-page="lexicon" role="tab" tabindex="0">
            <span class="tab-num">LEX</span>Lexicon
          </label>
          <label for="tab-closing" class="quick-tab-btn" data-page="closing" role="tab" tabindex="0">
            <span class="tab-num">END</span>Closing
          </label>
        </div>
        <div id="archiveContent">
          <section class="archive-section" data-section="orientation" id="orientation">
            <div class="section-heading">
              <div class="section-kicker">ARCHIVE SECTION</div>
              <h2>Orientation</h2>
              <p>A short field briefing before entering the historical record.</p>
            </div>
            <details
              class="chapter"
              data-search="orientation how to read this guide screen canon  /  sc episodes and films. these are the fixed points: the shared ancestry, the wars, the senate, the tal shiar, the supernova, the diaspora, and ni’var. beta canon  /  bc licensed novels, comics, and games. they fill gaps with useful detail, but do not form one perfectly consistent timeline and can conflict with later screen stories. production / research  /  pr creator commentary, costume and emblem research, and language scholarship. helpful for interpreting the screen record; not always in-universe fact. the rule of this compendium when the screen record is silent, the guide says so. when a novel supplies an answer, the answer is tagged as beta canon. when a production designer or showrunner explains a visual choice, that is treated as production context—not automatically dialogue-level canon. “beta canon” is a fan shorthand, not a single official continuity tier with one governing authority. the star trek novel line, comics, tabletop games, and star trek online each contain licensed or officially published material that can contradict one another and later screen canon. in this guide, screen canon means what appears in released star trek episodes and films. licensed fiction is grouped as beta/expanded continuity, with individual works named so readers can assess them separately. this distinction is particularly important for the ancient sundering, rihannsu culture and language, the 2311 tomed incident, and the hobus supernova story. a few details are explained by official franchise articles or creator commentary; these are useful editorial aids but do not add new dialogue to the shows."
              id="orientation-guide-2"
              open="open"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 2</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span><span class="badge badge-research">Production research</span></span>
                </div>
                <h3>How to read this guide</h3>
              </summary>
              <div class="chapter-body">
                <h3>How to read this guide</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>SCREEN CANON  /  SC</h4>
                    <p>
                      Episodes and films. These are the fixed points: the shared ancestry, the wars, the Senate, the Tal Shiar, the supernova, the diaspora, and Ni’Var.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>BETA CANON  /  BC</h4>
                    <p>
                      Licensed novels, comics, and games. They fill gaps with useful detail, but do not form one perfectly consistent timeline and can conflict with later screen stories.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>PRODUCTION / RESEARCH  /  PR</h4>
                    <p>
                      Creator commentary, costume and emblem research, and language scholarship. Helpful for interpreting the screen record; not always in-universe fact.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE RULE OF THIS COMPENDIUM</h4>
                    <p>
                      When the screen record is silent, the guide says so. When a novel supplies an answer, the answer is tagged as beta canon. When a production designer or showrunner explains a visual choice, that is treated as production context—not automatically dialogue-level canon.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A2"
                    role="button"
                    tabindex="0"
                    title="Open source A2"
                  >
                    A2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A3"
                    role="button"
                    tabindex="0"
                    title="Open source A3"
                  >
                    A3
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      “Beta canon” is a fan shorthand, not a single official continuity tier with one governing authority. The Star Trek novel line, comics, tabletop games, and Star Trek Online each contain licensed or officially published material that can contradict one another and later screen canon. In this guide, screen canon means what appears in released Star Trek episodes and films. Licensed fiction is grouped as beta/expanded continuity, with individual works named so readers can assess them separately. This distinction is particularly important for the ancient Sundering, Rihannsu culture and language, the 2311 Tomed Incident, and the Hobus supernova story. A few details are explained by official franchise articles or creator commentary; these are useful editorial aids but do not add new dialogue to the shows.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="orientation romulans at a glance ancestry an offshoot of ancient vulcans. their split belongs to vulcan’s violent pre-logical past; the exact date and route remain uncertain in screen canon. homeworld romulus and its sister world remus anchor the civilization. remus is associated with mining and the oppressed reman population. state for centuries, the dominant interstellar polity is the romulan star empire: senate, praetor, military fleet, and a formidable intelligence service. cultural reputation guarded, proud, strategic, and suspicious of outsiders—but not emotionally inert, uniformly cruel, or incapable of dissent. historical wound the 2387 supernova destroys romulus and displaces its people; the abandoned rescue effort becomes a lasting political trauma. future the empire fractures. romulan communities survive across successor polities and, centuries later, share a world with vulcans on ni’var. the romulans should not be reduced to “evil vulcans.” their shared ancestry is established, but centuries of separate evolution and radically different political history mean the two peoples are not simply one species with different opinions. the star trek official primer explicitly says the split’s precise origin is unclear: a departing faction is plausible, but so is the possibility that a distant colony became isolated and was forgotten during vulcan collapse. the star trek: picard era then adds a romulan refugee population with distinct regional, religious, and political traditions. the empire is a dominant historical state, not a complete definition of romulan identity. [a1, a4, a5]"
              id="orientation-guide-3"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 3</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>Romulans at a glance</h3>
              </summary>
              <div class="chapter-body">
                <h3>Romulans at a glance</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>ANCESTRY</h4>
                    <p>
                      An offshoot of ancient Vulcans. Their split belongs to Vulcan’s violent pre-logical past; the exact date and route remain uncertain in screen canon.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>HOMEWORLD</h4>
                    <p>
                      Romulus and its sister world Remus anchor the civilization. Remus is associated with mining and the oppressed Reman population.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>STATE</h4>
                    <p>
                      For centuries, the dominant interstellar polity is the Shiar ih’Saeihr: Senate, Praetor, military fleet, and a formidable intelligence service.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>CULTURAL REPUTATION</h4>
                    <p>
                      Guarded, proud, strategic, and suspicious of outsiders—but not emotionally inert, uniformly cruel, or incapable of dissent.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>HISTORICAL WOUND</h4>
                    <p>
                      The 2387 supernova destroys Romulus and displaces its people; the abandoned rescue effort becomes a lasting political trauma.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>FUTURE</h4>
                    <p>
                      The Empire fractures. Romulan communities survive across successor polities and, centuries later, share a world with Vulcans on Ni’Var.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A4"
                    role="button"
                    tabindex="0"
                    title="Open source A4"
                  >
                    A4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Romulans should not be reduced to “evil Vulcans.” Their shared ancestry is established, but centuries of separate evolution and radically different political history mean the two peoples are not simply one species with different opinions. The Star Trek official primer explicitly says the split’s precise origin is unclear: a departing faction is plausible, but so is the possibility that a distant colony became isolated and was forgotten during Vulcan collapse. The Star Trek: Picard era then adds a Romulan refugee population with distinct regional, religious, and political traditions. The Empire is a dominant historical state, not a complete definition of Romulan identity. [A1, A4, A5]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="orientation the long arc: one people, three historical lives  c. 3rd–5th c.  awakening &amp;
sundering  2152  first contact
with earth 2156–2160 earth–romulan
war  2311  tomed &amp;
algeron 2364–2379 return, war,
shinzon 2385–2387 mars /
supernova  2399–32nd c.  diaspora /
ni’var era i  /  the schism ancient vulcan, surak’s awakening, and the departure that becomes romulan identity. era ii  /  the empire expansion, diplomacy, war, and imperial institutions through the 2311 rupture. timeline note: the exact ancient dates vary among sources. the show describes an ancient vulcan split and the time of awakening, but startrek.com stresses that the exact moment and mechanism of the romulan offshoot are unclear. rough ancient dates commonly used in reference chronologies should therefore be treated as estimates rather than firm screen-canon dates. the dates after 2150 are firmer: first contact between earth and romulans is established in enterprise’s “minefield” (2152); the earth–romulan war begins in 2156 and ends in 2160; the tomed incident is dated to 2311; the 53-year period of isolation ends in 2364; the romulan supernova occurs in 2387; the mars attack is in 2385; and picard’s 2399 setting follows the disaster. the long-term reunification is depicted in the 32nd-century discovery episode “unification iii.”"
              id="orientation-guide-4"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 4</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The long arc: one people, three historical lives</h3>
              </summary>
              <div class="chapter-body">
                <h3>The long arc: one people, three historical lives</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>c. 3rd–5th c.</p>
                  </div>
                  <div class="fact-card">
                    <p>Awakening &amp;<br/>Sundering</p>
                  </div>
                  <div class="fact-card">
                    <p>2152</p>
                  </div>
                  <div class="fact-card">
                    <p>First contact<br/>with Earth</p>
                  </div>
                  <div class="fact-card">
                    <h4>2156–2160</h4>
                    <p>Earth–Romulan<br/>War</p>
                  </div>
                  <div class="fact-card">
                    <p>2311</p>
                  </div>
                  <div class="fact-card">
                    <p>Tomed &amp;<br/>Algeron</p>
                  </div>
                  <div class="fact-card">
                    <h4>2364–2379</h4>
                    <p>Return, War,<br/>Shinzon</p>
                  </div>
                  <div class="fact-card">
                    <h4>2385–2387</h4>
                    <p>Mars /<br/>Supernova</p>
                  </div>
                  <div class="fact-card">
                    <p>2399–32nd c.</p>
                  </div>
                  <div class="fact-card">
                    <p>Diaspora /<br/>Ni’Var</p>
                  </div>
                  <div class="fact-card">
                    <h4>ERA I  /  THE SCHISM</h4>
                    <p>Ancient Vulcan, Surak’s Awakening, and the departure that becomes Romulan identity.</p>
                  </div>
                  <div class="fact-card">
                    <h4>ERA II  /  THE EMPIRE</h4>
                    <p>Expansion, diplomacy, war, and imperial institutions through the 2311 rupture.</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A10"
                    role="button"
                    tabindex="0"
                    title="Open source A10"
                  >
                    A10
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A3"
                    role="button"
                    tabindex="0"
                    title="Open source A3"
                  >
                    A3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A8"
                    role="button"
                    tabindex="0"
                    title="Open source A8"
                  >
                    A8
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Timeline note: the exact ancient dates vary among sources. The show describes an ancient Vulcan split and the Time of Awakening, but StarTrek.com stresses that the exact moment and mechanism of the Romulan offshoot are unclear. Rough ancient dates commonly used in reference chronologies should therefore be treated as estimates rather than firm screen-canon dates. The dates after 2150 are firmer: first contact between Earth and Romulans is established in Enterprise’s “Minefield” (2152); the Earth–Romulan War begins in 2156 and ends in 2160; the Tomed Incident is dated to 2311; the 53-year period of isolation ends in 2364; the Romulan supernova occurs in 2387; the Mars attack is in 2385; and Picard’s 2399 setting follows the disaster. The long-term reunification is depicted in the 32nd-century Discovery episode “Unification III.”
                    </p>
                  </div>
                </details>
              </div>
            </details>
          </section>
          <section class="archive-section" data-section="era-0" id="era-0">
            <div class="section-heading">
              <div class="section-kicker">ARCHIVE SECTION // ERA 0</div>
              <h2>0. Pre-Sundering Antiquity</h2>
              <p>
                Proto-Vulcanoid origins, Sargonid seeding hypothesis, warrior-philosopher city-states, psionic warfare of the Stone of Gol, and S’task’s eve-of-exile doctrine on Old Vulcan.
              </p>
            </div>
            <details
              class="chapter"
              data-continuity="alpha,beta"
              data-search="0. pre-sundering antiquity proto-vulcan origins &amp; the sargonid seeding hypothesis archaeological and astrobiological inquiry into how vulcan became the cradle of vulcanoid—and later romulan—civilization.  spock's colonization hypothesis (2268) aboard uss enterprise in 'return to tomorrow', spock notes that half-million-year-old sargonid survivor colonies could explain certain anomalies in vulcan prehistory, though later screen canon also grounds vulcans in native evolutionary and ancient humanoid seeding lines ('the chase'). shared vulcanoid genome whether shaped by ancient interstellar progenitors or harsh desert selection under 40 eridani a, pre-sundering vulcans possessed copper-based t-negative/t-positive hemoglobin, high bone density, inner eyelids, and potent latent telepathy. hallrae &amp; early sky-watchers in beta-canon rihannsu tradition, early vulcan star-farers and astronomers mapped neighboring systems centuries before the great awakening, laying navigational foundations later seized by s'task's exiles. pre-sundering history establishes why romulans never viewed themselves as 'failed vulcans'—they regard themselves as the unbroken continuation of ancient vulcan vigor before surak's ideological experiment."
              id="era0-sargonid-origins"
              open="open"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · Era 0</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Proto-Vulcan Origins &amp; The Sargonid Seeding Hypothesis</h3>
              </summary>
              <div class="chapter-body">
                <h3>Proto-Vulcan Origins &amp; The Sargonid Seeding Hypothesis</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>SPOCK'S COLONIZATION HYPOTHESIS (2268)</h4>
                    <p>
                      Aboard USS Enterprise in 'Return to Tomorrow', Spock notes that half-million-year-old Sargonid survivor colonies could explain certain anomalies in Vulcan prehistory, though later screen canon also grounds Vulcans in native evolutionary and Ancient Humanoid seeding lines ('The Chase').
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>SHARED VULCANOID GENOME</h4>
                    <p>
                      Whether shaped by ancient interstellar progenitors or harsh desert selection under 40 Eridani A, pre-Sundering Vulcans possessed copper-based T-negative/T-positive hemoglobin, high bone density, inner eyelids, and potent latent telepathy.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>HALLRAE &amp; EARLY SKY-WATCHERS</h4>
                    <p>
                      In beta-canon Rihannsu tradition, early Vulcan star-farers and astronomers mapped neighboring systems centuries before the Great Awakening, laying navigational foundations later seized by S'task's exiles.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-TOS: Return to Tomorrow"
                    role="button"
                    tabindex="0"
                    title="Open source TOS: Return to Tomorrow"
                  >
                    TOS: Return to Tomorrow
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-TNG: The Chase"
                    role="button"
                    tabindex="0"
                    title="Open source TNG: The Chase"
                  >
                    TNG: The Chase
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC: Biology"
                    role="button"
                    tabindex="0"
                    title="Open source SC: Biology"
                  >
                    SC: Biology
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC: Rihannsu"
                    role="button"
                    tabindex="0"
                    title="Open source BC: Rihannsu"
                  >
                    BC: Rihannsu
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC: The Romulan Way"
                    role="button"
                    tabindex="0"
                    title="Open source BC: The Romulan Way"
                  >
                    BC: The Romulan Way
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Pre-Sundering history establishes why Romulans never viewed themselves as 'failed Vulcans'—they regard themselves as the unbroken continuation of ancient Vulcan vigor before Surak's ideological Experiment.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-continuity="alpha,beta"
              data-search="0. pre-sundering antiquity old vulcan warrior city-states &amp; the blood-feud era before cthia, old vulcan was governed by rival fortress-citadels, clan blood-oaths, and high-passion martial honor codes.  the passionate civilization screen canon ('balance of terror', 'savage curtain', 'unification') repeatedly confirms that ancient vulcans were fiercely emotional, territorial, and warlike—more volatile even than 20th-century humanity. clan citadels &amp; house lineages beta-canon chronicles describe fortified desert states and high-caste noble houses whose clan banners, birds-of-prey heraldry, and personal honor obligations prefigured the romulan mnhei'sahe code. ritual combat &amp; ancient weapons the lirpa and ahn-woon—later preserved in vulcan kal-if-fee ritual—originated as lethal close-quarters battlefield weapons during the pre-awakening clan wars. when imperial romulans study old vulcan, they see the architectural and martial prototypes of ra'tleihfi and the great houses."
              id="era0-warrior-city-states"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · Era 0</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Old Vulcan Warrior City-States &amp; The Blood-Feud Era</h3>
              </summary>
              <div class="chapter-body">
                <h3>Old Vulcan Warrior City-States &amp; The Blood-Feud Era</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE PASSIONATE CIVILIZATION</h4>
                    <p>
                      Screen canon ('Balance of Terror', 'Savage Curtain', 'Unification') repeatedly confirms that ancient Vulcans were fiercely emotional, territorial, and warlike—more volatile even than 20th-century humanity.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>CLAN CITADELS &amp; HOUSE LINEAGES</h4>
                    <p>
                      Beta-canon chronicles describe fortified desert states and high-caste noble houses whose clan banners, birds-of-prey heraldry, and personal honor obligations prefigured the Romulan mnhei'sahe code.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>RITUAL COMBAT &amp; ANCIENT WEAPONS</h4>
                    <p>
                      The lirpa and ahn-woon—later preserved in Vulcan kal-if-fee ritual—originated as lethal close-quarters battlefield weapons during the pre-Awakening clan wars.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-TOS: Savage Curtain"
                    role="button"
                    tabindex="0"
                    title="Open source TOS: Savage Curtain"
                  >
                    TOS: Savage Curtain
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-ENT: The Forge"
                    role="button"
                    tabindex="0"
                    title="Open source ENT: The Forge"
                  >
                    ENT: The Forge
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC: Rihannsu"
                    role="button"
                    tabindex="0"
                    title="Open source BC: Rihannsu"
                  >
                    BC: Rihannsu
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC: Vulcan's Soul"
                    role="button"
                    tabindex="0"
                    title="Open source BC: Vulcan's Soul"
                  >
                    BC: Vulcan's Soul
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-TOS: Amok Time"
                    role="button"
                    tabindex="0"
                    title="Open source TOS: Amok Time"
                  >
                    TOS: Amok Time
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      When Imperial Romulans study Old Vulcan, they see the architectural and martial prototypes of Ra'tleihfi and the Great Houses.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-continuity="alpha"
              data-search="0. pre-sundering antiquity psionic warfare &amp; the stone of gol the culminating terror of pre-sundering warfare: telepathic resonators capable of turning an adversary's own violent emotions into a lethal weapon.  the stone of gol (psionic resonator) documented in tng 'gambit, part i &amp; ii', the stone of gol was an ancient three-piece psionic superweapon from vulcan's pre-awakening wars that amplified telepathic aggression to kill anyone harboring violent thoughts. existential brinkmanship combined with thermonuclear and magneto-gravitic bombardments that scarred the vulcan forge, psionic warfare brought the species to the edge of mutual extinction by the 4th century ce. why telepathy diverged the trauma of pre-sundering psionic warfare explains why the rihannsu exiles largely abandoned open telepathic communion in favor of mental shielding and compartmentalized zhal makh introspection. in alpha canon, the stone of gol is the most concrete artifact of pre-sundering technology and directly illustrates why surak argued emotion had become an existential threat."
              id="era0-psionic-wars-gol"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · Era 0</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>Psionic Warfare &amp; The Stone of Gol</h3>
              </summary>
              <div class="chapter-body">
                <h3>Psionic Warfare &amp; The Stone of Gol</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE STONE OF GOL (PSIONIC RESONATOR)</h4>
                    <p>
                      Documented in TNG 'Gambit, Part I &amp; II', the Stone of Gol was an ancient three-piece psionic superweapon from Vulcan's pre-Awakening wars that amplified telepathic aggression to kill anyone harboring violent thoughts.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>EXISTENTIAL BRINKMANSHIP</h4>
                    <p>
                      Combined with thermonuclear and magneto-gravitic bombardments that scarred the Vulcan Forge, psionic warfare brought the species to the edge of mutual extinction by the 4th century CE.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>WHY TELEPATHY DIVERGED</h4>
                    <p>
                      The trauma of pre-Sundering psionic warfare explains why the Rihannsu exiles largely abandoned open telepathic communion in favor of mental shielding and compartmentalized Zhal Makh introspection.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-TNG: Gambit, Part II"
                    role="button"
                    tabindex="0"
                    title="Open source TNG: Gambit, Part II"
                  >
                    TNG: Gambit, Part II
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-ENT: Awakening"
                    role="button"
                    tabindex="0"
                    title="Open source ENT: Awakening"
                  >
                    ENT: Awakening
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-TNG: Gambit"
                    role="button"
                    tabindex="0"
                    title="Open source TNG: Gambit"
                  >
                    TNG: Gambit
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC / BC Synthesis"
                    role="button"
                    tabindex="0"
                    title="Open source SC / BC Synthesis"
                  >
                    SC / BC Synthesis
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      In Alpha Canon, the Stone of Gol is the most concrete artifact of Pre-Sundering technology and directly illustrates why Surak argued emotion had become an existential threat.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-continuity="alpha,beta"
              data-search="0. pre-sundering antiquity the eve of awakening: surak's cthia vs. the raptor's wing how a philosophical remedy for planetary annihilation hardened into an irreconcilable split over the soul of the species.  surak &amp; master s'task in diane duane's 'the romulan way', s'task begins as one of surak's closest disciples before concluding that total emotional suppression amputates creativity, passion, and survival instinct in a hostile galaxy. the orion pirate catalyst when off-world slavers raid vulcan orbital facilities and surak's council counsels restraint rather than retaliation, s'task outfits warp-capable hunters, proving to his followers that logic alone cannot defend a people. those who march beneath the raptor's wings adopting the predatory bird-of-prey emblem (later connected to the nocturnal ra'tar of ch'rihan), the dissenters choose voluntary exile over ideological conformity, ending the pre-sundering era. this transition bridges era 0 (pre-sundering antiquity) and era i (the sundering and voyage of exile)."
              id="era0-pre-awakening-schism"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · Era 0</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>The Eve of Awakening: Surak's Cthia vs. The Raptor's Wing</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Eve of Awakening: Surak's Cthia vs. The Raptor's Wing</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>SURAK &amp; MASTER S'TASK</h4>
                    <p>
                      In Diane Duane's 'The Romulan Way', S'task begins as one of Surak's closest disciples before concluding that total emotional suppression amputates creativity, passion, and survival instinct in a hostile galaxy.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE ORION PIRATE CATALYST</h4>
                    <p>
                      When off-world slavers raid Vulcan orbital facilities and Surak's council counsels restraint rather than retaliation, S'task outfits warp-capable hunters, proving to his followers that logic alone cannot defend a people.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THOSE WHO MARCH BENEATH THE RAPTOR'S WINGS</h4>
                    <p>
                      Adopting the predatory bird-of-prey emblem (later connected to the nocturnal Ra'tar of ch'Rihan), the dissenters choose voluntary exile over ideological conformity, ending the Pre-Sundering era.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC: The Romulan Way"
                    role="button"
                    tabindex="0"
                    title="Open source BC: The Romulan Way"
                  >
                    BC: The Romulan Way
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-ENT: Kir'Shara"
                    role="button"
                    tabindex="0"
                    title="Open source ENT: Kir'Shara"
                  >
                    ENT: Kir'Shara
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-ENT: Minefield"
                    role="button"
                    tabindex="0"
                    title="Open source ENT: Minefield"
                  >
                    ENT: Minefield
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PIC: Absolute Candor"
                    role="button"
                    tabindex="0"
                    title="Open source PIC: Absolute Candor"
                  >
                    PIC: Absolute Candor
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      This transition bridges Era 0 (Pre-Sundering Antiquity) and Era I (The Sundering and Voyage of Exile).
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-continuity="moa"
              data-book="Book III"
              data-book-num="3"
              data-search="0. pre-sundering antiquity the ra'tar proto-tablets &amp; pre-sundering blood oaths declassified trilogy dossier on the pre-sundering accountability covenants carried aboard the flagship eyiv s'rea and invoked by ra'tar command in the 2370s. book iii the covenant of accountability (pre-exodus) before lifting off from old vulcan, the twelve founding commanders under s'task swore the first measure of accountability: that no praetor or senate could ever surrender sovereign agency to an unexamined dogma—whether surakian logic or imperial tyranny. relics in the ra'tleihfi archive basalt and obsidian memory-shards from the pre-awakening fortress of gol-vahr were preserved beneath the shiar senate, later decoded by ra'tar node 01 analysts during the post-dominion war reckoning. visible when trilogy mode is active: connects the ancient pre-sundering philosophical compact directly to the central conflict of measures of accountability."
              id="era0-moa-proto-codex"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Measures of Accountability · Book III (MOA)</span><span class="chapter-badges"><span class="badge badge-screen">MOA · Book III</span></span>
                </div>
                <h3>The Ra'tar Proto-Tablets &amp; Pre-Sundering Blood Oaths</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Ra'tar Proto-Tablets &amp; Pre-Sundering Blood Oaths</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE COVENANT OF ACCOUNTABILITY (PRE-EXODUS)</h4>
                    <p>
                      Before lifting off from Old Vulcan, the twelve founding commanders under S'task swore the First Measure of Accountability: that no Praetor or Senate could ever surrender sovereign agency to an unexamined dogma—whether Surakian logic or imperial tyranny.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>RELICS IN THE RA'TLEIHFI ARCHIVE</h4>
                    <p>
                      Basalt and obsidian memory-shards from the pre-Awakening fortress of Gol-Vahr were preserved beneath the Shiar Senate, later decoded by Ra'tar Node 01 analysts during the post-Dominion War reckoning.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Book I Appendix"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Book I Appendix"
                  >
                    MOA: Book I Appendix
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-Ra'tar Vault 00"
                    role="button"
                    tabindex="0"
                    title="Open source Ra'tar Vault 00"
                  >
                    Ra'tar Vault 00
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Ra'tar Node 01"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Ra'tar Node 01"
                  >
                    MOA: Ra'tar Node 01
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Visible when Trilogy Mode is active: connects the ancient Pre-Sundering philosophical compact directly to the central conflict of Measures of Accountability.
                    </p>
                  </div>
                </details>
              </div>
            </details>
          </section>
          <section class="archive-section" data-section="era-i" id="era-i">
            <div class="section-heading">
              <div class="section-kicker">ARCHIVE SECTION</div>
              <h2>I. Pre-Awakening &amp; Sundering</h2>
              <p>
                The ancient Vulcan world, Surak’s transformation, the schism, and the contested story of the migration.
              </p>
            </div>
            <details
              class="chapter"
              data-search="era i before the empire  pre-awakening vulcan • surak’s revolution • the sundering • the journey to romulus and remus  a civilization is more than the stories its rivals tell about it. era i covers the ancient history from which romulan identity emerges. screen canon provides the central fact—romulans are descended from ancient vulcans—but leaves much of the story open. beta canon, particularly diane duane’s rihannsu novels, supplies a much more developed origin narrative."
              id="era1-guide-5"
              open="open"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 5</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>Before the Empire</h3>
              </summary>
              <div class="chapter-body">
                <h3>Before the Empire</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>
                      Pre-Awakening Vulcan • Surak’s revolution • The Sundering • The journey to Romulus and Remus
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>A CIVILIZATION IS MORE THAN THE STORIES ITS RIVALS TELL ABOUT IT.</p>
                  </div>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Era I covers the ancient history from which Romulan identity emerges. Screen canon provides the central fact—Romulans are descended from ancient Vulcans—but leaves much of the story open. Beta canon, particularly Diane Duane’s Rihannsu novels, supplies a much more developed origin narrative.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era i  /  ancient vulcan before the awakening: the old vulcan world a civilization in crisis ancient vulcan society is portrayed as intensely emotional, violent, and prone to recurring warfare. conflict threatens the species’ survival. a colonial past the official franchise primer describes a powerful old vulcan civilization that expanded through colonies and conquest before collapsing into chaos. the great unknown the surviving record is fragmentary. the exact political map, wars, and colonial chain that produced the romulans are not fully defined on screen. screen canon: broad outline the romulan story begins before “romulan” is a name. it begins inside vulcan history. before surak, vulcans were not the disciplined, logic-centered people familiar from the 23rd and 24th centuries. the official startrek.com primer says ancient vulcans were emotional and warlike, practiced colonialism and conquest, and eventually suffered the collapse of their imperial order into chaos. that is the screen-canon basis for the romulan-vulcan relationship. “gambit, part ii” and “the savage curtain” place the time of awakening roughly two millennia in the past, but neither establishes a precise date or a complete narrative of the departure. the important historical caution: the romulan offshoot may have been a dissident group that rejected surak’s reforms, but official commentary also allows for an isolated colony that was forgotten during vulcan’s collapse. [a1; primary episodes tng “gambit, part ii,” tos “the savage curtain”]"
              id="era1-guide-6"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 6</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>Before the Awakening: the old Vulcan world</h3>
              </summary>
              <div class="chapter-body">
                <h3>Before the Awakening: the old Vulcan world</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>A CIVILIZATION IN CRISIS</h4>
                    <p>
                      Ancient Vulcan society is portrayed as intensely emotional, violent, and prone to recurring warfare. Conflict threatens the species’ survival.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>A COLONIAL PAST</h4>
                    <p>
                      The official franchise primer describes a powerful old Vulcan civilization that expanded through colonies and conquest before collapsing into chaos.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE GREAT UNKNOWN</h4>
                    <p>
                      The surviving record is fragmentary. The exact political map, wars, and colonial chain that produced the Romulans are not fully defined on screen.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>SCREEN CANON: BROAD OUTLINE</h4>
                    <p>
                      The Romulan story begins before “Romulan” is a name. It begins inside Vulcan history.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A2"
                    role="button"
                    tabindex="0"
                    title="Open source A2"
                  >
                    A2
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Before Surak, Vulcans were not the disciplined, logic-centered people familiar from the 23rd and 24th centuries. The official StarTrek.com primer says ancient Vulcans were emotional and warlike, practiced colonialism and conquest, and eventually suffered the collapse of their imperial order into chaos. That is the screen-canon basis for the Romulan-Vulcan relationship. “Gambit, Part II” and “The Savage Curtain” place the Time of Awakening roughly two millennia in the past, but neither establishes a precise date or a complete narrative of the departure. The important historical caution: the Romulan offshoot may have been a dissident group that rejected Surak’s reforms, but official commentary also allows for an isolated colony that was forgotten during Vulcan’s collapse. [A1; primary episodes TNG “Gambit, Part II,” TOS “The Savage Curtain”]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era i  /  ancient vulcan the awakening: surak changes the course of vulcan surak’s reformation surak teaches that logic and disciplined control of emotion can end the destructive cycle. the transformation is philosophical, social, and political—not merely a new etiquette. not a universal conversion the reforms are contested. the 22nd-century vulcan high command has distorted or suppressed parts of surak’s teachings, revealed in enterprise’s “the forge,” “awakening,” and “kir’shara.” the romulan divide the romulan identity is associated with the branch of vulcan history that did not become the logic-centered vulcan society. important nuance romulans retain emotion; vulcans manage emotion. that difference is cultural and historical, but centuries of separation also produce biological divergence. surak’s teaching is not “vulcans stop feeling.” it is a civilizational discipline intended to end violence by regulating the destructive expression of emotion. enterprise’s three-part vulcan arc—“the forge,” “awakening,” and “kir’shara”—complicates the official vulcan story by showing that high command politics have manipulated the teachings and persecuted the syrrannites. the katra and the kir’shara restore surak’s original writings and alter the balance of power on vulcan. this history matters because it demonstrates that the logic-centered vulcan identity is itself a historically contested political project. the romulans cannot be understood simply as a people who “never learned logic”; they developed a separate civilization with its own institutions, values, and ways of managing emotion. [a1; ent: “the forge,” “awakening,” “kir’shara”]"
              id="era1-guide-7"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 7</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The Awakening: Surak changes the course of Vulcan</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Awakening: Surak changes the course of Vulcan</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>SURAK’S REFORMATION</h4>
                    <p>
                      Surak teaches that logic and disciplined control of emotion can end the destructive cycle. The transformation is philosophical, social, and political—not merely a new etiquette.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>NOT A UNIVERSAL CONVERSION</h4>
                    <p>
                      The reforms are contested. The 22nd-century Vulcan High Command has distorted or suppressed parts of Surak’s teachings, revealed in Enterprise’s “The Forge,” “Awakening,” and “Kir’Shara.”
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE ROMULAN DIVIDE</h4>
                    <p>
                      The Romulan identity is associated with the branch of Vulcan history that did not become the logic-centered Vulcan society.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>IMPORTANT NUANCE</h4>
                    <p>
                      Romulans retain emotion; Vulcans manage emotion. That difference is cultural and historical, but centuries of separation also produce biological divergence.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A2"
                    role="button"
                    tabindex="0"
                    title="Open source A2"
                  >
                    A2
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Surak’s teaching is not “Vulcans stop feeling.” It is a civilizational discipline intended to end violence by regulating the destructive expression of emotion. Enterprise’s three-part Vulcan arc—“The Forge,” “Awakening,” and “Kir’Shara”—complicates the official Vulcan story by showing that High Command politics have manipulated the teachings and persecuted the Syrrannites. The Katra and the Kir’Shara restore Surak’s original writings and alter the balance of power on Vulcan. This history matters because it demonstrates that the logic-centered Vulcan identity is itself a historically contested political project. The Romulans cannot be understood simply as a people who “never learned logic”; they developed a separate civilization with its own institutions, values, and ways of managing emotion. [A1; ENT: “The Forge,” “Awakening,” “Kir’Shara”]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era i  /  the great schism the sundering: what canon says—and what beta canon adds screen canon  /  the certain core • romulans descend from ancient vulcans.
• the split occurred during vulcan’s violent pre-logic era.
• the exact date, leaders, route, and trigger are uncertain.
• a departing faction is plausible; a lost/isolated colony is also possible. beta canon  /  the developed legend • diane duane’s rihannsu novels center on s’task and his followers.
• they reject surak’s reformation and leave vulcan.
• their journey becomes a founding migration and a deliberate cultural break.
• they adopt rihannsu identity and later settle romulus and remus. do not collapse these two accounts “sundering” is a useful label for the schism; the full s’task narrative is expanded fiction, not a complete on-screen history. the franchise’s official 2022 primer says the exact circumstances of the romulan split are unclear. it offers two possibilities: a warlike faction may have rejected peace and left, or the romulans may have been an outlying vulcan colony abandoned during the chaos. the licensed rihannsu novels by diane duane choose and develop the dissident-exodus model. in those books, s’task becomes a central founding figure, and the emigrants define themselves in opposition to the surakian reformers. this is one of the most influential beta-canon accounts, but it should not be presented as a definitive prime timeline answer. different beta continuities add their own details. the on-screen enterprise episode “kir’shara” establishes that a romulan agent knows of a unification movement in the 22nd century, showing that the shared past and the possibility of reunion remain politically live even before starfleet understands their common ancestry. [a1; b1; b5]"
              id="era1-guide-8"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 8</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>The Sundering: what canon says—and what beta canon adds</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Sundering: what canon says—and what beta canon adds</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>SCREEN CANON  /  THE CERTAIN CORE</h4>
                    <ul>
                      <li>Romulans descend from ancient Vulcans.</li>
                      <li>The split occurred during Vulcan’s violent pre-logic era.</li>
                      <li>The exact date, leaders, route, and trigger are uncertain.</li>
                      <li>A departing faction is plausible; a lost/isolated colony is also possible.</li>
                    </ul>
                  </div>
                  <div class="fact-card">
                    <h4>BETA CANON  /  THE DEVELOPED LEGEND</h4>
                    <ul>
                      <li>Diane Duane’s Rihannsu novels center on S’Task and his followers.</li>
                      <li>They reject Surak’s reformation and leave Vulcan.</li>
                      <li>Their journey becomes a founding migration and a deliberate cultural break.</li>
                      <li>They adopt Rihannsu identity and later settle Romulus and Remus.</li>
                    </ul>
                  </div>
                  <div class="fact-card">
                    <h4>DO NOT COLLAPSE THESE TWO ACCOUNTS</h4>
                    <p>
                      “Sundering” is a useful label for the schism; the full S’Task narrative is expanded fiction, not a complete on-screen history.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B5"
                    role="button"
                    tabindex="0"
                    title="Open source B5"
                  >
                    B5
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The franchise’s official 2022 primer says the exact circumstances of the Romulan split are unclear. It offers two possibilities: a warlike faction may have rejected peace and left, or the Romulans may have been an outlying Vulcan colony abandoned during the chaos. The licensed Rihannsu novels by Diane Duane choose and develop the dissident-exodus model. In those books, S’Task becomes a central founding figure, and the emigrants define themselves in opposition to the Surakian reformers. This is one of the most influential beta-canon accounts, but it should not be presented as a definitive Prime Timeline answer. Different beta continuities add their own details. The on-screen Enterprise episode “Kir’Shara” establishes that a Romulan agent knows of a unification movement in the 22nd century, showing that the shared past and the possibility of reunion remain politically live even before Starfleet understands their common ancestry. [A1; B1; B5]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era i  /  settlement the migration: two worlds become the center of a new people  romulus  remus romulus the habitable political and cultural center of the empire. later screen stories treat it as the homeworld lost in the 2387 supernova. remus a harsh, tidally locked world associated with mining and the reman population, who are exploited by the dominant romulans. the settlement record screen canon confirms the sister worlds and their unequal histories. the migration route, early settlement sequence, and first interstellar colonies are largely beta-canon territory. romulus and remus are sibling worlds in the same system. startrek.com’s official romulans-and-remans primer describes romulus as habitable and remus as an exceptionally harsh world, with extreme temperatures on the day and night sides. it describes the remans as a people forced by the dominant romulans into brutal mining conditions. screen canon does not fully tell us when or how romulans first settled either world, nor does it explain reman origins in detail. the rihannsu books provide an expanded migration story and the names ch’rihan and ch’havran. those names, like the detailed founding legend, should be tagged beta canon. a common error is to call remans “romulans from remus”; nemesis depicts them as a distinct people subjected to romulan domination. [a4; b1]"
              id="era1-guide-9"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 9</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>The migration: two worlds become the center of a new people</h3>
              </summary>
              <div class="chapter-body">
                <h3>The migration: two worlds become the center of a new people</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>ROMULUS</p>
                  </div>
                  <div class="fact-card">
                    <p>REMUS</p>
                  </div>
                  <div class="fact-card">
                    <h4>ROMULUS</h4>
                    <p>
                      The habitable political and cultural center of the Empire. Later screen stories treat it as the homeworld lost in the 2387 supernova.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>REMUS</h4>
                    <p>
                      A harsh, tidally locked world associated with mining and the Reman population, who are exploited by the dominant Romulans.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE SETTLEMENT RECORD</h4>
                    <p>
                      Screen canon confirms the sister worlds and their unequal histories. The migration route, early settlement sequence, and first interstellar colonies are largely beta-canon territory.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A4"
                    role="button"
                    tabindex="0"
                    title="Open source A4"
                  >
                    A4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Romulus and Remus are sibling worlds in the same system. StarTrek.com’s official Romulans-and-Remans primer describes Romulus as habitable and Remus as an exceptionally harsh world, with extreme temperatures on the day and night sides. It describes the Remans as a people forced by the dominant Romulans into brutal mining conditions. Screen canon does not fully tell us when or how Romulans first settled either world, nor does it explain Reman origins in detail. The Rihannsu books provide an expanded migration story and the names ch’Rihan and ch’Havran. Those names, like the detailed founding legend, should be tagged beta canon. A common error is to call Remans “Romulans from Remus”; Nemesis depicts them as a distinct people subjected to Romulan domination. [A4; B1]
                    </p>
                  </div>
                </details>
              </div>
            </details>
          </section>
          <section class="archive-section" data-section="era-ii" id="era-ii">
            <div class="section-heading">
              <div class="section-kicker">ARCHIVE SECTION</div>
              <h2>II. The Shiar ih’Saeihr</h2>
              <p>
                A civilization of houses and institutions, strategic statecraft, military power, and a long frontier with Earth and the Federation.
              </p>
            </div>
            <details
              class="chapter"
              data-search="era ii the romulan star empire  imperial expansion • identity and culture • senate and tal shiar • the fleet • the earth–romulan war • the long cold frontier  a civilization is more than the stories its rivals tell about it. era ii follows the civilization after its ancient split, from settlement and expansion to the 2311 tomed incident. screen canon establishes a formidable empire and several of its institutions; beta canon supplies more detail about its founding government, social structure, and language."
              id="era2-guide-10"
              open="open"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 10</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The Shiar ih’Saeihr</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Shiar ih’Saeihr</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>
                      Imperial expansion • Identity and culture • Senate and Tal Shiar • The fleet • The Earth–Romulan War • The long cold frontier
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>A CIVILIZATION IS MORE THAN THE STORIES ITS RIVALS TELL ABOUT IT.</p>
                  </div>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Era II follows the civilization after its ancient split, from settlement and expansion to the 2311 Tomed Incident. Screen canon establishes a formidable Empire and several of its institutions; beta canon supplies more detail about its founding government, social structure, and language.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  state formation from settlement to star empire early polities the rihannsu novels describe competing settlements and city-state traditions on the homeworld. this detailed progression is beta canon, not a screen chronology. confederation → empire expanded fiction describes a confederation that eventually becomes the romulan star empire as colonies and subject peoples accumulate. the imperial project the screen-era empire is a major interstellar state with a senate, a praetor, a fleet, strategic intelligence, colonies, and subject populations. a caution about dates no on-screen founding date for the romulan star empire is established. detailed beta timelines differ, so “the empire was founded in year x” is not a safe canon claim. the romulan star empire is a major power by the 22nd century, with territory, military assets, and the ability to operate clandestine schemes across the quadrant. the early route from city-states to confederation and then empire is developed in beta sources, especially diane duane’s rihannsu books and some roleplaying materials. the screen record does not supply a clean founding chronology or a complete list of early imperial wars. the best way to write this history is as a distinction between (a) what the later empire demonstrably is and (b) a beta-canon narrative of how it became that. the official series does establish romulan expansionism and sophisticated manipulation by the 22nd century through enterprise’s drone-ship plot, but it does not narrate the empire’s institutional birth. [a1; ent: “babel one,” “united,” “the aenar”; b1]"
              id="era2-guide-11"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 11</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>From settlement to Star Empire</h3>
              </summary>
              <div class="chapter-body">
                <h3>From settlement to Star Empire</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>EARLY POLITIES</h4>
                    <p>
                      The Rihannsu novels describe competing settlements and city-state traditions on the homeworld. This detailed progression is beta canon, not a screen chronology.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>CONFEDERATION → EMPIRE</h4>
                    <p>
                      Expanded fiction describes a confederation that eventually becomes the Shiar ih’Saeihr as colonies and subject peoples accumulate.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE IMPERIAL PROJECT</h4>
                    <p>
                      The screen-era Empire is a major interstellar state with a Senate, a Praetor, a fleet, strategic intelligence, colonies, and subject populations.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>A CAUTION ABOUT DATES</h4>
                    <p>
                      No on-screen founding date for the Shiar ih’Saeihr is established. Detailed beta timelines differ, so “the Empire was founded in year X” is not a safe canon claim.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Shiar ih’Saeihr is a major power by the 22nd century, with territory, military assets, and the ability to operate clandestine schemes across the quadrant. The early route from city-states to confederation and then Empire is developed in beta sources, especially Diane Duane’s Rihannsu books and some roleplaying materials. The screen record does not supply a clean founding chronology or a complete list of early imperial wars. The best way to write this history is as a distinction between (a) what the later Empire demonstrably is and (b) a beta-canon narrative of how it became that. The official series does establish Romulan expansionism and sophisticated manipulation by the 22nd century through Enterprise’s drone-ship plot, but it does not narrate the Empire’s institutional birth. [A1; ENT: “Babel One,” “United,” “The Aenar”; B1]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  biology &amp; appearance the people: shared vulcan ancestry, distinct evolution vulcanoid features pointed ears, upswept eyebrows, and green copper-based blood are shared visual/biological markers with vulcans. forehead variation tng-era romulans often have a pronounced v-shaped ridge. picard shows both ridged “northerners” and smooth-foreheaded romulans. not clones of vulcans the official primer stresses that centuries of separation produced biological differences as well as cultural divergence. production note picard showrunner michael chabon explained the ridge difference as regional ancestry: ridges common in northern romulans, smooth foreheads among southern romulans. treat this as creator commentary, not a universal in-universe genetics textbook. romulans and vulcans are closely related humanoid species. on screen they share pointed ears and the distinctive green blood associated with vulcan anatomy; tos originally depicted romulans with smooth foreheads, while tng introduced a v-shaped cranial ridge. star trek: picard intentionally shows both looks. in a march 2020 fan q&amp;a, showrunner michael chabon explained the ridge as a regional trait: northern romulans have the prominent ridge; southern romulans have smooth foreheads. this is an explanation from the showrunner rather than a line of dialogue, so it is helpful production context. the official startrek.com primer adds that the separation is old enough for genetic differences to have accumulated. [a1; a4; pr1]"
              id="era2-guide-12"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 12</span><span class="chapter-badges"><span class="badge badge-research">Production research</span></span>
                </div>
                <h3>The people: shared Vulcan ancestry, distinct evolution</h3>
              </summary>
              <div class="chapter-body">
                <h3>The people: shared Vulcan ancestry, distinct evolution</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>VULCANOID FEATURES</h4>
                    <p>
                      Pointed ears, upswept eyebrows, and green copper-based blood are shared visual/biological markers with Vulcans.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>FOREHEAD VARIATION</h4>
                    <p>
                      TNG-era Romulans often have a pronounced V-shaped ridge. Picard shows both ridged “Northerners” and smooth-foreheaded Romulans.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>NOT CLONES OF VULCANS</h4>
                    <p>
                      The official primer stresses that centuries of separation produced biological differences as well as cultural divergence.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>PRODUCTION NOTE</h4>
                    <p>
                      Picard showrunner Michael Chabon explained the ridge difference as regional ancestry: ridges common in northern Romulans, smooth foreheads among southern Romulans. Treat this as creator commentary, not a universal in-universe genetics textbook.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A4"
                    role="button"
                    tabindex="0"
                    title="Open source A4"
                  >
                    A4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR1"
                    role="button"
                    tabindex="0"
                    title="Open source PR1"
                  >
                    PR1
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Romulans and Vulcans are closely related humanoid species. On screen they share pointed ears and the distinctive green blood associated with Vulcan anatomy; TOS originally depicted Romulans with smooth foreheads, while TNG introduced a V-shaped cranial ridge. Star Trek: Picard intentionally shows both looks. In a March 2020 fan Q&amp;A, showrunner Michael Chabon explained the ridge as a regional trait: northern Romulans have the prominent ridge; southern Romulans have smooth foreheads. This is an explanation from the showrunner rather than a line of dialogue, so it is helpful production context. The official StarTrek.com primer adds that the separation is old enough for genetic differences to have accumulated. [A1; A4; PR1]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  culture cultural character: secrecy is a strategy, not a species gene guardedness the empire’s institutions reward discretion and information control. suspicion of outsiders is visible in both state behavior and the refugee community on vashti. strategic patience “balance of terror” depicts a commander who is cunning, thoughtful, war-weary, and acutely aware of the cost of conflict. political pragmatism romulan leaders may pursue expansion, deterrence, subterfuge, or accommodation depending on circumstance—not one unchanging doctrine.  do not confuse the empire’s security culture with the inner life of every romulan. star trek has often used the romulans as a foil for the federation: secretive, militarized, strategic, and suspicious. but the best screen portrayals resist a flat villain template. in “balance of terror,” the romulan commander is an accomplished tactician who recognizes kirk as a worthy counterpart and regrets the war he is helping to reignite. in “the defector,” admiral jarok sacrifices his position and family ties to warn the federation. in “in the pale moonlight,” the romulan senator vreenak becomes the unwitting center of a federation deception that exposes starfleet’s own moral compromises. in picard, vashti’s distrust is intensified by the federation’s broken promise to aid the evacuation. these portrayals support a culture shaped by strategic caution and long memory, but not an assumption that every romulan behaves identically. [a5, a9]"
              id="era2-guide-13"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 13</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>Cultural character: secrecy is a strategy, not a species gene</h3>
              </summary>
              <div class="chapter-body">
                <h3>Cultural character: secrecy is a strategy, not a species gene</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>GUARDEDNESS</h4>
                    <p>
                      The Empire’s institutions reward discretion and information control. Suspicion of outsiders is visible in both state behavior and the refugee community on Vashti.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>STRATEGIC PATIENCE</h4>
                    <p>
                      “Balance of Terror” depicts a commander who is cunning, thoughtful, war-weary, and acutely aware of the cost of conflict.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>POLITICAL PRAGMATISM</h4>
                    <p>
                      Romulan leaders may pursue expansion, deterrence, subterfuge, or accommodation depending on circumstance—not one unchanging doctrine.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>Do not confuse the Empire’s security culture with the inner life of every Romulan.</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Star Trek has often used the Romulans as a foil for the Federation: secretive, militarized, strategic, and suspicious. But the best screen portrayals resist a flat villain template. In “Balance of Terror,” the Romulan Commander is an accomplished tactician who recognizes Kirk as a worthy counterpart and regrets the war he is helping to reignite. In “The Defector,” Admiral Jarok sacrifices his position and family ties to warn the Federation. In “In the Pale Moonlight,” the Romulan senator Vreenak becomes the unwitting center of a Federation deception that exposes Starfleet’s own moral compromises. In Picard, Vashti’s distrust is intensified by the Federation’s broken promise to aid the evacuation. These portrayals support a culture shaped by strategic caution and long memory, but not an assumption that every Romulan behaves identically. [A5, A9]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  cultural ethics honor, reputation, and the famous “ruling passion” screen canon there is no fully defined, universal romulan honor code on screen. individual romulans display fierce duty, pride, reputation, loyalty, and personal conscience—but these are dramatized, not codified as one doctrine. beta canon: mnhei’sahe diane duane’s novels develop mnhei’sahe, often translated as “the ruling passion”: an ethic of honor, face, reciprocal obligation, and relationship. it can demand courtesy, sacrifice, or vengeance depending on the balance of obligations. how to use it a powerful interpretive lens for rihannsu fiction—never a universal screen-canon rule that every romulan must obey. the word mnhei’sahe is one of the most influential pieces of romulan worldbuilding, but it comes from diane duane’s licensed rihannsu novels, not a canonical screen lexicon. it is often translated as “the ruling passion,” but that phrase is only a starting point. in the novels, it governs honor, face, social reciprocity, and obligation; it can produce generosity, restraint, risk, or retribution. the screen stories show behavior that can be read through a similar lens: the romulan commander’s personal regard for kirk, jarok’s sense of duty, donatra’s refusal to support a weapon of mass murder, and the reverence for state reputation. but the screen canon never establishes mnhei’sahe as a universal law. use it as an expanded-fiction framework rather than an official species-wide psychological rule. [b1; a5]"
              id="era2-guide-14"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 14</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Honor, reputation, and the famous “Ruling Passion”</h3>
              </summary>
              <div class="chapter-body">
                <h3>Honor, reputation, and the famous “Ruling Passion”</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>SCREEN CANON</h4>
                    <p>
                      There is no fully defined, universal Romulan honor code on screen. Individual Romulans display fierce duty, pride, reputation, loyalty, and personal conscience—but these are dramatized, not codified as one doctrine.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>BETA CANON: MNHEI’SAHE</h4>
                    <p>
                      Diane Duane’s novels develop mnhei’sahe, often translated as “the Ruling Passion”: an ethic of honor, face, reciprocal obligation, and relationship. It can demand courtesy, sacrifice, or vengeance depending on the balance of obligations.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>HOW TO USE IT</h4>
                    <p>
                      A powerful interpretive lens for Rihannsu fiction—never a universal screen-canon rule that every Romulan must obey.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The word mnhei’sahe is one of the most influential pieces of Romulan worldbuilding, but it comes from Diane Duane’s licensed Rihannsu novels, not a canonical screen lexicon. It is often translated as “the Ruling Passion,” but that phrase is only a starting point. In the novels, it governs honor, face, social reciprocity, and obligation; it can produce generosity, restraint, risk, or retribution. The screen stories show behavior that can be read through a similar lens: the Romulan Commander’s personal regard for Kirk, Jarok’s sense of duty, Donatra’s refusal to support a weapon of mass murder, and the reverence for state reputation. But the screen canon never establishes mnhei’sahe as a universal law. Use it as an expanded-fiction framework rather than an official species-wide psychological rule. [B1; A5]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  social structure family, class, gender, and the empire’s subject peoples family &amp; loyalty families matter in screen stories; the tal shiar can use relatives as leverage. beta fiction adds houses, clans, lineage, and formal kinship language. gender &amp; authority women hold senior command and political roles across tos, tng, ds9, nemesis, and picard. late-24th-century uniforms are largely gender-neutral in silhouette. the reman question remans are a distinct people forced into mining labor and later used as shock troops. their exploitation is one of the empire’s clearest internal injustices. do not overstate the caste system screen canon shows an imperial hierarchy and systematic reman oppression, but does not provide a complete legal caste code or universal class ladder for every romulan citizen. family and loyalty are recurring features of romulan politics. in “face of the enemy,” the tal shiar’s terror extends to the families of officers who resist it. admiral jarok’s family remains a powerful emotional cost in “the defector.” picard gives us a civilian romulan community on vashti, with elders, children, and the qowat milat. licensed rihannsu fiction develops a much richer house/clan system and distinctive naming practices; those details should be marked beta canon. the screen record also repeatedly places women in authority: the unnamed commander in tos “the enterprise incident,” taris, sela, toreth, donatra, tal shiar operatives, and leaders in picard. a startrek.com fashion article reads the tng-era uniform design as gender-neutral and visually empowering, but that is an interpretation of costume design, not a formal constitutional guarantee of gender equality. reman oppression is not a speculative detail: nemesis and the official startrek.com primer establish exploitation in the mines. [a4; a6; pr2; b1]"
              id="era2-guide-15"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 15</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>Family, class, gender, and the Empire’s subject peoples</h3>
              </summary>
              <div class="chapter-body">
                <h3>Family, class, gender, and the Empire’s subject peoples</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>FAMILY &amp; LOYALTY</h4>
                    <p>
                      Families matter in screen stories; the Tal Shiar can use relatives as leverage. Beta fiction adds houses, clans, lineage, and formal kinship language.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>GENDER &amp; AUTHORITY</h4>
                    <p>
                      Women hold senior command and political roles across TOS, TNG, DS9, Nemesis, and Picard. Late-24th-century uniforms are largely gender-neutral in silhouette.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE REMAN QUESTION</h4>
                    <p>
                      Remans are a distinct people forced into mining labor and later used as shock troops. Their exploitation is one of the Empire’s clearest internal injustices.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>DO NOT OVERSTATE THE CASTE SYSTEM</h4>
                    <p>
                      Screen canon shows an imperial hierarchy and systematic Reman oppression, but does not provide a complete legal caste code or universal class ladder for every Romulan citizen.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A4"
                    role="button"
                    tabindex="0"
                    title="Open source A4"
                  >
                    A4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR2"
                    role="button"
                    tabindex="0"
                    title="Open source PR2"
                  >
                    PR2
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Family and loyalty are recurring features of Romulan politics. In “Face of the Enemy,” the Tal Shiar’s terror extends to the families of officers who resist it. Admiral Jarok’s family remains a powerful emotional cost in “The Defector.” Picard gives us a civilian Romulan community on Vashti, with elders, children, and the Qowat Milat. Licensed Rihannsu fiction develops a much richer house/clan system and distinctive naming practices; those details should be marked beta canon. The screen record also repeatedly places women in authority: the unnamed Commander in TOS “The Enterprise Incident,” Taris, Sela, Toreth, Donatra, Tal Shiar operatives, and leaders in Picard. A StarTrek.com fashion article reads the TNG-era uniform design as gender-neutral and visually empowering, but that is an interpretation of costume design, not a formal constitutional guarantee of gender equality. Reman oppression is not a speculative detail: Nemesis and the official StarTrek.com primer establish exploitation in the mines. [A4; A6; PR2; B1]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  language language: one screen phrase, several expanded traditions on-screen fixed point jolan tru — a formal romulan greeting translated by startrek.com as “may your day be filled with peace.” heard in tng “unification” and picard. duane’s rihannsu the rihannsu novels invent a substantial romulan language tradition: rihannsu for the people, rihan for the language, and terms such as mnhei’sahe. licensed beta canon. other materials rom’lesta appears in an older fasa roleplaying sourcebook; fan communities further expanded rihan. neither is a complete official screen-canon language. language reality check romulan has no franchise-standard, officially published grammar comparable to klingon. treat every phrase by provenance: screen, novel, rpg, or fan expansion. romulan language is a good example of why source labels matter. the phrase “jolan tru” is heard on screen and is therefore a secure anchor; startrek.com’s alien-greetings guide translates it as “may your day be filled with peace.” the rihannsu language developed by diane duane is a substantial licensed-fiction invention and later fan expansions have turned it into an even larger constructed language. the self-designation rihannsu, the language name rihan, and terms such as mnhei’sahe belong to that tradition. the older fasa roleplaying sourcebook used rom’lesta as its rendering of romulan, but that is a separate gaming continuity, not the same as duane’s rihan. the franchise has not released a single canonical romulan grammar or lexicon. it is therefore safest to keep vocabulary tagged by source. [a11; pr3; b1]"
              id="era2-guide-16"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 16</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Language: one screen phrase, several expanded traditions</h3>
              </summary>
              <div class="chapter-body">
                <h3>Language: one screen phrase, several expanded traditions</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>ON-SCREEN FIXED POINT</h4>
                    <p>
                      Jolan tru — a formal Romulan greeting translated by StarTrek.com as “May your day be filled with peace.” Heard in TNG “Unification” and Picard.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>DUANE’S RIHANNSU</h4>
                    <p>
                      The Rihannsu novels invent a substantial Romulan language tradition: Rihannsu for the people, Rihan for the language, and terms such as mnhei’sahe. Licensed beta canon.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>OTHER MATERIALS</h4>
                    <p>
                      Rom’lesta appears in an older FASA roleplaying sourcebook; fan communities further expanded Rihan. Neither is a complete official screen-canon language.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>LANGUAGE REALITY CHECK</h4>
                    <p>
                      Romulan has no franchise-standard, officially published grammar comparable to Klingon. Treat every phrase by provenance: screen, novel, RPG, or fan expansion.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A11"
                    role="button"
                    tabindex="0"
                    title="Open source A11"
                  >
                    A11
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR3"
                    role="button"
                    tabindex="0"
                    title="Open source PR3"
                  >
                    PR3
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Romulan language is a good example of why source labels matter. The phrase “Jolan tru” is heard on screen and is therefore a secure anchor; StarTrek.com’s alien-greetings guide translates it as “May your day be filled with peace.” The Rihannsu language developed by Diane Duane is a substantial licensed-fiction invention and later fan expansions have turned it into an even larger constructed language. The self-designation Rihannsu, the language name Rihan, and terms such as mnhei’sahe belong to that tradition. The older FASA roleplaying sourcebook used Rom’lesta as its rendering of Romulan, but that is a separate gaming continuity, not the same as Duane’s Rihan. The franchise has not released a single canonical Romulan grammar or lexicon. It is therefore safest to keep vocabulary tagged by source. [A11; PR3; B1]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  symbols writing, heraldry, and the bird-of-prey motif  schematic motif screen symbols a predatory bird emblem becomes the familiar imperial mark; the paired globes are commonly interpreted as romulus and remus. versions and colors vary across productions. script romulan writing appears as angular glyphs on screen, but the franchise has not standardized a readable, official alphabet. kzhad, created by designer monte thrasher around 1988, is a production-era visual alphabet—not a complete canonical language system. raptor symbolism bird-of-prey imagery recurs in starship names and imperial insignia. expanded fiction makes “the raptor’s wing” central to the founding myth; do not assume every part of that mythology is on-screen canon. the familiar tng-era romulan insignia is a stylized predatory bird associated with two globes, commonly interpreted as romulus and remus. the emblem’s design and colors changed across productions. ex astris scientia documents the variations and notes that the tng-style bird was designed by monte thrasher. the romulan writing seen in tng, ds9, and later productions is visually angular, but it has not been turned into a franchise-sanctioned, fully readable writing system. omniglot explains that the “kzhad” alphabet was created by monte thrasher around 1988 and that he also designed the imperial insignia; treat it as a production-era auxiliary script, not a complete standardized language or grammar. the visual on this slide is deliberately a schematic motif, not a replica of any official emblem. [pr3, pr4]"
              id="era2-guide-17"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 17</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span><span class="badge badge-research">Production research</span></span>
                </div>
                <h3>Writing, heraldry, and the bird-of-prey motif</h3>
              </summary>
              <div class="chapter-body">
                <h3>Writing, heraldry, and the bird-of-prey motif</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>SCHEMATIC MOTIF</p>
                  </div>
                  <div class="fact-card">
                    <h4>SCREEN SYMBOLS</h4>
                    <p>
                      A predatory bird emblem becomes the familiar imperial mark; the paired globes are commonly interpreted as Romulus and Remus. Versions and colors vary across productions.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>SCRIPT</h4>
                    <p>
                      Romulan writing appears as angular glyphs on screen, but the franchise has not standardized a readable, official alphabet. Kzhad, created by designer Monte Thrasher around 1988, is a production-era visual alphabet—not a complete canonical language system.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>RAPTOR SYMBOLISM</h4>
                    <p>
                      Bird-of-prey imagery recurs in starship names and imperial insignia. Expanded fiction makes “the Raptor’s Wing” central to the founding myth; do not assume every part of that mythology is on-screen canon.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-PR3"
                    role="button"
                    tabindex="0"
                    title="Open source PR3"
                  >
                    PR3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR4"
                    role="button"
                    tabindex="0"
                    title="Open source PR4"
                  >
                    PR4
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The familiar TNG-era Romulan insignia is a stylized predatory bird associated with two globes, commonly interpreted as Romulus and Remus. The emblem’s design and colors changed across productions. Ex Astris Scientia documents the variations and notes that the TNG-style bird was designed by Monte Thrasher. The Romulan writing seen in TNG, DS9, and later productions is visually angular, but it has not been turned into a franchise-sanctioned, fully readable writing system. Omniglot explains that the “Kzhad” alphabet was created by Monte Thrasher around 1988 and that he also designed the imperial insignia; treat it as a production-era auxiliary script, not a complete standardized language or grammar. The visual on this slide is deliberately a schematic motif, not a replica of any official emblem. [PR3, PR4]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  worldview faith, ritual, and philosophy: where the record goes quiet screen canon is sparse the shows do not establish one universal romulan religion, pantheon, or afterlife system. avoid filling the silence with sourcebook inventions. the logic taboo romulans who embrace vulcan-style logic and reunification can be treated as dissidents or enemies of the state. the political meaning of surak differs sharply between the cultures. picard’s additions the qowat milat’s absolute candor, sword discipline, and zhal makh meditation add visible ritual and philosophical diversity to romulan society.  there is no single “romulan faith” established by the screen record. this is an area where a comprehensive guide should be honest about what is not known. the screen canon does not give the romulans a single, clearly defined official religion, pantheon, or universal theology. some licensed roleplaying and novel sources introduce specific gods, element worship, ancestor practices, and afterlife geography, but these are not safe to generalize. the most important canonical tension is philosophical: the romulan break from vulcan history is associated with rejection of the surakian turn to logic, while the later unification movement embraces it. picard adds the qowat milat, a female order of warrior nuns defined by absolute candor, and the romulan meditative practice zhal makh. these are genuine screen-canon cultural practices, but they do not prove that every romulan belongs to a religious order. [a1; a9; b1]"
              id="era2-guide-18"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 18</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>Faith, ritual, and philosophy: where the record goes quiet</h3>
              </summary>
              <div class="chapter-body">
                <h3>Faith, ritual, and philosophy: where the record goes quiet</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>SCREEN CANON IS SPARSE</h4>
                    <p>
                      The shows do not establish one universal Romulan religion, pantheon, or afterlife system. Avoid filling the silence with sourcebook inventions.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE LOGIC TABOO</h4>
                    <p>
                      Romulans who embrace Vulcan-style logic and reunification can be treated as dissidents or enemies of the state. The political meaning of Surak differs sharply between the cultures.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>PICARD’S ADDITIONS</h4>
                    <p>
                      The Qowat Milat’s absolute candor, sword discipline, and zhal makh meditation add visible ritual and philosophical diversity to Romulan society.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>There is no single “Romulan faith” established by the screen record.</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A9"
                    role="button"
                    tabindex="0"
                    title="Open source A9"
                  >
                    A9
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      This is an area where a comprehensive guide should be honest about what is not known. The screen canon does not give the Romulans a single, clearly defined official religion, pantheon, or universal theology. Some licensed roleplaying and novel sources introduce specific gods, element worship, ancestor practices, and afterlife geography, but these are not safe to generalize. The most important canonical tension is philosophical: the Romulan break from Vulcan history is associated with rejection of the Surakian turn to logic, while the later unification movement embraces it. Picard adds the Qowat Milat, a female order of warrior nuns defined by absolute candor, and the Romulan meditative practice zhal makh. These are genuine screen-canon cultural practices, but they do not prove that every Romulan belongs to a religious order. [A1; A9; B1]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  material culture dress, architecture, and the visual language of authority uniforms late-24th-century romulan uniforms are severe, structured, and often gender-neutral in silhouette. the prominent shoulders project rank and command. civic spaces the senate is monumental and ceremonial; picard’s romulan settlements show more varied civilian architecture, dress, and everyday life. color &amp; form green, charcoal, bronze, hard angles, feather-like motifs, and geometric ornament recur across ships, uniforms, and symbols. what we can’t claim the screen record gives strong visual clues but only fragments of domestic life, cuisine, music, schooling, and regional architecture. those require clearly tagged expanded-fiction research. romulan visual design communicates state authority. tos gives the first recognizable military costume; tng standardizes the severe gray tunic, strong shoulder line, and concise silhouette. the picard series preserves the shoulder motif while introducing a more varied range of civilian and sect-specific dress. startrek.com’s 2024 fashion article describes the shoulder pads as a visual symbol of strength and authority and reads the largely gender-neutral tng-era clothing as an expression of women’s power in romulan institutions. the article is production/costume analysis, not proof of a written equality statute. the monumental senate architecture and starship interiors contrast with the settlement life on vashti and the qowat milat’s robes and practice spaces. the visual record is rich; everyday social anthropology remains incomplete. [a9; a12; pr2]"
              id="era2-guide-19"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 19</span><span class="chapter-badges"><span class="badge badge-research">Production research</span></span>
                </div>
                <h3>Dress, architecture, and the visual language of authority</h3>
              </summary>
              <div class="chapter-body">
                <h3>Dress, architecture, and the visual language of authority</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>UNIFORMS</h4>
                    <p>
                      Late-24th-century Romulan uniforms are severe, structured, and often gender-neutral in silhouette. The prominent shoulders project rank and command.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>CIVIC SPACES</h4>
                    <p>
                      The Senate is monumental and ceremonial; Picard’s Romulan settlements show more varied civilian architecture, dress, and everyday life.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>COLOR &amp; FORM</h4>
                    <p>
                      Green, charcoal, bronze, hard angles, feather-like motifs, and geometric ornament recur across ships, uniforms, and symbols.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>WHAT WE CAN’T CLAIM</h4>
                    <p>
                      The screen record gives strong visual clues but only fragments of domestic life, cuisine, music, schooling, and regional architecture. Those require clearly tagged expanded-fiction research.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A12"
                    role="button"
                    tabindex="0"
                    title="Open source A12"
                  >
                    A12
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A9"
                    role="button"
                    tabindex="0"
                    title="Open source A9"
                  >
                    A9
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR2"
                    role="button"
                    tabindex="0"
                    title="Open source PR2"
                  >
                    PR2
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Romulan visual design communicates state authority. TOS gives the first recognizable military costume; TNG standardizes the severe gray tunic, strong shoulder line, and concise silhouette. The Picard series preserves the shoulder motif while introducing a more varied range of civilian and sect-specific dress. StarTrek.com’s 2024 fashion article describes the shoulder pads as a visual symbol of strength and authority and reads the largely gender-neutral TNG-era clothing as an expression of women’s power in Romulan institutions. The article is production/costume analysis, not proof of a written equality statute. The monumental Senate architecture and starship interiors contrast with the settlement life on Vashti and the Qowat Milat’s robes and practice spaces. The visual record is rich; everyday social anthropology remains incomplete. [A9; A12; PR2]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  government the imperial state: senate, praetor, and the executive circle senate legislative and political center praetor senior executive; exact constitutional role is not fully mapped proconsul senior governmental office continuing committee a high-level state body appears in ds9. the 2375 episode “inter arma enim silent leges” says it confirms the praetor’s appointment. its exact membership and constitutional powers remain only partly described. power in practice the senate, praetor, fleet commanders, and tal shiar can each shape policy. the screen stories show a highly centralized state, but also factional rivalry and covert influence. the romulan star empire has a senate, praetor, and proconsul in screen canon. the senate is the center of state power; the praetor is the senior executive title. “unification i” introduces proconsul neral and senator pardek; nemesis features praetor hiren and then shinzon. ds9’s “inter arma enim silent leges” refers to the continuing committee and says it confirmed neral’s accession to the praetorship. the episode reveals that the committee is a meaningful institutional body, but it does not provide a complete constitution or an exhaustive description of its jurisdiction. it is safer to call it a high-level governing/executive committee than to claim it is exactly a cabinet or a second senate. romulan politics are not a simple military dictatorship: senate politics, civilian authority, military command, and intelligence influence overlap. [a5, a6; ds9 “inter arma enim silent leges”; tng “unification” and “the defector”; nemesis]"
              id="era2-guide-20"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 20</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>The imperial state: Senate, Praetor, and the executive circle</h3>
              </summary>
              <div class="chapter-body">
                <h3>The imperial state: Senate, Praetor, and the executive circle</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>SENATE</h4>
                    <p>Legislative and political center</p>
                  </div>
                  <div class="fact-card">
                    <h4>PRAETOR</h4>
                    <p>Senior executive; exact constitutional role is not fully mapped</p>
                  </div>
                  <div class="fact-card">
                    <h4>PROCONSUL</h4>
                    <p>Senior governmental office</p>
                  </div>
                  <div class="fact-card">
                    <h4>CONTINUING COMMITTEE</h4>
                    <p>
                      A high-level state body appears in DS9. The 2375 episode “Inter Arma Enim Silent Leges” says it confirms the Praetor’s appointment. Its exact membership and constitutional powers remain only partly described.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>POWER IN PRACTICE</h4>
                    <p>
                      The Senate, Praetor, fleet commanders, and Tal Shiar can each shape policy. The screen stories show a highly centralized state, but also factional rivalry and covert influence.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Shiar ih’Saeihr Rihan has a Senate, Praetor, and Proconsul in screen canon. The Senate is the center of state power; the Praetor is the senior executive title. “Unification I” introduces Proconsul Neral and Senator Pardek; Nemesis features Praetor Hiren and then Shinzon. DS9’s “Inter Arma Enim Silent Leges” refers to the Continuing Committee and says it confirmed Neral’s accession to the Praetorship. The episode reveals that the Committee is a meaningful institutional body, but it does not provide a complete constitution or an exhaustive description of its jurisdiction. It is safer to call it a high-level governing/executive committee than to claim it is exactly a cabinet or a second senate. Romulan politics are not a simple military dictatorship: Senate politics, civilian authority, military command, and intelligence influence overlap. [A5, A6; DS9 “Inter Arma Enim Silent Leges”; TNG “Unification” and “The Defector”; Nemesis]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii–iii  /  intelligence the shadow state: tal shiar and zhat vash are not synonyms tal shiar the empire’s covert intelligence and secret-police apparatus. it conducts espionage, surveillance, intimidation, internal repression, and operations that can outrank ordinary military command. zhat vash picard reveals an older and more secretive anti-synthetic cabal, embedded within and obscured by the tal shiar. its doctrine is rooted in fear of artificial life. obsidian order not a romulan agency: this is the cardassian intelligence service. its 2371 alliance with the tal shiar demonstrates how two secret-police powers can coordinate—and catastrophically miscalculate. key distinction tal shiar = state intelligence / secret police. zhat vash = older hidden ideological order operating through it. the two overlap, but they are not interchangeable. the tal shiar is one of the defining institutions of the empire. startrek.com describes it as a covert romulan intelligence organization and a secret-police unit. tng “face of the enemy” shows that its authority can intimidate ordinary naval officers and can extend to their families. ds9 “improbable cause” and “the die is cast” show its joint operation with the cardassian obsidian order against the founders. picard reveals the zhat vash as an older secret organization whose anti-synthetic ideology predates and is concealed within the tal shiar. the zhat vash orchestrates the attack on mars through its infiltration of starfleet security, destroying the romulan rescue armada and triggering the federation’s synthetic ban. it is incorrect to label every tal shiar officer zhat vash or to say the zhat vash is just another name for the tal shiar. [a6; a8]"
              id="era2-guide-21"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 21</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The shadow state: Tal Shiar and Zhat Vash are not synonyms</h3>
              </summary>
              <div class="chapter-body">
                <h3>The shadow state: Tal Shiar and Zhat Vash are not synonyms</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>TAL SHIAR</h4>
                    <p>
                      The Empire’s covert intelligence and secret-police apparatus. It conducts espionage, surveillance, intimidation, internal repression, and operations that can outrank ordinary military command.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>ZHAT VASH</h4>
                    <p>
                      Picard reveals an older and more secretive anti-synthetic cabal, embedded within and obscured by the Tal Shiar. Its doctrine is rooted in fear of artificial life.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>OBSIDIAN ORDER</h4>
                    <p>
                      Not a Romulan agency: this is the Cardassian intelligence service. Its 2371 alliance with the Tal Shiar demonstrates how two secret-police powers can coordinate—and catastrophically miscalculate.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>KEY DISTINCTION</h4>
                    <p>
                      Tal Shiar = state intelligence / secret police. Zhat Vash = older hidden ideological order operating through it. The two overlap, but they are not interchangeable.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A8"
                    role="button"
                    tabindex="0"
                    title="Open source A8"
                  >
                    A8
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Tal Shiar is one of the defining institutions of the Empire. StarTrek.com describes it as a covert Romulan intelligence organization and a secret-police unit. TNG “Face of the Enemy” shows that its authority can intimidate ordinary naval officers and can extend to their families. DS9 “Improbable Cause” and “The Die Is Cast” show its joint operation with the Cardassian Obsidian Order against the Founders. Picard reveals the Zhat Vash as an older secret organization whose anti-synthetic ideology predates and is concealed within the Tal Shiar. The Zhat Vash orchestrates the attack on Mars through its infiltration of Starfleet security, destroying the Romulan rescue armada and triggering the Federation’s synthetic ban. It is incorrect to label every Tal Shiar officer Zhat Vash or to say the Zhat Vash is just another name for the Tal Shiar. [A6; A8]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  military the imperial military: fleet, command, and rank language the fleet the romulan fleet is the empire’s visible strategic arm. warbirds and smaller craft project power, patrol borders, escort diplomats, and conduct covert operations. ranks heard on screen centurion • subcommander • commander • admiral • general. titles vary by context; no fully authoritative screen rank chart exists. command culture military command exists beside senate politics and tal shiar authority. officers may face intelligence directives, political loyalty tests, and internal surveillance. beta-canon term galae (“fleet”) and detailed rank ladders are developed in rihannsu fiction and roleplaying material. they are useful expanded lore, not a universally fixed screen lexicon. on screen, the romulan military is usually presented through its fleet and the officers who command its ships. recurrent rank titles include centurion, subcommander, commander, admiral, and general. the screen record does not provide a complete hierarchy comparable to an official starfleet personnel manual, and it is a mistake to convert these titles directly into starfleet equivalents. command authority is also complicated by the tal shiar, which can supersede or intimidate fleet officers. beta sources develop a more detailed naval structure, often using the term galae for the fleet and extensive rihannsu rank names. those should be labeled as expanded fiction. the screen stories make clear that military service is both professional and political: an officer’s career can be shaped by loyalty to the state, fear of intelligence agencies, and the shifting fortunes of senior factions. [a6, a7; b1]"
              id="era2-guide-22"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 22</span><span class="chapter-badges"><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>The imperial military: fleet, command, and rank language</h3>
              </summary>
              <div class="chapter-body">
                <h3>The imperial military: fleet, command, and rank language</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE FLEET</h4>
                    <p>
                      The Romulan fleet is the Empire’s visible strategic arm. Warbirds and smaller craft project power, patrol borders, escort diplomats, and conduct covert operations.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>RANKS HEARD ON SCREEN</h4>
                    <p>
                      Centurion • Subcommander • Commander • Admiral • General. Titles vary by context; no fully authoritative screen rank chart exists.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>COMMAND CULTURE</h4>
                    <p>
                      Military command exists beside Senate politics and Tal Shiar authority. Officers may face intelligence directives, political loyalty tests, and internal surveillance.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>BETA-CANON TERM</h4>
                    <p>
                      Galae (“fleet”) and detailed rank ladders are developed in Rihannsu fiction and roleplaying material. They are useful expanded lore, not a universally fixed screen lexicon.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A3"
                    role="button"
                    tabindex="0"
                    title="Open source A3"
                  >
                    A3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A7"
                    role="button"
                    tabindex="0"
                    title="Open source A7"
                  >
                    A7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      On screen, the Romulan military is usually presented through its fleet and the officers who command its ships. Recurrent rank titles include centurion, subcommander, commander, admiral, and general. The screen record does not provide a complete hierarchy comparable to an official Starfleet personnel manual, and it is a mistake to convert these titles directly into Starfleet equivalents. Command authority is also complicated by the Tal Shiar, which can supersede or intimidate fleet officers. Beta sources develop a more detailed naval structure, often using the term Galae for the fleet and extensive Rihannsu rank names. Those should be labeled as expanded fiction. The screen stories make clear that military service is both professional and political: an officer’s career can be shaped by loyalty to the state, fear of intelligence agencies, and the shifting fortunes of senior factions. [A6, A7; B1]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  military technology warships and weapons: the tools of strategic ambiguity cloaking a defining romulan capability from tos “balance of terror.” the cloak supports stealth, deception, intelligence gathering, and controlled escalation. weapons the 2266 bird of prey uses a powerful plasma weapon. later warbirds carry disruptors and torpedoes. picard’s era shows large, coordinated warbird formations. power systems the d’deridex is associated in reference literature with an artificial quantum singularity power source. treat detailed engineering specifications as technical-reference lore rather than the core political history. the algeron limit the treaty of algeron bars the federation from developing or using cloaking technology; the defiant later receives a tightly limited romulan cloak arrangement during the dominion war. “balance of terror” establishes the romulan cloak and plasma weapon in one of star trek’s foundational submarine-style space battles. the romulans use concealment, sensor ambiguity, and selective attacks to probe federation defenses without immediately committing to open war. by the 24th century, the d’deridex-class warbird is the signature capital ship; the valdore-type ships and the reman scimitar demonstrate later variation. the scimitar’s thalaron radiation weapon is a particularly extreme example and is not representative of normal fleet doctrine. the treaty of algeron, discussed in tng “the pegasus,” bars the federation from developing cloaking technology; during the dominion war, the romulans authorize use of a single cloak aboard the defiant under restrictions. artificial quantum singularity power plants are widely associated with romulan warbirds in technical reference material; because the exact details are more technical lore than the central screen narrative, do not overburden the guide with unqualified engineering specifications. [a5; a7; primary tos “balance of terror,” tng “the pegasus,” ds9 “the search”]"
              id="era2-guide-23"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 23</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>Warships and weapons: the tools of strategic ambiguity</h3>
              </summary>
              <div class="chapter-body">
                <h3>Warships and weapons: the tools of strategic ambiguity</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>CLOAKING</h4>
                    <p>
                      A defining Romulan capability from TOS “Balance of Terror.” The cloak supports stealth, deception, intelligence gathering, and controlled escalation.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>WEAPONS</h4>
                    <p>
                      The 2266 Bird of Prey uses a powerful plasma weapon. Later warbirds carry disruptors and torpedoes. Picard’s era shows large, coordinated warbird formations.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>POWER SYSTEMS</h4>
                    <p>
                      The D’deridex is associated in reference literature with an artificial quantum singularity power source. Treat detailed engineering specifications as technical-reference lore rather than the core political history.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE ALGERON LIMIT</h4>
                    <p>
                      The Treaty of Algeron bars the Federation from developing or using cloaking technology; the Defiant later receives a tightly limited Romulan cloak arrangement during the Dominion War.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A7"
                    role="button"
                    tabindex="0"
                    title="Open source A7"
                  >
                    A7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      “Balance of Terror” establishes the Romulan cloak and plasma weapon in one of Star Trek’s foundational submarine-style space battles. The Romulans use concealment, sensor ambiguity, and selective attacks to probe Federation defenses without immediately committing to open war. By the 24th century, the D’deridex-class warbird is the signature capital ship; the Valdore-type ships and the Reman Scimitar demonstrate later variation. The Scimitar’s thalaron radiation weapon is a particularly extreme example and is not representative of normal fleet doctrine. The Treaty of Algeron, discussed in TNG “The Pegasus,” bars the Federation from developing cloaking technology; during the Dominion War, the Romulans authorize use of a single cloak aboard the Defiant under restrictions. Artificial quantum singularity power plants are widely associated with Romulan warbirds in technical reference material; because the exact details are more technical lore than the central screen narrative, do not overburden the guide with unqualified engineering specifications. [A5; A7; primary TOS “Balance of Terror,” TNG “The Pegasus,” DS9 “The Search”]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii–iii  /  ships a short visual history of the romulan fleet bird of prey tos era
cloak + plasma weapon d’deridex 24th century
massive imperial warbird valdore type late 24th c.
sleeker fleet warbird scimitar 2379
reman-built superweapon read the ships as political symbols their changing silhouettes project deterrence, imperial reach, technological confidence—and, in the scimitar’s case, the danger of a factional coup. the four designs shown here are intentionally simplified silhouettes, not scaled blueprints. the original tos bird of prey is associated with the cloak and plasma weapon in “balance of terror.” the d’deridex-class is the iconic huge warbird encountered in tng-era stories and is used by both the fleet and tal shiar. the valdore type is a streamlined late-24th-century design; startrek.com’s valdore article traces its feathered styling back to earlier romulan bird-of-prey designs and describes its disruptors, torpedoes, and cloak. the scimitar is different: it is a reman warship built at a secret installation under shinzon, not a routine imperial fleet ship. its thalaron weapon and advanced cloak make it a coup-era strategic threat. [a7; a5; nemesis]"
              id="era2-guide-24"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 24</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>A short visual history of the Romulan fleet</h3>
              </summary>
              <div class="chapter-body">
                <h3>A short visual history of the Romulan fleet</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>BIRD OF PREY</h4>
                    <p>TOS era<br/>Cloak + plasma weapon</p>
                  </div>
                  <div class="fact-card">
                    <h4>D’DERIDEX</h4>
                    <p>24th century<br/>Massive imperial warbird</p>
                  </div>
                  <div class="fact-card">
                    <h4>VALDORE TYPE</h4>
                    <p>Late 24th c.<br/>Sleeker fleet warbird</p>
                  </div>
                  <div class="fact-card">
                    <h4>SCIMITAR</h4>
                    <p>2379<br/>Reman-built superweapon</p>
                  </div>
                  <div class="fact-card">
                    <h4>READ THE SHIPS AS POLITICAL SYMBOLS</h4>
                    <p>
                      Their changing silhouettes project deterrence, imperial reach, technological confidence—and, in the Scimitar’s case, the danger of a factional coup.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A7"
                    role="button"
                    tabindex="0"
                    title="Open source A7"
                  >
                    A7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The four designs shown here are intentionally simplified silhouettes, not scaled blueprints. The original TOS Bird of Prey is associated with the cloak and plasma weapon in “Balance of Terror.” The D’deridex-class is the iconic huge warbird encountered in TNG-era stories and is used by both the fleet and Tal Shiar. The Valdore type is a streamlined late-24th-century design; StarTrek.com’s Valdore article traces its feathered styling back to earlier Romulan Bird-of-Prey designs and describes its disruptors, torpedoes, and cloak. The Scimitar is different: it is a Reman warship built at a secret installation under Shinzon, not a routine imperial fleet ship. Its thalaron weapon and advanced cloak make it a coup-era strategic threat. [A7; A5; Nemesis]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  geopolitics the empire and its neighbors: deterrence, rivalry, opportunism federation a long-running strategic rival. the relationship swings between open war, covert operations, cold peace, temporary alliance, and renewed mistrust. klingon empire a major military competitor. the romulans strike at klingon interests and later become entangled in the klingon–federation relationship, including narendra iii and khitomer. other powers romulan operations target or manipulate andorian, tellarite, and human relations in the 22nd century; the empire is willing to exploit rivalries among neighbors. the enterprise incident the 22nd-century drone-ship plot uses holographic deception to impersonate other powers’ vessels and provoke conflict—a textbook example of strategic ambiguity. the empire’s external relations are defined by competition with the federation and klingons, but the 22nd-century enterprise arc adds a wider regional picture. admiral valdore’s drone ships use holographic emitters to masquerade as starfleet, andorian, and tellarite vessels, provoking mutual suspicion and threatening to ignite a wider war. startrek.com describes this deception as a plot to engulf the quadrant in war and notes the irony that its failure helped the federation’s founders cooperate. the romulans also use diplomacy pragmatically: they can be rivals, temporary allies, or covert manipulators depending on strategic conditions. it is better to describe the empire as opportunistic and security-focused than to claim one immutable doctrine. [a3; a7]"
              id="era2-guide-25"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 25</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The Empire and its neighbors: deterrence, rivalry, opportunism</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Empire and its neighbors: deterrence, rivalry, opportunism</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>FEDERATION</h4>
                    <p>
                      A long-running strategic rival. The relationship swings between open war, covert operations, cold peace, temporary alliance, and renewed mistrust.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>KLINGON EMPIRE</h4>
                    <p>
                      A major military competitor. The Romulans strike at Klingon interests and later become entangled in the Klingon–Federation relationship, including Narendra III and Khitomer.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>OTHER POWERS</h4>
                    <p>
                      Romulan operations target or manipulate Andorian, Tellarite, and Human relations in the 22nd century; the Empire is willing to exploit rivalries among neighbors.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE ENTERPRISE INCIDENT</h4>
                    <p>
                      The 22nd-century drone-ship plot uses holographic deception to impersonate other powers’ vessels and provoke conflict—a textbook example of strategic ambiguity.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A3"
                    role="button"
                    tabindex="0"
                    title="Open source A3"
                  >
                    A3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A7"
                    role="button"
                    tabindex="0"
                    title="Open source A7"
                  >
                    A7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Empire’s external relations are defined by competition with the Federation and Klingons, but the 22nd-century Enterprise arc adds a wider regional picture. Admiral Valdore’s drone ships use holographic emitters to masquerade as Starfleet, Andorian, and Tellarite vessels, provoking mutual suspicion and threatening to ignite a wider war. StarTrek.com describes this deception as a plot to engulf the quadrant in war and notes the irony that its failure helped the Federation’s founders cooperate. The Romulans also use diplomacy pragmatically: they can be rivals, temporary allies, or covert manipulators depending on strategic conditions. It is better to describe the Empire as opportunistic and security-focused than to claim one immutable doctrine. [A3; A7]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  first interstellar war 2156–2160: the earth–romulan war the first contact window enterprise encounters romulan technology in 2152, but direct visual contact does not occur during the war. communications are limited to subspace audio. the war the romulan star empire fights united earth and its allied powers. the conflict ends in 2160 at the battle of cheron. the settlement the war ends with a treaty and the creation of the romulan neutral zone. the new boundary institutionalizes a tense peace.  the enemy was a voice before it became a face. startrek.com’s official “in the year 2255” article summarizes the key screen chronology: first contact between earth and the romulans occurs in 2152, when archer’s enterprise encounters a romulan minefield; the earth–romulan war begins in 2156; the war ends in 2160 with the romulans’ defeat at the battle of cheron and the creation of the neutral zone. the war is a unique period because neither side sees the other’s personnel during the fighting. tos “balance of terror” explains that the lack of face-to-face contact and the absence of captured romulan survivors meant their appearance remained unknown to starfleet generations later. the final settlement creates the long-lasting border regime that dominates later federation–romulan relations. the federation is founded in 2161, immediately after the war, giving the conflict a significant place in the political prehistory of the federation. [a3; tos “balance of terror”; ent “minefield”]"
              id="era2-guide-26"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 26</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>2156–2160: the Earth–Romulan War</h3>
              </summary>
              <div class="chapter-body">
                <h3>2156–2160: the Earth–Romulan War</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE FIRST CONTACT WINDOW</h4>
                    <p>
                      Enterprise encounters Romulan technology in 2152, but direct visual contact does not occur during the war. Communications are limited to subspace audio.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE WAR</h4>
                    <p>
                      The Shiar ih’Saeihr fights United Earth and its allied powers. The conflict ends in 2160 at the Battle of Cheron.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE SETTLEMENT</h4>
                    <p>
                      The war ends with a treaty and the creation of the Romulan Neutral Zone. The new boundary institutionalizes a tense peace.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>The enemy was a voice before it became a face.</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A2"
                    role="button"
                    tabindex="0"
                    title="Open source A2"
                  >
                    A2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A3"
                    role="button"
                    tabindex="0"
                    title="Open source A3"
                  >
                    A3
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      StarTrek.com’s official “In the Year 2255” article summarizes the key screen chronology: first contact between Earth and the Romulans occurs in 2152, when Archer’s Enterprise encounters a Romulan minefield; the Earth–Romulan War begins in 2156; the war ends in 2160 with the Romulans’ defeat at the Battle of Cheron and the creation of the Neutral Zone. The war is a unique period because neither side sees the other’s personnel during the fighting. TOS “Balance of Terror” explains that the lack of face-to-face contact and the absence of captured Romulan survivors meant their appearance remained unknown to Starfleet generations later. The final settlement creates the long-lasting border regime that dominates later Federation–Romulan relations. The Federation is founded in 2161, immediately after the war, giving the conflict a significant place in the political prehistory of the Federation. [A3; TOS “Balance of Terror”; ENT “Minefield”]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era ii  /  the neutral zone the 23rd century: a cold frontier and a ship that vanishes 2266  /  balance of terror a romulan bird of prey attacks federation outposts while cloaked. kirk and the romulan commander recognize each other as worthy adversaries; war is narrowly avoided. 2268  /  the enterprise incident starfleet steals a romulan cloaking device in a covert operation, exposing how far both sides will go to gain a strategic advantage. the long silence the neutral zone becomes a strategic buffer and a psychological boundary. the relationship is dominated by deterrence, intelligence, and limited contact. the first impression lasts for many federation citizens, the romulan identity is shaped by the hidden ship, the old war, and the fear that an unseen enemy could strike without warning. “balance of terror” is foundational because it establishes the romulans as a people whose appearance resembles vulcans, while also giving them an individual commander with conscience and emotional depth. the romulan ship’s cloak and plasma weapon create a cat-and-mouse battle modeled on submarine warfare. the episode is also about prejudice: lieutenant stiles assumes spock’s vulcan ancestry makes him suspicious. “the enterprise incident” later shows starfleet taking the romulan cloaking technology by deception, underscoring that the federation’s hands are not clean in this rivalry. the romulan neutral zone and the memory of war shape both sides’ security posture. startrek.com’s field guide confirms the formal greeting “jolan tru,” a reminder that even a highly guarded society has diplomatic and social customs. [a5; a11]"
              id="era2-guide-27"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 27</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The 23rd century: a cold frontier and a ship that vanishes</h3>
              </summary>
              <div class="chapter-body">
                <h3>The 23rd century: a cold frontier and a ship that vanishes</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>2266  /  BALANCE OF TERROR</h4>
                    <p>
                      A Romulan Bird of Prey attacks Federation outposts while cloaked. Kirk and the Romulan Commander recognize each other as worthy adversaries; war is narrowly avoided.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>2268  /  THE ENTERPRISE INCIDENT</h4>
                    <p>
                      Starfleet steals a Romulan cloaking device in a covert operation, exposing how far both sides will go to gain a strategic advantage.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE LONG SILENCE</h4>
                    <p>
                      The Neutral Zone becomes a strategic buffer and a psychological boundary. The relationship is dominated by deterrence, intelligence, and limited contact.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE FIRST IMPRESSION LASTS</h4>
                    <p>
                      For many Federation citizens, the Romulan identity is shaped by the hidden ship, the old war, and the fear that an unseen enemy could strike without warning.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A11"
                    role="button"
                    tabindex="0"
                    title="Open source A11"
                  >
                    A11
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      “Balance of Terror” is foundational because it establishes the Romulans as a people whose appearance resembles Vulcans, while also giving them an individual commander with conscience and emotional depth. The Romulan ship’s cloak and plasma weapon create a cat-and-mouse battle modeled on submarine warfare. The episode is also about prejudice: Lieutenant Stiles assumes Spock’s Vulcan ancestry makes him suspicious. “The Enterprise Incident” later shows Starfleet taking the Romulan cloaking technology by deception, underscoring that the Federation’s hands are not clean in this rivalry. The Romulan Neutral Zone and the memory of war shape both sides’ security posture. StarTrek.com’s field guide confirms the formal greeting “Jolan tru,” a reminder that even a highly guarded society has diplomatic and social customs. [A5; A11]
                    </p>
                  </div>
                </details>
              </div>
            </details>
          </section>
          <section class="archive-section" data-section="era-iii" id="era-iii">
            <div class="section-heading">
              <div class="section-kicker">ARCHIVE SECTION</div>
              <h2>III. From Tomed to the Picard era</h2>
              <p>
                The treaty frontier, the return of contact, the Dominion War, the Reman crisis, the supernova, diaspora, and Ni’Var.
              </p>
            </div>
            <details
              class="chapter"
              data-search="era iii after tomed: isolation, fracture, and rebirth  2311 to the picard era • the dominion war • remus • the supernova • the diaspora • ni’var  a civilization is more than the stories its rivals tell about it. era iii begins with the tomed incident and the treaty of algeron, then follows the empire’s re-emergence, wars and alliances, internal fractures, and eventual destruction of romulus. it closes with the romulan people’s long-term coexistence with vulcans on ni’var."
              id="era3-guide-28"
              open="open"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 28</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>After Tomed: isolation, fracture, and rebirth</h3>
              </summary>
              <div class="chapter-body">
                <h3>After Tomed: isolation, fracture, and rebirth</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>
                      2311 to the Picard era • The Dominion War • Remus • The supernova • The diaspora • Ni’Var
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>A CIVILIZATION IS MORE THAN THE STORIES ITS RIVALS TELL ABOUT IT.</p>
                  </div>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Era III begins with the Tomed Incident and the Treaty of Algeron, then follows the Empire’s re-emergence, wars and alliances, internal fractures, and eventual destruction of Romulus. It closes with the Romulan people’s long-term coexistence with Vulcans on Ni’Var.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  the great isolation 2311: the tomed incident and the treaty of algeron what screen canon says the tomed incident causes thousands of deaths. its details are deliberately sparse in the shows; the event becomes a defining rupture in federation–romulan relations. the treaty the treaty of algeron reaffirms the neutral zone and prohibits the federation from developing or using cloaking technology. the withdrawal the romulans retreat behind the neutral zone. federation contact is effectively absent for 53 years, until 2364.  beta-canon caution the tomed incident is a pivotal event that screen canon intentionally leaves under-described. tng “the defector” refers to the incident and the loss of thousands of lives. “the pegasus” establishes the treaty of algeron’s prohibition on federation cloaking research and use. tng “the neutral zone” establishes that the romulans had been absent from direct contact for 53 years when they reappear in 2364. the 2311 date is widely established in chronologies that reconcile the dialogue with later references, but the precise event sequence is not fully narrated on screen. “serpents among the ruins,” a novel in the lost era line, offers a detailed beta-canon interpretation. its story can be useful, but the screen record remains open enough that alternate reconstructions should be explicitly identified as such. [tng “the defector,” “the pegasus,” “the neutral zone”; b2]"
              id="era3-guide-29"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 29</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>2311: the Tomed Incident and the Treaty of Algeron</h3>
              </summary>
              <div class="chapter-body">
                <h3>2311: the Tomed Incident and the Treaty of Algeron</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>WHAT SCREEN CANON SAYS</h4>
                    <p>
                      The Tomed Incident causes thousands of deaths. Its details are deliberately sparse in the shows; the event becomes a defining rupture in Federation–Romulan relations.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE TREATY</h4>
                    <p>
                      The Treaty of Algeron reaffirms the Neutral Zone and prohibits the Federation from developing or using cloaking technology.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE WITHDRAWAL</h4>
                    <p>
                      The Romulans retreat behind the Neutral Zone. Federation contact is effectively absent for 53 years, until 2364.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>BETA-CANON CAUTION</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A13"
                    role="button"
                    tabindex="0"
                    title="Open source A13"
                  >
                    A13
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A14"
                    role="button"
                    tabindex="0"
                    title="Open source A14"
                  >
                    A14
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B2"
                    role="button"
                    tabindex="0"
                    title="Open source B2"
                  >
                    B2
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Tomed Incident is a pivotal event that screen canon intentionally leaves under-described. TNG “The Defector” refers to the incident and the loss of thousands of lives. “The Pegasus” establishes the Treaty of Algeron’s prohibition on Federation cloaking research and use. TNG “The Neutral Zone” establishes that the Romulans had been absent from direct contact for 53 years when they reappear in 2364. The 2311 date is widely established in chronologies that reconcile the dialogue with later references, but the precise event sequence is not fully narrated on screen. “Serpents Among the Ruins,” a novel in the Lost Era line, offers a detailed beta-canon interpretation. Its story can be useful, but the screen record remains open enough that alternate reconstructions should be explicitly identified as such. [TNG “The Defector,” “The Pegasus,” “The Neutral Zone”; B2]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <div class="dossier-banner corner-ornament" id="tomed-dossier-banner">
              <div class="dossier-eyebrow">DEEP ARCHIVE · 2311</div>
              <h3>The Tomed Dossier</h3>
              <p>
                What the screen record says, what licensed fiction supplies, and where the historical record goes quiet.
              </p>
              <label for="tab-tomed-dossier" class="dossier-cta-btn" data-page="tomed-dossier" data-scroll="true" role="button" tabindex="0">Enter source-by-source dossier ↓</label>
            </div>
            <div id="tomed-detail"></div>
            <details
              class="chapter"
              data-search="era iii  /  border wars 2344–2346: narendra iii, khitomer, and the cost of trust 2344  /  narendra iii a romulan attack on a klingon outpost is answered by the u.s.s. enterprise-c. the ship is destroyed, but its defense of the klingons reshapes federation–klingon relations. 2346  /  khitomer romulan forces attack the klingon colony at khitomer. the massacre deepens klingon suspicion and becomes one of the defining atrocities in the romulan–klingon relationship. why it matters the empire’s 24th-century diplomacy unfolds in the shadow of earlier border violence. the same history also creates space for individual romulans to defect or oppose state policy. although these events occur after the 2311 rupture, they belong in the post-tomed era because they show the empire’s continued willingness to use force and destabilize its neighbors. in 2344, the romulan attack on narendra iii is the event that brings the enterprise-c into a defensive action on behalf of the klingons. in the altered timeline of tng “yesterday’s enterprise,” the ship’s sacrifice is essential to preserving the federation–klingon alliance. the 2346 attack on khitomer is later revealed in “sins of the father” and “birthright” and is central to worf’s family history and klingon politics. the two events help explain why the romulans are feared, but later stories also show that romulan officers can dissent from imperial policy. [tng “yesterday’s enterprise,” “sins of the father,” “birthright”]"
              id="era3-guide-30"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 30</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>2344–2346: Narendra III, Khitomer, and the cost of trust</h3>
              </summary>
              <div class="chapter-body">
                <h3>2344–2346: Narendra III, Khitomer, and the cost of trust</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>2344  /  NARENDRA III</h4>
                    <p>
                      A Romulan attack on a Klingon outpost is answered by the U.S.S. Enterprise-C. The ship is destroyed, but its defense of the Klingons reshapes Federation–Klingon relations.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>2346  /  KHITOMER</h4>
                    <p>
                      Romulan forces attack the Klingon colony at Khitomer. The massacre deepens Klingon suspicion and becomes one of the defining atrocities in the Romulan–Klingon relationship.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>WHY IT MATTERS</h4>
                    <p>
                      The Empire’s 24th-century diplomacy unfolds in the shadow of earlier border violence. The same history also creates space for individual Romulans to defect or oppose state policy.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A2"
                    role="button"
                    tabindex="0"
                    title="Open source A2"
                  >
                    A2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Although these events occur after the 2311 rupture, they belong in the post-Tomed era because they show the Empire’s continued willingness to use force and destabilize its neighbors. In 2344, the Romulan attack on Narendra III is the event that brings the Enterprise-C into a defensive action on behalf of the Klingons. In the altered timeline of TNG “Yesterday’s Enterprise,” the ship’s sacrifice is essential to preserving the Federation–Klingon alliance. The 2346 attack on Khitomer is later revealed in “Sins of the Father” and “Birthright” and is central to Worf’s family history and Klingon politics. The two events help explain why the Romulans are feared, but later stories also show that Romulan officers can dissent from imperial policy. [TNG “Yesterday’s Enterprise,” “Sins of the Father,” “Birthright”]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  cultural reconnection the unification movement: spock’s long wager before spock enterprise’s “kir’shara” reveals that a romulan operative already knows of a vulcan unification movement in the 22nd century. 2368–2369  /  tng spock works with romulan dissidents to pursue reunification. a faction in the empire instead imagines “unification” by conquest of vulcan. the long game spock remains on romulus to influence the people rather than rely on state diplomacy. his movement outlives his mission and becomes part of ni’var’s future.  reunification is not the erasure of difference; it is the political work of living with it. the unification movement is older than spock’s arrival in tng. enterprise “kir’shara” reveals that a romulan agent posing as a vulcan already knows about a movement advocating reunion. in “unification i” and “unification ii,” picard and data discover that spock has traveled to romulus to work with dissidents. the imperial faction led by sela and neral is not pursuing peaceful reconciliation; it plans to invade vulcan and impose unity by force. spock recognizes the danger and chooses to remain with the romulan people to support a bottom-up movement. startrek.com’s primer emphasizes that the movement’s origins remain unclear, but it existed long before the tng two-parter. this is the bridge between the ancient sundering and the 32nd-century ni’var society. [a1; ent “kir’shara”; tng “unification”]"
              id="era3-guide-31"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 31</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The Unification movement: Spock’s long wager</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Unification movement: Spock’s long wager</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>BEFORE SPOCK</h4>
                    <p>
                      Enterprise’s “Kir’Shara” reveals that a Romulan operative already knows of a Vulcan unification movement in the 22nd century.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>2368–2369  /  TNG</h4>
                    <p>
                      Spock works with Romulan dissidents to pursue reunification. A faction in the Empire instead imagines “unification” by conquest of Vulcan.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE LONG GAME</h4>
                    <p>
                      Spock remains on Romulus to influence the people rather than rely on state diplomacy. His movement outlives his mission and becomes part of Ni’Var’s future.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>
                      Reunification is not the erasure of difference; it is the political work of living with it.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A10"
                    role="button"
                    tabindex="0"
                    title="Open source A10"
                  >
                    A10
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The unification movement is older than Spock’s arrival in TNG. Enterprise “Kir’Shara” reveals that a Romulan agent posing as a Vulcan already knows about a movement advocating reunion. In “Unification I” and “Unification II,” Picard and Data discover that Spock has traveled to Romulus to work with dissidents. The imperial faction led by Sela and Neral is not pursuing peaceful reconciliation; it plans to invade Vulcan and impose unity by force. Spock recognizes the danger and chooses to remain with the Romulan people to support a bottom-up movement. StarTrek.com’s primer emphasizes that the movement’s origins remain unclear, but it existed long before the TNG two-parter. This is the bridge between the ancient Sundering and the 32nd-century Ni’Var society. [A1; ENT “Kir’Shara”; TNG “Unification”]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  dominion war the dominion war: alliance, deception, and a poisoned victory 2371  /  the failed strike tal shiar and cardassian obsidian order forces join in a secret attack against the founders. the dominion destroys the task force. the alliance the romulans later enter the war on the side of the federation and klingons, allowing a strategic cloak arrangement aboard the defiant. 2374–2375  /  politics senator vreenak’s assassination and chairman koval’s maneuvering show how romulan policy can be shaped by deception inside and outside the empire. the mirror the romulans expose federation moral compromises, but the federation also proves willing to use deception and sacrifice to secure their entry into the war. the dominion war transforms romulan foreign policy. the tal shiar’s 2371 joint attack with the cardassian obsidian order is designed to destroy the founders but ends in disaster when the dominion reveals the extent of its infiltration. later, the romulans join the federation–klingon alliance against the dominion. the treaty of algeron remains in force, but the romulans allow the defiant a single cloaking device for operations in the gamma quadrant. in ds9 “in the pale moonlight,” sisko and garak arrange the death of senator vreenak to bring the romulans into the war; the official startrek.com retrospective describes the episode as a story about the darker moral compromises of the federation. “inter arma enim silent leges” further shows tal shiar chair koval maneuvering within the continuing committee. [a5; a6; ds9 “the die is cast,” “in purgatory’s shadow,” “by inferno’s light,” “in the pale moonlight,” “inter arma enim silent leges”]"
              id="era3-guide-32"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 32</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The Dominion War: alliance, deception, and a poisoned victory</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Dominion War: alliance, deception, and a poisoned victory</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>2371  /  THE FAILED STRIKE</h4>
                    <p>
                      Tal Shiar and Cardassian Obsidian Order forces join in a secret attack against the Founders. The Dominion destroys the task force.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE ALLIANCE</h4>
                    <p>
                      The Romulans later enter the war on the side of the Federation and Klingons, allowing a strategic cloak arrangement aboard the Defiant.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>2374–2375  /  POLITICS</h4>
                    <p>
                      Senator Vreenak’s assassination and Chairman Koval’s maneuvering show how Romulan policy can be shaped by deception inside and outside the Empire.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE MIRROR</h4>
                    <p>
                      The Romulans expose Federation moral compromises, but the Federation also proves willing to use deception and sacrifice to secure their entry into the war.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Dominion War transforms Romulan foreign policy. The Tal Shiar’s 2371 joint attack with the Cardassian Obsidian Order is designed to destroy the Founders but ends in disaster when the Dominion reveals the extent of its infiltration. Later, the Romulans join the Federation–Klingon alliance against the Dominion. The Treaty of Algeron remains in force, but the Romulans allow the Defiant a single cloaking device for operations in the Gamma Quadrant. In DS9 “In the Pale Moonlight,” Sisko and Garak arrange the death of Senator Vreenak to bring the Romulans into the war; the official StarTrek.com retrospective describes the episode as a story about the darker moral compromises of the Federation. “Inter Arma Enim Silent Leges” further shows Tal Shiar chair Koval maneuvering within the Continuing Committee. [A5; A6; DS9 “The Die Is Cast,” “In Purgatory’s Shadow,” “By Inferno’s Light,” “In the Pale Moonlight,” “Inter Arma Enim Silent Leges”]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  internal empire remus and the remans: the empire’s internal contradiction a distinct people remans are not simply romulans with a different accent. they are a separate people associated with the harsh, tidally locked world of remus. exploitation the dominant romulans force remans into mining labor and harsh conditions. during the dominion war, remans are used as shock troops. 2379  /  shinzon a reman-led coup kills the praetor and senate leadership. shinzon becomes praetor briefly, commanding the scimitar and its thalaron weapon. donatra’s break commander donatra turns against shinzon when she understands the scale of the weapon he intends to use. the empire is not politically monolithic—even at the edge of catastrophe. nemesis makes the reman question unavoidable. the official startrek.com primer describes remus as a harsh world and states that dominant romulans forced remans to live under brutal conditions and work the mines. the film depicts remans as a distinct people; during the dominion war, they have been deployed as shock troops. shinzon, a clone of jean-luc picard created by the romulans as a replacement agent, is sent to the mines and adopted by the remans. he later rises to power, stages a coup, and becomes praetor. the scimitar is a secret reman-built warship equipped with a lethal thalaron weapon. donatra, who initially supports shinzon, changes sides when she grasps the devastation he plans. this is a useful correction to the idea that romulan culture is simply “honor and strength”: the empire’s hierarchy creates deep injustice, and internal opposition can arise when imperial survival becomes indistinguishable from tyranny. [a4; a7; nemesis]"
              id="era3-guide-33"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 33</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>Remus and the Remans: the Empire’s internal contradiction</h3>
              </summary>
              <div class="chapter-body">
                <h3>Remus and the Remans: the Empire’s internal contradiction</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>A DISTINCT PEOPLE</h4>
                    <p>
                      Remans are not simply Romulans with a different accent. They are a separate people associated with the harsh, tidally locked world of Remus.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>EXPLOITATION</h4>
                    <p>
                      The dominant Romulans force Remans into mining labor and harsh conditions. During the Dominion War, Remans are used as shock troops.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>2379  /  SHINZON</h4>
                    <p>
                      A Reman-led coup kills the Praetor and Senate leadership. Shinzon becomes Praetor briefly, commanding the Scimitar and its thalaron weapon.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>DONATRA’S BREAK</h4>
                    <p>
                      Commander Donatra turns against Shinzon when she understands the scale of the weapon he intends to use. The Empire is not politically monolithic—even at the edge of catastrophe.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A4"
                    role="button"
                    tabindex="0"
                    title="Open source A4"
                  >
                    A4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A7"
                    role="button"
                    tabindex="0"
                    title="Open source A7"
                  >
                    A7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Nemesis makes the Reman question unavoidable. The official StarTrek.com primer describes Remus as a harsh world and states that dominant Romulans forced Remans to live under brutal conditions and work the mines. The film depicts Remans as a distinct people; during the Dominion War, they have been deployed as shock troops. Shinzon, a clone of Jean-Luc Picard created by the Romulans as a replacement agent, is sent to the mines and adopted by the Remans. He later rises to power, stages a coup, and becomes Praetor. The Scimitar is a secret Reman-built warship equipped with a lethal thalaron weapon. Donatra, who initially supports Shinzon, changes sides when she grasps the devastation he plans. This is a useful correction to the idea that Romulan culture is simply “honor and strength”: the Empire’s hierarchy creates deep injustice, and internal opposition can arise when imperial survival becomes indistinguishable from tyranny. [A4; A7; Nemesis]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  civilizational rupture 2387: the supernova and the loss of romulus the screen-canon event the star of the romulan system goes supernova. romulus is destroyed, and the romulan people become refugees across the quadrant. spock’s attempt to stop the disaster fails. the kelvin connection the 2009 film’s time-travel crisis creates the kelvin timeline. picard remains in the prime timeline but adopts the romulan supernova as a major part of its history. the “hobus” caveat the name hobus and the detailed propagation mechanism are associated with the countdown comic / expanded continuity. later screen material refers to the romulan system’s star and does not establish every countdown detail. the romulan supernova is introduced in the 2009 star trek film and is later integrated into the prime timeline through picard. startrek.com’s picard premiere recap explicitly describes the supernova that turned romulans into refugees and explains the connection to spock’s attempt to prevent it. the 2009 film also launches the kelvin timeline when nero and spock are thrown back in time. the exact name “hobus” and much of the detailed physics—especially the supernova’s propagation through subspace—are developed in the star trek: countdown comic and in related expanded-continuity material. the screen record is more restrained: the romulan system’s star goes supernova and romulus is lost. it is wise not to treat every countdown detail as screen canon. the fate of remus should also be described carefully; the screen narrative’s central, explicit catastrophe is the destruction of romulus and the displacement of the romulan people. [a8; 2009 star trek; b4]"
              id="era3-guide-34"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 34</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>2387: the supernova and the loss of Romulus</h3>
              </summary>
              <div class="chapter-body">
                <h3>2387: the supernova and the loss of Romulus</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE SCREEN-CANON EVENT</h4>
                    <p>
                      The star of the Romulan system goes supernova. Romulus is destroyed, and the Romulan people become refugees across the quadrant. Spock’s attempt to stop the disaster fails.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE KELVIN CONNECTION</h4>
                    <p>
                      The 2009 film’s time-travel crisis creates the Kelvin timeline. Picard remains in the Prime timeline but adopts the Romulan supernova as a major part of its history.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE “HOBUS” CAVEAT</h4>
                    <p>
                      The name Hobus and the detailed propagation mechanism are associated with the Countdown comic / expanded continuity. Later screen material refers to the Romulan system’s star and does not establish every Countdown detail.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A8"
                    role="button"
                    tabindex="0"
                    title="Open source A8"
                  >
                    A8
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B4"
                    role="button"
                    tabindex="0"
                    title="Open source B4"
                  >
                    B4
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Romulan supernova is introduced in the 2009 Star Trek film and is later integrated into the Prime Timeline through Picard. StarTrek.com’s Picard premiere recap explicitly describes the supernova that turned Romulans into refugees and explains the connection to Spock’s attempt to prevent it. The 2009 film also launches the Kelvin timeline when Nero and Spock are thrown back in time. The exact name “Hobus” and much of the detailed physics—especially the supernova’s propagation through subspace—are developed in the Star Trek: Countdown comic and in related expanded-continuity material. The screen record is more restrained: the Romulan system’s star goes supernova and Romulus is lost. It is wise not to treat every Countdown detail as screen canon. The fate of Remus should also be described carefully; the screen narrative’s central, explicit catastrophe is the destruction of Romulus and the displacement of the Romulan people. [A8; 2009 Star Trek; B4]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  evacuation crisis 2385: the mars attack breaks the romulan rescue effort the rescue plan picard leads a starfleet effort to evacuate romulans ahead of the supernova. the rescue armada is being built and prepared at utopia planitia. april 5, 2385 synths attack mars and destroy the shipyards. the disaster is later revealed to have been orchestrated by the zhat vash through infiltrators. the policy reversal starfleet halts the rescue effort and bans synthetic life. picard resigns after refusing to accept the abandonment of the romulan mission. the human cost the empire’s collapse is not only a supernova story. it is also a story of interrupted rescue, political fear, and people left to survive without a homeworld. picard’s first season reframes the romulan catastrophe through the failure of the rescue effort. the official “maps and legends” recap places the mars attack 14 years before the 2399 present and explains that utopia planitia was being used to refit or build ships for the romulan rescue armada. the “absolute candor” recap shows picard visiting the romulan settlement world vashti and learning of the mars attack; it also explains that starfleet later abandoned the evacuation, which picard regarded as a moral betrayal. “maps and legends” identifies the zhat vash as an older hidden group within or behind the tal shiar and links it to the anti-synthetic plot. the date 2385 is consistent with the 14-year flashback from 2399 and first contact day, april 5. the supernova itself is dated 2387. [a8, a9, a6; pic “remembrance,” “maps and legends,” “absolute candor,” “the end is the beginning”]"
              id="era3-guide-35"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 35</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>2385: the Mars attack breaks the Romulan rescue effort</h3>
              </summary>
              <div class="chapter-body">
                <h3>2385: the Mars attack breaks the Romulan rescue effort</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE RESCUE PLAN</h4>
                    <p>
                      Picard leads a Starfleet effort to evacuate Romulans ahead of the supernova. The rescue armada is being built and prepared at Utopia Planitia.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>APRIL 5, 2385</h4>
                    <p>
                      Synths attack Mars and destroy the shipyards. The disaster is later revealed to have been orchestrated by the Zhat Vash through infiltrators.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE POLICY REVERSAL</h4>
                    <p>
                      Starfleet halts the rescue effort and bans synthetic life. Picard resigns after refusing to accept the abandonment of the Romulan mission.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE HUMAN COST</h4>
                    <p>
                      The Empire’s collapse is not only a supernova story. It is also a story of interrupted rescue, political fear, and people left to survive without a homeworld.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A8"
                    role="button"
                    tabindex="0"
                    title="Open source A8"
                  >
                    A8
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A9"
                    role="button"
                    tabindex="0"
                    title="Open source A9"
                  >
                    A9
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Picard’s first season reframes the Romulan catastrophe through the failure of the rescue effort. The official “Maps and Legends” recap places the Mars attack 14 years before the 2399 present and explains that Utopia Planitia was being used to refit or build ships for the Romulan rescue armada. The “Absolute Candor” recap shows Picard visiting the Romulan settlement world Vashti and learning of the Mars attack; it also explains that Starfleet later abandoned the evacuation, which Picard regarded as a moral betrayal. “Maps and Legends” identifies the Zhat Vash as an older hidden group within or behind the Tal Shiar and links it to the anti-synthetic plot. The date 2385 is consistent with the 14-year flashback from 2399 and First Contact Day, April 5. The supernova itself is dated 2387. [A8, A9, A6; PIC “Remembrance,” “Maps and Legends,” “Absolute Candor,” “The End is the Beginning”]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  picard era the diaspora: the empire is gone, the people are not political fracture picard-era stories refer to the romulan free state and multiple networks of military, intelligence, and diaspora power. no single faction speaks for every romulan. settlements vashti is a romulan refugee settlement with civilian life, local leaders, children, and the qowat milat. it is a community, not merely a battlefield. the artifact a disabled borg cube is controlled by romulans and used for borg reclamation. this creates a new relationship between romulan state actors, xbs, and federation researchers. do not substitute sto the romulan republic and new romulus are prominent star trek online story elements. picard’s romulan free state is a screen-canon development; they are not the same political entity. the fall of romulus does not erase romulan identity or create one uniform refugee population. picard depicts a fragmented post-imperial landscape. the romulan free state is a named screen polity. other groups remain active, including the tal shiar and zhat vash. romulan civilians settle on worlds such as vashti, where local mistrust has intensified after the federation’s rescue effort failed. a romulan-controlled borg cube, dubbed the artifact, becomes the site of a reclamation project involving reclaimed borg technology and ex-borg individuals. star trek online’s romulan republic and new romulus form a separate major beta-canon path; they should not be substituted for the picard-era free state. the important cultural point is that peoplehood outlasts the imperial center. a romulan may be an imperial loyalist, refugee, free state citizen, tal shiar operative, unificationist, qowat milat adherent, or member of another community. [a8, a9, a6; pic season 1; b5]"
              id="era3-guide-36"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 36</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The diaspora: the Empire is gone, the people are not</h3>
              </summary>
              <div class="chapter-body">
                <h3>The diaspora: the Empire is gone, the people are not</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>POLITICAL FRACTURE</h4>
                    <p>
                      Picard-era stories refer to the Romulan Free State and multiple networks of military, intelligence, and diaspora power. No single faction speaks for every Romulan.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>SETTLEMENTS</h4>
                    <p>
                      Vashti is a Romulan refugee settlement with civilian life, local leaders, children, and the Qowat Milat. It is a community, not merely a battlefield.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE ARTIFACT</h4>
                    <p>
                      A disabled Borg cube is controlled by Romulans and used for Borg reclamation. This creates a new relationship between Romulan state actors, xBs, and Federation researchers.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>DO NOT SUBSTITUTE STO</h4>
                    <p>
                      The Romulan Republic and New Romulus are prominent Star Trek Online story elements. Picard’s Romulan Free State is a screen-canon development; they are not the same political entity.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A8"
                    role="button"
                    tabindex="0"
                    title="Open source A8"
                  >
                    A8
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A9"
                    role="button"
                    tabindex="0"
                    title="Open source A9"
                  >
                    A9
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The fall of Romulus does not erase Romulan identity or create one uniform refugee population. Picard depicts a fragmented post-imperial landscape. The Romulan Free State is a named screen polity. Other groups remain active, including the Tal Shiar and Zhat Vash. Romulan civilians settle on worlds such as Vashti, where local mistrust has intensified after the Federation’s rescue effort failed. A Romulan-controlled Borg cube, dubbed the Artifact, becomes the site of a reclamation project involving reclaimed Borg technology and ex-Borg individuals. Star Trek Online’s Romulan Republic and New Romulus form a separate major beta-canon path; they should not be substituted for the Picard-era Free State. The important cultural point is that peoplehood outlasts the imperial center. A Romulan may be an imperial loyalist, refugee, Free State citizen, Tal Shiar operative, unificationist, Qowat Milat adherent, or member of another community. [A8, A9, A6; PIC season 1; B5]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  cultural survival the qowat milat: a different romulan tradition absolute candor a female order of romulan warrior nuns known for direct truthfulness. their practice rejects the normal political value of concealment and calculated speech. swords &amp; service they fight with blades and offer their service to causes they believe in. their role in vashti makes them a distinct center of community life. elnor &amp; zhal makh elnor is raised by the order. picard introduces zhal makh as a romulan meditative discipline, adding another cultural practice beyond imperial politics. why they matter the qowat milat show that romulan culture contains traditions that challenge the empire’s secrecy and coercive institutions from within. the qowat milat are introduced in star trek: picard as an order of romulan warrior nuns. their central practice is “absolute candor”: an unusually direct, truth-centered approach in a society whose political culture often relies on secrecy. they are a female order, though elnor is raised among them and trained by them. they offer their services to causes they believe in and use sword combat as part of their identity. picard’s official “absolute candor” recap describes the qowat milat as a sect of romulan warrior assassin nuns and situates them in the romulan settlement on vashti. the order should not be reduced to an imperial military branch; it is a distinct cultural institution. zhal makh, a romulan meditative practice, appears in picard and is part of the broader portrayal of romulan cultural life. [a9; a10]"
              id="era3-guide-37"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 37</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The Qowat Milat: a different Romulan tradition</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Qowat Milat: a different Romulan tradition</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>ABSOLUTE CANDOR</h4>
                    <p>
                      A female order of Romulan warrior nuns known for direct truthfulness. Their practice rejects the normal political value of concealment and calculated speech.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>SWORDS &amp; SERVICE</h4>
                    <p>
                      They fight with blades and offer their service to causes they believe in. Their role in Vashti makes them a distinct center of community life.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>ELNOR &amp; ZHAL MAKH</h4>
                    <p>
                      Elnor is raised by the order. Picard introduces zhal makh as a Romulan meditative discipline, adding another cultural practice beyond imperial politics.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>WHY THEY MATTER</h4>
                    <p>
                      The Qowat Milat show that Romulan culture contains traditions that challenge the Empire’s secrecy and coercive institutions from within.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A10"
                    role="button"
                    tabindex="0"
                    title="Open source A10"
                  >
                    A10
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A9"
                    role="button"
                    tabindex="0"
                    title="Open source A9"
                  >
                    A9
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Qowat Milat are introduced in Star Trek: Picard as an order of Romulan warrior nuns. Their central practice is “absolute candor”: an unusually direct, truth-centered approach in a society whose political culture often relies on secrecy. They are a female order, though Elnor is raised among them and trained by them. They offer their services to causes they believe in and use sword combat as part of their identity. Picard’s official “Absolute Candor” recap describes the Qowat Milat as a sect of Romulan warrior assassin nuns and situates them in the Romulan settlement on Vashti. The order should not be reduced to an imperial military branch; it is a distinct cultural institution. Zhal makh, a Romulan meditative practice, appears in Picard and is part of the broader portrayal of Romulan cultural life. [A9; A10]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  secret history the zhat vash in the picard era: ideology becomes state sabotage the admonition the zhat vash’s anti-synthetic doctrine is grounded in a vision or message interpreted as a warning about artificial life. the experience produces fanaticism and fear. the infiltration its agents penetrate the tal shiar and starfleet security. commodore oh becomes a key conspirator in the anti-synth operation. the consequence the attack on mars halts the romulan rescue and causes a federation synth ban. a hidden romulan faction reshapes galactic policy by exploiting fear inside the federation. the zhat vash changes how the tal shiar must be understood. picard describes it as older than the tal shiar and so secretive that many tal shiar members treat it as a myth. its central doctrine is fear of synthetic life, rooted in the admonition. the tal shiar provides cover and operational structure, but the zhat vash has its own hidden agenda. commodore oh’s infiltration of starfleet security allows the zhat vash to orchestrate the mars attack. the result is the destruction of shipyards, the end of the romulan rescue armada, and the federation ban on synthetic life. this is a profound case of covert political engineering: an internal romulan faction alters federation policy and destroys a humanitarian project without the federation initially understanding the source of the attack. [a6; a8]"
              id="era3-guide-38"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 38</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>The Zhat Vash in the Picard era: ideology becomes state sabotage</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Zhat Vash in the Picard era: ideology becomes state sabotage</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE ADMONITION</h4>
                    <p>
                      The Zhat Vash’s anti-synthetic doctrine is grounded in a vision or message interpreted as a warning about artificial life. The experience produces fanaticism and fear.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE INFILTRATION</h4>
                    <p>
                      Its agents penetrate the Tal Shiar and Starfleet Security. Commodore Oh becomes a key conspirator in the anti-synth operation.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE CONSEQUENCE</h4>
                    <p>
                      The attack on Mars halts the Romulan rescue and causes a Federation synth ban. A hidden Romulan faction reshapes galactic policy by exploiting fear inside the Federation.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A8"
                    role="button"
                    tabindex="0"
                    title="Open source A8"
                  >
                    A8
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Zhat Vash changes how the Tal Shiar must be understood. Picard describes it as older than the Tal Shiar and so secretive that many Tal Shiar members treat it as a myth. Its central doctrine is fear of synthetic life, rooted in the Admonition. The Tal Shiar provides cover and operational structure, but the Zhat Vash has its own hidden agenda. Commodore Oh’s infiltration of Starfleet Security allows the Zhat Vash to orchestrate the Mars attack. The result is the destruction of shipyards, the end of the Romulan rescue armada, and the Federation ban on synthetic life. This is a profound case of covert political engineering: an internal Romulan faction alters Federation policy and destroys a humanitarian project without the Federation initially understanding the source of the attack. [A6; A8]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="era iii  /  distant future ni’var: the long return of the divided peoples a name changes in the 32nd century, the world once known as vulcan is called ni’var. its population includes vulcans and romulans who have come to coexist after centuries of spock’s unification work. not a simple merger the two traditions remain politically and culturally distinct. the society includes different viewpoints about logic, identity, and the federation. the burn &amp; politics in discovery’s “unification iii,” ni’var has left the federation after disputes over sb-19 and responsibility for the burn. its romulan and vulcan populations debate how to respond. the historical payoff unification does not undo the sundering. it transforms its legacy into a shared political and cultural future without requiring either people to disappear. discovery’s “unification iii” is the distant-future payoff to spock’s 24th-century work. startrek.com’s official recap says the vulcan–romulan population came to coexist on the planet ni’var for centuries as part of the federation. by the 32nd century, ni’var has left the federation amid political conflict over sb-19, a long-distance transport experiment that some believed caused the burn. the episode presents a governing quorum with a romulan elder, a vulcan purist, and a romulo-vulcan representative, making the diversity of the unified society visible. the romulans have not simply become vulcans, nor have the vulcans become romulans. the society is a plural political community shaped by centuries of argument and accommodation. this is the culmination of the unification movement, but not the erasure of cultural difference. [a10]"
              id="era3-guide-39"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 39</span><span class="chapter-badges"><span class="badge badge-guide">Field guide</span></span>
                </div>
                <h3>Ni’Var: the long return of the divided peoples</h3>
              </summary>
              <div class="chapter-body">
                <h3>Ni’Var: the long return of the divided peoples</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>A NAME CHANGES</h4>
                    <p>
                      In the 32nd century, the world once known as Vulcan is called Ni’Var. Its population includes Vulcans and Romulans who have come to coexist after centuries of Spock’s unification work.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>NOT A SIMPLE MERGER</h4>
                    <p>
                      The two traditions remain politically and culturally distinct. The society includes different viewpoints about logic, identity, and the Federation.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE BURN &amp; POLITICS</h4>
                    <p>
                      In Discovery’s “Unification III,” Ni’Var has left the Federation after disputes over SB-19 and responsibility for the Burn. Its Romulan and Vulcan populations debate how to respond.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE HISTORICAL PAYOFF</h4>
                    <p>
                      Unification does not undo the Sundering. It transforms its legacy into a shared political and cultural future without requiring either people to disappear.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A10"
                    role="button"
                    tabindex="0"
                    title="Open source A10"
                  >
                    A10
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Discovery’s “Unification III” is the distant-future payoff to Spock’s 24th-century work. StarTrek.com’s official recap says the Vulcan–Romulan population came to coexist on the planet Ni’Var for centuries as part of the Federation. By the 32nd century, Ni’Var has left the Federation amid political conflict over SB-19, a long-distance transport experiment that some believed caused the Burn. The episode presents a governing quorum with a Romulan elder, a Vulcan purist, and a Romulo-Vulcan representative, making the diversity of the unified society visible. The Romulans have not simply become Vulcans, nor have the Vulcans become Romulans. The society is a plural political community shaped by centuries of argument and accommodation. This is the culmination of the unification movement, but not the erasure of cultural difference. [A10]
                    </p>
                  </div>
                </details>
              </div>
            </details>
          </section>
          <section class="archive-section" data-section="tomed-dossier" id="tomed-dossier">
            <div class="section-heading">
              <div class="section-kicker">2311 / PRIMARY-SOURCE DOSSIER</div>
              <h2>The Tomed Incident: Evidence, Treaty &amp; Aftermath</h2>
              <p>
                A dedicated examination of the 2311 crisis, the Treaty of Algeron, and the gap between what the screen establishes and what licensed fiction adds. Each chapter opens independently; continuity labels remain attached to the claims they support.
              </p>
            </div>
            <details
              class="chapter"
              data-search="method / how to read this appendix three layers of evidence — never blend them prime screen canon episodes and films. these establish the tomed reference, the long gap in contact, the 2311 treaty date, the cloaking restriction, and later exceptions. the exact event narrative remains sparse. licensed beta canon novels and other licensed tie-ins. they can add named people, ships, motives, covert operations, and political detail. those additions describe that book’s continuity—not facts confirmed on television. secondary summaries fan-maintained databases and interviews help locate plot details and authorial intent. they are not substitutes for the novel itself. where a plot detail relies on a secondary summary, it is labeled as such. confidence labels established = explicit screen dialogue or official source.
strong inference = chronology or context points to it, but screen text does not state it directly. continuity labels working rule: a novel may explain the gap; it does not retroactively become the episode. source key definitions:
sc1 = star trek: the next generation, “the neutral zone” (1988), transcript.
sc2 = star trek: enterprise, “these are the voyages…” (2005), transcript.
sc3 = star trek: the next generation, “the pegasus” (1993), transcript.
sc4 = star trek: deep space nine, “defiant” (1994), transcript; the episode specifies the romulan loan’s operating conditions.
sc5 = startrek.com retrospective on ds9’s “inquisition” (2018), which identifies this episode as the introduction of section 31.
sc6 = startrek.com “section 31’s place within starfleet” (2025), summarizes the organization’s charter roots.
sc7 = startrek.com “who is rachel garrett?” (2025), identifies her enterprise-c history and 2344 narendra iii encounter.
bc1 = simon &amp; schuster publisher page for david r. george iii, serpents among the ruins.
bc2 = official startrek.com interview with george, 2014.
bc3 = trekcore interview with george, 2014, including the author’s account of the research premise.
bc4 = memory beta plot summary, a fan-maintained secondary summary of the licensed novel; use only as a guide to the book’s plot, not as an authority on screen canon.
ex1 = diane duane’s first-person account of inventing the rihannsu language and her statement that trek novels are noncanonical.
ex2 = star trek book club list of the five rihannsu novels.
ex3 = startrek.com primer on vulcan/romulan origins and the unknown date/details of the sundering.

confidence categories are editorial labels used by this appendix, not official franchise terminology."
              id="tomed-tomed-2"
              open="open"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 2</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Three layers of evidence — never blend them</h3>
              </summary>
              <div class="chapter-body">
                <h3>Three layers of evidence — never blend them</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>PRIME SCREEN CANON</h4>
                    <p>
                      Episodes and films. These establish the Tomed reference, the long gap in contact, the 2311 Treaty date, the cloaking restriction, and later exceptions. The exact event narrative remains sparse.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>LICENSED BETA CANON</h4>
                    <p>
                      Novels and other licensed tie-ins. They can add named people, ships, motives, covert operations, and political detail. Those additions describe that book’s continuity—not facts confirmed on television.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>SECONDARY SUMMARIES</h4>
                    <p>
                      Fan-maintained databases and interviews help locate plot details and authorial intent. They are not substitutes for the novel itself. Where a plot detail relies on a secondary summary, it is labeled as such.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>CONFIDENCE LABELS</h4>
                    <p>
                      ESTABLISHED = explicit screen dialogue or official source.<br/>STRONG INFERENCE = chronology or context points to it, but screen text does not state it directly.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>CONTINUITY LABELS</h4>
                    <p>
                      Working rule: a novel may explain the gap; it does not retroactively become the episode.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC2"
                    role="button"
                    tabindex="0"
                    title="Open source BC2"
                  >
                    BC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC4"
                    role="button"
                    tabindex="0"
                    title="Open source BC4"
                  >
                    BC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC2"
                    role="button"
                    tabindex="0"
                    title="Open source SC2"
                  >
                    SC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC4"
                    role="button"
                    tabindex="0"
                    title="Open source SC4"
                  >
                    SC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC5"
                    role="button"
                    tabindex="0"
                    title="Open source SC5"
                  >
                    SC5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC6"
                    role="button"
                    tabindex="0"
                    title="Open source SC6"
                  >
                    SC6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC7"
                    role="button"
                    tabindex="0"
                    title="Open source SC7"
                  >
                    SC7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Source key definitions:<br/>SC1 = Star Trek: The Next Generation, “The Neutral Zone” (1988), transcript.<br/>SC2 = Star Trek: Enterprise, “These Are the Voyages…” (2005), transcript.<br/>SC3 = Star Trek: The Next Generation, “The Pegasus” (1993), transcript.<br/>SC4 = Star Trek: Deep Space Nine, “Defiant” (1994), transcript; the episode specifies the Romulan loan’s operating conditions.<br/>SC5 = StarTrek.com retrospective on DS9’s “Inquisition” (2018), which identifies this episode as the introduction of Section 31.<br/>SC6 = StarTrek.com “Section 31’s Place Within Starfleet” (2025), summarizes the organization’s Charter roots.<br/>SC7 = StarTrek.com “Who is Rachel Garrett?” (2025), identifies her Enterprise-C history and 2344 Narendra III encounter.<br/>BC1 = Simon &amp; Schuster publisher page for David R. George III, Serpents Among the Ruins.<br/>BC2 = official StarTrek.com interview with George, 2014.<br/>BC3 = TrekCore interview with George, 2014, including the author’s account of the research premise.<br/>BC4 = Memory Beta plot summary, a fan-maintained secondary summary of the licensed novel; use only as a guide to the book’s plot, not as an authority on screen canon.<br/>EX1 = Diane Duane’s first-person account of inventing the Rihannsu language and her statement that Trek novels are noncanonical.<br/>EX2 = Star Trek Book Club list of the five Rihannsu novels.<br/>EX3 = StarTrek.com primer on Vulcan/Romulan origins and the unknown date/details of the Sundering.<br/>Confidence categories are editorial labels used by this appendix, not official franchise terminology.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="primary record / screen canon the three on-screen anchors tng  /  “the neutral zone” first screen anchor for tomed. data reports no romulan contact for 53 years, 7 months, 18 days. geordi later says the last encounter with romulans was decades earlier and cost thousands of lives. the episode does not narrate tomed itself. ent  /  “these are the voyages…” riker dates the treaty of algeron to 2311 and says it redefined the romulan neutral zone. he also summarizes the ban on cloaking technology aboard starfleet vessels. tng  /  “the pegasus” picard says the federation specifically agreed not to develop cloaking technology. pressman calls this a mistake; picard answers that the treaty kept the peace for 60 years.  screen canon gives the treaty’s date and strategic effect. it does not supply the incident’s operational history. sc1. the next generation, “the neutral zone,” season 1 (first aired 1988). transcript lines 456–459 give the 53 years, 7 months, 18 days with no contact; lines 834–836 have geordi say the last encounter was decades earlier and “cost thousands of lives.” the relationship between those two statements is contextually strong: the episode also says the romulans have not been in contact since the tomed incident. however, the episode does not repeat “tomed” in the casualty line. avoid pretending the two statements are one single explicit sentence.
url: https://transcripts.foreverdreaming.org/viewtopic.php?t=97618

sc2. enterprise, “these are the voyages…” riker identifies 2311 as the treaty of algeron year and says it redefined the neutral zone; he also summarizes the starfleet cloaking restriction. transcript url: https://www.chakoteya.net/enterprise/98.htm

sc3. the next generation, “the pegasus,” season 7. transcript lines 1222–1234 have picard say that under the treaty the federation specifically agreed not to develop cloaking technology; he says the treaty has kept the peace for 60 years. url: https://transcripts.foreverdreaming.org/viewtopic.php?t=98862

these transcripts are transcriptions rather than paramount-produced screenplay pdfs, but they track the aired dialogue. the source text should be checked against the episode if exact punctuation or a quotation is important."
              id="tomed-tomed-3"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 3</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>The three on-screen anchors</h3>
              </summary>
              <div class="chapter-body">
                <h3>The three on-screen anchors</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>TNG  /  “THE NEUTRAL ZONE”</h4>
                    <p>
                      First screen anchor for Tomed. Data reports no Romulan contact for 53 years, 7 months, 18 days. Geordi later says the last encounter with Romulans was decades earlier and cost thousands of lives. The episode does not narrate Tomed itself.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>ENT  /  “THESE ARE THE VOYAGES…”</h4>
                    <p>
                      Riker dates the Treaty of Algeron to 2311 and says it redefined the Romulan Neutral Zone. He also summarizes the ban on cloaking technology aboard Starfleet vessels.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>TNG  /  “THE PEGASUS”</h4>
                    <p>
                      Picard says the Federation specifically agreed not to develop cloaking technology. Pressman calls this a mistake; Picard answers that the treaty kept the peace for 60 years.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>
                      Screen canon gives the treaty’s date and strategic effect. It does not supply the incident’s operational history.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC2"
                    role="button"
                    tabindex="0"
                    title="Open source SC2"
                  >
                    SC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      SC1. The Next Generation, “The Neutral Zone,” Season 1 (first aired 1988). Transcript lines 456–459 give the 53 years, 7 months, 18 days with no contact; lines 834–836 have Geordi say the last encounter was decades earlier and “cost thousands of lives.” The relationship between those two statements is contextually strong: the episode also says the Romulans have not been in contact since the Tomed Incident. However, the episode does not repeat “Tomed” in the casualty line. Avoid pretending the two statements are one single explicit sentence.<br/>URL: https://transcripts.foreverdreaming.org/viewtopic.php?t=97618<br/>SC2. Enterprise, “These Are the Voyages…” Riker identifies 2311 as the Treaty of Algeron year and says it redefined the Neutral Zone; he also summarizes the Starfleet cloaking restriction. Transcript URL: https://www.chakoteya.net/Enterprise/98.htm<br/>SC3. The Next Generation, “The Pegasus,” Season 7. Transcript lines 1222–1234 have Picard say that under the Treaty the Federation specifically agreed not to develop cloaking technology; he says the treaty has kept the peace for 60 years. URL: https://transcripts.foreverdreaming.org/viewtopic.php?t=98862<br/>These transcripts are transcriptions rather than Paramount-produced screenplay PDFs, but they track the aired dialogue. The source text should be checked against the episode if exact punctuation or a quotation is important.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="chronology / what “2311” really means 2311 is explicit for the treaty; tomed is triangulated treaty 2311  explicit date in enterprise dialogue tng gap 2364  53 years, 7 months, 18 days since contact author 2003  novel dramatizes tomed as a 2311 event what can be stated confidently the treaty is dated to 2311 on screen. tng places tomed before the 53-year silence that ends in 2364. the novel’s 2311 setting matches that chronology. what should not be overstated no screen character says, in a single direct date statement, “the tomed incident occurred in 2311.” treat the tomed = 2311 placement as a strong chronology, not an isolated screen timestamp.  best label: “tomed, c. 2311; treaty of algeron, 2311.” the date nuance is central. “these are the voyages…” supplies the explicit year 2311 for the treaty of algeron. “the neutral zone” supplies the elapsed interval since romulan contact: 53 years, 7 months, 18 days (and establishes no contact since the tomed incident). these anchors place tomed around the treaty date, but the screen dialogue does not provide a separate calendar-date sentence for tomed.

david r. george’s novel is marketed as the lost era 2311 and explicitly situates the tomed incident in that year. this aligns with the screen chronology, but is still a novel’s framing. publisher page: https://www.simonandschuster.net/books/serpents-among-the-ruins/david-r-george-iii/star-trek-the-next-generation/9780743464048
author interview: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/

preferred phrasing for downstream writing: “tomed, c. 2311; the treaty of algeron was signed in 2311.” avoid stating that an episode explicitly dates tomed to 2311."
              id="tomed-tomed-4"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 4</span><span class="chapter-badges"><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>2311 is explicit for the Treaty; Tomed is triangulated</h3>
              </summary>
              <div class="chapter-body">
                <h3>2311 is explicit for the Treaty; Tomed is triangulated</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>TREATY</h4>
                    <p>2311</p>
                  </div>
                  <div class="fact-card">
                    <p>Explicit date in Enterprise dialogue</p>
                  </div>
                  <div class="fact-card">
                    <h4>TNG GAP</h4>
                    <p>2364</p>
                  </div>
                  <div class="fact-card">
                    <p>53 years, 7 months, 18 days since contact</p>
                  </div>
                  <div class="fact-card">
                    <h4>AUTHOR</h4>
                    <p>2003</p>
                  </div>
                  <div class="fact-card">
                    <p>Novel dramatizes Tomed as a 2311 event</p>
                  </div>
                  <div class="fact-card">
                    <h4>WHAT CAN BE STATED CONFIDENTLY</h4>
                    <p>
                      The Treaty is dated to 2311 on screen. TNG places Tomed before the 53-year silence that ends in 2364. The novel’s 2311 setting matches that chronology.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>WHAT SHOULD NOT BE OVERSTATED</h4>
                    <p>
                      No screen character says, in a single direct date statement, “The Tomed Incident occurred in 2311.” Treat the Tomed = 2311 placement as a strong chronology, not an isolated screen timestamp.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>BEST LABEL: “Tomed, c. 2311; Treaty of Algeron, 2311.”</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC2"
                    role="button"
                    tabindex="0"
                    title="Open source SC2"
                  >
                    SC2
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The date nuance is central. “These Are the Voyages…” supplies the explicit year 2311 for the Treaty of Algeron. “The Neutral Zone” supplies the elapsed interval since Romulan contact: 53 years, 7 months, 18 days (and establishes no contact since the Tomed Incident). These anchors place Tomed around the treaty date, but the screen dialogue does not provide a separate calendar-date sentence for Tomed.<br/>David R. George’s novel is marketed as The Lost Era 2311 and explicitly situates the Tomed Incident in that year. This aligns with the screen chronology, but is still a novel’s framing. Publisher page: https://www.simonandschuster.net/books/Serpents-Among-the-Ruins/David-R-George-III/Star-Trek-The-Next-Generation/9780743464048<br/>Author interview: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/<br/>Preferred phrasing for downstream writing: “Tomed, c. 2311; the Treaty of Algeron was signed in 2311.” Avoid stating that an episode explicitly dates Tomed to 2311.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="primary record / casualty language “thousands of lives”: direct dialogue, indirect attribution what the episode says geordi’s line in “the neutral zone” is that the last encounter with the romulans was decades ago and cost thousands of lives. data separately identifies 53 years, 7 months, 18 days without contact; the episode links the absence to tomed. what the author says george later described the screen facts he used: tomed was the final direct contact before 2364, cost thousands of lives, and led to the treaty of algeron. his statement is useful author commentary on how he read the episode. evidence note the casualty figure is well supported by the episode’s context and by the novel’s author. but the transcript does not give a standalone sentence that explicitly says “the tomed incident killed thousands.”  confidence: high for “thousands died in the last romulan encounter”; high-context for naming that encounter as tomed. sc1 transcript lines 834–836: geordi says, “last time we encountered them was decades ago. cost thousands of lives.” lines 456–459: data says there had been no contact for 53 years, 7 months, 18 days. the episode links the long silence to the tomed incident elsewhere in the same conversation/episode context.
url: https://transcripts.foreverdreaming.org/viewtopic.php?t=97618

bc3 author interview lines 142–144. george says the audience knew tomed marked the last direct contact before 2364, cost thousands of lives, and resulted in the treaty that prevented federation cloaking development. he explicitly states he used those details as the basis for his story. this confirms the author's intended reading, but does not add a new on-screen scene.
url: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/

editorial judgment: keep the current field guide’s central casualty claim but phrase it with its evidentiary context, e.g., “the episode associates the last romulan encounter before the 53-year silence with thousands of deaths; later author commentary identifies that encounter as tomed.”"
              id="tomed-tomed-5"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 5</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>“Thousands of lives”: direct dialogue, indirect attribution</h3>
              </summary>
              <div class="chapter-body">
                <h3>“Thousands of lives”: direct dialogue, indirect attribution</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>WHAT THE EPISODE SAYS</h4>
                    <p>
                      Geordi’s line in “The Neutral Zone” is that the last encounter with the Romulans was decades ago and cost thousands of lives. Data separately identifies 53 years, 7 months, 18 days without contact; the episode links the absence to Tomed.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>WHAT THE AUTHOR SAYS</h4>
                    <p>
                      George later described the screen facts he used: Tomed was the final direct contact before 2364, cost thousands of lives, and led to the Treaty of Algeron. His statement is useful author commentary on how he read the episode.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>EVIDENCE NOTE</h4>
                    <p>
                      The casualty figure is well supported by the episode’s context and by the novel’s author. But the transcript does not give a standalone sentence that explicitly says “the Tomed Incident killed thousands.”
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>
                      Confidence: HIGH for “thousands died in the last Romulan encounter”; HIGH-CONTEXT for naming that encounter as Tomed.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      SC1 transcript lines 834–836: Geordi says, “Last time we encountered them was decades ago. Cost thousands of lives.” Lines 456–459: Data says there had been no contact for 53 years, 7 months, 18 days. The episode links the long silence to the Tomed Incident elsewhere in the same conversation/episode context.<br/>URL: https://transcripts.foreverdreaming.org/viewtopic.php?t=97618<br/>BC3 author interview lines 142–144. George says the audience knew Tomed marked the last direct contact before 2364, cost thousands of lives, and resulted in the Treaty that prevented Federation cloaking development. He explicitly states he used those details as the basis for his story. This confirms the author's intended reading, but does not add a new on-screen scene.<br/>URL: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/<br/>Editorial judgment: keep the current field guide’s central casualty claim but phrase it with its evidentiary context, e.g., “The episode associates the last Romulan encounter before the 53-year silence with thousands of deaths; later author commentary identifies that encounter as Tomed.”
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="treaty of algeron / on-screen terms the treaty’s two hard edges  border settlement cloaking restriction enterprise summarizes a ban on use of cloaking technology aboard starfleet vessels. in “the pegasus,” picard says the federation specifically agreed not to develop cloaking technology. strategic price the federation accepts a technological constraint in exchange for a peace framework that picard says held for 60 years. pressman calls it a mistake; picard defends its stabilizing result. not a blanket ban on all future use ds9 establishes a specific romulan loan for the defiant, restricted to the gamma quadrant and exchanged for dominion intelligence. it is a negotiated exception, not evidence the treaty disappeared. sc2. enterprise “these are the voyages…”: riker says 2311; the treaty redefined the romulan neutral zone and outlawed the use of cloaking technology on starfleet vessels. transcript: https://www.chakoteya.net/enterprise/98.htm

sc3. tng “the pegasus”: picard says the federation specifically agreed not to develop cloaking technology under the treaty; picard tells pressman that the treaty has kept the peace for 60 years. transcript lines 1222–1234: https://transcripts.foreverdreaming.org/viewtopic.php?t=98862

sc4. ds9 “defiant”: sisko explains the romulan loan of a cloak; under the agreement the defiant can use it only in the gamma quadrant and must provide all intelligence reports on the dominion. transcript lines 202–209: https://www.uucp.hu/mirror/www.chakoteya.net/ds9/455.htm

nuance: screen dialogue does not give the full treaty. it is safer to say the treaty imposed a federation cloaking development/use restriction than to assert a detailed legal code of every permitted technology or application. the ds9 loan is an explicit, narrow accommodation. it does not demonstrate that federation ships could cloak freely or that the treaty was formally rewritten in its entirety."
              id="tomed-tomed-6"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 6</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>The treaty’s two hard edges</h3>
              </summary>
              <div class="chapter-body">
                <h3>The treaty’s two hard edges</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>BORDER SETTLEMENT</p>
                  </div>
                  <div class="fact-card">
                    <h4>CLOAKING RESTRICTION</h4>
                    <p>
                      Enterprise summarizes a ban on use of cloaking technology aboard Starfleet vessels. In “The Pegasus,” Picard says the Federation specifically agreed not to develop cloaking technology.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>STRATEGIC PRICE</h4>
                    <p>
                      The Federation accepts a technological constraint in exchange for a peace framework that Picard says held for 60 years. Pressman calls it a mistake; Picard defends its stabilizing result.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>NOT A BLANKET BAN ON ALL FUTURE USE</h4>
                    <p>
                      DS9 establishes a specific Romulan loan for the Defiant, restricted to the Gamma Quadrant and exchanged for Dominion intelligence. It is a negotiated exception, not evidence the treaty disappeared.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-SC2"
                    role="button"
                    tabindex="0"
                    title="Open source SC2"
                  >
                    SC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC4"
                    role="button"
                    tabindex="0"
                    title="Open source SC4"
                  >
                    SC4
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      SC2. Enterprise “These Are the Voyages…”: Riker says 2311; the Treaty redefined the Romulan Neutral Zone and outlawed the use of cloaking technology on Starfleet vessels. Transcript: https://www.chakoteya.net/Enterprise/98.htm<br/>SC3. TNG “The Pegasus”: Picard says the Federation specifically agreed not to develop cloaking technology under the Treaty; Picard tells Pressman that the treaty has kept the peace for 60 years. Transcript lines 1222–1234: https://transcripts.foreverdreaming.org/viewtopic.php?t=98862<br/>SC4. DS9 “Defiant”: Sisko explains the Romulan loan of a cloak; under the agreement the Defiant can use it only in the Gamma Quadrant and must provide all intelligence reports on the Dominion. Transcript lines 202–209: https://www.uucp.hu/mirror/www.chakoteya.net/DS9/455.htm<br/>Nuance: screen dialogue does not give the full treaty. It is safer to say the treaty imposed a Federation cloaking development/use restriction than to assert a detailed legal code of every permitted technology or application. The DS9 loan is an explicit, narrow accommodation. It does not demonstrate that Federation ships could cloak freely or that the treaty was formally rewritten in its entirety.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="treaty of algeron / implementation the defiant: exception, not repeal romulan loan one cloak supplied by the romulans to the federation permitted zone gamma quadrant only. the arrangement is tied to the defiant’s mission against the dominion. required exchange the federation must provide the romulans with all intelligence reports on the dominion. interpretation a limited operational license shows treaty implementation could be negotiated. it does not prove general federation cloaking development was now allowed.  the cloak is a controlled loan with a narrow mission envelope — not a new starfleet standard. ds9 “defiant,” transcript at lines 202–209. sisko says the defiant carries a cloaking device loaned by the romulans to the federation. he states the agreement limits its use to the gamma quadrant and requires all federation intelligence reports on the dominion to be shared with the romulans. source url: https://www.uucp.hu/mirror/www.chakoteya.net/ds9/455.htm

this is a very useful post-tomed detail: the treaty is not an immutable magic wall; the governments can negotiate a highly constrained exception when both consider it strategically necessary. do not overstate it as a permanent amendment or as a permission to develop federation cloak technology. the scene supports a loan/operating agreement, limited use, and intelligence exchange."
              id="tomed-tomed-7"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 7</span><span class="chapter-badges"><span class="badge badge-tomed">Tomed dossier</span></span>
                </div>
                <h3>The Defiant: exception, not repeal</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Defiant: exception, not repeal</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>ROMULAN LOAN</h4>
                    <p>One cloak supplied by the Romulans to the Federation</p>
                  </div>
                  <div class="fact-card">
                    <h4>PERMITTED ZONE</h4>
                    <p>
                      Gamma Quadrant only. The arrangement is tied to the Defiant’s mission against the Dominion.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>REQUIRED EXCHANGE</h4>
                    <p>
                      The Federation must provide the Romulans with all intelligence reports on the Dominion.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>INTERPRETATION</h4>
                    <p>
                      A limited operational license shows treaty implementation could be negotiated. It does not prove general Federation cloaking development was now allowed.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>
                      The cloak is a controlled loan with a narrow mission envelope — not a new Starfleet standard.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC4"
                    role="button"
                    tabindex="0"
                    title="Open source SC4"
                  >
                    SC4
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      DS9 “Defiant,” transcript at lines 202–209. Sisko says the Defiant carries a cloaking device loaned by the Romulans to the Federation. He states the agreement limits its use to the Gamma Quadrant and requires all Federation intelligence reports on the Dominion to be shared with the Romulans. Source URL: https://www.uucp.hu/mirror/www.chakoteya.net/DS9/455.htm<br/>This is a very useful post-Tomed detail: the treaty is not an immutable magic wall; the governments can negotiate a highly constrained exception when both consider it strategically necessary. Do not overstate it as a permanent amendment or as a permission to develop Federation cloak technology. The scene supports a loan/operating agreement, limited use, and intelligence exchange.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="canon boundaries / the unwritten incident what the episodes do not tell us cause no screen account identifies the immediate trigger or chain of escalation. location no screen dialogue establishes a specific tomed battle site or coordinates. command no screen source names a romulan admiral, captain, or ship called irw tomed. operations no screen source describes a starfleet covert mission, boarding action, or sabotage plan. responsibility no screen source assigns the incident to section 31 or identifies a sanctioned false-flag operation. treaty text no full treaty document, exact boundary map, or complete list of legal provisions is shown.  the screen record is sparse by design. “unknown” is a legitimate historical finding. this slide lists gaps in the primary screen record, not assertions that no tie-in has ever filled them. the next generation “the neutral zone” provides the name tomed and the length of the silence, and the broader consequences; enterprise dates the treaty; the pegasus describes the cloaking restriction. none of those cited episodes narrates the tomed operation.

when expanding the event, identify which novel or game is supplying the missing data. do not convert absence of screen detail into permission to assert the beta story as the unique hidden truth.

sc1 url: https://transcripts.foreverdreaming.org/viewtopic.php?t=97618
sc2 url: https://www.chakoteya.net/enterprise/98.htm
sc3 url: https://transcripts.foreverdreaming.org/viewtopic.php?t=98862"
              id="tomed-tomed-8"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 8</span><span class="chapter-badges"><span class="badge badge-tomed">Tomed dossier</span></span>
                </div>
                <h3>What the episodes do not tell us</h3>
              </summary>
              <div class="chapter-body">
                <h3>What the episodes do not tell us</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>CAUSE</h4>
                    <p>No screen account identifies the immediate trigger or chain of escalation.</p>
                  </div>
                  <div class="fact-card">
                    <h4>LOCATION</h4>
                    <p>No screen dialogue establishes a specific Tomed battle site or coordinates.</p>
                  </div>
                  <div class="fact-card">
                    <h4>COMMAND</h4>
                    <p>No screen source names a Romulan admiral, captain, or ship called IRW Tomed.</p>
                  </div>
                  <div class="fact-card">
                    <h4>OPERATIONS</h4>
                    <p>
                      No screen source describes a Starfleet covert mission, boarding action, or sabotage plan.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>RESPONSIBILITY</h4>
                    <p>
                      No screen source assigns the incident to Section 31 or identifies a sanctioned false-flag operation.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>TREATY TEXT</h4>
                    <p>
                      No full treaty document, exact boundary map, or complete list of legal provisions is shown.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>
                      The screen record is sparse by design. “Unknown” is a legitimate historical finding.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC2"
                    role="button"
                    tabindex="0"
                    title="Open source SC2"
                  >
                    SC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      This slide lists gaps in the primary screen record, not assertions that no tie-in has ever filled them. The Next Generation “The Neutral Zone” provides the name Tomed and the length of the silence, and the broader consequences; Enterprise dates the treaty; The Pegasus describes the cloaking restriction. None of those cited episodes narrates the Tomed operation.<br/>When expanding the event, identify which novel or game is supplying the missing data. Do not convert absence of screen detail into permission to assert the beta story as the unique hidden truth.<br/>SC1 URL: https://transcripts.foreverdreaming.org/viewtopic.php?t=97618<br/>SC2 URL: https://www.chakoteya.net/Enterprise/98.htm<br/>SC3 URL: https://transcripts.foreverdreaming.org/viewtopic.php?t=98862
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="licensed fiction / the lost era serpents among the ruins (2003) bibliographic record author: david r. george iii
publisher: pocket books / star trek
publication: 1 september 2003
series: the lost era 2311
isbn-13: 978-0-7434-6404-8
publisher listing: 384 pages (ebook listing) publisher synopsis: the novel’s premise a prototype starship, uss universe, suffers a disastrous inaugural hyperwarp test near romulan space. the event appears to confirm romulan suspicions that the federation is testing a weapon of mass destruction. political tensions among klingons, romulans, and the federation intensify; captain john harriman of enterprise-b is drawn toward a final confrontation. licensed beta canon this novel is the principal detailed tomed dramatization — not a screen-canon episode or a transcript of unseen events. publisher record: simon &amp; schuster, serpents among the ruins, by david r. george iii. page title identifies “the lost era 2311”; the official synopsis describes the uss universe’s disastrous first hyperwarp flight near romulan space and the resulting suspicion that the federation is testing a weapon of mass destruction. it establishes the basic premise as the publisher presents it. product details list pocket books/star trek, september 1, 2003, 384 pages, isbn13 9780743464048.
url: https://www.simonandschuster.net/books/serpents-among-the-ruins/david-r-george-iii/star-trek-the-next-generation/9780743464048

author’s official startrek.com interview confirms that serpents was his first lost era novel and dates his first excursion into the era to 2003: https://www.startrek.com/news/5-minutes-with-david-r-george-iii

trekcore’s 2014 interview has george say that his editor pointed him to tomed, an event mentioned but never fully explained in tng, and that he based the story on the known screen facts. that is author commentary, not an additional screen source: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/"
              id="tomed-tomed-9"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 9</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Serpents Among the Ruins (2003)</h3>
              </summary>
              <div class="chapter-body">
                <h3>Serpents Among the Ruins (2003)</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>BIBLIOGRAPHIC RECORD</h4>
                    <p>
                      Author: David R. George III<br/>Publisher: Pocket Books / Star Trek<br/>Publication: 1 September 2003<br/>Series: The Lost Era 2311<br/>ISBN-13: 978-0-7434-6404-8<br/>Publisher listing: 384 pages (eBook listing)
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>PUBLISHER SYNOPSIS: THE NOVEL’S PREMISE</h4>
                    <p>
                      A prototype starship, USS Universe, suffers a disastrous inaugural hyperwarp test near Romulan space. The event appears to confirm Romulan suspicions that the Federation is testing a weapon of mass destruction. Political tensions among Klingons, Romulans, and the Federation intensify; Captain John Harriman of Enterprise-B is drawn toward a final confrontation.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>LICENSED BETA CANON</h4>
                    <p>
                      This novel is the principal detailed Tomed dramatization — not a screen-canon episode or a transcript of unseen events.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC2"
                    role="button"
                    tabindex="0"
                    title="Open source BC2"
                  >
                    BC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Publisher record: Simon &amp; Schuster, Serpents Among the Ruins, by David R. George III. Page title identifies “The Lost Era 2311”; the official synopsis describes the USS Universe’s disastrous first hyperwarp flight near Romulan space and the resulting suspicion that the Federation is testing a weapon of mass destruction. It establishes the basic premise as the publisher presents it. Product details list Pocket Books/Star Trek, September 1, 2003, 384 pages, ISBN13 9780743464048.<br/>URL: https://www.simonandschuster.net/books/Serpents-Among-the-Ruins/David-R-George-III/Star-Trek-The-Next-Generation/9780743464048<br/>Author’s official StarTrek.com interview confirms that Serpents was his first Lost Era novel and dates his first excursion into the era to 2003: https://www.startrek.com/news/5-minutes-with-david-r-george-iii<br/>TrekCore’s 2014 interview has George say that his editor pointed him to Tomed, an event mentioned but never fully explained in TNG, and that he based the story on the known screen facts. That is author commentary, not an additional screen source: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="beta canon / how the novel fills the gap the novel’s tomed narrative: expanded chain of events test flight uss universe attempts a prototype hyperwarp flight. disaster the trial catastrophically ravages space near romulan territory. misread signal romulan leadership interprets the event as possible federation weapons testing. escalation military deployments and political pressure build across the neutral zone. confrontation harriman and enterprise-b become central to the crisis and its resolution.  the chain above is the beta-canon explanation; the publisher synopsis directly confirms the first four beats at summary level. the publisher synopsis directly confirms the core setup: uss universe's first hyperwarp trial causes a disaster in space near the romulan empire; this appears to confirm romulan suspicions of a federation weapon; tensions escalate; harriman's enterprise-b becomes central to the confrontation. (bc1)

more granular summaries of the book (including memory beta) describe the operation as involving the romulan flagship irw tomed and a final confrontation with romulan forces; these are details from the novel’s beta-canon plot and should be checked against the licensed text for quotations or fine-grained sequencing. (bc4)

the author's later interview makes clear that the point of departure was the limited tng evidence. (bc3)

bc1 url: https://www.simonandschuster.net/books/serpents-among-the-ruins/david-r-george-iii/star-trek-the-next-generation/9780743464048
bc3 url: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/
bc4 url: https://memory-beta.fandom.com/wiki/serpents_among_the_ruins

caution: the plot outline is not presented as screen canon. some details here are taken from secondary plot summaries because the complete novel text was not available for direct quotation during this source audit. for exact page-cited use in the manuscript, verify against a physical or authorized digital copy."
              id="tomed-tomed-10"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 10</span><span class="chapter-badges"><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>The novel’s Tomed narrative: expanded chain of events</h3>
              </summary>
              <div class="chapter-body">
                <h3>The novel’s Tomed narrative: expanded chain of events</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>TEST FLIGHT</h4>
                    <p>USS Universe attempts a prototype hyperwarp flight.</p>
                  </div>
                  <div class="fact-card">
                    <h4>DISASTER</h4>
                    <p>The trial catastrophically ravages space near Romulan territory.</p>
                  </div>
                  <div class="fact-card">
                    <h4>MISREAD SIGNAL</h4>
                    <p>Romulan leadership interprets the event as possible Federation weapons testing.</p>
                  </div>
                  <div class="fact-card">
                    <h4>ESCALATION</h4>
                    <p>Military deployments and political pressure build across the Neutral Zone.</p>
                  </div>
                  <div class="fact-card">
                    <h4>CONFRONTATION</h4>
                    <p>Harriman and Enterprise-B become central to the crisis and its resolution.</p>
                  </div>
                  <div class="fact-card">
                    <p>
                      The chain above is the beta-canon explanation; the publisher synopsis directly confirms the first four beats at summary level.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC4"
                    role="button"
                    tabindex="0"
                    title="Open source BC4"
                  >
                    BC4
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The publisher synopsis directly confirms the core setup: USS Universe's first hyperwarp trial causes a disaster in space near the Romulan Empire; this appears to confirm Romulan suspicions of a Federation weapon; tensions escalate; Harriman's Enterprise-B becomes central to the confrontation. (BC1)<br/>More granular summaries of the book (including Memory Beta) describe the operation as involving the Romulan flagship IRW Tomed and a final confrontation with Romulan forces; these are details from the novel’s beta-canon plot and should be checked against the licensed text for quotations or fine-grained sequencing. (BC4)<br/>The author's later interview makes clear that the point of departure was the limited TNG evidence. (BC3)<br/>BC1 URL: https://www.simonandschuster.net/books/Serpents-Among-the-Ruins/David-R-George-III/Star-Trek-The-Next-Generation/9780743464048<br/>BC3 URL: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/<br/>BC4 URL: https://memory-beta.fandom.com/wiki/Serpents_Among_the_Ruins<br/>Caution: the plot outline is not presented as screen canon. Some details here are taken from secondary plot summaries because the complete novel text was not available for direct quotation during this source audit. For exact page-cited use in the manuscript, verify against a physical or authorized digital copy.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="characters / what can be safely attributed harriman, demora sulu — and rachel garrett john harriman screen: captain of enterprise-b in star trek generations.
beta: the publisher synopsis names him as the captain drawn into the tomed crisis and its final confrontation. demora sulu screen: appears aboard enterprise-b in generations.
beta: george says serpents focused primarily on harriman and demora; later works explore her captaincy. her detailed tomed role belongs to the novel. rachel garrett screen: established as enterprise-c captain at narendra iii in 2344.
no consulted screen source or publisher synopsis places her in the tomed operation. do not assign her a tomed role without a specific text citation.  garrett check harriman: star trek generations establishes him as captain of the enterprise-b. the official publisher synopsis for serpents names captain john harriman of the enterprise-b as the officer drawn into the 2311 crisis. bc1 provides that beta-canon role.

demora sulu: she is shown aboard enterprise-b in generations. george explains that serpents focused primarily on john harriman and demora sulu; the author describes extensive character development of demora in serpents. trekcore interview lines 140–153: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/ . do not treat her detailed beta-canon job description or later command history as dialogue in the film.

rachel garrett: official startrek.com biography notes that she and the enterprise-c disappeared in 2344 after a romulan attack near narendra iii and reappeared in 2366. this fixes her best-known screen anchor decades after tomed. the consulted screen sources and publisher synopsis do not establish her as a tomed participant. this is an evidence gap rather than proof of non-existence: only claim a tomed role if the exact novel/episode passage is found and cited.
sc7 url: https://www.startrek.com/news/who-is-rachel-garrett

the user's broader manuscript may intentionally connect garrett with an archival trail, but this appendix must not claim the franchise source record already confirms that connection."
              id="tomed-tomed-11"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 11</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Harriman, Demora Sulu — and Rachel Garrett</h3>
              </summary>
              <div class="chapter-body">
                <h3>Harriman, Demora Sulu — and Rachel Garrett</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>JOHN HARRIMAN</h4>
                    <p>
                      Screen: captain of Enterprise-B in Star Trek Generations.<br/>Beta: the publisher synopsis names him as the captain drawn into the Tomed crisis and its final confrontation.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>DEMORA SULU</h4>
                    <p>
                      Screen: appears aboard Enterprise-B in Generations.<br/>Beta: George says Serpents focused primarily on Harriman and Demora; later works explore her captaincy. Her detailed Tomed role belongs to the novel.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>RACHEL GARRETT</h4>
                    <p>
                      Screen: established as Enterprise-C captain at Narendra III in 2344.<br/>No consulted screen source or publisher synopsis places her in the Tomed operation. Do not assign her a Tomed role without a specific text citation.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>GARRETT CHECK</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC2"
                    role="button"
                    tabindex="0"
                    title="Open source BC2"
                  >
                    BC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC7"
                    role="button"
                    tabindex="0"
                    title="Open source SC7"
                  >
                    SC7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Harriman: Star Trek Generations establishes him as captain of the Enterprise-B. The official publisher synopsis for Serpents names Captain John Harriman of the Enterprise-B as the officer drawn into the 2311 crisis. BC1 provides that beta-canon role.<br/>Demora Sulu: She is shown aboard Enterprise-B in Generations. George explains that Serpents focused primarily on John Harriman and Demora Sulu; the author describes extensive character development of Demora in Serpents. TrekCore interview lines 140–153: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/ . Do not treat her detailed beta-canon job description or later command history as dialogue in the film.<br/>Rachel Garrett: official StarTrek.com biography notes that she and the Enterprise-C disappeared in 2344 after a Romulan attack near Narendra III and reappeared in 2366. This fixes her best-known screen anchor decades after Tomed. The consulted screen sources and publisher synopsis do not establish her as a Tomed participant. This is an evidence gap rather than proof of non-existence: only claim a Tomed role if the exact novel/episode passage is found and cited.<br/>SC7 URL: https://www.startrek.com/news/who-is-rachel-garrett<br/>The user's broader manuscript may intentionally connect Garrett with an archival trail, but this appendix must not claim the franchise source record already confirms that connection.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="section 31 / a critical source check does any source put section 31 behind tomed? what screen canon establishes section 31 is introduced in ds9 “inquisition” (1998). later enterprise material ties its name to article 14, section 31 of the starfleet charter; official startrek.com says it reaches back to starfleet’s beginnings.  the screen episodes do not identify section 31 as an architect of tomed. the publisher synopsis does not mention section 31. george says he built the novel from the tng details; available summaries describe starfleet operatives and covert action, but not a proven section 31 authorization chain. source verdict do not retrofit “article 14 / section 31” into tomed simply because the organization is described as charter-rooted. sc5. startrek.com retrospective says the ds9 episode “inquisition” premiered april 8, 1998 and introduced fans to section 31 as a secretive, unsanctioned entity within starfleet intelligence. url: https://www.startrek.com/news/20-years-later-ds9s-inquisition

sc6. startrek.com 2025 article “section 31’s place within starfleet” says section 31, described as a secretive sect of starfleet intelligence, has been around since the beginning of the federation and starfleet, and describes article 14 of starfleet’s charter as authorizing extraordinary measures. url: https://www.startrek.com/en-un/news/section-31-place-within-starfleet

tomed-specific evidence: tng “the neutral zone,” enterprise “these are the voyages…,” tng “the pegasus,” the official publisher synopsis of serpents, and george’s interview do not establish a section 31-directed tomed operation. george describes the book as based on the details supplied by the tng episode. publisher synopsis: https://www.simonandschuster.net/books/serpents-among-the-ruins/david-r-george-iii/star-trek-the-next-generation/9780743464048 ; author interview: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/

important logic: the fact that section 31 is described as existing from the federation’s beginning makes its existence in 2311 possible under current screen framing. it does not prove participation in any particular operation. existence ≠ involvement. the term “section 31” also should not be substituted for all generic starfleet intelligence, special operations, or covert activity."
              id="tomed-tomed-12"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 12</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Does any source put Section 31 behind Tomed?</h3>
              </summary>
              <div class="chapter-body">
                <h3>Does any source put Section 31 behind Tomed?</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>WHAT SCREEN CANON ESTABLISHES</h4>
                    <p>
                      Section 31 is introduced in DS9 “Inquisition” (1998). Later Enterprise material ties its name to Article 14, Section 31 of the Starfleet Charter; official StarTrek.com says it reaches back to Starfleet’s beginnings.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>
                      The screen episodes do not identify Section 31 as an architect of Tomed. The publisher synopsis does not mention Section 31. George says he built the novel from the TNG details; available summaries describe Starfleet operatives and covert action, but not a proven Section 31 authorization chain.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>SOURCE VERDICT</h4>
                    <p>
                      Do not retrofit “Article 14 / Section 31” into Tomed simply because the organization is described as charter-rooted.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC5"
                    role="button"
                    tabindex="0"
                    title="Open source SC5"
                  >
                    SC5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC6"
                    role="button"
                    tabindex="0"
                    title="Open source SC6"
                  >
                    SC6
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      SC5. StarTrek.com retrospective says the DS9 episode “Inquisition” premiered April 8, 1998 and introduced fans to Section 31 as a secretive, unsanctioned entity within Starfleet Intelligence. URL: https://www.startrek.com/news/20-years-later-ds9s-inquisition<br/>SC6. StarTrek.com 2025 article “Section 31’s Place Within Starfleet” says Section 31, described as a secretive sect of Starfleet Intelligence, has been around since the beginning of the Federation and Starfleet, and describes Article 14 of Starfleet’s charter as authorizing extraordinary measures. URL: https://www.startrek.com/en-un/news/section-31-place-within-starfleet<br/>Tomed-specific evidence: TNG “The Neutral Zone,” Enterprise “These Are the Voyages…,” TNG “The Pegasus,” the official publisher synopsis of Serpents, and George’s interview do not establish a Section 31-directed Tomed operation. George describes the book as based on the details supplied by the TNG episode. Publisher synopsis: https://www.simonandschuster.net/books/Serpents-Among-the-Ruins/David-R-George-III/Star-Trek-The-Next-Generation/9780743464048 ; author interview: https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/<br/>Important logic: the fact that Section 31 is described as existing from the Federation’s beginning makes its existence in 2311 possible under current screen framing. It does not prove participation in any particular operation. Existence ≠ involvement. The term “Section 31” also should not be substituted for all generic Starfleet intelligence, special operations, or covert activity.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="other expanded universe / rihannsu what duane’s rihannsu books add — and do not add the rihannsu sequence my enemy, my ally (1984)
the romulan way (1987; co-written with peter morwood)
swordhunt (2000)
honor blade (2000)
the empty chair (2006) its contribution duane created the rihannsu language layer and a richer cultural/ethical vocabulary, including the society’s self-understanding. it is an influential literary portrait of romulan life, not the official historical record of tomed. the author’s own canon warning duane explicitly wrote that trek novels are considered “noncanonical.” her 2024 account explains that she invented the rihannsu language for the novels; the glossary appears at the end of the romulan way. screen writers retain final authority over canon. ex2. star trek book club lists the five-book rihannsu sequence: my enemy, my ally; the romulan way; swordhunt; honor blade; and the empty chair. this is a reference listing, not a publisher catalog page. url: https://www.startrekbookclub.com/storyline/rihannsu/

ex1. diane duane’s own blog entry “on inventing a romulan language” (25 june 2024) is unusually valuable first-person evidence. she explicitly says trek novels are considered noncanonical and that the real final word lies with the tv/movie writers. she explains how she designed the rihannsu sound system and vocabulary; the glossary appears at the end of the romulan way. url: https://www.dianeduane.com/outofambit/2024/06/25/on-inventing-a-romulan-language/

ex3. startrek.com’s vulcan/romulan primer states that the precise date and details of the split are unclear and discusses possible origins. this reinforces the broader rule that screen canon leaves major early cultural-history gaps for tie-in fiction to fill. url: https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification

relevance to tomed: rihannsu material is excellent cultural context, but the cited sources do not provide a competing screen-canon explanation of the 2311 tomed incident. it should not be presented as a second tomed battle account."
              id="tomed-tomed-13"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 13</span><span class="chapter-badges"><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>What Duane’s Rihannsu books add — and do not add</h3>
              </summary>
              <div class="chapter-body">
                <h3>What Duane’s Rihannsu books add — and do not add</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE RIHANNSU SEQUENCE</h4>
                    <p>
                      My Enemy, My Ally (1984)<br/>The Romulan Way (1987; co-written with Peter Morwood)<br/>Swordhunt (2000)<br/>Honor Blade (2000)<br/>The Empty Chair (2006)
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>ITS CONTRIBUTION</h4>
                    <p>
                      Duane created the Rihannsu language layer and a richer cultural/ethical vocabulary, including the society’s self-understanding. It is an influential literary portrait of Romulan life, not the official historical record of Tomed.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE AUTHOR’S OWN CANON WARNING</h4>
                    <p>
                      Duane explicitly wrote that Trek novels are considered “noncanonical.” Her 2024 account explains that she invented the Rihannsu language for the novels; the glossary appears at the end of The Romulan Way. Screen writers retain final authority over canon.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-EX1"
                    role="button"
                    tabindex="0"
                    title="Open source EX1"
                  >
                    EX1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-EX2"
                    role="button"
                    tabindex="0"
                    title="Open source EX2"
                  >
                    EX2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-EX3"
                    role="button"
                    tabindex="0"
                    title="Open source EX3"
                  >
                    EX3
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      EX2. Star Trek Book Club lists the five-book Rihannsu sequence: My Enemy, My Ally; The Romulan Way; Swordhunt; Honor Blade; and The Empty Chair. This is a reference listing, not a publisher catalog page. URL: https://www.startrekbookclub.com/storyline/rihannsu/<br/>EX1. Diane Duane’s own blog entry “On Inventing a Romulan Language” (25 June 2024) is unusually valuable first-person evidence. She explicitly says Trek novels are considered noncanonical and that the real final word lies with the TV/movie writers. She explains how she designed the Rihannsu sound system and vocabulary; the glossary appears at the end of The Romulan Way. URL: https://www.dianeduane.com/outofambit/2024/06/25/on-inventing-a-romulan-language/<br/>EX3. StarTrek.com’s Vulcan/Romulan primer states that the precise date and details of the split are unclear and discusses possible origins. This reinforces the broader rule that screen canon leaves major early cultural-history gaps for tie-in fiction to fill. URL: https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification<br/>Relevance to Tomed: Rihannsu material is excellent cultural context, but the cited sources do not provide a competing screen-canon explanation of the 2311 Tomed Incident. It should not be presented as a second Tomed battle account.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="continuity matrix / source-by-source which source can support which claim?  question  screen canon  serpents (beta) other expanded tomed’s timing c.2311 by chronology; treaty date is explicit set in 2311 rihannsu not the tomed date source immediate cause not given universe hyperwarp disaster no competing screen account identified romulan interpretation not given possible wmd test novel-specific political interpretation operational actors not named harriman / enterprise-b focus; further covert cast in beta summaries not a tomed source section 31 not tied to tomed not established treaty terms neutral zone redrawn; cloak limit can dramatize negotiation aftermath no full treaty document culture / ethics limited screen texture novel adds politics and character context rihannsu adds language and custom this is an editorial crosswalk, not a ranking of all tie-in books. screen column is based on tng “the neutral zone,” enterprise “these are the voyages…,” tng “the pegasus,” ds9 “defiant,” and official startrek.com pages about section 31 and rachel garrett. beta column is based on the simon &amp; schuster publisher synopsis for serpents and david r. george’s interviews; very granular plot details need the novel text. expanded-canon column refers primarily to diane duane’s rihannsu sequence and her own explanation of how she created its language.

the “section 31” row is deliberately conservative: the fact that section 31 exists by 2154 does not establish that it orchestrated tomed in 2311. no verified source checked for this appendix makes that claim.

sources: sc1 https://transcripts.foreverdreaming.org/viewtopic.php?t=97618 ; sc2 https://www.chakoteya.net/enterprise/98.htm ; sc3 https://transcripts.foreverdreaming.org/viewtopic.php?t=98862 ; sc4 https://www.uucp.hu/mirror/www.chakoteya.net/ds9/455.htm ; bc1 https://www.simonandschuster.net/books/serpents-among-the-ruins/david-r-george-iii/star-trek-the-next-generation/9780743464048 ; bc3 https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/ ; ex1 https://www.dianeduane.com/outofambit/2024/06/25/on-inventing-a-romulan-language/"
              id="tomed-tomed-14"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 14</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Which source can support which claim?</h3>
              </summary>
              <div class="chapter-body">
                <h3>Which source can support which claim?</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>QUESTION</p>
                  </div>
                  <div class="fact-card">
                    <p>SCREEN CANON</p>
                  </div>
                  <div class="fact-card">
                    <p>SERPENTS (BETA)</p>
                  </div>
                  <div class="fact-card">
                    <h4>OTHER EXPANDED</h4>
                    <p>Tomed’s timing</p>
                  </div>
                  <div class="fact-card">
                    <h4>c.2311 by chronology; treaty date is explicit</h4>
                    <p>Set in 2311</p>
                  </div>
                  <div class="fact-card">
                    <h4>Rihannsu not the Tomed date source</h4>
                    <p>Immediate cause</p>
                  </div>
                  <div class="fact-card">
                    <h4>Not given</h4>
                    <p>Universe hyperwarp disaster</p>
                  </div>
                  <div class="fact-card">
                    <h4>No competing screen account identified</h4>
                    <p>Romulan interpretation</p>
                  </div>
                  <div class="fact-card">
                    <h4>Not given</h4>
                    <p>Possible WMD test</p>
                  </div>
                  <div class="fact-card">
                    <h4>Novel-specific political interpretation</h4>
                    <p>Operational actors</p>
                  </div>
                  <div class="fact-card">
                    <h4>Not named</h4>
                    <p>Harriman / Enterprise-B focus; further covert cast in beta summaries</p>
                  </div>
                  <div class="fact-card">
                    <h4>Not a Tomed source</h4>
                    <p>Section 31</p>
                  </div>
                  <div class="fact-card">
                    <h4>Not tied to Tomed</h4>
                    <p>Not established</p>
                  </div>
                  <div class="fact-card">
                    <h4>Treaty terms</h4>
                    <p>Neutral Zone redrawn; cloak limit</p>
                  </div>
                  <div class="fact-card">
                    <h4>Can dramatize negotiation aftermath</h4>
                    <p>No full treaty document</p>
                  </div>
                  <div class="fact-card">
                    <h4>Culture / ethics</h4>
                    <p>Limited screen texture</p>
                  </div>
                  <div class="fact-card">
                    <h4>Novel adds politics and character context</h4>
                    <p>Rihannsu adds language and custom</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC2"
                    role="button"
                    tabindex="0"
                    title="Open source BC2"
                  >
                    BC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC4"
                    role="button"
                    tabindex="0"
                    title="Open source BC4"
                  >
                    BC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-EX1"
                    role="button"
                    tabindex="0"
                    title="Open source EX1"
                  >
                    EX1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-EX2"
                    role="button"
                    tabindex="0"
                    title="Open source EX2"
                  >
                    EX2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-EX3"
                    role="button"
                    tabindex="0"
                    title="Open source EX3"
                  >
                    EX3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC2"
                    role="button"
                    tabindex="0"
                    title="Open source SC2"
                  >
                    SC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC4"
                    role="button"
                    tabindex="0"
                    title="Open source SC4"
                  >
                    SC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC5"
                    role="button"
                    tabindex="0"
                    title="Open source SC5"
                  >
                    SC5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC6"
                    role="button"
                    tabindex="0"
                    title="Open source SC6"
                  >
                    SC6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC7"
                    role="button"
                    tabindex="0"
                    title="Open source SC7"
                  >
                    SC7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      This is an editorial crosswalk, not a ranking of all tie-in books. Screen column is based on TNG “The Neutral Zone,” Enterprise “These Are the Voyages…,” TNG “The Pegasus,” DS9 “Defiant,” and official StarTrek.com pages about Section 31 and Rachel Garrett. Beta column is based on the Simon &amp; Schuster publisher synopsis for Serpents and David R. George’s interviews; very granular plot details need the novel text. Expanded-canon column refers primarily to Diane Duane’s Rihannsu sequence and her own explanation of how she created its language.<br/>The “Section 31” row is deliberately conservative: the fact that Section 31 exists by 2154 does not establish that it orchestrated Tomed in 2311. No verified source checked for this appendix makes that claim.<br/>Sources: SC1 https://transcripts.foreverdreaming.org/viewtopic.php?t=97618 ; SC2 https://www.chakoteya.net/Enterprise/98.htm ; SC3 https://transcripts.foreverdreaming.org/viewtopic.php?t=98862 ; SC4 https://www.uucp.hu/mirror/www.chakoteya.net/DS9/455.htm ; BC1 https://www.simonandschuster.net/books/Serpents-Among-the-Ruins/David-R-George-III/Star-Trek-The-Next-Generation/9780743464048 ; BC3 https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/ ; EX1 https://www.dianeduane.com/outofambit/2024/06/25/on-inventing-a-romulan-language/
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="evidence ledger / claim-by-claim evidence, confidence, and the wording to use treaty is dated 2311 sc2: riker gives the year directly. high / explicit “the treaty of algeron was signed in 2311.” tomed occurred c.2311 sc1 silence interval + sc2 treaty date; bc1 title/year. high / chronology “tomed, c. 2311.” thousands died sc1 geordi line; context links to last pre-silence contact. high / contextual “the last romulan encounter cost thousands of lives.” federation cloak development barred sc3 picard explicitly says not to develop; sc2 summarizes use ban. high / explicit “the treaty restricted federation cloaking technology.” uss universe triggered crisis bc1 publisher synopsis only. beta-only “in serpents, the universe trial triggers the crisis.” section 31 orchestrated tomed no tomed-specific source located. unverified “no source checked establishes section 31 involvement.” rachel garrett was a tomed operative no cited source assigns her this role; sc7 anchors her at narendra iii in 2344. unverified do not assign this role without direct citation. claim-by-claim details:

1. treaty date. explicit screen source: enterprise “these are the voyages…” riker says 2311. high confidence, explicit. wording should attach 2311 to the treaty.

2. tomed timing. tng “the neutral zone” states there has been no contact for 53 years, 7 months, 18 days; another line says the last romulan encounter was decades ago and cost thousands of lives. the absence is linked to tomed in the episode. enterprise independently sets the treaty date to 2311. the publisher’s novel also sets tomed in 2311. this gives a strong c.2311 inference, but does not make the episode’s treaty-date dialogue a direct tomed date.

3. casualties. the 1988 tng line is direct; its attribution to tomed is contextual. george’s author interview says this was his reading of the fixed screen facts. good confidence, but phrase context accurately.

4. cloak restrictions. tng “the pegasus” explicitly says the federation agreed not to develop cloaking technology. enterprise also summarizes a ban on use aboard starfleet vessels. phrase broadly as a restriction; do not invent a full treaty text.

5. uss universe. beta-only; publisher synopsis confirms the disaster premise.

6. section 31. the organization exists in screen canon well before tomed under the later starfleet charter framing, but no source checked connects it to the 2311 event. this is not proof an author cannot write such a connection in new fiction; it is a statement about the current cited record.

7. rachel garrett. startrek.com anchors her to the 2344 enterprise-c / narendra iii event. no source in this audit links her to tomed. avoid claim that she was there absent a direct, page-specific source."
              id="tomed-tomed-15"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 15</span><span class="chapter-badges"><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Evidence, confidence, and the wording to use</h3>
              </summary>
              <div class="chapter-body">
                <h3>Evidence, confidence, and the wording to use</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>Treaty is dated 2311</h4>
                    <p>SC2: Riker gives the year directly.</p>
                  </div>
                  <div class="fact-card">
                    <h4>HIGH / EXPLICIT</h4>
                    <p>“The Treaty of Algeron was signed in 2311.”</p>
                  </div>
                  <div class="fact-card">
                    <h4>Tomed occurred c.2311</h4>
                    <p>SC1 silence interval + SC2 treaty date; BC1 title/year.</p>
                  </div>
                  <div class="fact-card">
                    <h4>HIGH / CHRONOLOGY</h4>
                    <p>“Tomed, c. 2311.”</p>
                  </div>
                  <div class="fact-card">
                    <h4>Thousands died</h4>
                    <p>SC1 Geordi line; context links to last pre-silence contact.</p>
                  </div>
                  <div class="fact-card">
                    <h4>HIGH / CONTEXTUAL</h4>
                    <p>“The last Romulan encounter cost thousands of lives.”</p>
                  </div>
                  <div class="fact-card">
                    <h4>Federation cloak development barred</h4>
                    <p>SC3 Picard explicitly says not to develop; SC2 summarizes use ban.</p>
                  </div>
                  <div class="fact-card">
                    <h4>HIGH / EXPLICIT</h4>
                    <p>“The Treaty restricted Federation cloaking technology.”</p>
                  </div>
                  <div class="fact-card">
                    <h4>USS Universe triggered crisis</h4>
                    <p>BC1 publisher synopsis only.</p>
                  </div>
                  <div class="fact-card">
                    <h4>BETA-ONLY</h4>
                    <p>“In Serpents, the Universe trial triggers the crisis.”</p>
                  </div>
                  <div class="fact-card">
                    <h4>Section 31 orchestrated Tomed</h4>
                    <p>No Tomed-specific source located.</p>
                  </div>
                  <div class="fact-card">
                    <h4>UNVERIFIED</h4>
                    <p>“No source checked establishes Section 31 involvement.”</p>
                  </div>
                  <div class="fact-card">
                    <h4>Rachel Garrett was a Tomed operative</h4>
                    <p>No cited source assigns her this role; SC7 anchors her at Narendra III in 2344.</p>
                  </div>
                  <div class="fact-card">
                    <h4>UNVERIFIED</h4>
                    <p>Do not assign this role without direct citation.</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC2"
                    role="button"
                    tabindex="0"
                    title="Open source BC2"
                  >
                    BC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC4"
                    role="button"
                    tabindex="0"
                    title="Open source BC4"
                  >
                    BC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC2"
                    role="button"
                    tabindex="0"
                    title="Open source SC2"
                  >
                    SC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC4"
                    role="button"
                    tabindex="0"
                    title="Open source SC4"
                  >
                    SC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC5"
                    role="button"
                    tabindex="0"
                    title="Open source SC5"
                  >
                    SC5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC6"
                    role="button"
                    tabindex="0"
                    title="Open source SC6"
                  >
                    SC6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC7"
                    role="button"
                    tabindex="0"
                    title="Open source SC7"
                  >
                    SC7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Claim-by-claim details:<br/>1. Treaty date. Explicit screen source: Enterprise “These Are the Voyages…” Riker says 2311. High confidence, explicit. Wording should attach 2311 to the treaty.<br/>2. Tomed timing. TNG “The Neutral Zone” states there has been no contact for 53 years, 7 months, 18 days; another line says the last Romulan encounter was decades ago and cost thousands of lives. The absence is linked to Tomed in the episode. Enterprise independently sets the treaty date to 2311. The publisher’s novel also sets Tomed in 2311. This gives a strong c.2311 inference, but does not make the episode’s treaty-date dialogue a direct Tomed date.<br/>3. Casualties. The 1988 TNG line is direct; its attribution to Tomed is contextual. George’s author interview says this was his reading of the fixed screen facts. Good confidence, but phrase context accurately.<br/>4. Cloak restrictions. TNG “The Pegasus” explicitly says the Federation agreed not to develop cloaking technology. Enterprise also summarizes a ban on use aboard Starfleet vessels. Phrase broadly as a restriction; do not invent a full treaty text.<br/>5. USS Universe. Beta-only; publisher synopsis confirms the disaster premise.<br/>6. Section 31. The organization exists in screen canon well before Tomed under the later Starfleet Charter framing, but no source checked connects it to the 2311 event. This is not proof an author cannot write such a connection in new fiction; it is a statement about the current cited record.<br/>7. Rachel Garrett. StarTrek.com anchors her to the 2344 Enterprise-C / Narendra III event. No source in this audit links her to Tomed. Avoid claim that she was there absent a direct, page-specific source.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="aftermath / the long romulan silence a 53-year diplomatic silence was not total inactivity  2311  treaty of algeron; neutral zone redefined; cloaking restriction established.  2344  narendra iii: enterprise-c responds to a klingon outpost distress call; later remembered as a turning point in federation–klingon relations.  2346  khitomer massacre: a romulan attack on a klingon colony. the no-contact period did not mean the empire was inactive.  2364  tng “the neutral zone”: first direct re-contact after 53 years, 7 months, 18 days. 2370s treaty’s cloak constraint is stressed by the pegasus scandal and a narrow romulan cloak loan to the defiant for dominion intelligence.  “isolation” means no normal direct contact — not no romulan activity, no covert interference, or no consequences. 2311. the treaty of algeron is dated to 2311 by enterprise “these are the voyages…”. its border and cloak clauses are the long-term framework.

2344. startrek.com’s rachel garrett biography identifies the enterprise-c response to a distress call at narendra iii in 2344. the canonical story is “yesterday’s enterprise.” official page: https://www.startrek.com/news/who-is-rachel-garrett

2346. “sins of the father”/ds9-era references and the backstory of khitomer establish the romulan attack on the klingon colony. the tng “neutral zone” line from worf about his parents being killed at khitomer gives the emotional residue; not direct tomed detail.

2364. “the neutral zone” first-contact encounter ends the 53-year, 7-month, 18-day absence. transcript lines 456–459.

2370s. “the pegasus” challenges the treaty; ds9 “defiant” gives the defiant’s special loan conditions. this chronology shows the treaty and the silence do not freeze all activity. romulan intelligence and military action during the absence still matter, as do narrow negotiated accommodations later.

use “diplomatic silence / absence of direct contact” rather than asserting absolute isolation from all covert influence or regional affairs."
              id="tomed-tomed-16"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 16</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>A 53-year diplomatic silence was not total inactivity</h3>
              </summary>
              <div class="chapter-body">
                <h3>A 53-year diplomatic silence was not total inactivity</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>2311</p>
                  </div>
                  <div class="fact-card">
                    <p>Treaty of Algeron; Neutral Zone redefined; cloaking restriction established.</p>
                  </div>
                  <div class="fact-card">
                    <p>2344</p>
                  </div>
                  <div class="fact-card">
                    <p>
                      Narendra III: Enterprise-C responds to a Klingon outpost distress call; later remembered as a turning point in Federation–Klingon relations.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>2346</p>
                  </div>
                  <div class="fact-card">
                    <p>
                      Khitomer massacre: a Romulan attack on a Klingon colony. The no-contact period did not mean the Empire was inactive.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>2364</p>
                  </div>
                  <div class="fact-card">
                    <p>TNG “The Neutral Zone”: first direct re-contact after 53 years, 7 months, 18 days.</p>
                  </div>
                  <div class="fact-card">
                    <h4>2370s</h4>
                    <p>
                      Treaty’s cloak constraint is stressed by the Pegasus scandal and a narrow Romulan cloak loan to the Defiant for Dominion intelligence.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>
                      “Isolation” means no normal direct contact — not no Romulan activity, no covert interference, or no consequences.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC4"
                    role="button"
                    tabindex="0"
                    title="Open source SC4"
                  >
                    SC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC7"
                    role="button"
                    tabindex="0"
                    title="Open source SC7"
                  >
                    SC7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      2311. The Treaty of Algeron is dated to 2311 by Enterprise “These Are the Voyages…”. Its border and cloak clauses are the long-term framework.<br/>2344. StarTrek.com’s Rachel Garrett biography identifies the Enterprise-C response to a distress call at Narendra III in 2344. The canonical story is “Yesterday’s Enterprise.” Official page: https://www.startrek.com/news/who-is-rachel-garrett<br/>2346. “Sins of the Father”/DS9-era references and the backstory of Khitomer establish the Romulan attack on the Klingon colony. The TNG “Neutral Zone” line from Worf about his parents being killed at Khitomer gives the emotional residue; not direct Tomed detail.<br/>2364. “The Neutral Zone” first-contact encounter ends the 53-year, 7-month, 18-day absence. Transcript lines 456–459.<br/>2370s. “The Pegasus” challenges the treaty; DS9 “Defiant” gives the Defiant’s special loan conditions. This chronology shows the treaty and the silence do not freeze all activity. Romulan intelligence and military action during the absence still matter, as do narrow negotiated accommodations later.<br/>Use “diplomatic silence / absence of direct contact” rather than asserting absolute isolation from all covert influence or regional affairs.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="editorial conclusion / the record the responsible historical statement prime screen canon tomed is the last known direct encounter before a 53-year absence; the treaty of algeron is dated to 2311, redefines the neutral zone, and constrains federation cloaking technology. licensed beta canon serpents among the ruins supplies a specific causality chain: the uss universe hyperwarp disaster, romulan threat perception, escalation, and harriman’s enterprise-b confrontation. unresolved no cited source establishes that section 31 engineered tomed or that rachel garrett took part. those ideas require a clearly labeled new interpretation or a direct source citation.  a careful account does not make the history smaller. it makes the distinction between evidence and invention visible. this appendix concludes with three separate layers.

screen canon: tomed is the event after which contact was absent for 53 years, 7 months, 18 days; the last prior encounter is associated with thousands of deaths. the 2311 date belongs explicitly to the treaty of algeron, while tomed’s exact screen dating is chronological. the treaty redefines the neutral zone and imposes a federation cloaking restriction. picard says it maintained peace for 60 years.

beta canon: serpents among the ruins is the licensed novel that provides the well-known uss universe / hyperwarp crisis and a detailed narrative around harriman and enterprise-b. it is one version of the missing history, not the only screen-canonical truth.

unresolved: no source checked supports section 31 orchestration or a rachel garrett role at tomed. the organization’s charter roots make existence before 2311 plausible, not involvement. garrett is firmly anchored by screen canon to the 2344 enterprise-c response at narendra iii.

recommended manuscript phrasing: “the screen record tells us the consequences; the novel offers one possible mechanism. the political truth of tomed remains larger than the version any one witness—or any one book—can prove.”"
              id="tomed-tomed-19"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 19</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>The responsible historical statement</h3>
              </summary>
              <div class="chapter-body">
                <h3>The responsible historical statement</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>PRIME SCREEN CANON</h4>
                    <p>
                      Tomed is the last known direct encounter before a 53-year absence; the Treaty of Algeron is dated to 2311, redefines the Neutral Zone, and constrains Federation cloaking technology.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>LICENSED BETA CANON</h4>
                    <p>
                      Serpents Among the Ruins supplies a specific causality chain: the USS Universe hyperwarp disaster, Romulan threat perception, escalation, and Harriman’s Enterprise-B confrontation.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>UNRESOLVED</h4>
                    <p>
                      No cited source establishes that Section 31 engineered Tomed or that Rachel Garrett took part. Those ideas require a clearly labeled new interpretation or a direct source citation.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>
                      A careful account does not make the history smaller. It makes the distinction between evidence and invention visible.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC2"
                    role="button"
                    tabindex="0"
                    title="Open source BC2"
                  >
                    BC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC4"
                    role="button"
                    tabindex="0"
                    title="Open source BC4"
                  >
                    BC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC2"
                    role="button"
                    tabindex="0"
                    title="Open source SC2"
                  >
                    SC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC4"
                    role="button"
                    tabindex="0"
                    title="Open source SC4"
                  >
                    SC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC5"
                    role="button"
                    tabindex="0"
                    title="Open source SC5"
                  >
                    SC5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC6"
                    role="button"
                    tabindex="0"
                    title="Open source SC6"
                  >
                    SC6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC7"
                    role="button"
                    tabindex="0"
                    title="Open source SC7"
                  >
                    SC7
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      This appendix concludes with three separate layers.<br/>Screen canon: Tomed is the event after which contact was absent for 53 years, 7 months, 18 days; the last prior encounter is associated with thousands of deaths. The 2311 date belongs explicitly to the Treaty of Algeron, while Tomed’s exact screen dating is chronological. The treaty redefines the Neutral Zone and imposes a Federation cloaking restriction. Picard says it maintained peace for 60 years.<br/>Beta canon: Serpents Among the Ruins is the licensed novel that provides the well-known USS Universe / hyperwarp crisis and a detailed narrative around Harriman and Enterprise-B. It is one version of the missing history, not the only screen-canonical truth.<br/>Unresolved: no source checked supports Section 31 orchestration or a Rachel Garrett role at Tomed. The organization’s charter roots make existence before 2311 plausible, not involvement. Garrett is firmly anchored by screen canon to the 2344 Enterprise-C response at Narendra III.<br/>Recommended manuscript phrasing: “The screen record tells us the consequences; the novel offers one possible mechanism. The political truth of Tomed remains larger than the version any one witness—or any one book—can prove.”
                    </p>
                  </div>
                </details>
              </div>
            </details>
          </section>
          <section class="archive-section" data-section="moa" id="moa">
            <div class="section-heading">
              <div class="section-kicker">ARCHIVE SECTION // TRILOGY OVERLAY</div>
              <h2>MOA. Measures of Accountability Dossiers</h2>
              <p>
                Declassified directives, Senate reckonings, ChR Ra’tar flagship specs, and Pre-Sundering accountability covenants from Tidus Phoenix’s three-volume trilogy (2375–2384 CE).
              </p>
              <div
                class="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-[#906824]/40"
                id="moa-book-filter-bar"
              >
                <span class="font-mono text-xs uppercase tracking-wider text-[#C0A36A] mr-1">SPOILER GUARD // VOLUME FILTER:</span><button type="button" data-moa-book-filter="all" class="px-2.5 py-1 rounded text-xs font-mono bg-[#142410] text-[#4ADE80] border border-[#4ADE80]">ALL VOLUMES (I–III)</button><button type="button" data-moa-book-filter="Book I" class="px-2.5 py-1 rounded text-xs font-mono bg-[#0B0D0A]/80 text-[#D8D5CA]/80 hover:border-[#C0A36A] border border-[#5F5541]/60">BOOK I ONLY (NO VOL II–III SPOILERS)</button><button type="button" data-moa-book-filter="Book II" class="px-2.5 py-1 rounded text-xs font-mono bg-[#0B0D0A]/80 text-[#D8D5CA]/80 hover:border-[#C0A36A] border border-[#5F5541]/60">UP TO BOOK II (NO VOL III SPOILERS)</button><button type="button" data-moa-book-filter="Book III" class="px-2.5 py-1 rounded text-xs font-mono bg-[#0B0D0A]/80 text-[#D8D5CA]/80 hover:border-[#C0A36A] border border-[#5F5541]/60">BOOK III</button>
              </div>
            </div>
            <details
              class="chapter"
              data-continuity="moa"
              data-book="Book I"
              data-book-num="1"
              data-search="iv. measures of accountability the ra'tar directive &amp; node 01 subspace architecture declassified overview of ra'tar node 01—the autonomous imperial intelligence and accountability ledger established after the dominion war. book i why the nocturnal ra'tar? named for the apex nocturnal raptor of ch'rihan that hunts in total silence, the ra'tar directorate was chartered to audit tal shiar overreach, senate corruption, and clandestine neutral zone operations following the costly dominion war. measures of accountability protocol triggered when imperial command decisions threaten the survival of the rihannsu state, the protocol grants designated fleet and senate arbiters access to unredacted alpha, beta, and black-vault telemetry. the post-romulus preservation matrix encrypted quantum-singularity data cores aboard chr ra'tar preserve the unbroken civilizational record from pre-sundering old vulcan through the 24th-century senate crisis. exclusive trilogy mode dossier linking the diegetic interface of this codex to the narrative spine of measures of accountability."
              id="moa-ratar-directive"
              open="open"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Measures of Accountability · Book I (MOA)</span><span class="chapter-badges"><span class="badge badge-screen">MOA · Book I</span></span>
                </div>
                <h3>The Ra'tar Directive &amp; Node 01 Subspace Architecture</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Ra'tar Directive &amp; Node 01 Subspace Architecture</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>WHY THE NOCTURNAL RA'TAR?</h4>
                    <p>
                      Named for the apex nocturnal raptor of ch'Rihan that hunts in total silence, the Ra'tar Directorate was chartered to audit Tal Shiar overreach, Senate corruption, and clandestine Neutral Zone operations following the costly Dominion War.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>MEASURES OF ACCOUNTABILITY PROTOCOL</h4>
                    <p>
                      Triggered when Imperial command decisions threaten the survival of the Rihannsu state, the Protocol grants designated Fleet and Senate arbiters access to unredacted Alpha, Beta, and Black-Vault telemetry.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE POST-ROMULUS PRESERVATION MATRIX</h4>
                    <p>
                      Encrypted quantum-singularity data cores aboard ChR Ra'tar preserve the unbroken civilizational record from Pre-Sundering Old Vulcan through the 24th-century Senate crisis.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Book I"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Book I"
                  >
                    MOA: Book I
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SD: 54812.4"
                    role="button"
                    tabindex="0"
                    title="Open source SD: 54812.4"
                  >
                    SD: 54812.4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Core Protocol"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Core Protocol"
                  >
                    MOA: Core Protocol
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-Ra'tar Node 01"
                    role="button"
                    tabindex="0"
                    title="Open source Ra'tar Node 01"
                  >
                    Ra'tar Node 01
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Book III"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Book III"
                  >
                    MOA: Book III
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Exclusive Trilogy Mode dossier linking the diegetic interface of this Codex to the narrative spine of Measures of Accountability.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-continuity="moa"
              data-book="Book I"
              data-book-num="1"
              data-search="iv. measures of accountability the post-dominion reckoning &amp; the shadow ledger of 2378 inside the shiar senate's secret inquiry into senator vreenak's assassination, the omarion nebula catastrophe, and reman shock-troop casualties. book i the vreenak inquiry while officially attributed to dominion sabotage, forensic reconstructions inside ra'tar node 01 uncovered anomalous data-rod signatures pointing toward covert starfleet/garak fabrication—fueling a quiet faction demanding strategic reckoning. the reman fault line having used reman cohorts as expendable shock troops across the cardassian front, the continuing committee ignored warnings from galae line commanders of an imminent insurrection in the dilithium mines of ch'havran. trilogy mode overlay examining the political pressure cooker between the end of the dominion war (2375) and shinzon's coup (2379)."
              id="moa-senate-reckoning-2378"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Measures of Accountability · Book I (MOA)</span><span class="chapter-badges"><span class="badge badge-screen">MOA · Book I</span></span>
                </div>
                <h3>The Post-Dominion Reckoning &amp; The Shadow Ledger of 2378</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Post-Dominion Reckoning &amp; The Shadow Ledger of 2378</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE VREENAK INQUIRY</h4>
                    <p>
                      While officially attributed to Dominion sabotage, forensic reconstructions inside Ra'tar Node 01 uncovered anomalous data-rod signatures pointing toward covert Starfleet/Garak fabrication—fueling a quiet faction demanding strategic reckoning.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE REMAN FAULT LINE</h4>
                    <p>
                      Having used Reman cohorts as expendable shock troops across the Cardassian front, the Continuing Committee ignored warnings from Galae line commanders of an imminent insurrection in the dilithium mines of ch'Havran.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-DS9: In the Pale Moonlight"
                    role="button"
                    tabindex="0"
                    title="Open source DS9: In the Pale Moonlight"
                  >
                    DS9: In the Pale Moonlight
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Book I"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Book I"
                  >
                    MOA: Book I
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-Star Trek Nemesis"
                    role="button"
                    tabindex="0"
                    title="Open source Star Trek Nemesis"
                  >
                    Star Trek Nemesis
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Book II"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Book II"
                  >
                    MOA: Book II
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Trilogy Mode overlay examining the political pressure cooker between the end of the Dominion War (2375) and Shinzon's coup (2379).
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-continuity="moa"
              data-book="Book II"
              data-book-num="2"
              data-search="iv. measures of accountability chr ra'tar (tactical intelligence command vessel) technical and operational profile of chr ra'tar—the modified reconnaissance warbird hosting node 01 of the shiar lore database. book ii dual-phase singularity telemetry constructed during the late-dominion war refit program, chr ra'tar combines a low-observable valdore-type wing geometry with a deep-core cryptographic vault isolated from tal shiar subspace overrides. the terminal you are using every query executed within the shiar ih’saeihr archives is routed through chr ra'tar's bridge database console, cross-referencing starfleet memory alpha intercepts with indigenous rihannsu records. bridges the landing page's warbird vista directly with the interactive warbird terminal in /archives/."
              id="moa-chr-ratar-flagship"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Measures of Accountability · Book II (MOA)</span><span class="chapter-badges"><span class="badge badge-screen">MOA · Book II</span></span>
                </div>
                <h3>ChR Ra'tar (Tactical Intelligence Command Vessel)</h3>
              </summary>
              <div class="chapter-body">
                <h3>ChR Ra'tar (Tactical Intelligence Command Vessel)</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>DUAL-PHASE SINGULARITY TELEMETRY</h4>
                    <p>
                      Constructed during the late-Dominion War refit program, ChR Ra'tar combines a low-observable Valdore-type wing geometry with a deep-core cryptographic vault isolated from Tal Shiar subspace overrides.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE TERMINAL YOU ARE USING</h4>
                    <p>
                      Every query executed within the Shiar ih’Saeihr Archives is routed through ChR Ra'tar's bridge database console, cross-referencing Starfleet Memory Alpha intercepts with indigenous Rihannsu records.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Fleet Registry"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Fleet Registry"
                  >
                    MOA: Fleet Registry
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-Clearance Level IV"
                    role="button"
                    tabindex="0"
                    title="Open source Clearance Level IV"
                  >
                    Clearance Level IV
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-Ra'tar Terminal OS"
                    role="button"
                    tabindex="0"
                    title="Open source Ra'tar Terminal OS"
                  >
                    Ra'tar Terminal OS
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Bridges the landing page's Warbird Vista directly with the interactive Warbird Terminal in /archives/.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-continuity="moa"
              data-book="Book III"
              data-book-num="3"
              data-search="0. pre-sundering antiquity the ra'tar proto-tablets &amp; pre-sundering blood oaths declassified trilogy dossier on the pre-sundering accountability covenants carried aboard the flagship eyiv s'rea and invoked by ra'tar command in the 2370s. book iii the covenant of accountability (pre-exodus) before lifting off from old vulcan, the twelve founding commanders under s'task swore the first measure of accountability: that no praetor or senate could ever surrender sovereign agency to an unexamined dogma—whether surakian logic or imperial tyranny. relics in the ra'tleihfi archive basalt and obsidian memory-shards from the pre-awakening fortress of gol-vahr were preserved beneath the shiar senate, later decoded by ra'tar node 01 analysts during the post-dominion war reckoning. visible when trilogy mode is active: connects the ancient pre-sundering philosophical compact directly to the central conflict of measures of accountability."
              id="moa-ref-era0-moa-proto-codex"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Measures of Accountability · Book III (MOA)</span><span class="chapter-badges"><span class="badge badge-screen">MOA · Book III</span></span>
                </div>
                <h3>The Ra'tar Proto-Tablets &amp; Pre-Sundering Blood Oaths</h3>
              </summary>
              <div class="chapter-body">
                <h3>The Ra'tar Proto-Tablets &amp; Pre-Sundering Blood Oaths</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>THE COVENANT OF ACCOUNTABILITY (PRE-EXODUS)</h4>
                    <p>
                      Before lifting off from Old Vulcan, the twelve founding commanders under S'task swore the First Measure of Accountability: that no Praetor or Senate could ever surrender sovereign agency to an unexamined dogma—whether Surakian logic or imperial tyranny.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>RELICS IN THE RA'TLEIHFI ARCHIVE</h4>
                    <p>
                      Basalt and obsidian memory-shards from the pre-Awakening fortress of Gol-Vahr were preserved beneath the Shiar Senate, later decoded by Ra'tar Node 01 analysts during the post-Dominion War reckoning.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Book I Appendix"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Book I Appendix"
                  >
                    MOA: Book I Appendix
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-Ra'tar Vault 00"
                    role="button"
                    tabindex="0"
                    title="Open source Ra'tar Vault 00"
                  >
                    Ra'tar Vault 00
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-MOA: Ra'tar Node 01"
                    role="button"
                    tabindex="0"
                    title="Open source MOA: Ra'tar Node 01"
                  >
                    MOA: Ra'tar Node 01
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Visible when Trilogy Mode is active: connects the ancient Pre-Sundering philosophical compact directly to the central conflict of Measures of Accountability.
                    </p>
                  </div>
                </details>
              </div>
            </details>
          </section>
          <section class="archive-section" data-section="sources" id="sources">
            <div class="section-heading">
              <div class="section-kicker">ARCHIVE SECTION</div>
              <h2>Sources &amp; Field Library</h2>
              <p>
                Read the source record separately from the historical narrative. Screen sources, licensed fiction, and production research are not interchangeable.
              </p>
            </div>
            <details
              class="chapter"
              data-search="expanded continuity the beta-canon bookshelf: where the deeper romulan texture lives diane duane  /  rihannsu my enemy, my ally (1984) • the romulan way (1987) • swordhunt (2000) • honor blade (2000) • the empty chair (2006) the lost era serpents among the ruins (2003) is a major beta-canon exploration of the 2311 tomed incident and its political aftermath. picard-era expansion last best hope (una mccormack, 2020) gives a novelized prequel lens on the evacuation and the politics surrounding picard’s mission. countdown comic star trek: countdown (2009) develops the hobus story and the events leading to nero and spock’s departure. this is expanded continuity. star trek online builds the romulan republic, new romulus, d’tan, and a post-supernova civil/political story. treat as game continuity, not screen canon. a good romulan reference library has to include beta canon because the screen stories leave large gaps. diane duane’s rihannsu sequence is the key source for the s’task migration narrative, the rihannsu self-name and language, house/clan traditions, and mnhei’sahe. the five-book series consists of my enemy, my ally; the romulan way; swordhunt; honor blade; and the empty chair. the lost era novel serpents among the ruins offers a narrative of the 2311 tomed incident. una mccormack’s picard tie-in novel last best hope expands the evacuation politics. star trek: countdown is the comic associated with the hobus name and the 2009 film’s backstory. star trek online creates a romulan republic and new romulus story that is a major game continuity, but not the current screen description of the romulan free state. the works do not all fit one master chronology. [b1–b5]"
              id="references-guide-40"
              open="open"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 40</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>The beta-canon bookshelf: where the deeper Romulan texture lives</h3>
              </summary>
              <div class="chapter-body">
                <h3>The beta-canon bookshelf: where the deeper Romulan texture lives</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>DIANE DUANE  /  RIHANNSU</h4>
                    <p>
                      My Enemy, My Ally (1984) • The Romulan Way (1987) • Swordhunt (2000) • Honor Blade (2000) • The Empty Chair (2006)
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>THE LOST ERA</h4>
                    <p>
                      Serpents Among the Ruins (2003) is a major beta-canon exploration of the 2311 Tomed Incident and its political aftermath.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>PICARD-ERA EXPANSION</h4>
                    <p>
                      Last Best Hope (Una McCormack, 2020) gives a novelized prequel lens on the evacuation and the politics surrounding Picard’s mission.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>COUNTDOWN COMIC</h4>
                    <p>
                      Star Trek: Countdown (2009) develops the Hobus story and the events leading to Nero and Spock’s departure. This is expanded continuity.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>STAR TREK ONLINE</h4>
                    <p>
                      Builds the Romulan Republic, New Romulus, D’Tan, and a post-supernova civil/political story. Treat as game continuity, not screen canon.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B2"
                    role="button"
                    tabindex="0"
                    title="Open source B2"
                  >
                    B2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B3"
                    role="button"
                    tabindex="0"
                    title="Open source B3"
                  >
                    B3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B4"
                    role="button"
                    tabindex="0"
                    title="Open source B4"
                  >
                    B4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B5"
                    role="button"
                    tabindex="0"
                    title="Open source B5"
                  >
                    B5
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      A good Romulan reference library has to include beta canon because the screen stories leave large gaps. Diane Duane’s Rihannsu sequence is the key source for the S’Task migration narrative, the Rihannsu self-name and language, house/clan traditions, and mnhei’sahe. The five-book series consists of My Enemy, My Ally; The Romulan Way; Swordhunt; Honor Blade; and The Empty Chair. The Lost Era novel Serpents Among the Ruins offers a narrative of the 2311 Tomed Incident. Una McCormack’s Picard tie-in novel Last Best Hope expands the evacuation politics. Star Trek: Countdown is the comic associated with the Hobus name and the 2009 film’s backstory. Star Trek Online creates a Romulan Republic and New Romulus story that is a major game continuity, but not the current screen description of the Romulan Free State. The works do not all fit one master chronology. [B1–B5]
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="reference  /  timeline pocket chronology: the dates worth knowing ancient / date uncertain surak’s awakening; romulan-vulcan split; later migration to romulus and remus.  2152  enterprise encounters romulan technology in “minefield”; first earth-romulan contact. 2156–2160 earth–romulan war; ends at the battle of cheron; neutral zone established.  2311  tomed incident; treaty of algeron; long romulan withdrawal. 2344 / 2346 narendra iii attack / khitomer massacre.  2364  romulans re-emerge after 53 years of isolation. 2368–2369 spock’s unification mission on romulus. 2371–2375 dominion war; tal shiar failure; romulan entry into the alliance.  2379  shinzon’s coup and the scimitar crisis in nemesis. 2385 / 2387 mars attack and rescue cancellation / romulan supernova.  2399  picard: romulan free state, diaspora, qowat milat, zhat vash. 32nd century ni’var: vulcan and romulan populations coexist in a shared polity. this chronology is a compact orientation rather than a complete year-by-year history. ancient dates are deliberately left open because the official franchise primer says the split’s date and cause remain uncertain. the dates from 2152 onward are the most useful firm anchors. first contact with earth is established in enterprise “minefield”; the earth–romulan war runs 2156–2160 and ends with the neutral zone. the 2311 tomed incident marks the long withdrawal. the 53-year isolation ends in 2364. the post-tomed decades include narendra iii, khitomer, spock’s unification mission, the dominion war, and shinzon’s 2379 coup. the picard era then situates the mars attack in 2385, the supernova in 2387, and the diaspora politics in 2399. the distant future of discovery shows ni’var after centuries of romulan–vulcan coexistence."
              id="references-guide-41"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 41</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>Pocket chronology: the dates worth knowing</h3>
              </summary>
              <div class="chapter-body">
                <h3>Pocket chronology: the dates worth knowing</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>Ancient / date uncertain</h4>
                    <p>Surak’s Awakening; Romulan-Vulcan split; later migration to Romulus and Remus.</p>
                  </div>
                  <div class="fact-card">
                    <p>2152</p>
                  </div>
                  <div class="fact-card">
                    <p>
                      Enterprise encounters Romulan technology in “Minefield”; first Earth-Romulan contact.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>2156–2160</h4>
                    <p>Earth–Romulan War; ends at the Battle of Cheron; Neutral Zone established.</p>
                  </div>
                  <div class="fact-card">
                    <p>2311</p>
                  </div>
                  <div class="fact-card">
                    <p>Tomed Incident; Treaty of Algeron; long Romulan withdrawal.</p>
                  </div>
                  <div class="fact-card">
                    <h4>2344 / 2346</h4>
                    <p>Narendra III attack / Khitomer massacre.</p>
                  </div>
                  <div class="fact-card">
                    <p>2364</p>
                  </div>
                  <div class="fact-card">
                    <p>Romulans re-emerge after 53 years of isolation.</p>
                  </div>
                  <div class="fact-card">
                    <h4>2368–2369</h4>
                    <p>Spock’s Unification mission on Romulus.</p>
                  </div>
                  <div class="fact-card">
                    <h4>2371–2375</h4>
                    <p>Dominion War; Tal Shiar failure; Romulan entry into the alliance.</p>
                  </div>
                  <div class="fact-card">
                    <p>2379</p>
                  </div>
                  <div class="fact-card">
                    <p>Shinzon’s coup and the Scimitar crisis in Nemesis.</p>
                  </div>
                  <div class="fact-card">
                    <h4>2385 / 2387</h4>
                    <p>Mars attack and rescue cancellation / Romulan supernova.</p>
                  </div>
                  <div class="fact-card">
                    <p>2399</p>
                  </div>
                  <div class="fact-card">
                    <p>Picard: Romulan Free State, diaspora, Qowat Milat, Zhat Vash.</p>
                  </div>
                  <div class="fact-card">
                    <h4>32nd century</h4>
                    <p>Ni’Var: Vulcan and Romulan populations coexist in a shared polity.</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A10"
                    role="button"
                    tabindex="0"
                    title="Open source A10"
                  >
                    A10
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A3"
                    role="button"
                    tabindex="0"
                    title="Open source A3"
                  >
                    A3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A8"
                    role="button"
                    tabindex="0"
                    title="Open source A8"
                  >
                    A8
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      This chronology is a compact orientation rather than a complete year-by-year history. Ancient dates are deliberately left open because the official franchise primer says the split’s date and cause remain uncertain. The dates from 2152 onward are the most useful firm anchors. First contact with Earth is established in Enterprise “Minefield”; the Earth–Romulan War runs 2156–2160 and ends with the Neutral Zone. The 2311 Tomed Incident marks the long withdrawal. The 53-year isolation ends in 2364. The post-Tomed decades include Narendra III, Khitomer, Spock’s Unification mission, the Dominion War, and Shinzon’s 2379 coup. The Picard era then situates the Mars attack in 2385, the supernova in 2387, and the diaspora politics in 2399. The distant future of Discovery shows Ni’Var after centuries of Romulan–Vulcan coexistence.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="reference  /  continuity map canon boundaries: facts, expansions, and open questions solid screen ground shared vulcan ancestry • romulus/remus • empire/senate/praetor • tal shiar • earth-romulan war • neutral zone • 2311 tomed / algeron references • 2387 supernova • picard diaspora • ni’var. beta-canon expansions s’task migration narrative • rihannsu self-name and language • mnhei’sahe • detailed houses/clans • hobus story details • romulan republic / new romulus in sto. still open / not fully defined exact sundering date and route • empire’s founding date • complete constitution • full military rank table • canonical romulan grammar • universal religion • full domestic culture. this slide summarizes the most important continuity boundaries. screen canon establishes the shared vulcan ancestry and major political events, but leaves major questions open: exact sundering date, route and leadership; the empire’s founding date; a complete constitution; the full military rank table; the language’s grammar; and everyday life. beta canon adds a rich story, most notably diane duane’s rihannsu novels, the lost era’s tomed narrative, the countdown comic’s hobus storyline, and star trek online’s romulan republic. these should not be discarded; they should be credited correctly. the goal is not to flatten all lore into one answer but to preserve each source’s value and avoid forcing a contradiction into false certainty."
              id="references-guide-42"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 42</span><span class="chapter-badges"><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Canon boundaries: facts, expansions, and open questions</h3>
              </summary>
              <div class="chapter-body">
                <h3>Canon boundaries: facts, expansions, and open questions</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>SOLID SCREEN GROUND</h4>
                    <p>
                      Shared Vulcan ancestry • Romulus/Remus • Empire/Senate/Praetor • Tal Shiar • Earth-Romulan War • Neutral Zone • 2311 Tomed / Algeron references • 2387 supernova • Picard diaspora • Ni’Var.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>BETA-CANON EXPANSIONS</h4>
                    <p>
                      S’Task migration narrative • Rihannsu self-name and language • mnhei’sahe • detailed houses/clans • Hobus story details • Romulan Republic / New Romulus in STO.
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>STILL OPEN / NOT FULLY DEFINED</h4>
                    <p>
                      Exact Sundering date and route • Empire’s founding date • complete constitution • full military rank table • canonical Romulan grammar • universal religion • full domestic culture.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B4"
                    role="button"
                    tabindex="0"
                    title="Open source B4"
                  >
                    B4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR3"
                    role="button"
                    tabindex="0"
                    title="Open source PR3"
                  >
                    PR3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR4"
                    role="button"
                    tabindex="0"
                    title="Open source PR4"
                  >
                    PR4
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      This slide summarizes the most important continuity boundaries. Screen canon establishes the shared Vulcan ancestry and major political events, but leaves major questions open: exact Sundering date, route and leadership; the Empire’s founding date; a complete constitution; the full military rank table; the language’s grammar; and everyday life. Beta canon adds a rich story, most notably Diane Duane’s Rihannsu novels, the Lost Era’s Tomed narrative, the Countdown comic’s Hobus storyline, and Star Trek Online’s Romulan Republic. These should not be discarded; they should be credited correctly. The goal is not to flatten all lore into one answer but to preserve each source’s value and avoid forcing a contradiction into false certainty.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="reference  /  watch list essential viewing: the romulan story on screen foundation &amp; early history tos: “balance of terror,” “the enterprise incident,” “the savage curtain”
ent: “minefield,” “the forge,” “awakening,” “kir’shara,” “babel one,” “united,” “the aenar” empire &amp; cold war tng: “the neutral zone,” “the enemy,” “the defector,” “contagion,” “unification i–ii,” “face of the enemy,” “the pegasus,” “yesterday’s enterprise,” “birthright” war &amp; the remans ds9: “improbable cause,” “the die is cast,” “in purgatory’s shadow,” “by inferno’s light,” “in the pale moonlight,” “inter arma enim silent leges”
film: star trek: nemesis diaspora &amp; reunification picard s1: “remembrance,” “maps and legends,” “the end is the beginning,” “absolute candor,” “the impossible box,” “broken pieces,” “et in arcadia ego”
discovery: “unification iii” this watch list is arranged by the guide’s three eras. for the ancient split, tos “the savage curtain” and the enterprise vulcan arc provide the core context. for the early romulan state and the earth–romulan war, enterprise “minefield” and “babel one / united / the aenar” are essential. the original “balance of terror” and “the enterprise incident” establish the 23rd-century cloak and covert conflict. the tng stories establish the empire’s return, the 2311 legacy, the defections and unification movement, and the tal shiar. ds9 expands intelligence politics and the dominion war. nemesis gives the reman crisis and shinzon. picard gives the supernova’s humanitarian consequences, refugee culture, zhat vash, qowat milat, and the post-imperial state. discovery “unification iii” is the distant-future epilogue."
              id="references-guide-43"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 43</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>Essential viewing: the Romulan story on screen</h3>
              </summary>
              <div class="chapter-body">
                <h3>Essential viewing: the Romulan story on screen</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <h4>FOUNDATION &amp; EARLY HISTORY</h4>
                    <p>
                      TOS: “Balance of Terror,” “The Enterprise Incident,” “The Savage Curtain”<br/>ENT: “Minefield,” “The Forge,” “Awakening,” “Kir’Shara,” “Babel One,” “United,” “The Aenar”
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>EMPIRE &amp; COLD WAR</h4>
                    <p>
                      TNG: “The Neutral Zone,” “The Enemy,” “The Defector,” “Contagion,” “Unification I–II,” “Face of the Enemy,” “The Pegasus,” “Yesterday’s Enterprise,” “Birthright”
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>WAR &amp; THE REMANS</h4>
                    <p>
                      DS9: “Improbable Cause,” “The Die Is Cast,” “In Purgatory’s Shadow,” “By Inferno’s Light,” “In the Pale Moonlight,” “Inter Arma Enim Silent Leges”<br/>Film: Star Trek: Nemesis
                    </p>
                  </div>
                  <div class="fact-card">
                    <h4>DIASPORA &amp; REUNIFICATION</h4>
                    <p>
                      Picard S1: “Remembrance,” “Maps and Legends,” “The End is the Beginning,” “Absolute Candor,” “The Impossible Box,” “Broken Pieces,” “Et in Arcadia Ego”<br/>Discovery: “Unification III”
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A10"
                    role="button"
                    tabindex="0"
                    title="Open source A10"
                  >
                    A10
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A3"
                    role="button"
                    tabindex="0"
                    title="Open source A3"
                  >
                    A3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A4"
                    role="button"
                    tabindex="0"
                    title="Open source A4"
                  >
                    A4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A8"
                    role="button"
                    tabindex="0"
                    title="Open source A8"
                  >
                    A8
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      This watch list is arranged by the guide’s three eras. For the ancient split, TOS “The Savage Curtain” and the Enterprise Vulcan arc provide the core context. For the early Romulan state and the Earth–Romulan War, Enterprise “Minefield” and “Babel One / United / The Aenar” are essential. The original “Balance of Terror” and “The Enterprise Incident” establish the 23rd-century cloak and covert conflict. The TNG stories establish the Empire’s return, the 2311 legacy, the defections and unification movement, and the Tal Shiar. DS9 expands intelligence politics and the Dominion War. Nemesis gives the Reman crisis and Shinzon. Picard gives the supernova’s humanitarian consequences, refugee culture, Zhat Vash, Qowat Milat, and the post-imperial state. Discovery “Unification III” is the distant-future epilogue.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="reference  /  sources sources i: screen canon and official star trek references  https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification  https://www.startrek.com/shows/star-trek-enterprise  https://www.startrek.com/news/in-the-year-2255  https://www.startrek.com/news/star-trek-101-romulans-and-remans  https://www.startrek.com/news/star-trek-romulans-federation-primer  https://www.startrek.com/news/the-most-influential-tal-shiar-moments-ranked  https://www.startrek.com/news/inside-the-romulan-warbird-valdore  https://www.startrek.com/news/recap-star-trek-picard-maps-and-legends  https://www.startrek.com/news/recap-absolute-candor-throws-picard-into-high-gear  https://www.startrek.com/news/recap-star-trek-discovery-unification-iii  https://www.startrek.com/en-un/news/field-guide-to-alien-greetings  https://www.startrek.com/news/romulan-fashion-and-womens-empowerment these sources are a mixture of primary screen material and official startrek.com editorial/recap articles. the episode and film citations are the ultimate screen references; the official articles are used as accessible summaries and franchise context. where an official article makes an interpretive statement (for example, the cultural meaning of the romulan fashion silhouette), this guide identifies it as interpretation. the episode list on the previous slide gives the most important primary viewing. the urls are clickable in the slide deck."
              id="references-guide-44"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 44</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>Sources I: screen canon and official Star Trek references</h3>
              </summary>
              <div class="chapter-body">
                <h3>Sources I: screen canon and official Star Trek references</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/shows/star-trek-enterprise</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/in-the-year-2255</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/star-trek-101-romulans-and-remans</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/star-trek-romulans-federation-primer</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/the-most-influential-tal-shiar-moments-ranked</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/inside-the-romulan-warbird-valdore</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/recap-star-trek-picard-maps-and-legends</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/recap-absolute-candor-throws-picard-into-high-gear</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/recap-star-trek-discovery-unification-iii</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/en-un/news/field-guide-to-alien-greetings</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/romulan-fashion-and-womens-empowerment</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A2"
                    role="button"
                    tabindex="0"
                    title="Open source A2"
                  >
                    A2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A3"
                    role="button"
                    tabindex="0"
                    title="Open source A3"
                  >
                    A3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A4"
                    role="button"
                    tabindex="0"
                    title="Open source A4"
                  >
                    A4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A5"
                    role="button"
                    tabindex="0"
                    title="Open source A5"
                  >
                    A5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A6"
                    role="button"
                    tabindex="0"
                    title="Open source A6"
                  >
                    A6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A7"
                    role="button"
                    tabindex="0"
                    title="Open source A7"
                  >
                    A7
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A8"
                    role="button"
                    tabindex="0"
                    title="Open source A8"
                  >
                    A8
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A9"
                    role="button"
                    tabindex="0"
                    title="Open source A9"
                  >
                    A9
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A10"
                    role="button"
                    tabindex="0"
                    title="Open source A10"
                  >
                    A10
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A11"
                    role="button"
                    tabindex="0"
                    title="Open source A11"
                  >
                    A11
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A12"
                    role="button"
                    tabindex="0"
                    title="Open source A12"
                  >
                    A12
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      These sources are a mixture of primary screen material and official StarTrek.com editorial/recap articles. The episode and film citations are the ultimate screen references; the official articles are used as accessible summaries and franchise context. Where an official article makes an interpretive statement (for example, the cultural meaning of the Romulan fashion silhouette), this guide identifies it as interpretation. The episode list on the previous slide gives the most important primary viewing. The URLs are clickable in the slide deck.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="reference  /  sources sources ii: beta canon, language research, and visual analysis  https://www.startrekbookclub.com/storyline/rihannsu/  https://parents.simonandschuster.com/9780743464048  https://www.simonandschuster.com/books/star-trek-picard-the-last-best-hope/una-mccormack/star-trek-picard/9781982142172  https://memory-beta.fandom.com/wiki/star_trek:_countdown  https://www.playstartrekonline.com/  https://www.omniglot.com/conscripts/romulan.htm  https://www.ex-astris-scientia.org/inconsistencies/romulan_emblem.htm  https://comicbook.com/startrek/news/star-trek-picard-romulans-look-different-forehead-ridges/  https://www.startrek.com/news/romulan-fashion-and-womens-empowerment  https://www.linguacommons.com/language-learning/con-lang/romulan the sources on this slide should be used according to the labels. the rihannsu series and the lost era novels are licensed fiction, not screen canon. last best hope is a picard tie-in novel that expands the evacuation years. countdown is a comic tied to the 2009 film and is the source for the expanded hobus details. star trek online is a separate game continuity and contains the romulan republic/new romulus story. omniglot is used for the origin of the fan-created kzhad script; ex astris scientia is used for emblem variations; michael chabon’s q&amp;a is production commentary explaining forehead variation; and linguacommons is a modern secondary synthesis that helps distinguish screen phrase fragments from duane-derived and fan-expanded language."
              id="references-guide-45"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 45</span><span class="chapter-badges"><span class="badge badge-beta">Beta / expanded</span><span class="badge badge-research">Production research</span></span>
                </div>
                <h3>Sources II: beta canon, language research, and visual analysis</h3>
              </summary>
              <div class="chapter-body">
                <h3>Sources II: beta canon, language research, and visual analysis</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>https://www.startrekbookclub.com/storyline/rihannsu/</p>
                  </div>
                  <div class="fact-card">
                    <p>https://parents.simonandschuster.com/9780743464048</p>
                  </div>
                  <div class="fact-card">
                    <p>
                      https://www.simonandschuster.com/books/Star-Trek-Picard-The-Last-Best-Hope/Una-McCormack/Star-Trek-Picard/9781982142172
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>https://memory-beta.fandom.com/wiki/Star_Trek:_Countdown</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.playstartrekonline.com/</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.omniglot.com/conscripts/romulan.htm</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.ex-astris-scientia.org/inconsistencies/romulan_emblem.htm</p>
                  </div>
                  <div class="fact-card">
                    <p>
                      https://comicbook.com/startrek/news/star-trek-picard-romulans-look-different-forehead-ridges/
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/romulan-fashion-and-womens-empowerment</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.linguacommons.com/language-learning/con-lang/romulan</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-B1"
                    role="button"
                    tabindex="0"
                    title="Open source B1"
                  >
                    B1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B2"
                    role="button"
                    tabindex="0"
                    title="Open source B2"
                  >
                    B2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B3"
                    role="button"
                    tabindex="0"
                    title="Open source B3"
                  >
                    B3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B4"
                    role="button"
                    tabindex="0"
                    title="Open source B4"
                  >
                    B4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-B5"
                    role="button"
                    tabindex="0"
                    title="Open source B5"
                  >
                    B5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR3"
                    role="button"
                    tabindex="0"
                    title="Open source PR3"
                  >
                    PR3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR4"
                    role="button"
                    tabindex="0"
                    title="Open source PR4"
                  >
                    PR4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR1"
                    role="button"
                    tabindex="0"
                    title="Open source PR1"
                  >
                    PR1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR2"
                    role="button"
                    tabindex="0"
                    title="Open source PR2"
                  >
                    PR2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-PR5"
                    role="button"
                    tabindex="0"
                    title="Open source PR5"
                  >
                    PR5
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The sources on this slide should be used according to the labels. The Rihannsu series and The Lost Era novels are licensed fiction, not screen canon. Last Best Hope is a Picard tie-in novel that expands the evacuation years. Countdown is a comic tied to the 2009 film and is the source for the expanded Hobus details. Star Trek Online is a separate game continuity and contains the Romulan Republic/New Romulus story. Omniglot is used for the origin of the fan-created Kzhad script; Ex Astris Scientia is used for emblem variations; Michael Chabon’s Q&amp;A is production commentary explaining forehead variation; and LinguaCommons is a modern secondary synthesis that helps distinguish screen phrase fragments from Duane-derived and fan-expanded language.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="reference / primary screen sources sources i — episodes and official references  https://transcripts.foreverdreaming.org/viewtopic.php?t=97618  https://www.chakoteya.net/enterprise/98.htm  https://transcripts.foreverdreaming.org/viewtopic.php?t=98862  https://www.uucp.hu/mirror/www.chakoteya.net/ds9/455.htm  https://www.startrek.com/news/20-years-later-ds9s-inquisition  https://www.startrek.com/en-un/news/section-31-place-within-starfleet  https://www.startrek.com/news/who-is-rachel-garrett  https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification  transcript mirrors are convenient reading aids. for exact quotations, verify the aired episode. bibliography — primary screen and official franchise references.

[sc1] “the neutral zone,” star trek: the next generation, season 1 (aired 1988). transcript mirror forever dreaming. used for no-contact interval, tomed reference, and “thousands of lives” line. https://transcripts.foreverdreaming.org/viewtopic.php?t=97618

[sc2] “these are the voyages…,” star trek: enterprise, season 4 (aired 2005). transcript mirror chakoteya. used for treaty date 2311, neutral zone redefinition, and cloaking restriction summary. https://www.chakoteya.net/enterprise/98.htm

[sc3] “the pegasus,” star trek: the next generation, season 7 (aired 1993). transcript mirror forever dreaming. used for federation agreement not to develop cloaking technology; picard’s “kept us in peace for 60 years” argument. https://transcripts.foreverdreaming.org/viewtopic.php?t=98862

[sc4] “defiant,” star trek: deep space nine (aired 1994). transcript mirror. used for romulan cloaking device loan, gamma quadrant-only operating scope, and dominion intelligence exchange. https://www.uucp.hu/mirror/www.chakoteya.net/ds9/455.htm

[sc5] startrek.com staff, “20 years later: ds9’s ‘inquisition’” (7 april 2018). official episode retrospective; identifies inquisition as introducing section 31. https://www.startrek.com/news/20-years-later-ds9s-inquisition

[sc6] christine dinh, “section 31’s place within starfleet,” startrek.com (20 march 2025). official franchise article on section 31, starfleet intelligence, and article 14. https://www.startrek.com/en-un/news/section-31-place-within-starfleet

[sc7] startrek.com, “who is rachel garrett?” (2025). official character history. used for the 2344 narendra iii anchor. https://www.startrek.com/news/who-is-rachel-garrett

[sc8] startrek.com, “vulcans and romulans: a primer on unification” (2022). used only as broad ancestry/context and the uncertainty surrounding the ancient split. https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification

caveat: transcript pages are third-party transcript mirrors, not official subtitle files. the official franchise articles are primary institutional sources for their own summaries. for quotations intended for publication, compare to licensed episode audio/subtitles."
              id="references-tomed-17"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 17</span><span class="chapter-badges"><span class="badge badge-screen">Prime screen</span></span>
                </div>
                <h3>Sources I — episodes and official references</h3>
              </summary>
              <div class="chapter-body">
                <h3>Sources I — episodes and official references</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>https://transcripts.foreverdreaming.org/viewtopic.php?t=97618</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.chakoteya.net/Enterprise/98.htm</p>
                  </div>
                  <div class="fact-card">
                    <p>https://transcripts.foreverdreaming.org/viewtopic.php?t=98862</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.uucp.hu/mirror/www.chakoteya.net/DS9/455.htm</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/20-years-later-ds9s-inquisition</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/en-un/news/section-31-place-within-starfleet</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/who-is-rachel-garrett</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification</p>
                  </div>
                  <div class="fact-card">
                    <p>
                      Transcript mirrors are convenient reading aids. For exact quotations, verify the aired episode.
                    </p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-SC1"
                    role="button"
                    tabindex="0"
                    title="Open source SC1"
                  >
                    SC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC2"
                    role="button"
                    tabindex="0"
                    title="Open source SC2"
                  >
                    SC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC3"
                    role="button"
                    tabindex="0"
                    title="Open source SC3"
                  >
                    SC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC4"
                    role="button"
                    tabindex="0"
                    title="Open source SC4"
                  >
                    SC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC5"
                    role="button"
                    tabindex="0"
                    title="Open source SC5"
                  >
                    SC5
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC6"
                    role="button"
                    tabindex="0"
                    title="Open source SC6"
                  >
                    SC6
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC7"
                    role="button"
                    tabindex="0"
                    title="Open source SC7"
                  >
                    SC7
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-SC8"
                    role="button"
                    tabindex="0"
                    title="Open source SC8"
                  >
                    SC8
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      Bibliography — primary screen and official franchise references.<br/>[SC1] “The Neutral Zone,” Star Trek: The Next Generation, Season 1 (aired 1988). Transcript mirror Forever Dreaming. Used for no-contact interval, Tomed reference, and “thousands of lives” line. https://transcripts.foreverdreaming.org/viewtopic.php?t=97618<br/>[SC2] “These Are the Voyages…,” Star Trek: Enterprise, Season 4 (aired 2005). Transcript mirror Chakoteya. Used for Treaty date 2311, Neutral Zone redefinition, and cloaking restriction summary. https://www.chakoteya.net/Enterprise/98.htm<br/>[SC3] “The Pegasus,” Star Trek: The Next Generation, Season 7 (aired 1993). Transcript mirror Forever Dreaming. Used for Federation agreement not to develop cloaking technology; Picard’s “kept us in peace for 60 years” argument. https://transcripts.foreverdreaming.org/viewtopic.php?t=98862<br/>[SC4] “Defiant,” Star Trek: Deep Space Nine (aired 1994). Transcript mirror. Used for Romulan cloaking device loan, Gamma Quadrant-only operating scope, and Dominion intelligence exchange. https://www.uucp.hu/mirror/www.chakoteya.net/DS9/455.htm<br/>[SC5] StarTrek.com Staff, “20 Years Later: DS9’s ‘Inquisition’” (7 April 2018). Official episode retrospective; identifies Inquisition as introducing Section 31. https://www.startrek.com/news/20-years-later-ds9s-inquisition<br/>[SC6] Christine Dinh, “Section 31’s Place Within Starfleet,” StarTrek.com (20 March 2025). Official franchise article on Section 31, Starfleet Intelligence, and Article 14. https://www.startrek.com/en-un/news/section-31-place-within-starfleet<br/>[SC7] StarTrek.com, “Who is Rachel Garrett?” (2025). Official character history. Used for the 2344 Narendra III anchor. https://www.startrek.com/news/who-is-rachel-garrett<br/>[SC8] StarTrek.com, “Vulcans and Romulans: A Primer on Unification” (2022). Used only as broad ancestry/context and the uncertainty surrounding the ancient split. https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification<br/>Caveat: transcript pages are third-party transcript mirrors, not official subtitle files. The official franchise articles are primary institutional sources for their own summaries. For quotations intended for publication, compare to licensed episode audio/subtitles.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <details
              class="chapter"
              data-search="reference / licensed fiction sources ii — the novel, author testimony, and rihannsu  https://www.simonandschuster.net/books/serpents-among-the-ruins/david-r-george-iii/star-trek-the-next-generation/9780743464048  https://www.startrek.com/news/5-minutes-with-david-r-george-iii  https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/  https://memory-beta.fandom.com/wiki/serpents_among_the_ruins  https://www.dianeduane.com/outofambit/2024/06/25/on-inventing-a-romulan-language/  https://www.startrekbookclub.com/storyline/rihannsu/  https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification  use the novel for its story; use the screen for the shared canon. [bc1] david r. george iii, serpents among the ruins. pocket books/star trek, 1 september 2003. the lost era 2311; isbn 9780743464048; publisher lists 384 pages (ebook listing). publisher page contains synopsis. https://www.simonandschuster.net/books/serpents-among-the-ruins/david-r-george-iii/star-trek-the-next-generation/9780743464048

[bc2] startrek.com staff, “5 minutes with david r. george iii” (28 may 2014). notes that serpents was his first visit to the lost era in 2003. https://www.startrek.com/news/5-minutes-with-david-r-george-iii

[bc3] trekcore staff, “david r. george iii: ‘one constant star’ interview” (25 july 2014). george explains his editor pointed him to tomed because tng mentioned it without fully explaining it. he says the audience knew the last direct contact before 2364, thousands of deaths, and treaty/anti-cloak result; he used those details as the basis of his story. https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/

[bc4] memory beta, “serpents among the ruins” plot guide. fan-maintained encyclopedia; used as a secondary locator for granular names/events, not as a substitute for the original text. https://memory-beta.fandom.com/wiki/serpents_among_the_ruins

[ex1] diane duane, “on inventing a romulan language,” 25 june 2024. author’s first-person account of the language's construction and the canon status of trek novels. https://www.dianeduane.com/outofambit/2024/06/25/on-inventing-a-romulan-language/

[ex2] star trek book club, “rihannsu” series page. lists five novels. https://www.startrekbookclub.com/storyline/rihannsu/

[ex3] startrek.com, “vulcans and romulans: a primer on unification.” https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification

page count note: simon &amp; schuster's current ebook listing says 384 pages; some print/trade references may report a different pagination. use the product-format-specific publisher record when quoting bibliographic length."
              id="references-tomed-18"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Tomed appendix · slide 18</span><span class="chapter-badges"><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>Sources II — the novel, author testimony, and Rihannsu</h3>
              </summary>
              <div class="chapter-body">
                <h3>Sources II — the novel, author testimony, and Rihannsu</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>
                      https://www.simonandschuster.net/books/Serpents-Among-the-Ruins/David-R-George-III/Star-Trek-The-Next-Generation/9780743464048
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/5-minutes-with-david-r-george-iii</p>
                  </div>
                  <div class="fact-card">
                    <p>https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/</p>
                  </div>
                  <div class="fact-card">
                    <p>https://memory-beta.fandom.com/wiki/Serpents_Among_the_Ruins</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.dianeduane.com/outofambit/2024/06/25/on-inventing-a-romulan-language/</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrekbookclub.com/storyline/rihannsu/</p>
                  </div>
                  <div class="fact-card">
                    <p>https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification</p>
                  </div>
                  <div class="fact-card">
                    <p>USE THE NOVEL FOR ITS STORY; USE THE SCREEN FOR THE SHARED CANON.</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-BC1"
                    role="button"
                    tabindex="0"
                    title="Open source BC1"
                  >
                    BC1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC2"
                    role="button"
                    tabindex="0"
                    title="Open source BC2"
                  >
                    BC2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC3"
                    role="button"
                    tabindex="0"
                    title="Open source BC3"
                  >
                    BC3
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-BC4"
                    role="button"
                    tabindex="0"
                    title="Open source BC4"
                  >
                    BC4
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-EX1"
                    role="button"
                    tabindex="0"
                    title="Open source EX1"
                  >
                    EX1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-EX2"
                    role="button"
                    tabindex="0"
                    title="Open source EX2"
                  >
                    EX2
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-EX3"
                    role="button"
                    tabindex="0"
                    title="Open source EX3"
                  >
                    EX3
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      [BC1] David R. George III, Serpents Among the Ruins. Pocket Books/Star Trek, 1 September 2003. The Lost Era 2311; ISBN 9780743464048; publisher lists 384 pages (eBook listing). Publisher page contains synopsis. https://www.simonandschuster.net/books/Serpents-Among-the-Ruins/David-R-George-III/Star-Trek-The-Next-Generation/9780743464048<br/>[BC2] StarTrek.com Staff, “5 Minutes With David R. George III” (28 May 2014). Notes that Serpents was his first visit to The Lost Era in 2003. https://www.startrek.com/news/5-minutes-with-david-r-george-iii<br/>[BC3] TrekCore Staff, “David R. George III: ‘One Constant Star’ Interview” (25 July 2014). George explains his editor pointed him to Tomed because TNG mentioned it without fully explaining it. He says the audience knew the last direct contact before 2364, thousands of deaths, and Treaty/anti-cloak result; he used those details as the basis of his story. https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/<br/>[BC4] Memory Beta, “Serpents Among the Ruins” plot guide. Fan-maintained encyclopedia; used as a secondary locator for granular names/events, not as a substitute for the original text. https://memory-beta.fandom.com/wiki/Serpents_Among_the_Ruins<br/>[EX1] Diane Duane, “On Inventing a Romulan Language,” 25 June 2024. Author’s first-person account of the language's construction and the canon status of Trek novels. https://www.dianeduane.com/outofambit/2024/06/25/on-inventing-a-romulan-language/<br/>[EX2] Star Trek Book Club, “Rihannsu” series page. Lists five novels. https://www.startrekbookclub.com/storyline/rihannsu/<br/>[EX3] StarTrek.com, “Vulcans and Romulans: A Primer on Unification.” https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification<br/>Page count note: Simon &amp; Schuster's current eBook listing says 384 pages; some print/trade references may report a different pagination. Use the product-format-specific publisher record when quoting bibliographic length.
                    </p>
                  </div>
                </details>
              </div>
            </details>
            <div class="source-library" id="source-library">
              <div class="section-kicker">REFERENCE INDEX</div>
              <h3>Bibliography &amp; source links</h3>
              <p>
                Source identifiers from both presentations are retained as clickable references throughout the compendium. Links open the supplied reference pages in a new tab.
              </p>
              <div class="editorial-alert">
                <strong>Bibliography gap detected:</strong> The source deck cites A13, A14 on its Tomed overview slide, but no matching entries are present in the supplied bibliography slides. These IDs are preserved and flagged rather than silently discarded.
              </div>
              <div class="source-grid">
                <article
                  class="source-entry"
                  data-search="a1 vulcans and romulans: a primer on unification — startrek.com (2022) screen / official"
                  id="source-A1"
                >
                  <div class="source-id">A1</div>
                  <div class="source-copy">
                    <h4>Vulcans and Romulans: A Primer on Unification — StarTrek.com (2022)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a2 enterprise: “the forge,” “awakening,” “kir’shara”; tos: “the savage curtain” screen / official"
                  id="source-A2"
                >
                  <div class="source-id">A2</div>
                  <div class="source-copy">
                    <h4>Enterprise: “The Forge,” “Awakening,” “Kir’Shara”; TOS: “The Savage Curtain”</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/shows/star-trek-enterprise" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a3 in the year 2255… — startrek.com (2016) screen / official"
                  id="source-A3"
                >
                  <div class="source-id">A3</div>
                  <div class="source-copy">
                    <h4>In the Year 2255… — StarTrek.com (2016)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/in-the-year-2255" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a4 star trek 101: romulans and remans — startrek.com (2019) screen / official"
                  id="source-A4"
                >
                  <div class="source-id">A4</div>
                  <div class="source-copy">
                    <h4>Star Trek 101: Romulans and Remans — StarTrek.com (2019)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/star-trek-101-romulans-and-remans" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a5 the romulans: federation foes and sometimes their darkest mirror — startrek.com (2022) screen / official"
                  id="source-A5"
                >
                  <div class="source-id">A5</div>
                  <div class="source-copy">
                    <h4>
                      The Romulans: Federation Foes and Sometimes Their Darkest Mirror — StarTrek.com (2022)
                    </h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/star-trek-romulans-federation-primer" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a6 the most influential tal shiar moments — startrek.com (2022) screen / official"
                  id="source-A6"
                >
                  <div class="source-id">A6</div>
                  <div class="source-copy">
                    <h4>The Most Influential Tal Shiar Moments — StarTrek.com (2022)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/the-most-influential-tal-shiar-moments-ranked" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a7 inside the romulan warbird valdore — startrek.com (2019) screen / official"
                  id="source-A7"
                >
                  <div class="source-id">A7</div>
                  <div class="source-copy">
                    <h4>Inside the Romulan Warbird Valdore — StarTrek.com (2019)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/inside-the-romulan-warbird-valdore" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a8 picard: “remembrance” and “maps and legends” official recaps screen / official"
                  id="source-A8"
                >
                  <div class="source-id">A8</div>
                  <div class="source-copy">
                    <h4>Picard: “Remembrance” and “Maps and Legends” official recaps</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/recap-star-trek-picard-maps-and-legends" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a9 picard: “absolute candor” official recap screen / official"
                  id="source-A9"
                >
                  <div class="source-id">A9</div>
                  <div class="source-copy">
                    <h4>Picard: “Absolute Candor” official recap</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/recap-absolute-candor-throws-picard-into-high-gear" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a10 discovery: “unification iii” official recap screen / official"
                  id="source-A10"
                >
                  <div class="source-id">A10</div>
                  <div class="source-copy">
                    <h4>Discovery: “Unification III” official recap</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/recap-star-trek-discovery-unification-iii" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a11 a field guide to alien greetings — startrek.com (2023) screen / official"
                  id="source-A11"
                >
                  <div class="source-id">A11</div>
                  <div class="source-copy">
                    <h4>A Field Guide to Alien Greetings — StarTrek.com (2023)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/en-un/news/field-guide-to-alien-greetings" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="a12 romulan fashion: a symbol of strength — startrek.com (2024) screen / official"
                  id="source-A12"
                >
                  <div class="source-id">A12</div>
                  <div class="source-copy">
                    <h4>Romulan Fashion: A Symbol of Strength — StarTrek.com (2024)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/romulan-fashion-and-womens-empowerment" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="b1 diane duane, rihannsu novels: my enemy, my ally; the romulan way; swordhunt; honor blade; the empty chair licensed fiction / expanded"
                  id="source-B1"
                >
                  <div class="source-id">B1</div>
                  <div class="source-copy">
                    <h4>
                      Diane Duane, Rihannsu novels: My Enemy, My Ally; The Romulan Way; Swordhunt; Honor Blade; The Empty Chair
                    </h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://www.startrekbookclub.com/storyline/rihannsu/" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="b2 the lost era: serpents among the ruins (licensed novel; tomed incident) licensed fiction / expanded"
                  id="source-B2"
                >
                  <div class="source-id">B2</div>
                  <div class="source-copy">
                    <h4>The Lost Era: Serpents Among the Ruins (licensed novel; Tomed Incident)</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://parents.simonandschuster.com/9780743464048" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="b3 una mccormack, star trek: picard — the last best hope (2020) licensed fiction / expanded"
                  id="source-B3"
                >
                  <div class="source-id">B3</div>
                  <div class="source-copy">
                    <h4>Una McCormack, Star Trek: Picard — The Last Best Hope (2020)</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://www.simonandschuster.com/books/Star-Trek-Picard-The-Last-Best-Hope/Una-McCormack/Star-Trek-Picard/9781982142172" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="b4 star trek: countdown (2009 comic; expanded hobus backstory) licensed fiction / expanded"
                  id="source-B4"
                >
                  <div class="source-id">B4</div>
                  <div class="source-copy">
                    <h4>Star Trek: Countdown (2009 comic; expanded Hobus backstory)</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://memory-beta.fandom.com/wiki/Star_Trek:_Countdown" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="b5 star trek online (game continuity; romulan republic / new romulus) licensed fiction / expanded"
                  id="source-B5"
                >
                  <div class="source-id">B5</div>
                  <div class="source-copy">
                    <h4>Star Trek Online (game continuity; Romulan Republic / New Romulus)</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://www.playstartrekonline.com/" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="pr3 omniglot: romulan alphabet (kzhad script history and phrase references) production / research"
                  id="source-PR3"
                >
                  <div class="source-id">PR3</div>
                  <div class="source-copy">
                    <h4>Omniglot: Romulan alphabet (Kzhad script history and phrase references)</h4>
                    <div class="source-category">Production / research</div>
                    <a class="source-open" href="https://www.omniglot.com/conscripts/romulan.htm" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="pr4 ex astris scientia: the evolution of the romulan emblem production / research"
                  id="source-PR4"
                >
                  <div class="source-id">PR4</div>
                  <div class="source-copy">
                    <h4>Ex Astris Scientia: The Evolution of the Romulan Emblem</h4>
                    <div class="source-category">Production / research</div>
                    <a class="source-open" href="https://www.ex-astris-scientia.org/inconsistencies/romulan_emblem.htm" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="pr1 michael chabon q&amp;a on regional romulan forehead-ridge variation (2020) production / research"
                  id="source-PR1"
                >
                  <div class="source-id">PR1</div>
                  <div class="source-copy">
                    <h4>Michael Chabon Q&amp;A on regional Romulan forehead-ridge variation (2020)</h4>
                    <div class="source-category">Production / research</div>
                    <a class="source-open" href="https://comicbook.com/startrek/news/star-trek-picard-romulans-look-different-forehead-ridges/" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="pr2 startrek.com: romulan fashion: a symbol of strength (costume analysis) production / research"
                  id="source-PR2"
                >
                  <div class="source-id">PR2</div>
                  <div class="source-copy">
                    <h4>StarTrek.com: Romulan Fashion: A Symbol of Strength (costume analysis)</h4>
                    <div class="source-category">Production / research</div>
                    <a class="source-open" href="https://www.startrek.com/news/romulan-fashion-and-womens-empowerment" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="pr5 linguacommons: romulan / rihannsu language layers (secondary synthesis) production / research"
                  id="source-PR5"
                >
                  <div class="source-id">PR5</div>
                  <div class="source-copy">
                    <h4>LinguaCommons: Romulan / Rihannsu language layers (secondary synthesis)</h4>
                    <div class="source-category">Production / research</div>
                    <a class="source-open" href="https://www.linguacommons.com/language-learning/con-lang/romulan" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="sc1 tng — “the neutral zone” (1988), transcript screen / official"
                  id="source-SC1"
                >
                  <div class="source-id">SC1</div>
                  <div class="source-copy">
                    <h4>TNG — “The Neutral Zone” (1988), transcript</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://transcripts.foreverdreaming.org/viewtopic.php?t=97618" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="sc2 enterprise — “these are the voyages…” (2005), transcript screen / official"
                  id="source-SC2"
                >
                  <div class="source-id">SC2</div>
                  <div class="source-copy">
                    <h4>Enterprise — “These Are the Voyages…” (2005), transcript</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.chakoteya.net/Enterprise/98.htm" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="sc3 tng — “the pegasus” (1993), transcript screen / official"
                  id="source-SC3"
                >
                  <div class="source-id">SC3</div>
                  <div class="source-copy">
                    <h4>TNG — “The Pegasus” (1993), transcript</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://transcripts.foreverdreaming.org/viewtopic.php?t=98862" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="sc4 ds9 — “defiant” (1994), transcript screen / official"
                  id="source-SC4"
                >
                  <div class="source-id">SC4</div>
                  <div class="source-copy">
                    <h4>DS9 — “Defiant” (1994), transcript</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.uucp.hu/mirror/www.chakoteya.net/DS9/455.htm" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="sc5 startrek.com — 20 years later: ds9’s “inquisition” (2018) screen / official"
                  id="source-SC5"
                >
                  <div class="source-id">SC5</div>
                  <div class="source-copy">
                    <h4>StarTrek.com — 20 Years Later: DS9’s “Inquisition” (2018)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/20-years-later-ds9s-inquisition" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="sc6 startrek.com — section 31’s place within starfleet (2025) screen / official"
                  id="source-SC6"
                >
                  <div class="source-id">SC6</div>
                  <div class="source-copy">
                    <h4>StarTrek.com — Section 31’s Place Within Starfleet (2025)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/en-un/news/section-31-place-within-starfleet" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="sc7 startrek.com — who is rachel garrett? (2025) screen / official"
                  id="source-SC7"
                >
                  <div class="source-id">SC7</div>
                  <div class="source-copy">
                    <h4>StarTrek.com — Who is Rachel Garrett? (2025)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/who-is-rachel-garrett" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="sc8 startrek.com — vulcans and romulans: a primer on unification (2022) screen / official"
                  id="source-SC8"
                >
                  <div class="source-id">SC8</div>
                  <div class="source-copy">
                    <h4>StarTrek.com — Vulcans and Romulans: A Primer on Unification (2022)</h4>
                    <div class="source-category">Screen / official</div>
                    <a class="source-open" href="https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="bc1 david r. george iii — serpents among the ruins (pocket books, 2003) licensed fiction / expanded"
                  id="source-BC1"
                >
                  <div class="source-id">BC1</div>
                  <div class="source-copy">
                    <h4>David R. George III — Serpents Among the Ruins (Pocket Books, 2003)</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://www.simonandschuster.net/books/Serpents-Among-the-Ruins/David-R-George-III/Star-Trek-The-Next-Generation/9780743464048" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="bc2 startrek.com — 5 minutes with david r. george iii (2014) licensed fiction / expanded"
                  id="source-BC2"
                >
                  <div class="source-id">BC2</div>
                  <div class="source-copy">
                    <h4>StarTrek.com — 5 Minutes With David R. George III (2014)</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://www.startrek.com/news/5-minutes-with-david-r-george-iii" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="bc3 trekcore — david r. george iii interview (2014) licensed fiction / expanded"
                  id="source-BC3"
                >
                  <div class="source-id">BC3</div>
                  <div class="source-copy">
                    <h4>TrekCore — David R. George III Interview (2014)</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://blog.trekcore.com/2014/07/david-r-george-iii-one-constant-star-interview/" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="bc4 memory beta — serpents among the ruins plot guide licensed fiction / expanded"
                  id="source-BC4"
                >
                  <div class="source-id">BC4</div>
                  <div class="source-copy">
                    <h4>Memory Beta — Serpents Among the Ruins plot guide</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://memory-beta.fandom.com/wiki/Serpents_Among_the_Ruins" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="ex1 diane duane — on inventing a romulan language (2024) licensed fiction / expanded"
                  id="source-EX1"
                >
                  <div class="source-id">EX1</div>
                  <div class="source-copy">
                    <h4>Diane Duane — On Inventing a Romulan Language (2024)</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://www.dianeduane.com/outofambit/2024/06/25/on-inventing-a-romulan-language/" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="ex2 star trek book club — rihannsu sequence licensed fiction / expanded"
                  id="source-EX2"
                >
                  <div class="source-id">EX2</div>
                  <div class="source-copy">
                    <h4>Star Trek Book Club — Rihannsu sequence</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://www.startrekbookclub.com/storyline/rihannsu/" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry"
                  data-search="ex3 startrek.com — vulcans and romulans: a primer on unification licensed fiction / expanded"
                  id="source-EX3"
                >
                  <div class="source-id">EX3</div>
                  <div class="source-copy">
                    <h4>StarTrek.com — Vulcans and Romulans: A Primer on Unification</h4>
                    <div class="source-category">Licensed fiction / expanded</div>
                    <a class="source-open" href="https://www.startrek.com/news/vulcans-and-romulans-a-primer-on-unification" rel="noopener noreferrer" target="_blank">Open reference <span aria-hidden="true">↗</span></a>
                  </div>
                </article>
                <article
                  class="source-entry missing-entry"
                  data-search="a13 missing reference unresolved"
                  id="source-A13"
                >
                  <div class="source-id">A13</div>
                  <div class="source-copy">
                    <h4>Referenced in the original guide, but missing from its bibliography</h4>
                    <div class="source-category">
                      Bibliographic gap · verify before relying on this citation
                    </div>
                    <span class="source-missing">No matching source entry supplied</span>
                  </div>
                </article>
                <article
                  class="source-entry missing-entry"
                  data-search="a14 missing reference unresolved"
                  id="source-A14"
                >
                  <div class="source-id">A14</div>
                  <div class="source-copy">
                    <h4>Referenced in the original guide, but missing from its bibliography</h4>
                    <div class="source-category">
                      Bibliographic gap · verify before relying on this citation
                    </div>
                    <span class="source-missing">No matching source entry supplied</span>
                  </div>
                </article>
              </div>
            </div>
          </section>
          <section class="archive-section" data-section="closing" id="closing">
            <div class="section-heading">
              <div class="section-kicker">ARCHIVE SECTION</div>
              <h2>A final note</h2>
              <p>The Romulans are not a footnote to Vulcan history.</p>
            </div>
            <details
              class="chapter"
              data-search="closing a final note: the romulans are not a footnote to vulcan history  they are a people who inherited a rupture, built an empire around a separate identity, survived centuries of conflict, lost their homeworld, and still carried their culture into a future they once believed impossible.  the sundering explains the beginning.
the empire explains the middle.
the diaspora—and ni’var—explain what endured.  end of guide  •  prime timeline first  •  beta canon clearly marked the romulan story is not only the story of an empire that fought the federation. it is a story of inherited identity, political choice, internal oppression, diaspora, and eventual cultural reconciliation. the screen record is incomplete in many places, and the licensed novels are invaluable precisely because they explore the spaces the series left open. the guide keeps these sources distinct so that future research or creative work can build on them without turning one version into the only version."
              id="closing-guide-46"
              open="open"
            >
              <summary class="chapter-summary">
                <div class="chapter-top">
                  <span class="chapter-source">Field guide · slide 46</span><span class="chapter-badges"><span class="badge badge-beta">Beta / expanded</span></span>
                </div>
                <h3>A final note: the Romulans are not a footnote to Vulcan history</h3>
              </summary>
              <div class="chapter-body">
                <h3>A final note: the Romulans are not a footnote to Vulcan history</h3>
                <div class="fact-grid">
                  <div class="fact-card">
                    <p>
                      They are a people who inherited a rupture, built an Empire around a sovereign identity, survived centuries of conflict, lost their twin homeworlds, and still carried their culture into a future they once believed impossible.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>
                      The Sundering explains the beginning.<br/>The Empire explains the middle.<br/>The diaspora—and Ni’Var—explain what endured.
                    </p>
                  </div>
                  <div class="fact-card">
                    <p>END OF GUIDE  •  PRIME TIMELINE FIRST  •  BETA CANON CLEARLY MARKED</p>
                  </div>
                </div>
                <div aria-label="Sources" class="source-chips">
                  <a
                    class="source-chip"
                    data-target-id="source-A1"
                    role="button"
                    tabindex="0"
                    title="Open source A1"
                  >
                    A1
                  </a>
                  <a
                    class="source-chip"
                    data-target-id="source-A10"
                    role="button"
                    tabindex="0"
                    title="Open source A10"
                  >
                    A10
                  </a>
                </div>
                <details class="notes">
                  <summary>
                    Archivist’s notes <span>Expanded context from the original speaker notes</span>
                  </summary>
                  <div class="notes-body">
                    <p>
                      The Romulan story is not only the story of an empire that fought the Federation. It is a story of inherited identity, political choice, internal oppression, diaspora, and eventual cultural reconciliation. The screen record is incomplete in many places, and the licensed novels are invaluable precisely because they explore the spaces alpha canon left wide open. The guide keeps these sources distinct so that future research or creative work can build on these without turning one version into the only version.
                    </p>
                  </div>
                </details>
              </div>
            </details>
          </section>
          <section class="archive-section" data-section="lexicon" id="lexicon">
            <div class="section-heading">
              <div class="section-kicker">ARCHIVE SECTION · LINGUISTIC DATABANK</div>
              <h2>Rihan Lexicon &amp; Cultural Vocabulary</h2>
              <p>Canonical vocabulary, idioms, and grammatical classifications of the Rihannsu language spanning Alpha Screen Canon and the Diane Duane literary tradition.</p>
            </div>

            <!-- LEXICON CONTROLS TOOLBAR -->
            <div class="shiar-card rounded-xl p-4 sm:p-5 border border-[#5F5541]/70 mb-6 bg-[#0B0D0A]/90">
              <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono text-xs uppercase text-[#C0A36A] tracking-wider mr-1">Sort Mode:</span>
                  <button
                    type="button"
                    id="comp-lex-sort-alpha"
                    class="comp-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow"
                    data-sort="alpha"
                  >
                    Alphabetical (A–Z)
                  </button>
                  <button
                    type="button"
                    id="comp-lex-sort-category"
                    class="comp-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60"
                    data-sort="category"
                  >
                    By Category
                  </button>
                </div>

                <div class="flex flex-wrap items-center gap-3">
                  <div class="relative flex-grow sm:flex-grow-0">
                    <input
                      type="text"
                      id="comp-lex-filter-input"
                      placeholder="Filter words or definitions…"
                      class="w-full sm:w-64 px-3 py-1.5 rounded-lg bg-[#0B0D0A] border border-[#5F5541] text-xs text-[#D8D5CA] placeholder-[#D8D5CA]/40 focus:outline-none focus:border-[#C0A36A]"
                    />
                  </div>
                  <span id="comp-lex-count" class="font-mono text-xs text-[#C0A36A] whitespace-nowrap px-2.5 py-1 rounded bg-[#142410] border border-[#906824]/50">
                    Loading terms…
                  </span>
                </div>
              </div>

              <!-- Sub-filter Pills (Letters or Categories depending on active mode) -->
              <div id="comp-lex-filter-pills" class="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-[#5F5541]/40"></div>
            </div>

            <!-- Dynamic Words Container -->
            <div id="comp-lexicon-grid" class="space-y-6"></div>
          </section>
        </div>
      </main>
    </div>
  `;

  // Imperial field editions & PPTX theme converter panel
  const COMPENDIUM_FIELD_EDITIONS_HTML = `
    <!-- IMPERIAL FIELD EDITIONS & PPTX THEME CONVERTER PANEL (OUT OF SHELL FRAME) -->
    <div class="shiar-card rounded-xl p-4 sm:p-5 border border-[#5F5541]/60 w-full" id="pptx-converter">
      <div class="flex flex-col md:flex-row items-stretch justify-between gap-4">
        <!-- Left Column: Kicker, Title, Subtext -->
        <div class="max-w-xl xl:max-w-2xl flex flex-col justify-center">
          <div class="font-mono text-xs uppercase tracking-[0.2em] text-[#C0A36A] mb-0.5">
            IMPERIAL CODEX SYNCHRONIZATION // PPTX &amp; ARCHIVE EDITIONS
          </div>
          <h3 class="font-display text-base sm:text-lg font-bold text-[#C0A36A] uppercase tracking-wider">
            Download or Convert Field Editions (.PPTX)
          </h3>
          <p class="text-xs sm:text-sm text-[#D8D5CA]/75 mt-0.5 leading-relaxed">
            Generate freshly themed 16:9 PowerPoint decks styled in the Imperial Ra’tar palette as shown to the right and <code>Cinzel</code> / <code>Inter</code> / <code>Share Tech Mono</code> typography, or convert your existing <code>.pptx</code> files in-browser.
          </p>
        </div>

        <!-- Right Column: Color Palette in TR Corner, Buttons in LR Corner -->
        <div class="flex flex-col items-end justify-between gap-3 self-stretch flex-shrink-0">
          <!-- Color Palette in TR Corner (with one line space above) -->
          <div class="palette-swatches flex items-center gap-2 justify-end self-end mt-6">
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#142410] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#142410 — Primary Imperial Green">
              <span class="swatch-popout">#142410</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#0B0D0A] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#0B0D0A — Deep Background">
              <span class="swatch-popout">#0B0D0A</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#C0A36A] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#C0A36A — Restrained Antique Gold">
              <span class="swatch-popout">#C0A36A</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#D8D5CA] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#D8D5CA — Parchment Text">
              <span class="swatch-popout">#D8D5CA</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#5F5541] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#5F5541 — Antique Metallic">
              <span class="swatch-popout">#5F5541</span>
            </div>
            <div class="swatch-box group relative w-8 h-8 rounded-lg border border-[#C0A36A]/50 bg-[#906824] cursor-pointer transition-transform duration-200 hover:scale-110 hover:border-[#C0A36A] hover:z-20" title="#906824 — Imperial Bronze">
              <span class="swatch-popout">#906824</span>
            </div>
          </div>

          <!-- Buttons in LR Corner -->
          <div class="download-actions flex flex-wrap items-center justify-end gap-2 mt-auto self-end">
            <button type="button" class="download-btn primary-action py-1.5 px-3 text-[11.5px]" id="btnChooseEdition">
              ↓ Choose edition to generate
            </button>
            <button type="button" class="download-btn py-1.5 px-3 text-[11.5px]" id="btnOpenConverterModal">
              ⚙ Patch Existing .PPTX XML
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  // PPTX XML theme converter modal
  const COMPENDIUM_PPTX_MODAL_HTML = `
    <!-- PPTX XML THEME CONVERTER MODAL -->
    <div class="modal-backdrop" id="pptxModal" aria-hidden="true">
      <div class="modal-card shiar-card codex-frame-bezel rounded-xl overflow-hidden corner-ornament" id="pptxModalCard">
        <div class="bronze-trim-bar"></div>
        <div class="modal-body">
          <div class="modal-header-row">
            <div>
              <div class="section-kicker">IMPERIAL CODEX PPTX ENGINE</div>
              <h3 class="modal-title">Convert or Build Imperial Presentations</h3>
            </div>
            <button type="button" class="clear-search" id="closePptxModal">ESC // Close</button>
          </div>
          <p class="modal-intro-copy">Choose how you want to obtain your Imperial-themed PowerPoint files:</p>
          <div class="modal-options-grid">
            <div class="fact-card">
              <h4>Option 1 · Instant Deck Builder</h4>
              <p class="modal-option-desc">
                Builds a complete widescreen <code>.pptx</code> directly from the Compendium or Tomed Dossier chapters with full notes and Imperial styling.
              </p>
              <div class="modal-btn-row">
                <button type="button" class="download-btn primary-action" id="modalBuildGuide">
                  ↓ Guide (46 Slides)
                </button>
                <button type="button" class="download-btn primary-action" id="modalBuildTomed">
                  ↓ Tomed (19 Slides)
                </button>
              </div>
            </div>
            <div class="fact-card">
              <h4>Option 2 · Patch Existing .PPTX File</h4>
              <p class="modal-option-desc">
                Drop <code>Hitchhikers_Guide_to_the_Romulans.pptx</code> or <code>Tomed_Appendix.pptx</code> below to rewrite its OpenXML color palette and typography in-place.
              </p>
              <label class="dropzone" id="pptxDropzone">
            <span class="dropzone-title">Drop .PPTX Here or Click to Browse</span>
            <span class="dropzone-sub">Replaces teal/slate hexes &amp; fonts with Cinzel / Inter / Share Tech Mono</span>
            <input type="file" id="pptxFileInput" accept=".pptx" multiple class="hidden"/>
          </label>
            </div>
          </div>
          <div id="pptxStatusBox" class="pptx-status-box">STATUS: Ready. Select a deck option above.</div>
        </div>
      </div>
    </div>
  `;

  const COMPENDIUM_HTML = [
    '<!-- SUBFRAME 1: HISTORICAL CHRONOLOGY & STRATEGIC OVERVIEW (UPPER FRAME) -->\n' +
    '    <section class="comp-subframe comp-subframe-overview shiar-card corner-ornament" id="subframe-long-arc" aria-label="Chronology &amp; Long Arc Overview">\n' +
    '      <div class="bronze-trim-bar"></div>\n' +
    '      <div class="comp-subframe-inner">\n' +
    COMPENDIUM_TOP_PILLS_HTML +
    COMPENDIUM_INTRO_HTML +
    COMPENDIUM_METRICS_HTML +
    COMPENDIUM_LONG_ARC_HTML +
    '      </div>\n' +
    '    </section>',

    COMPENDIUM_PAGE_STATE_HTML,

    '<!-- SUBFRAME 2: ARCHIVE WORKSPACE & OPERATIONAL DOSSIERS (LOWER FRAME) -->\n' +
    '    <section class="comp-subframe comp-subframe-workspace shiar-card corner-ornament" id="subframe-workspace" aria-label="Archive Workspace &amp; Lexicon">\n' +
    '      <div class="bronze-trim-bar"></div>\n' +
    '      <div class="comp-subframe-inner">\n' +
    COMPENDIUM_WORKSPACE_HTML +
    '      </div>\n' +
    '    </section>',

    COMPENDIUM_PPTX_MODAL_HTML
  ].join('');

  /* =========================================================================
     MODEL: Active Archive Page, Book Spoiler Guard & Compendium Lexicon State
     ========================================================================= */
  const CompendiumModel = {
    currentPage: 'orientation',
    activeMoaBookFilter: 'all',
    hydratedOnce: false,

    getStateSafe() {
      if (window.RatarCodex && typeof window.RatarCodex.getState === 'function') {
        return window.RatarCodex.getState();
      }
      return { historicalMode: 'combined', trilogyMode: false, spoilerGuard: 'all' };
    }
  };

  /* =========================================================================
     VIEW + INTERACTIVE SESSION: Subframe 1 + Workspace + Lexicon + PPTX Engine
     ========================================================================= */
  function mountCompendiumSession(slots, ctx) {
    if (!slots || !slots.unboxed) return null;

    slots.unboxed.classList.remove('hidden');
    slots.unboxed.innerHTML = '<div id="compendium-console-root" class="space-y-6"></div>';
    const mount = slots.unboxed.querySelector('#compendium-console-root');
    if (!mount) return null;

    mount.innerHTML = COMPENDIUM_HTML;

    if (slots.auxBottom) {
      slots.auxBottom.classList.remove('hidden');
      slots.auxBottom.innerHTML = COMPENDIUM_FIELD_EDITIONS_HTML;
    } else {
      mount.insertAdjacentHTML('beforeend', COMPENDIUM_FIELD_EDITIONS_HTML);
    }

    const input = document.getElementById('archiveSearch');
    const clear = document.getElementById('clearSearch');
    const count = document.getElementById('resultCount');
    const pageIndicator = document.getElementById('pageIndicator');
    const archiveMain = document.getElementById('archiveMain');

    const initialState = CompendiumModel.getStateSafe();
    CompendiumModel.activeMoaBookFilter = initialState.spoilerGuard || 'all';
    CompendiumModel.hydratedOnce = false;

    function escapeHtmlStr(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function hydrateDynamicSectionsFromMetadata(loreData) {
      if (CompendiumModel.hydratedOnce) return;
      const list =
        (loreData && loreData.raw && Array.isArray(loreData.raw.compendium) && loreData.raw.compendium) ||
        (loreData && loreData.compendium);
      if (!Array.isArray(list) || !list.length) return;
      CompendiumModel.hydratedOnce = true;

      const byId = new Map(list.map(item => [item.id, item]));

      mount.querySelectorAll('#era-0 details.chapter, #moa details.chapter').forEach(ch => {
        const lookupId = ch.id.replace(/^moa-ref-/, '');
        const entry = byId.get(lookupId);
        if (!entry) return;

        if (entry.book) {
          ch.setAttribute('data-book', entry.book);
          const numMap = { 'Book I': '1', 'Book II': '2', 'Book III': '3' };
          if (numMap[entry.book]) ch.setAttribute('data-book-num', numMap[entry.book]);
        }

        const grid = ch.querySelector('.fact-grid');
        if (grid && grid.children.length === 0 && Array.isArray(entry.facts)) {
          grid.innerHTML = entry.facts
            .map(
              f =>
                `<div class="fact-card">${f.heading ? `<h4>${escapeHtmlStr(f.heading)}</h4>` : ''}<p>${escapeHtmlStr(f.body || '')}</p></div>`
            )
            .join('');
        }

        const body = ch.querySelector('.chapter-body');
        if (body && !body.querySelector('.notes') && entry.notes) {
          const allChips = [...new Set((entry.facts || []).flatMap(f => f.chips || []))];
          if (allChips.length && !body.querySelector('.source-chips')) {
            body.insertAdjacentHTML(
              'beforeend',
              `<div aria-label="Sources" class="source-chips">${allChips
                .map(
                  c =>
                    `<a class="source-chip" data-target-id="source-${escapeHtmlStr(c)}" role="button" tabindex="0" title="Open source ${escapeHtmlStr(c)}">${escapeHtmlStr(c)}</a>`
                )
                .join('')}</div>`
            );
          }
          body.insertAdjacentHTML(
            'beforeend',
            `<details class="notes"><summary>Archivist’s notes <span>Expanded context from the original speaker notes</span></summary><div class="notes-body"><p>${escapeHtmlStr(entry.notes)}</p></div></details>`
          );
        }
      });
    }

    const pageRadios = [...mount.querySelectorAll('.archive-tab-radio')];
    const navLabels = [...mount.querySelectorAll('.side-link[data-page]')];
    const allPageTriggers = [...mount.querySelectorAll('[data-page]')];
    const sections = [...mount.querySelectorAll('.archive-section')];
    const chapters = [...mount.querySelectorAll('.chapter')];
    const searchable = [...mount.querySelectorAll('.chapter,.source-entry')];

    chapters.forEach(ch => {
      if (!ch.getAttribute('data-continuity')) {
        const badgeText = ch.querySelector('.chapter-badges')?.textContent.toLowerCase() || '';
        const layers = [];
        if (badgeText.includes('prime screen')) layers.push('SC');
        if (badgeText.includes('beta')) layers.push('BC');
        if (badgeText.includes('measures') || badgeText.includes('moa')) layers.push('MOA');
        if (layers.length === 0) {
          layers.push('SC', 'BC');
        }
        ch.setAttribute('data-continuity', layers.join(','));
      }
    });

    function chapterMatchesBookFilter(ch) {
      const filterVal = CompendiumModel.activeMoaBookFilter;
      if (filterVal === 'all') return true;
      const chBook = ch.getAttribute('data-book');
      if (!chBook) return true;
      const chBookNum = parseInt(ch.getAttribute('data-book-num') || '3', 10);
      if (filterVal === 'Book I') return chBookNum <= 1;
      if (filterVal === 'Book II') return chBookNum <= 2;
      if (filterVal === 'Book III') return chBook === 'Book III';
      return chBook === filterVal;
    }

    function chapterMatchesContinuity(ch) {
      if (!window.RatarCodex) return true;
      const st = window.RatarCodex.getState();
      const raw = (ch.getAttribute('data-continuity') || 'SC,BC').toUpperCase();
      const layers = raw.split(',').map(s => s.trim());
      const hasSC = layers.includes('SC') || layers.includes('ALPHA');
      const hasBC = layers.includes('BC') || layers.includes('BETA');
      const hasMOA = layers.includes('MOA');
      if (hasMOA && !hasSC && !hasBC) {
        if (!st.trilogyMode) return false;
        return chapterMatchesBookFilter(ch);
      }
      if (st.historicalMode === 'alpha') return hasSC;
      if (st.historicalMode === 'beta') return hasBC;
      return hasSC || hasBC || (st.trilogyMode && hasMOA && chapterMatchesBookFilter(ch));
    }

    const pageById = id => {
      if (!id) return null;
      const el = document.getElementById(id);
      if (!el) return null;
      const sec = el.classList?.contains('archive-section') ? el : el.closest('.archive-section');
      return sec?.id || null;
    };

    function syncMoaBookFilterButtons() {
      mount.querySelectorAll('[data-moa-book-filter]').forEach(btn => {
        const val = btn.getAttribute('data-moa-book-filter');
        const isAct = val === CompendiumModel.activeMoaBookFilter;
        btn.className = isAct
          ? 'px-2.5 py-1 rounded text-xs font-mono bg-[#142410] text-[#4ADE80] border border-[#4ADE80]'
          : 'px-2.5 py-1 rounded text-xs font-mono bg-[#0B0D0A]/80 text-[#D8D5CA]/80 hover:border-[#C0A36A] border border-[#5F5541]/60';
      });
    }

    mount.querySelectorAll('[data-moa-book-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextGuard = btn.getAttribute('data-moa-book-filter') || 'all';
        CompendiumModel.activeMoaBookFilter = nextGuard;
        if (window.RatarCodex) {
          if (!window.RatarCodex.getState().trilogyMode && typeof window.RatarCodex.toggleTrilogyMode === 'function') {
            window.RatarCodex.toggleTrilogyMode(true);
          }
          if (typeof window.RatarCodex.setSpoilerGuard === 'function') {
            window.RatarCodex.setSpoilerGuard(nextGuard, false);
          }
        }
        syncMoaBookFilterButtons();
        applyContinuityAndSearch({ scroll: false });
      });
    });

    function applyContinuityAndSearch({ scroll = false } = {}) {
      const q = (input?.value || '').trim().toLowerCase();
      const st = CompendiumModel.getStateSafe();

      const slidesMetric = document.getElementById('comp-metric-slides');
      const layersMetric = document.getElementById('comp-metric-layers');
      const visibleChaptersTotal = chapters.filter(chapterMatchesContinuity).length;
      if (slidesMetric) slidesMetric.textContent = String(visibleChaptersTotal);
      if (layersMetric) {
        const baseCount = st.historicalMode === 'combined' ? 2 : 1;
        layersMetric.textContent = String(baseCount + (st.trilogyMode ? 1 : 0));
      }

      if (q) {
        document.body.classList.add('searching');
        let matches = 0;
        searchable.forEach(el => {
          const contOk = el.classList.contains('chapter') ? chapterMatchesContinuity(el) : true;
          const textOk =
            (el.dataset.search || '').toLowerCase().includes(q) ||
            el.textContent.toLowerCase().includes(q);
          const ok = contOk && textOk;
          el.hidden = !ok;
          if (ok) matches++;
        });
        sections.forEach(sec => {
          const has = [...sec.querySelectorAll('.chapter,.source-entry')].some(el => !el.hidden);
          sec.hidden = !has;
        });
        if (count) count.textContent = matches + ' matching entries across archive pages';
        if (pageIndicator) pageIndicator.textContent = 'SEARCH RESULTS';
      } else {
        document.body.classList.remove('searching');
        sections.forEach(s => {
          s.hidden = false;
        });
        searchable.forEach(el => {
          if (el.classList.contains('chapter')) {
            el.hidden = !chapterMatchesContinuity(el);
          } else {
            el.hidden = false;
          }
        });

        const targetRadio = document.getElementById('tab-' + CompendiumModel.currentPage);
        if (targetRadio && !targetRadio.checked) {
          targetRadio.checked = true;
        }

        const activeLabel =
          navLabels.find(b => b.dataset.page === CompendiumModel.currentPage)?.textContent.trim().replace(/^\S+\s*/, '') ||
          CompendiumModel.currentPage;

        if (pageIndicator) {
          pageIndicator.textContent = 'PAGE // ' + activeLabel.toUpperCase();
        }
        if (count) {
          const secEl = document.getElementById(CompendiumModel.currentPage);
          const secVisible = secEl
            ? [...secEl.querySelectorAll('.chapter,.source-entry')].filter(el => !el.hidden).length
            : visibleChaptersTotal;
          count.textContent = `Viewing ${activeLabel} (${secVisible} entries)`;
        }
      }

      if (scroll && archiveMain) {
        archiveMain.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function openArchivePage(pageId, { scroll = false } = {}) {
      if (!pageId) return;
      const validIds = pageRadios.map(r => r.dataset.pageRadio);
      const normalized = validIds.includes(pageId) ? pageId : 'orientation';
      CompendiumModel.currentPage = normalized;

      if (normalized === 'moa' && window.RatarCodex && !window.RatarCodex.getState().trilogyMode) {
        if (typeof window.RatarCodex.toggleTrilogyMode === 'function') {
          window.RatarCodex.toggleTrilogyMode(true);
        }
      }

      if (input && input.value.trim() !== '') {
        input.value = '';
      }

      const radio = document.getElementById('tab-' + normalized);
      if (radio) radio.checked = true;

      navLabels.forEach(lbl => {
        lbl.classList.toggle('active', lbl.dataset.page === normalized);
      });
      mount.querySelectorAll('.quick-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === normalized);
      });

      applyContinuityAndSearch({ scroll });
    }

    allPageTriggers.forEach(trigger => {
      const handler = e => {
        const targetPage = trigger.getAttribute('data-page');
        const shouldScroll = trigger.getAttribute('data-scroll') === 'true';
        if (targetPage) {
          e.preventDefault();
          openArchivePage(targetPage, { scroll: shouldScroll });
        }
      };
      trigger.addEventListener('click', handler);
      trigger.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          handler(e);
        }
      });
    });

    pageRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        if (radio.checked && radio.dataset.pageRadio) {
          openArchivePage(radio.dataset.pageRadio, { scroll: false });
        }
      });
    });

    mount.querySelectorAll('.source-chip[data-target-id]').forEach(chip => {
      const jumpToSource = e => {
        e.preventDefault();
        e.stopPropagation();
        const targetId = chip.getAttribute('data-target-id');
        if (!targetId) return;
        const targetPage = pageById(targetId) || 'sources';
        openArchivePage(targetPage, { scroll: false });
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('ring-2', 'ring-[#C0A36A]');
            setTimeout(() => el.classList.remove('ring-2', 'ring-[#C0A36A]'), 1800);
          }
        }, 60);
      };
      chip.addEventListener('click', jumpToSource);
      chip.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') jumpToSource(e);
      });
    });

    if (input) {
      input.addEventListener('input', () => applyContinuityAndSearch({ scroll: false }));
    }
    if (clear) {
      clear.addEventListener('click', () => {
        if (input) input.value = '';
        applyContinuityAndSearch({ scroll: false });
      });
    }

    // =========================================================================
    // COMPENDIUM LEXICON INTERACTIVE ENGINE (ALPHABETICAL & CATEGORY MODES)
    // =========================================================================
    let compLexSortMode = 'alpha'; // 'alpha' or 'category'
    let compLexActiveSubFilter = 'all';
    let compLexFilterQuery = '';
    let compLexCurrentPage = 1;
    const COMP_LEX_PAGE_SIZE = 15; // 3 columns x 5 rows = 15 cards

    function getCompendiumLexiconData() {
      if (window.RIHAN_LEXICON_DATABASE && Array.isArray(window.RIHAN_LEXICON_DATABASE.lexicon)) {
        return window.RIHAN_LEXICON_DATABASE.lexicon;
      }
      if (window.RIHANNSU_LEXICON_DATABASE && Array.isArray(window.RIHANNSU_LEXICON_DATABASE.lexicon)) {
        return window.RIHANNSU_LEXICON_DATABASE.lexicon;
      }
      if (window.RATAR_LORE_PAYLOAD && window.RATAR_LORE_PAYLOAD.lexiconHandbook && Array.isArray(window.RATAR_LORE_PAYLOAD.lexiconHandbook.lexicon)) {
        return window.RATAR_LORE_PAYLOAD.lexiconHandbook.lexicon;
      }
      return [];
    }

    function renderCompendiumLexicon() {
      const grid = document.getElementById('comp-lexicon-grid');
      const pillsContainer = document.getElementById('comp-lex-filter-pills');
      const countBadge = document.getElementById('comp-lex-count');
      if (!grid || !pillsContainer) return;

      const rawWords = getCompendiumLexiconData();
      const q = compLexFilterQuery.trim().toLowerCase();

      // Filter by search query if any
      const matchingWords = rawWords.filter(w => {
        if (!q) return true;
        return (
          w.term.toLowerCase().includes(q) ||
          w.translation.toLowerCase().includes(q) ||
          w.pos.toLowerCase().includes(q) ||
          w.tier.toLowerCase().includes(q) ||
          w.source.toLowerCase().includes(q)
        );
      });

      function getCleanFirstLetter(term) {
        const clean = (term || '').replace(/^[']/, '').trim().toUpperCase();
        return clean.charAt(0) || '#';
      }

      function getBadgeClass(tier) {
        if (tier.includes('Alpha')) return 'badge-screen';
        if (tier.includes('Duane')) return 'badge-beta';
        if (tier.includes('Litverse') || tier.includes('FASA')) return 'badge-research';
        return 'badge-beta';
      }

      function renderWordCard(item) {
        const tierBadge = getBadgeClass(item.tier);
        const searchBlob = `lexicon ${item.term} ${item.pos} ${item.translation} ${item.tier} ${item.source}`.toLowerCase();
        return `
          <div
            class="chapter fact-card p-4 rounded-xl bg-[#0B0D0A]/85 border border-[#5F5541]/60 hover:border-[#C0A36A] transition-all flex flex-col justify-between"
            data-search="${escapeHtmlStr(searchBlob)}"
          >
            <div>
              <div class="flex items-start justify-between gap-2 mb-1.5">
                <span class="font-mono text-base sm:text-lg font-bold text-[#D8D5CA] tracking-wide">${escapeHtmlStr(item.term)}</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-[#142410] text-[#C0A36A] border border-[#906824]/60 whitespace-nowrap">
                  ${escapeHtmlStr(item.pos)}
                </span>
              </div>
              <p class="text-xs sm:text-sm text-[#D8D5CA]/90 font-sans leading-relaxed">
                “${escapeHtmlStr(item.translation)}”
              </p>
            </div>
            <div class="mt-3 pt-2.5 border-t border-[#5F5541]/40 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <span class="badge ${tierBadge}">${escapeHtmlStr(item.tier)}</span>
              <span class="text-[#D8D5CA]/60 text-[10px]">${escapeHtmlStr(item.source)}</span>
            </div>
          </div>
        `;
      }

      let wordsToDisplay = [];
      let activeFilterTitle = '';

      if (compLexSortMode === 'alpha') {
        // Collect letters
        const letterMap = new Map();
        matchingWords.forEach(w => {
          const letter = getCleanFirstLetter(w.term);
          if (!letterMap.has(letter)) letterMap.set(letter, []);
          letterMap.get(letter).push(w);
        });

        const sortedLetters = [...letterMap.keys()].sort();

        // Render A-Z Pills
        pillsContainer.innerHTML = `
          <button
            type="button"
            data-lex-subfilter="all"
            class="px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-all ${
              compLexActiveSubFilter === 'all'
                ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                : 'bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60'
            }"
          >
            All (${matchingWords.length})
          </button>
          ${sortedLetters
            .map(letter => {
              const count = letterMap.get(letter).length;
              const isAct = compLexActiveSubFilter === letter;
              return `
                <button
                  type="button"
                  data-lex-subfilter="${letter}"
                  class="px-2 py-1 rounded text-xs font-mono font-bold uppercase transition-all ${
                    isAct
                      ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                      : 'bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60'
                  }"
                >
                  ${letter} (${count})
                </button>
              `;
            })
            .join('')}
        `;

        if (compLexActiveSubFilter === 'all') {
          wordsToDisplay = [...matchingWords];
          activeFilterTitle = 'All Letters (Alphabetical)';
        } else {
          wordsToDisplay = letterMap.get(compLexActiveSubFilter) || [];
          activeFilterTitle = `Letter “${compLexActiveSubFilter}”`;
        }
        wordsToDisplay.sort((a, b) => a.term.replace(/^[']/, '').localeCompare(b.term.replace(/^[']/, ''), undefined, { sensitivity: 'base' }));

      } else {
        // Group by Category (Part of Speech)
        const catMap = new Map();
        matchingWords.forEach(w => {
          const cat = w.pos || 'Other';
          if (!catMap.has(cat)) catMap.set(cat, []);
          catMap.get(cat).push(w);
        });

        // Preferred order of categories
        const preferredCatOrder = [
          'Noun',
          'Verb',
          'Adjective',
          'Interjection',
          'Phrase / Idiom',
          'Prefix / Suffix'
        ];
        const allCats = [...catMap.keys()].sort((a, b) => {
          const idxA = preferredCatOrder.indexOf(a);
          const idxB = preferredCatOrder.indexOf(b);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return a.localeCompare(b);
        });

        // Render Category Pills
        pillsContainer.innerHTML = `
          <button
            type="button"
            data-lex-subfilter="all"
            class="px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-all ${
              compLexActiveSubFilter === 'all'
                ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                : 'bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60'
            }"
          >
            All Categories (${matchingWords.length})
          </button>
          ${allCats
            .map(cat => {
              const count = catMap.get(cat).length;
              const isAct = compLexActiveSubFilter === cat;
              return `
                <button
                  type="button"
                  data-lex-subfilter="${escapeHtmlStr(cat)}"
                  class="px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wider transition-all ${
                    isAct
                      ? 'bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow'
                      : 'bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60'
                  }"
                >
                  ${escapeHtmlStr(cat)} (${count})
                </button>
              `;
            })
            .join('')}
        `;

        if (compLexActiveSubFilter === 'all') {
          wordsToDisplay = [...matchingWords];
          wordsToDisplay.sort((a, b) => {
            const idxA = preferredCatOrder.indexOf(a.pos || 'Other');
            const idxB = preferredCatOrder.indexOf(b.pos || 'Other');
            if (idxA !== -1 && idxB !== -1 && idxA !== idxB) return idxA - idxB;
            if (idxA !== -1 && idxB === -1) return -1;
            if (idxA === -1 && idxB !== -1) return 1;
            const catComp = (a.pos || 'Other').localeCompare(b.pos || 'Other');
            if (catComp !== 0) return catComp;
            return a.term.replace(/^[']/, '').localeCompare(b.term.replace(/^[']/, ''), undefined, { sensitivity: 'base' });
          });
          activeFilterTitle = 'All Categories';
        } else {
          wordsToDisplay = catMap.get(compLexActiveSubFilter) || [];
          wordsToDisplay.sort((a, b) => a.term.replace(/^[']/, '').localeCompare(b.term.replace(/^[']/, ''), undefined, { sensitivity: 'base' }));
          activeFilterTitle = `Category: ${compLexActiveSubFilter}`;
        }
      }

      // Pagination calculation: 3 columns x 5 rows = 15 cards
      const totalPages = Math.max(1, Math.ceil(wordsToDisplay.length / COMP_LEX_PAGE_SIZE));
      if (compLexCurrentPage > totalPages) compLexCurrentPage = totalPages;
      if (compLexCurrentPage < 1) compLexCurrentPage = 1;

      const startIndex = (compLexCurrentPage - 1) * COMP_LEX_PAGE_SIZE;
      const pageWords = wordsToDisplay.slice(startIndex, startIndex + COMP_LEX_PAGE_SIZE);

      if (countBadge) {
        countBadge.textContent = `${wordsToDisplay.length} of ${rawWords.length} terms (Page ${compLexCurrentPage} of ${totalPages})`;
      }

      if (wordsToDisplay.length === 0) {
        grid.innerHTML = `<div class="p-8 text-center text-[#D8D5CA]/60 font-mono text-xs bg-[#0B0D0A]/70 rounded-xl border border-[#5F5541]/50">No terms match current filter.</div>`;
      } else {
        grid.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#906824]/50">
              <div class="flex items-center gap-2.5">
                <span class="w-2.5 h-2.5 bg-[#C0A36A] inline-block rotate-45"></span>
                <h3 class="font-display text-lg font-bold text-[#C0A36A] uppercase tracking-wider">${activeFilterTitle}</h3>
              </div>
              <span class="font-mono text-xs text-[#D8D5CA]/70">
                Displaying cards ${startIndex + 1}–${Math.min(startIndex + COMP_LEX_PAGE_SIZE, wordsToDisplay.length)} of ${wordsToDisplay.length}
              </span>
            </div>

            <!-- 3x5 Grid View -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              ${pageWords.map(renderWordCard).join('')}
            </div>

            <!-- Back & Forward Navigator Buttons Below Cards -->
            <div class="comp-lex-pagination flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-[#5F5541]/60 bg-[#0B0D0A]/60 p-3.5 rounded-xl border border-[#5F5541]/50">
              <button
                type="button"
                id="comp-lex-prev-btn"
                class="w-full sm:w-auto px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  compLexCurrentPage <= 1
                    ? 'opacity-40 cursor-not-allowed bg-[#0B0D0A] text-[#D8D5CA]/40 border border-[#5F5541]/40'
                    : 'bg-[#142410] hover:bg-[#906824] text-[#C0A36A] hover:text-[#0B0D0A] border border-[#906824] shadow cursor-pointer'
                }"
                ${compLexCurrentPage <= 1 ? 'disabled' : ''}
                aria-label="Previous Page"
              >
                ← Back
              </button>

              <div class="font-mono text-xs text-[#C0A36A] flex items-center gap-2 select-none">
                <span>PAGE</span>
                <strong class="text-sm font-bold text-[#D8D5CA] px-2.5 py-0.5 rounded bg-[#142410] border border-[#906824]/60">
                  ${compLexCurrentPage}
                </strong>
                <span>OF</span>
                <strong class="text-sm font-bold text-[#D8D5CA]">
                  ${totalPages}
                </strong>
                <span class="text-[#D8D5CA]/50 text-[11px] hidden md:inline ml-1">
                  (3×5 Grid • 15 Cards / Page)
                </span>
              </div>

              <button
                type="button"
                id="comp-lex-next-btn"
                class="w-full sm:w-auto px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  compLexCurrentPage >= totalPages
                    ? 'opacity-40 cursor-not-allowed bg-[#0B0D0A] text-[#D8D5CA]/40 border border-[#5F5541]/40'
                    : 'bg-[#142410] hover:bg-[#906824] text-[#C0A36A] hover:text-[#0B0D0A] border border-[#906824] shadow cursor-pointer'
                }"
                ${compLexCurrentPage >= totalPages ? 'disabled' : ''}
                aria-label="Next Page"
              >
                Forward →
              </button>
            </div>
          </div>
        `;

        const prevBtn = document.getElementById('comp-lex-prev-btn');
        const nextBtn = document.getElementById('comp-lex-next-btn');

        if (prevBtn && compLexCurrentPage > 1) {
          prevBtn.addEventListener('click', () => {
            compLexCurrentPage--;
            renderCompendiumLexicon();
            const topEl = document.getElementById('comp-lexicon-grid');
            if (topEl) topEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }

        if (nextBtn && compLexCurrentPage < totalPages) {
          nextBtn.addEventListener('click', () => {
            compLexCurrentPage++;
            renderCompendiumLexicon();
            const topEl = document.getElementById('comp-lexicon-grid');
            if (topEl) topEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
      }

      // Bind Sub-filter pill clicks
      pillsContainer.querySelectorAll('[data-lex-subfilter]').forEach(pill => {
        pill.addEventListener('click', e => {
          compLexActiveSubFilter = e.currentTarget.getAttribute('data-lex-subfilter') || 'all';
          compLexCurrentPage = 1;
          renderCompendiumLexicon();
        });
      });
    }

    // Bind Lexicon Toolbar Events
    const alphaSortBtn = document.getElementById('comp-lex-sort-alpha');
    const catSortBtn = document.getElementById('comp-lex-sort-category');
    const lexFilterInput = document.getElementById('comp-lex-filter-input');

    if (alphaSortBtn) {
      alphaSortBtn.addEventListener('click', () => {
        compLexSortMode = 'alpha';
        compLexActiveSubFilter = 'all';
        compLexCurrentPage = 1;
        alphaSortBtn.className = 'comp-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow';
        if (catSortBtn) {
          catSortBtn.className = 'comp-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60';
        }
        renderCompendiumLexicon();
      });
    }

    if (catSortBtn) {
      catSortBtn.addEventListener('click', () => {
        compLexSortMode = 'category';
        compLexActiveSubFilter = 'all';
        compLexCurrentPage = 1;
        catSortBtn.className = 'comp-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#142410] text-[#C0A36A] border border-[#C0A36A] shadow';
        if (alphaSortBtn) {
          alphaSortBtn.className = 'comp-lex-sort-btn px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all bg-[#0B0D0A] text-[#D8D5CA]/70 hover:text-[#D8D5CA] border border-[#5F5541]/60';
        }
        renderCompendiumLexicon();
      });
    }

    if (lexFilterInput) {
      lexFilterInput.addEventListener('input', e => {
        compLexFilterQuery = e.target.value;
        compLexCurrentPage = 1;
        renderCompendiumLexicon();
      });
    }

    /* -----------------------------------------------------------------------
       IN-BROWSER .PPTX DECK BUILDER & OPENXML PALETTE PATCHER ENGINE
       ----------------------------------------------------------------------- */
    const pptxModal = document.getElementById('pptxModal');
    const pptxStatusBox = document.getElementById('pptxStatusBox');
    const pptxFileInput = document.getElementById('pptxFileInput');
    const pptxDropzone = document.getElementById('pptxDropzone');

    function setPptxStatus(msg) {
      if (pptxStatusBox) pptxStatusBox.textContent = 'STATUS: ' + msg;
    }

    function openPptxModal() {
      if (!pptxModal) return;
      pptxModal.classList.add('open');
      pptxModal.setAttribute('aria-hidden', 'false');
    }

    function closePptxModal() {
      if (!pptxModal) return;
      pptxModal.classList.remove('open');
      pptxModal.setAttribute('aria-hidden', 'true');
    }

    ['btnChooseEdition', 'btnOpenConverterModal', 'sidebarOpenConverter'].forEach(btnId => {
      const el = document.getElementById(btnId);
      if (el) el.addEventListener('click', openPptxModal);
    });

    const closeModalBtn = document.getElementById('closePptxModal');
    if (closeModalBtn) closeModalBtn.addEventListener('click', closePptxModal);
    if (pptxModal) {
      pptxModal.addEventListener('click', e => {
        if (e.target === pptxModal) closePptxModal();
      });
    }

    function buildThemedDeck(edition) {
      const targetSections =
        edition === 'tomed'
          ? ['tomed-dossier']
          : ['orientation', 'era-0', 'era-i', 'era-ii', 'era-iii', 'sources', 'closing'];

      const collected = [];
      targetSections.forEach(secId => {
        const sec = document.getElementById(secId);
        if (!sec) return;
        sec.querySelectorAll('details.chapter').forEach(ch => {
          const title = ch.querySelector('h3')?.textContent.trim() || 'Archive Entry';
          const source = ch.querySelector('.chapter-source')?.textContent.trim() || '';
          const facts = [...ch.querySelectorAll('.fact-card')].map(fc => fc.textContent.trim().replace(/\s+/g, ' '));
          const notes = ch.querySelector('.notes-body')?.textContent.trim().replace(/\s+/g, ' ') || '';
          collected.push({ title, source, facts, notes });
        });
      });

      if (typeof window.PptxGenJS === 'function') {
        try {
          const pptx = new window.PptxGenJS();
          pptx.layout = 'LAYOUT_WIDE';
          pptx.author = 'Measures of Accountability Codex';
          pptx.title =
            edition === 'tomed'
              ? 'The Tomed Incident: Evidence, Treaty & Aftermath'
              : 'Shaipou ch’Rihan — Civilizational Compendium';

          collected.forEach(item => {
            const slide = pptx.addSlide();
            slide.background = { color: '0B0D0A' };
            slide.addText(item.source.toUpperCase(), {
              x: 0.6,
              y: 0.4,
              w: 12,
              h: 0.35,
              fontFace: 'Share Tech Mono',
              fontSize: 11,
              color: '906824'
            });
            slide.addText(item.title, {
              x: 0.6,
              y: 0.8,
              w: 12,
              h: 0.65,
              fontFace: 'Cinzel',
              fontSize: 22,
              bold: true,
              color: 'C0A36A'
            });
            slide.addText(item.facts.slice(0, 4).join('\n\n'), {
              x: 0.6,
              y: 1.65,
              w: 12,
              h: 4.8,
              fontFace: 'Inter',
              fontSize: 13,
              color: 'D8D5CA',
              valign: 'top'
            });
            if (item.notes) slide.addNotes(item.notes);
          });

          const outName =
            edition === 'tomed' ? 'Shiar_Tomed_Dossier.pptx' : 'Shaipou_chRihan_Compendium.pptx';
          pptx.writeFile({ fileName: outName });
          setPptxStatus(`Generated ${outName} (${collected.length} slides) in Imperial Ra’tar theme.`);
          return;
        } catch (err) {
          console.warn('PptxGenJS export fallback triggered:', err);
        }
      }

      // Fallback structured JSON/Markdown deck manifest if PptxGenJS bundle is not present
      const manifest = {
        theme: {
          primaryGreen: '#142410',
          deepBackground: '#0B0D0A',
          antiqueGold: '#C0A36A',
          parchmentText: '#D8D5CA',
          antiqueMetallic: '#5F5541',
          imperialBronze: '#906824',
          fonts: ['Cinzel', 'Inter', 'Share Tech Mono']
        },
        edition,
        slideCount: collected.length,
        slides: collected
      };
      const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = edition === 'tomed' ? 'Shiar_Tomed_Deck_Manifest.json' : 'Shaipou_Compendium_Deck_Manifest.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setPptxStatus(
        `Exported ${collected.length}-slide Imperial deck manifest (load PptxGenJS + JSZip for binary .pptx packaging).`
      );
    }

    ['sidebarBuildGuide', 'modalBuildGuide'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => buildThemedDeck('guide'));
    });

    ['sidebarBuildTomed', 'modalBuildTomed'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => buildThemedDeck('tomed'));
    });

    async function patchPptxFiles(fileList) {
      const files = [...(fileList || [])].filter(f => f.name.toLowerCase().endsWith('.pptx'));
      if (!files.length) {
        setPptxStatus('Please select one or more valid .pptx files.');
        return;
      }
      if (typeof window.JSZip !== 'function') {
        setPptxStatus('JSZip library not detected in shell; cannot unpack OpenXML .pptx archive.');
        return;
      }

      const hexMap = [
        [/0F172A|0B132B|1E293B/gi, '0B0D0A'],
        [/115E59|0D9488|134E4A|0F766E/gi, '142410'],
        [/38BDF8|2DD4BF|5EEAD4|F59E0B/gi, 'C0A36A'],
        [/F8FAFC|E2E8F0|CBD5E1/gi, 'D8D5CA'],
        [/475569|64748B|334155/gi, '5F5541']
      ];

      for (const file of files) {
        try {
          setPptxStatus(`Patching OpenXML slides & theme inside ${file.name}…`);
          const buf = await file.arrayBuffer();
          const zip = await window.JSZip.loadAsync(buf);
          const xmlPaths = Object.keys(zip.files).filter(
            p => p.startsWith('ppt/') && p.endsWith('.xml')
          );

          for (const path of xmlPaths) {
            let xml = await zip.file(path).async('string');
            hexMap.forEach(([regex, replacement]) => {
              xml = xml.replace(regex, replacement);
            });
            xml = xml
              .replace(/typeface="Calibri Light"/gi, 'typeface="Cinzel"')
              .replace(/typeface="Calibri"/gi, 'typeface="Inter"')
              .replace(/typeface="Consolas"/gi, 'typeface="Share Tech Mono"');
            zip.file(path, xml);
          }

          const outBlob = await zip.generateAsync({ type: 'blob' });
          const outUrl = URL.createObjectURL(outBlob);
          const link = document.createElement('a');
          link.href = outUrl;
          link.download = file.name.replace(/\.pptx$/i, '_Shiar_Themed.pptx');
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(outUrl);
          setPptxStatus(`Patched and downloaded ${link.download} (${xmlPaths.length} XML parts updated).`);
        } catch (err) {
          console.error('PPTX XML patch failed:', err);
          setPptxStatus(`Error patching ${file.name}: ${err.message}`);
        }
      }
    }

    if (pptxFileInput) {
      pptxFileInput.addEventListener('change', e => patchPptxFiles(e.target.files));
    }
    if (pptxDropzone) {
      pptxDropzone.addEventListener('dragover', e => {
        e.preventDefault();
        pptxDropzone.classList.add('border-[#C0A36A]');
      });
      pptxDropzone.addEventListener('dragleave', () => {
        pptxDropzone.classList.remove('border-[#C0A36A]');
      });
      pptxDropzone.addEventListener('drop', e => {
        e.preventDefault();
        pptxDropzone.classList.remove('border-[#C0A36A]');
        if (e.dataTransfer && e.dataTransfer.files) {
          patchPptxFiles(e.dataTransfer.files);
        }
      });
    }

    // Initial hydration & view sync
    hydrateDynamicSectionsFromMetadata(ctx && ctx.data);
    syncMoaBookFilterButtons();
    renderCompendiumLexicon();

    const initialHash =
      (ctx && typeof ctx.target === 'string' && ctx.target) ||
      window.location.hash.replace(/^#/, '');
    const initialPage = pageById(initialHash) || 'orientation';
    openArchivePage(initialPage, { scroll: false });

    return {
      onContinuityChange(state, data) {
        hydrateDynamicSectionsFromMetadata(data);
        if (state && state.spoilerGuard) {
          CompendiumModel.activeMoaBookFilter = state.spoilerGuard;
          syncMoaBookFilterButtons();
        }
        applyContinuityAndSearch({ scroll: false });
      },
      navigateTo(targetId) {
        if (!targetId) return;
        const targetPage = pageById(targetId) || targetId;
        openArchivePage(targetPage, { scroll: true });
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el && !el.classList.contains('archive-section')) {
            if (el.tagName === 'DETAILS') el.open = true;
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 70);
      }
    };
  }

  /* =========================================================================
     CONTROLLER: Route Lifecycle, Deep-Links & Outer-Shell Registration
     ========================================================================= */
  const CompendiumController = {
    meta: {
      label: 'SHAIPOU CH\'RIHAN // CIVILIZATIONAL COMPENDIUM (IN-FRAME)',
      dividerTitle: 'SHAIPOU CH\'RIHAN',
      viewReadout: 'SWAET\'DHENN // COMPENDIUM',
      navMatch: 'compendium',
      eyebrow: 'DIRECTORY I • CIVILIZATIONAL COMPENDIUM & PRE-SUNDERING',
      title: 'Shaipou<br/>ch\'Rihan',
      subtext:
        'From Pre-Sundering Antiquity and the Exodus of S’task to the Tomed Source Appendix and <em>Measures of Accountability</em> Rhadai — browse the unified Rihannsu compendium.',
      heroArt: 'default'
    },
    usesBezel: false,
    session: null,

    mount(slots, ctx) {
      this.session = mountCompendiumSession(slots, ctx || {});
      if (ctx && ctx.target && this.session) {
        this.session.navigateTo(ctx.target);
      }
    },

    onContinuityChange(state, data) {
      if (this.session && typeof this.session.onContinuityChange === 'function') {
        this.session.onContinuityChange(state, data);
      }
    },

    navigateTo(targetId) {
      if (this.session && typeof this.session.navigateTo === 'function') {
        this.session.navigateTo(targetId);
      }
    },

    matchesTarget(hash) {
      if (!hash || typeof hash !== 'string') return false;
      return (
        hash === 'compendium' ||
        hash.startsWith('orientation') ||
        hash.startsWith('era-') ||
        hash.startsWith('era0-') ||
        hash.startsWith('era1-') ||
        hash.startsWith('era2-') ||
        hash.startsWith('era3-') ||
        hash.startsWith('tomed-') ||
        hash.startsWith('moa') ||
        hash.startsWith('sources') ||
        hash.startsWith('references-') ||
        hash.startsWith('source-') ||
        hash.startsWith('closing') ||
        hash.startsWith('lexicon')
      );
    },

    unmount() {
      this.session = null;
    }
  };

  if (window.RatarCodex && typeof window.RatarCodex.registerModule === 'function') {
    window.RatarCodex.registerModule('compendium', CompendiumController);
  }
})();
