/* ═══════════════════════════════════════════════════════════════
   MicroPlastic Blaster — Visual Editor Engine v2
   ═══════════════════════════════════════════════════════════════ */

let originalHTML = '';
let currentConfig = {};
let undoStack = [];
let redoStack = [];
let debounceTimer = null;
let currentBlobUrl = null;

// ─── Load the source game HTML ───────────────────────────────
async function loadSourceHTML() {
  const candidates = ['microplastic_blaster_62.html', '../microplastic_blaster_62.html'];
  for (const url of candidates) {
    try {
      const resp = await fetch(url);
      if (resp.ok) { originalHTML = await resp.text(); return; }
    } catch(e) { /* fetch error, try next */ }
  }
  originalHTML = '<html><body><h1>Could not load game file</h1><p>Place microplastic_blaster_62.html next to this editor.</p></body></html>';
}

// ─── Default config (mirrors game defaults) ──────────────────
function getDefaults() {
  return {
    // Visual — Colors
    bodyBg: '#0a0a2e',
    wrapperBg: '#020617',
    accent: '#00e5ff',
    accentSecondary: '#00b8d4',
    textColor: '#e0f2ff',
    mutedText: '#a0a0d0',
    healthGood: '#4ecdc4',
    healthWarn: '#ffa502',
    healthDanger: '#ff4757',

    // Typography
    fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
    titleSize: 2.0,
    btnFontSize: 1.0,
    subtitleSize: 0.95,
    infoTextSize: 0.85,
    factBoxSize: 0.80,

    // Buttons
    btnGradStart: '#00e5ff',
    btnGradEnd: '#00b8d4',
    btnText: '#0a0a2e',
    btnRadius: 30,
    btnPadH: 26,

    // Canvas
    canvasRadius: 8,
    bgGradInner: '#1a1a4e',
    bgGradMid: '#0f0f3a',
    bgGradOuter: '#050520',
    starCount: 80,

    // Overlays
    overlayBg: '#0a0a2e',
    overlayOpacity: 0.95,
    overlayRadius: 16,
    overlayMaxW: 520,

    // HUD Styling & Positioning
    hudOpacity: 0.55,
    sbBgOpacity: 0.55,
    hudRadius: 16,
    hudTitleColor: '#7dd3fc',
    hudTopOffset: 6,
    hudMaxWidth: 780,
    hudFontSize: 0.78,
    hudTitleFontSize: 0.78,
    sbTitleFontSize: 0.78,
    sbTitleColor: '#7dd3fc',
    killChipFontSize: 0.76,
    bottomHudPadding: 4,
    coreHudFontSize: 0.78,
    hudMessageFontSize: 0.80,

    // Banner Positioning
    puBannerTop: 45,
    vcBannerTop: 55,
    bannerFontSize: 0.70,

    // Fact Box
    factBorder: '#00e5ff',
    factBgOpacity: 0.1,

    // Game Config
    gameWidth: 800,
    gameHeight: 600,
    spawnRate: 80,
    minSpawnRate: 35,
    spawnReduction: 4,
    levelTimer: 720,
    puSpawnRate: 140,
    enzymeSpeed: 9,
    cellDamage: 5,
    cellDamageScale: 0.7,
    startHealth: 100,
    healAmount: 35,

    // Cell Drawing & Position
    cellPosX: 0.5,
    cellPosY: 80,
    cellRX: 80,
    cellRY: 65,
    cellBadgeW: 90,
    cellBadgeH: 34,
    healthRingWidth: 4,

    // Microplastic Visuals
    mpGlowIntensity: 0.50,
    mpLabelFontSize: 10,
    mpLabelOffset: 10,
    mpRotSpeedMin: 0.025,
    mpRotSpeedMax: 0.050,

    // Effects
    effectFadeSpeed: 0.020,
    effectGrowRate: 1.20,
    sparkleCount: 14,
    scorePopFontSize: 14,
    scorePopRiseSpeed: 1.0,

    // MP types
    mpTypes: [
      { name: 'Polypropylene', short: 'PP', color: '#ff4757', size: 20, speed: 0.8, hp: 1, points: 15, shape: 'jagged' },
      { name: 'Polyethylene', short: 'PE', color: '#ffa502', size: 22, speed: 0.7, hp: 2, points: 20, shape: 'foam' },
      { name: 'Polystyrene', short: 'PS', color: '#7bed9f', size: 18, speed: 0.95, hp: 2, points: 25, shape: 'circle' },
      { name: 'Polyethylene terephthalate', short: 'PET', color: '#a29bfe', size: 24, speed: 0.6, hp: 3, points: 30, shape: 'block' }
    ],

    // PU types
    puTypes: [
      { name: 'FAST-PETase', color: '#00e5ff', emoji: '⚡', effect: 'rapid', duration: 6000 },
      { name: 'Enzyme Boost', color: '#ffd32a', emoji: '💪', effect: 'power', duration: 6000 },
      { name: 'Cell Repair', color: '#ff4757', emoji: '❤️', effect: 'heal', duration: 0 },
      { name: 'Chain Reaction', color: '#a29bfe', emoji: '💥', effect: 'blast', duration: 4000 },
      { name: 'VC Coins', color: '#facc15', emoji: '💰', effect: 'vc-slow', duration: 5000 }
    ],

    // Co-founder
    marcColor: '#38bdf8', marcPower: 10, marcStreams: 7,
    paulColor: '#22c55e', paulPower: 10, paulStreams: 5,
    marcChance: 0.10, paulChance: 0.10, vcChance: 0.70,

    // Text & Content
    pageTitle: 'MicroPlastic Blaster - Elora Therapeutics',
    launchBtnText: 'Launch MicroPlastic Blaster!',
    subtitle: 'Deploy Enzymes. Destroy Microplastics. Save the Body.',
    narrative: "You're the body's enzyme defense, stopping harmful microplastics before they damage cells.",
    factBoxText: '<strong>Did you know?</strong> Humans ingest ~5 grams of microplastic per week—roughly the weight of a credit card.\n              Elora Therapeutics is developing the first FDA-targeted enzyme therapy to remove them.',
    instructions: '<strong>Click</strong> to launch enzyme blasts at microplastic particles<br>\n              <strong>Protect</strong> the cell from incoming microplastics<br>\n              <strong>Collect</strong> power-ups to boost your enzyme potency<br>\n              <strong>Survive</strong> as long as you can and set a high score!',
    footerText: 'A game by <a href="https://www.eloratherapeutics.com" target="_blank">Elora Therapeutics</a><br>\n              First-in-class enzyme therapy to remove microplastics from humans',
    goTitle: 'Cell Overwhelmed!',
    goSubtitle: 'The microplastics broke through your enzyme defense',
    goScoreLabel: 'Microplastics Destroyed',
    endFactText: "Plastic Fact: Microplastics don't just pollute oceans — they lodge in blood and tissues, quietly rewiring human health from the inside out. Help Elora get them out by supporting us!",
    ctaText: 'Elora Therapeutics — First-in-class enzyme therapy to remove microplastics from humans.',
    ctaUrl: 'https://eloratherapeutics.com',
    ctaPill: 'Learn more',
    retryBtnText: 'Try Again',
    hudTitle: 'Microplastics Removed + Powerups',
    puBanner: '<strong>Elora Therapeutics</strong> Powerup!',
    vcBanner: '<strong>Disease Progression Slowed Due to VC Funding.</strong>',
    hudPrefix: 'This is inspired by enzyme therapy that digests PET microplastics inside cells. ',
    roundMessages: [
      "Microplastics don't just pollute oceans — they lodge in blood and tissues, quietly rewiring human health from the inside out.",
      "Tiny plastic fragments slip past our natural defenses, accumulating where biology has no built-in way to break them down or clear them.",
      "PET microplastics behave like a stealth toxin, linked to chronic inflammation, metabolic dysfunction, and hormone disruption in humans.",
      "Every sip and breath can add more microplastic to a lifelong burden our bodies were never evolved to handle.",
      "Once microplastics cross into organs and circulation, they turn from environmental trash into a persistent, internal exposure risk.",
      "Plastic particles can infiltrate cells and immune pathways, stoking oxidative stress and inflammatory signals that won't easily switch off.",
      "Because we lack enzymes to digest synthetic polymers, microplastics can linger for years, acting as slow, silent drivers of disease.",
      "The same PET used in bottles and packaging is now turning up in human blood, raising hard questions about long-term health effects.",
      "Microplastics carry thousands of plastic-linked chemicals, creating a complex cocktail of potential endocrine and metabolic disruptors in the body.",
      "Without a way to actively remove them, microplastics risk becoming a permanent feature of human biology rather than a temporary contaminant."
    ],
    marcLinkedin: 'https://www.linkedin.com/in/marccdeller/',
    paulLinkedin: 'https://www.linkedin.com/in/paulswartzendruber/',
    eloraUrl: 'https://www.eloratherapeutics.com',

    // Layout
    showFactBox: true,
    showInstructions: true,
    showFooter: true,
    showLeaderboard: true,
    showKillBreakdown: true,
    showPowerupStats: true,
    showAvatars: true,
    showEndCTA: true,
    showHudMessage: true,
    showMuteBtn: true,
    hudShowScore: true,
    hudShowLevel: true,
    hudShowHealth: true,
    hudShowEnzyme: true,
    hudShowKills: true,
    hudShowActivations: true,
    startPadding: 16,
    startGap: 8,
    elementOrder: ['button', 'narrative', 'factbox', 'instructions', 'footer'],

    // Playfield positions (Layout tab)
    healthRingGap: 10,
    badgeOffsetY: 4,
    scoreboardPadding: 6,
    marcAvatarSize: 45,
    marcAvatarBorderW: 2,
    marcAvatarBorderColor: '#38bdf8',
    paulAvatarSize: 45,
    paulAvatarBorderW: 2,
    paulAvatarBorderColor: '#38bdf8',
    vcIconSize: 45,
    vcIconEmoji: '💰',
    vcIconEmojiSize: 1.6,
    vcIconBorderColor: '#facc15',
    activationsFontSize: 0.82,
    activationsTextColor: '#e5e7eb',
    activationsNumColor: '#facc15',
    sbTextColor: '#e0f7ff',
    sbBoxShadowBlur: 18,
    sbBorderWidth: 0,
    sbBorderColor: '#38bdf8',
    sbTitleLetterSpacing: 0.12,
    sbTitleMarginBottom: 4,
    sbRowGap: 8,
    sbAvatarsGap: 6,
    sbAvatarGlowBlur: 14,
    sbAvatarGlowOpacity: 0.65,
    killChipBgOpacity: 0.7,
    killChipBorderColor: '#94a3b8',
    killChipBorderOpacity: 0.35,
    killChipPadV: 4,
    killChipPadH: 8,
    killChipGap: 6,
    killChipTextColor: '#e0f7ff',
    killIconSize: 16,
    coreHudBgOpacity: 0.9,
    coreHudRadius: 14,
    coreHudPadV: 5,
    coreHudPadH: 8,
    coreHudBorderWidth: 0,
    coreHudBorderColor: '#334155',
    coreItemBgOpacity: 0.9,
    coreItemRadius: 999,
    coreItemPadV: 4,
    coreItemPadH: 10,
    coreItemColor: '#e0f2ff',
    coreItemGap: 6,
    msgBarColor: '#c0c0e0',
    msgBarPadTop: 4,
    msgBarPadBottom: 6,
    marcPUImgSize: 160,
    paulPUImgSize: 128,
    goMarcAvatarSize: 87,
    goPaulAvatarSize: 70,
    goVcAvatarSize: 70,

    // Media
    marcImgSrc: 'marc.png',
    paulImgSrc: 'paul.png',
    eloraLogoSrc: 'Elora-Therapeutics-LogoStackedBlue.jpg',
    marcVoiceSrc: 'marc.mp3',
    paulVoiceSrc: 'paul.mp3',
    coinsAudioSrc: 'coins.mp3',
    fightAudioSrc: 'fight.mp3',
  };

  // Mirror-only fields (Layout tab aliases)
  // bottomHudPaddingLayout -> bottomHudPadding
  // coreHudMaxWLayout -> hudMaxWidth
  // coreItemFontSizeLayout -> coreHudFontSize
  // msgBarFontSizeLayout -> hudMessageFontSize
  // killChipFontSizeLayout -> killChipFontSize
  // sbTitleFontSize -> hudTitleFontSize
  // sbTitleColor -> hudTitleColor
  // sbBgOpacity -> hudOpacity
}

// ─── Read config from UI controls ────────────────────────────
function readConfigFromUI() {
  const c = {};

  // Colors (data-css-var)
  document.querySelectorAll('input[type="color"][data-css-var]').forEach(el => {
    c[el.dataset.cssVar] = el.value;
  });

  // Sliders
  document.querySelectorAll('input[type="range"]').forEach(el => {
    c[el.id] = parseFloat(el.value);
  });

  // Number inputs
  document.querySelectorAll('input[type="number"]').forEach(el => {
    if (el.id) c[el.id] = parseInt(el.value, 10);
  });

  // Selects
  c.fontFamily = document.getElementById('fontFamily').value;

  // Text inputs
  ['pageTitle','launchBtnText','subtitle','goTitle','goSubtitle','goScoreLabel',
   'ctaText','ctaUrl','ctaPill','retryBtnText','hudTitle','hudPrefix',
   'marcLinkedin','paulLinkedin','eloraUrl',
   'marcImgSrc','paulImgSrc','eloraLogoSrc','marcVoiceSrc','paulVoiceSrc','coinsAudioSrc','fightAudioSrc',
   'vcIconEmoji'].forEach(id => {
    const el = document.getElementById(id);
    if (el) c[id] = el.value;
  });

  // Textareas
  ['narrative','factBoxText','instructions','footerText','endFactText',
   'puBanner','vcBanner'].forEach(id => {
    const el = document.getElementById(id);
    if (el) c[id] = el.value;
  });

  // Round messages
  const rmEl = document.getElementById('roundMessages');
  if (rmEl) c.roundMessages = rmEl.value.split('\n').filter(l => l.trim());

  // Checkboxes
  ['showFactBox','showInstructions','showFooter','showLeaderboard','showKillBreakdown',
   'showPowerupStats','showAvatars','showEndCTA','showHudMessage','showMuteBtn',
   'hudShowScore','hudShowLevel','hudShowHealth','hudShowEnzyme','hudShowKills',
   'hudShowActivations'].forEach(id => {
    const el = document.getElementById(id);
    if (el) c[id] = el.checked;
  });

  // Co-founder color inputs
  c.marcColor = document.getElementById('marcColor').value;
  c.paulColor = document.getElementById('paulColor').value;

  // Element order
  const orderList = document.getElementById('element-order');
  c.elementOrder = [...orderList.querySelectorAll('li')].map(li => li.dataset.elem);

  // Layout mirror — read from Layout tab sliders, write to primary keys
  const layoutMirrors = {
    cellPosXLayout: 'cellPosX', cellPosYLayout: 'cellPosY',
    cellRXLayout: 'cellRX', cellRYLayout: 'cellRY',
    healthRingWidthLayout: 'healthRingWidth',
    badgeW: 'cellBadgeW', badgeH: 'cellBadgeH',
    scoreboardTopLayout: 'hudTopOffset',
    scoreboardMaxWLayout: 'hudMaxWidth',
    scoreboardRadiusLayout: 'hudRadius',
    sbBgOpacity: 'hudOpacity',
    sbTitleFontSize: 'hudTitleFontSize',
    sbTitleColor: 'hudTitleColor',
    bottomHudPaddingLayout: 'bottomHudPadding',
    coreHudMaxWLayout: 'hudMaxWidth',
    coreItemFontSizeLayout: 'coreHudFontSize',
    msgBarFontSizeLayout: 'hudMessageFontSize',
    killChipFontSizeLayout: 'killChipFontSize'
  };
  // Layout sliders already captured by generic range reader above; copy them to primary
  Object.entries(layoutMirrors).forEach(([layoutId, primaryId]) => {
    if (c[layoutId] !== undefined) c[primaryId] = c[layoutId];
  });

  // Extra color pickers read
  ['marcAvatarBorderColor','paulAvatarBorderColor','vcIconBorderColor',
   'sbTextColor','sbBorderColor','sbTitleColor','activationsTextColor','activationsNumColor',
   'killChipBorderColor','killChipTextColor','coreHudBorderColor','coreItemColor','msgBarColor'].forEach(id => {
    const el = document.getElementById(id);
    if (el) c[id] = el.value;
  });

  // MP types from cards
  c.mpTypes = readMPTypes();
  c.puTypes = readPUTypes();

  return c;
}

function readMPTypes() {
  const types = [];
  document.querySelectorAll('.mp-card').forEach(card => {
    types.push({
      name: card.querySelector('.mp-name').value,
      short: card.querySelector('.mp-short').value,
      color: card.querySelector('.mp-color').value,
      size: parseInt(card.querySelector('.mp-size').value),
      speed: parseFloat(card.querySelector('.mp-speed').value),
      hp: parseInt(card.querySelector('.mp-hp').value),
      points: parseInt(card.querySelector('.mp-points').value),
      shape: card.querySelector('.mp-shape').value
    });
  });
  return types.length ? types : getDefaults().mpTypes;
}

function readPUTypes() {
  const types = [];
  document.querySelectorAll('.pu-card').forEach(card => {
    types.push({
      name: card.querySelector('.pu-name').value,
      color: card.querySelector('.pu-color').value,
      emoji: card.querySelector('.pu-emoji').value,
      effect: card.querySelector('.pu-effect').value,
      duration: parseInt(card.querySelector('.pu-duration').value)
    });
  });
  return types.length ? types : getDefaults().puTypes;
}

// ─── Render MP type cards ─────────────────────────────────────
function renderMPTypeCards(types) {
  const container = document.getElementById('mp-types-list');
  container.innerHTML = '';
  types.forEach((t, i) => {
    const card = document.createElement('div');
    card.className = 'mp-card';
    card.innerHTML = `
      <div class="mp-card-header"><span class="swatch" style="background:${t.color}"></span>${t.short} — ${t.name}</div>
      <div class="prop-group"><label>Name</label><input type="text" class="mp-name" value="${t.name}"></div>
      <div class="prop-group"><label>Short Code</label><input type="text" class="mp-short" value="${t.short}"></div>
      <div class="prop-group"><label>Color</label><div class="color-row"><input type="color" class="mp-color" value="${t.color}"><input type="text" class="mp-color-text color-text" value="${t.color}"></div></div>
      <div class="prop-group"><label>Size</label><input type="number" class="mp-size" value="${t.size}" min="5" max="60"></div>
      <div class="prop-group"><label>Speed</label><input type="number" class="mp-speed" value="${t.speed}" min="0.1" max="5" step="0.05"></div>
      <div class="prop-group"><label>HP</label><input type="number" class="mp-hp" value="${t.hp}" min="1" max="20"></div>
      <div class="prop-group"><label>Points</label><input type="number" class="mp-points" value="${t.points}" min="1" max="200"></div>
      <div class="prop-group"><label>Shape</label>
        <select class="mp-shape">
          <option value="jagged" ${t.shape==='jagged'?'selected':''}>Jagged</option>
          <option value="foam" ${t.shape==='foam'?'selected':''}>Foam</option>
          <option value="circle" ${t.shape==='circle'?'selected':''}>Circle</option>
          <option value="block" ${t.shape==='block'?'selected':''}>Block</option>
        </select>
      </div>
    `;
    container.appendChild(card);

    const colorPicker = card.querySelector('.mp-color');
    const colorText = card.querySelector('.mp-color-text');
    colorPicker.addEventListener('input', () => { colorText.value = colorPicker.value; onChange(); });
    colorText.addEventListener('input', () => { if(/^#[0-9a-f]{6}$/i.test(colorText.value)) { colorPicker.value = colorText.value; onChange(); } });

    card.querySelectorAll('input, select').forEach(el => el.addEventListener('change', onChange));
    card.querySelectorAll('input[type="text"], input[type="number"]').forEach(el => el.addEventListener('input', debouncedChange));
  });
}

function renderPUTypeCards(types) {
  const container = document.getElementById('pu-types-list');
  container.innerHTML = '';
  types.forEach((t, i) => {
    const card = document.createElement('div');
    card.className = 'pu-card';
    card.innerHTML = `
      <div class="pu-card-header"><span class="swatch" style="background:${t.color}"></span>${t.emoji} ${t.name}</div>
      <div class="prop-group"><label>Name</label><input type="text" class="pu-name" value="${t.name}"></div>
      <div class="prop-group"><label>Color</label><div class="color-row"><input type="color" class="pu-color" value="${t.color}"><input type="text" class="pu-color-text color-text" value="${t.color}"></div></div>
      <div class="prop-group"><label>Emoji</label><input type="text" class="pu-emoji" value="${t.emoji}"></div>
      <div class="prop-group"><label>Effect</label>
        <select class="pu-effect">
          <option value="rapid" ${t.effect==='rapid'?'selected':''}>Rapid</option>
          <option value="power" ${t.effect==='power'?'selected':''}>Power</option>
          <option value="heal" ${t.effect==='heal'?'selected':''}>Heal</option>
          <option value="blast" ${t.effect==='blast'?'selected':''}>Blast</option>
          <option value="vc-slow" ${t.effect==='vc-slow'?'selected':''}>VC Slow</option>
        </select>
      </div>
      <div class="prop-group"><label>Duration (ms, 0 = instant)</label><input type="number" class="pu-duration" value="${t.duration}" min="0" max="30000" step="500"></div>
    `;
    container.appendChild(card);

    const colorPicker = card.querySelector('.pu-color');
    const colorText = card.querySelector('.pu-color-text');
    colorPicker.addEventListener('input', () => { colorText.value = colorPicker.value; onChange(); });
    colorText.addEventListener('input', () => { if(/^#[0-9a-f]{6}$/i.test(colorText.value)) { colorPicker.value = colorText.value; onChange(); } });

    card.querySelectorAll('input, select').forEach(el => el.addEventListener('change', onChange));
    card.querySelectorAll('input[type="text"], input[type="number"]').forEach(el => el.addEventListener('input', debouncedChange));
  });
}

// ─── Build the modified HTML ──────────────────────────────────
function buildHTML(config) {
  return generateFullHTML(config);
}

function generateFullHTML(c) {
  const mpTypesJS = JSON.stringify(c.mpTypes, null, 6).replace(/\n/g, '\n      ');
  const puTypesJS = JSON.stringify(c.puTypes.map(t => ({...t})), null, 6).replace(/\n/g, '\n      ');
  const roundMsgsJS = JSON.stringify(c.roundMessages, null, 6).replace(/\n/g, '\n      ');

  const overlayBgRGBA = hexToRGBA(c.overlayBg, c.overlayOpacity);
  const factBgRGBA = hexToRGBA(c.factBorder, c.factBgOpacity);
  const hudBgRGBA = `rgba(0, 0, 0, ${c.hudOpacity})`;

  // Determine which screen the preview should show
  const previewScreen = document.getElementById('preview-screen')?.value || 'start';

  // Build start screen inner elements based on order
  const elemMap = {
    button: `<div class="start-screen-header" data-editor-id="edit-launchBtnText">
            <button class="btn" onclick="startGame()">${esc(c.launchBtnText)}</button>
            <p class="subtitle" data-editor-id="edit-subtitle">${esc(c.subtitle)}</p>
          </div>`,
    narrative: `<p class="narrative" data-editor-id="edit-narrative">${esc(c.narrative)}</p>`,
    factbox: c.showFactBox ? `<div class="fact-box" data-editor-id="edit-factBoxText">${c.factBoxText}</div>` : '',
    instructions: c.showInstructions ? `<p class="info-text" data-editor-id="edit-instructions">${c.instructions}</p>` : '',
    footer: c.showFooter ? `<div class="start-screen-footer" data-editor-id="edit-footerText">
            <p class="logo-text">${c.footerText}</p>
          </div>` : ''
  };

  const headerElem = elemMap.button;
  const innerOrder = c.elementOrder.filter(e => e !== 'button');
  const innerElems = innerOrder.map(e => elemMap[e]).filter(Boolean).join('\n            ');

  // Leaderboard section
  const leaderboardHTML = c.showLeaderboard ? `<tr>
                <th colspan="4" style="text-align:center; padding:4px 0;">Leaderboard & Kill Breakdown</th>
              </tr>
              <tr>
                <th style="text-align:left; padding:2px 0;">Rank</th>
                <th style="text-align:right; padding:2px 0;">Score</th>
                <th style="text-align:right; padding:2px 0;">Level</th>
                <th style="text-align:right; padding:2px 0;">Date</th>
              </tr>
              <tbody id="leaderboard-rows"></tbody>` : '';

  // Kill breakdown
  const killBreakdownHTML = c.showKillBreakdown ? c.mpTypes.map(t => `<tr>
                <td colspan="3" style="text-align:left; padding:2px 0;">
                  <span class="kill-icon ${t.short}"><span class="kill-icon-inner"></span></span>
                  ${t.name} (${t.short})
                </td>
                <td style="text-align:right; padding:2px 0;" id="final-kill-${t.short}">0</td>
              </tr>`).join('\n              ') : '';

  // Power-up stats
  const puStatsHTML = c.showPowerupStats ? `<tr>
                <td colspan="4" style="padding-top:8px; text-align:left;"><strong>Power-up Activations</strong></td>
              </tr>
              <tr>
                <td colspan="3" style="text-align:left; padding:2px 0;">Marc power-ups</td>
                <td style="text-align:right; padding:2px 0;" id="final-marc-activations">0</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align:left; padding:2px 0;">Paul power-ups</td>
                <td style="text-align:right; padding:2px 0;" id="final-paul-activations">0</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align:left; padding:2px 0;">VC Coins collected</td>
                <td style="text-align:right; padding:2px 0;" id="final-vc-activations">0</td>
              </tr>` : '';

  // Avatars
  const avatarsHTML = c.showAvatars ? `<tr>
                <td colspan="4" style="padding-top:8px;">
                  <div style="display:flex; justify-content:center; gap:24px; flex-wrap:wrap;">
                    <div style="text-align:center;">
                      <a href="${esc(c.marcLinkedin)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:inherit;">
                        <div style="width:${c.goMarcAvatarSize}px;height:${c.goMarcAvatarSize}px;border-radius:50%;overflow:hidden;border:2px solid ${c.healthGood};margin:0 auto 4px auto;">
                          <img src="${escJS(c.marcImgSrc)}" alt="Marc" style="width:100%;height:100%;object-fit:cover;">
                        </div>
                        <div style="font-weight:bold;">Marc</div>
                      </a>
                    </div>
                    <div style="text-align:center;">
                      <a href="${esc(c.paulLinkedin)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:inherit;">
                        <div style="width:${c.goPaulAvatarSize}px;height:${c.goPaulAvatarSize}px;border-radius:50%;overflow:hidden;border:2px solid ${c.healthGood};margin:0 auto 4px auto;">
                          <img src="${escJS(c.paulImgSrc)}" alt="Paul" style="width:100%;height:100%;object-fit:cover;">
                        </div>
                        <div style="font-weight:bold;">Paul</div>
                      </a>
                    </div>
                    <div style="text-align:center;">
                      <div style="width:${c.goVcAvatarSize}px;height:${c.goVcAvatarSize}px;border-radius:50%;overflow:hidden;border:2px solid ${c.vcIconBorderColor};margin:0 auto 4px auto;display:flex;align-items:center;justify-content:center;background:#1f2937;">
                        <span style="font-size:${c.vcIconEmojiSize}em;">${c.vcIconEmoji}</span>
                      </div>
                      <div style="font-weight:bold;">VC Coins</div>
                    </div>
                  </div>
                </td>
              </tr>` : '';

  // End CTA
  const endCTAHTML = c.showEndCTA ? `<a class="go-elora-link" href="${esc(c.ctaUrl)}" target="_blank" rel="noopener noreferrer" data-editor-id="edit-ctaText">
            <span class="pill">${esc(c.ctaPill)}</span>
            <span>${esc(c.ctaText)}</span>
          </a>` : '';

  // HUD kill chips
  const killChipsHTML = c.hudShowKills ? c.mpTypes.map(t =>
    `<span class="kill-chip"><span class="kill-icon ${t.short}"><span class="kill-icon-inner"></span></span> ${t.short} <span id="pf-kill-${t.short}">0</span></span>`
  ).join('\n              ') : '';

  // HUD activations
  const activationsHTML = c.hudShowActivations ? `<div class="pf-activations">
                Marc <strong id="pf-marc-activations">0</strong> ·
                Paul <strong id="pf-paul-activations">0</strong> ·
                VC Coins <strong id="pf-vc-activations">0</strong>
              </div>` : '';

  // Bottom HUD items
  const hudItems = [];
  if (c.hudShowScore) hudItems.push(`<span class="pf-core-item" id="hud-score">Score: 0</span>`);
  if (c.hudShowLevel) hudItems.push(`<span class="pf-core-item" id="hud-level">Level: 1</span>`);
  if (c.hudShowHealth) hudItems.push(`<span class="pf-core-item" id="hud-health">Cell Health: ${c.startHealth}</span>`);
  if (c.hudShowEnzyme) hudItems.push(`<span class="pf-core-item" id="hud-enzyme">Enzyme: Standard</span>`);
  if (c.showMuteBtn) hudItems.push(`<span class="pf-core-item"><button id="hud-mute" onclick="toggleMute()">🔊</button></span>`);

  // Kill icon CSS for custom types
  const killIconCSS = c.mpTypes.map(t => {
    const shapes = {
      jagged: `clip-path: polygon(50% 0%, 90% 20%, 80% 60%, 40% 100%, 10% 70%, 20% 20%); border-radius: 0;`,
      foam: `border-radius: 50%; box-shadow: inset 0 0 0 2px rgba(0,0,0,0.4);`,
      circle: `border-radius: 50%;`,
      block: `box-shadow: inset 0 0 0 2px rgba(0,0,0,0.4); border-radius: 0;`
    };
    return `.kill-icon.${t.short} .kill-icon-inner {
      background: ${t.color};
      ${shapes[t.shape] || 'border-radius: 50%;'}
    }`;
  }).join('\n    ');

  // Screen visibility for preview
  const startDisplay = previewScreen === 'start' ? 'flex' : 'none';
  const gameOverDisplay = previewScreen === 'gameover' ? 'block' : 'none';
  const hudTopDisplay = (previewScreen === 'playing' || previewScreen === 'gameover') ? 'block' : 'none';
  const coreHudDisplay = (previewScreen === 'playing' || previewScreen === 'gameover') ? 'block' : 'none';

  // Glow intensity for microplastic rendering
  const glowAlpha = Math.round(c.mpGlowIntensity * 128).toString(16).padStart(2, '0');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport"
        content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <title>${esc(c.pageTitle)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; }
    body {
      background: ${c.bodyBg};
      font-family: ${c.fontFamily};
      margin: 0;
      padding: 0;
      overflow: hidden;
      color: ${c.textColor};
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }

    #page {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
    }

    #game-wrapper {
      position: relative;
      width: 100%;
      max-width: 100vw;
      height: calc(100vw * ${(c.gameHeight / c.gameWidth).toFixed(4)});
      min-height: 360px;
      margin: 0 auto;
      background: ${c.wrapperBg};
      overflow: hidden;
      flex: 1 1 auto;
    }

    @media (max-width: 700px) {
      #game-wrapper {
        height: auto;
        min-height: 0;
      }
    }

    canvas {
      border: none;
      border-radius: ${c.canvasRadius}px;
      box-shadow: 0 0 30px rgba(0, 0, 0, 0.6);
      cursor: crosshair;
      display: block;
      position: absolute;
      top: 0;
      left: 0;
    }

    .ui-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      padding: 10px;
    }

    .start-screen, .game-over-screen {
      background: ${overlayBgRGBA};
      border: none;
      border-radius: ${c.overlayRadius}px;
      padding: ${c.startPadding}px ${c.startPadding + 2}px;
      text-align: center;
      color: white;
      pointer-events: auto;
      max-width: ${c.overlayMaxW}px;
      width: 100%;
      max-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .game-over-screen { display: none; }

    .start-screen-header {
      flex-shrink: 0;
      margin-bottom: ${c.startGap}px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      align-items: center;
    }

    .start-screen-inner {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      gap: ${c.startGap}px;
      overflow-y: auto;
      padding-right: 4px;
    }

    .start-screen-footer {
      flex-shrink: 0;
      margin-top: 6px;
    }

    h1 {
      font-size: ${c.titleSize}em;
      color: ${c.accent};
      margin: 0;
      text-shadow: 0 0 20px ${hexToRGBA(c.accent, 0.5)};
    }

    .subtitle { color: ${c.mutedText}; font-size: ${c.subtitleSize}em; margin: 0; }
    .narrative { color: #c0c0e0; font-size: 0.9em; margin-bottom: 6px; }

    .info-text {
      color: #c0c0e0;
      font-size: ${c.infoTextSize}em;
      line-height: 1.5;
      margin: 8px 0;
    }

    .btn {
      background: linear-gradient(135deg, ${c.btnGradStart}, ${c.btnGradEnd});
      color: ${c.btnText};
      border: none;
      padding: 10px ${c.btnPadH}px;
      font-size: ${c.btnFontSize}em;
      font-weight: bold;
      border-radius: ${c.btnRadius}px;
      cursor: pointer;
      transition: all 0.3s;
    }
    .btn:hover {
      transform: scale(1.05);
      box-shadow: 0 0 20px ${hexToRGBA(c.accent, 0.5)};
    }

    .logo-text { font-size: 0.8em; color: #7070a0; margin-top: 6px; }
    .logo-text a { color: ${c.accent}; text-decoration: none; }

    .final-score { font-size: 2em; color: ${c.accent}; }

    .fact-box {
      background: ${factBgRGBA};
      border-left: 3px solid ${c.factBorder};
      padding: 8px 12px;
      margin: 6px 0;
      text-align: left;
      font-size: ${c.factBoxSize}em;
      color: #c0c0e0;
      border-radius: 0 8px 8px 0;
    }

    .go-elora-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid ${hexToRGBA(c.accent, 0.6)};
      background: rgba(0, 0, 0, 0.3);
      color: #e0f7ff;
      font-size: 0.8em;
      text-decoration: none;
    }
    .go-elora-link span.pill {
      background: linear-gradient(135deg, ${c.accent}, ${c.accentSecondary});
      color: #00111a;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.7em;
      text-transform: uppercase;
      letter-spacing: 0.15em;
    }

    .round-message {
      margin-top: 12px;
      font-size: 0.85em;
      color: #c0c0e0;
      font-style: italic;
    }

    @media (max-width: 700px) {
      .start-screen, .game-over-screen {
        max-width: 94vw;
        padding: 12px 12px 10px 12px;
      }
      h1 { font-size: 1.6em; }
      .subtitle { font-size: 0.9em; }
      .info-text { font-size: 0.8em; }
      .btn { padding: 8px 20px; font-size: 0.95em; }
      .pf-avatar-marc, .pf-avatar-paul, .pf-avatar-vc { max-width: 55px; max-height: 55px; }
      .kill-chip { font-size: 0.8em; padding: 4px 9px; }
      .kill-icon { width: 20px; height: 20px; }
      .pf-activations { font-size: 0.86em; }
      .pf-core-item { font-size: 0.82em; padding: 4px 10px; }
      .hud-message { font-size: 0.8em; }
    }

    #powerup-banner {
      position: absolute;
      top: ${c.puBannerTop}%;
      left: 50%;
      transform: translate(-50%, -50%);
      padding: 6px 14px;
      border-radius: 999px;
      background: radial-gradient(circle at 0 0, rgba(34, 211, 238, 0.35), rgba(79, 70, 229, 0.25));
      color: #e0f2ff;
      font-size: ${c.bannerFontSize}em;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      box-shadow: 0 0 8px rgba(56, 189, 248, 0.35), 0 0 18px rgba(59, 130, 246, 0.3);
      border: 1px solid rgba(191, 219, 254, 0.4);
      display: none;
      pointer-events: none;
      text-align: center;
      z-index: 20;
      opacity: 0.6;
      animation: bannerPulse 1.4s ease-in-out infinite alternate;
    }

    #vc-banner {
      position: absolute;
      top: ${c.vcBannerTop}%;
      left: 50%;
      transform: translate(-50%, -50%);
      padding: 6px 14px;
      border-radius: 999px;
      background: radial-gradient(circle at 0 0, rgba(250, 204, 21, 0.35), rgba(252, 211, 77, 0.25));
      color: #fefce8;
      font-size: ${c.bannerFontSize}em;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      box-shadow: 0 0 8px rgba(250, 204, 21, 0.35), 0 0 18px rgba(250, 204, 21, 0.3);
      border: 1px solid rgba(254, 249, 195, 0.4);
      display: none;
      pointer-events: none;
      text-align: center;
      z-index: 21;
      opacity: 0.8;
      animation: bannerPulse 1.4s ease-in-out infinite alternate;
    }

    @keyframes bannerPulse {
      from {
        transform: translate(-50%, -50%) scale(0.95);
        box-shadow: 0 0 6px rgba(56, 189, 248, 0.25), 0 0 14px rgba(59, 130, 246, 0.25);
        opacity: 0.5;
      }
      to {
        transform: translate(-50%, -50%) scale(1.02);
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.45), 0 0 26px rgba(129, 140, 248, 0.4);
        opacity: 0.7;
      }
    }

    #playfield-hud-top {
      position: absolute;
      top: ${c.hudTopOffset}px;
      left: 50%;
      transform: translateX(-50%);
      width: min(${c.hudMaxWidth}px, calc(100% - 12px));
      display: none;
      pointer-events: none;
      z-index: 30;
    }

    #playfield-scoreboard {
      background: ${hudBgRGBA};
      border: ${c.sbBorderWidth}px solid ${c.sbBorderColor};
      border-radius: ${c.hudRadius}px;
      padding: ${c.scoreboardPadding}px ${c.scoreboardPadding + 4}px;
      color: ${c.sbTextColor};
      box-shadow: 0 0 ${c.sbBoxShadowBlur}px rgba(0, 0, 0, 0.6);
      pointer-events: none;
    }

    .pf-row {
      display: flex;
      gap: ${c.sbRowGap}px;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
    }

    .pf-title {
      font-size: ${c.hudTitleFontSize}em;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: ${c.sbTitleLetterSpacing}em;
      color: ${c.hudTitleColor};
      margin-bottom: ${c.sbTitleMarginBottom}px;
    }

    .pf-left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex: 1 1 230px;
      min-width: 200px;
    }

    .pf-avatars {
      display: inline-flex;
      align-items: center;
      gap: ${c.sbAvatarsGap}px;
    }

    .pf-avatar {
      border-radius: 50%;
      overflow: hidden;
      background: #111827;
    }
    .pf-avatar-marc {
      width: ${c.marcAvatarSize}px;
      height: ${c.marcAvatarSize}px;
      border: ${c.marcAvatarBorderW}px solid ${c.marcAvatarBorderColor};
      box-shadow: 0 0 ${c.sbAvatarGlowBlur}px ${hexToRGBA(c.marcAvatarBorderColor, c.sbAvatarGlowOpacity)};
    }
    .pf-avatar-paul {
      width: ${c.paulAvatarSize}px;
      height: ${c.paulAvatarSize}px;
      border: ${c.paulAvatarBorderW}px solid ${c.paulAvatarBorderColor};
      box-shadow: 0 0 ${c.sbAvatarGlowBlur}px ${hexToRGBA(c.paulAvatarBorderColor, c.sbAvatarGlowOpacity)};
    }
    .pf-avatar-vc {
      width: ${c.vcIconSize}px;
      height: ${c.vcIconSize}px;
      border: 2px solid ${c.vcIconBorderColor};
      display: flex; align-items: center; justify-content: center;
      background: #1f2937;
    }

    .pf-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }

    .pf-activations {
      font-size: ${c.activationsFontSize}em;
      color: ${c.activationsTextColor};
      white-space: nowrap;
    }

    .pf-activations strong { color: ${c.activationsNumColor}; }

    .pf-right {
      display: inline-flex;
      align-items: center;
      gap: ${c.killChipGap}px;
      flex: 1 1 320px;
      justify-content: flex-end;
      flex-wrap: wrap;
    }

    .kill-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: ${c.killChipPadV}px ${c.killChipPadH}px;
      border-radius: 999px;
      background: rgba(15, 23, 42, ${c.killChipBgOpacity});
      border: 1px solid ${hexToRGBA(c.killChipBorderColor, c.killChipBorderOpacity)};
      font-size: ${c.killChipFontSize}em;
      color: ${c.killChipTextColor};
      white-space: nowrap;
    }

    .kill-icon {
      display: inline-block;
      width: ${c.killIconSize}px;
      height: ${c.killIconSize}px;
      position: relative;
      overflow: hidden;
      border-radius: 50%;
      background: #111827;
      flex-shrink: 0;
    }
    .kill-icon-inner { position: absolute; inset: 0; }

    ${killIconCSS}

    #playfield-hud-bottom-wrapper {
      width: 100%;
      display: flex;
      justify-content: center;
      background: ${c.wrapperBg};
      padding: ${c.bottomHudPadding}px 0;
      flex: 0 0 auto;
    }

    #playfield-corehud {
      background: rgba(15, 23, 42, ${c.coreHudBgOpacity});
      border-radius: ${c.coreHudRadius}px;
      border: ${c.coreHudBorderWidth > 0 ? c.coreHudBorderWidth + 'px solid ' + c.coreHudBorderColor : 'none'};
      padding: ${c.coreHudPadV}px ${c.coreHudPadH}px;
      display: none;
      pointer-events: auto;
      width: min(${c.hudMaxWidth}px, calc(100% - 12px));
    }

    .pf-core-row {
      display: flex;
      flex-wrap: wrap;
      gap: ${c.coreItemGap}px;
      justify-content: center;
    }

    .pf-core-item {
      background: rgba(15, 23, 42, ${c.coreItemBgOpacity});
      padding: ${c.coreItemPadV}px ${c.coreItemPadH}px;
      border-radius: ${c.coreItemRadius}px;
      border: none;
      font-size: ${c.coreHudFontSize}em;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: ${c.coreItemColor};
      white-space: nowrap;
    }

    .pf-core-item button {
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      font-size: 1em;
      padding: 0;
    }

    #hud-below {
      flex: 0 0 auto;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: ${c.msgBarPadTop}px 0 ${c.msgBarPadBottom}px 0;
      background: ${c.wrapperBg};
    }

    .hud-message {
      text-align: center;
      font-size: ${c.hudMessageFontSize}em;
      color: ${c.msgBarColor};
      min-height: 1.2em;
      max-width: 800px;
      width: min(${c.hudMaxWidth}px, 100vw - 12px);
      margin: 0;
    }

    @media (max-width: 700px) {
      .hud-message {
        font-size: 0.8em;
        width: calc(100vw - 12px);
      }
      .pf-activations { font-size: 0.86em; }
      .kill-chip { font-size: 0.8em; padding: 4px 9px; }
      .pf-core-item { font-size: 0.82em; padding: 4px 10px; }
    }

    .shake-vc {
      animation: vcShake 0.4s ease-in-out;
    }

    @keyframes vcShake {
      0% { transform: translate(-50%, 0); }
      20% { transform: translate(-50%, -4px); }
      40% { transform: translate(-50%, 4px); }
      60% { transform: translate(-50%, -4px); }
      80% { transform: translate(-50%, 4px); }
      100% { transform: translate(-50%, 0); }
    }

    #vc-flash {
      position: fixed;
      inset: 0;
      background: radial-gradient(circle at center, rgba(250, 204, 21, 0.9), rgba(15, 23, 42, 0.95));
      opacity: 0;
      pointer-events: none;
      z-index: 999;
      transition: opacity 0.15s ease-out;
    }

    /* Click-to-navigate highlight */
    [data-editor-id] { cursor: pointer; transition: outline 0.2s; }
    [data-editor-id]:hover { outline: 2px dashed rgba(99,102,241,0.7); outline-offset: 3px; }
  </style>
</head>

<body>
  <div id="vc-flash"></div>

  <div id="page">
    <div id="game-wrapper" data-editor-id="edit-wrapperBg">
      <canvas id="gameCanvas"></canvas>

      <div id="playfield-hud-top" data-editor-id="edit-hudTopOffset">
        <div id="playfield-scoreboard" data-editor-id="edit-hudOpacity">
          <div class="pf-title" data-editor-id="edit-hudTitle">${esc(c.hudTitle)}</div>
          <div class="pf-row">
            <div class="pf-left">
              ${c.showAvatars ? `<div class="pf-avatars" data-editor-id="edit-showAvatars">
                <a href="${esc(c.marcLinkedin)}" target="_blank" rel="noopener noreferrer" class="pf-avatar pf-avatar-marc">
                  <img src="${escJS(c.marcImgSrc)}" alt="Marc">
                </a>
                <a href="${esc(c.paulLinkedin)}" target="_blank" rel="noopener noreferrer" class="pf-avatar pf-avatar-paul">
                  <img src="${escJS(c.paulImgSrc)}" alt="Paul">
                </a>
                <div class="pf-avatar pf-avatar-vc" style="display:flex;align-items:center;justify-content:center;background:#1f2937;border-color:${c.vcIconBorderColor};">
                  <span style="font-size:${c.vcIconEmojiSize}em;">${c.vcIconEmoji}</span>
                </div>
              </div>` : ''}
              ${activationsHTML}
            </div>
            <div class="pf-right" data-editor-id="edit-killChipFontSize">
              ${killChipsHTML}
            </div>
          </div>
        </div>
      </div>

      <div id="powerup-banner" data-editor-id="edit-puBannerTop"><span>${c.puBanner}</span></div>
      <div id="vc-banner" data-editor-id="edit-vcBannerTop"><span>${c.vcBanner}</span></div>

      <div class="ui-overlay" id="ui-overlay">
        <div id="start-screen" class="start-screen" data-editor-id="edit-overlayBg">
          ${headerElem}
          <div class="start-screen-inner">
            ${innerElems}
          </div>
        </div>

        <div id="game-over-screen" class="game-over-screen" data-editor-id="edit-goTitle">
          <h1>${esc(c.goTitle)}</h1>
          <p class="subtitle" data-editor-id="edit-goSubtitle">${esc(c.goSubtitle)}</p>
          <p id="final-score" class="final-score">0</p>
          <p style="color:${c.mutedText}" data-editor-id="edit-goScoreLabel">${esc(c.goScoreLabel)}</p>
          <div id="level-reached" style="color:${c.healthGood}; margin:8px 0"></div>

          <div style="margin:14px auto 6px auto; max-width:520px; font-size:0.8em; color:#c0c0e0;">
            <table style="width:100%; border-collapse:collapse;">
              ${leaderboardHTML}
              ${killBreakdownHTML ? `<tr><td colspan="4" style="padding-top:8px; text-align:left;"><strong>Microplastic Kill Breakdown</strong></td></tr>${killBreakdownHTML}` : ''}
              ${puStatsHTML}
              ${avatarsHTML}
            </table>
          </div>

          <div class="fact-box" id="end-fact" data-editor-id="edit-endFactText"></div>
          <div class="round-message" id="round-message"></div>

          ${endCTAHTML}

          <div style="margin-top:10px;">
            <button class="btn" onclick="startGame()" data-editor-id="edit-retryBtnText">${esc(c.retryBtnText)}</button>
          </div>
        </div>
      </div>
    </div>

    <div id="playfield-hud-bottom-wrapper" data-editor-id="edit-bottomHudPadding">
      <div id="playfield-corehud" data-editor-id="edit-coreHudFontSize">
        <div class="pf-core-row">
          ${hudItems.join('\n          ')}
        </div>
      </div>
    </div>
  </div>

  ${c.showHudMessage ? `<div id="hud-below" data-editor-id="edit-hudMessageFontSize">
    <div class="hud-message" id="hud-message"></div>
  </div>` : ''}

  <script>
    // ── Screen switching via postMessage ──
    window.addEventListener('message', function(e) {
      if (e.data && e.data.type === 'switchScreen') {
        var screen = e.data.screen;
        var ss = document.getElementById('start-screen');
        var go = document.getElementById('game-over-screen');
        var ht = document.getElementById('playfield-hud-top');
        var ch = document.getElementById('playfield-corehud');
        if (ss) ss.style.display = screen === 'start' ? 'flex' : 'none';
        if (go) go.style.display = screen === 'gameover' ? 'block' : 'none';
        if (ht) ht.style.display = (screen === 'playing' || screen === 'gameover') ? 'block' : 'none';
        if (ch) ch.style.display = (screen === 'playing' || screen === 'gameover') ? 'block' : 'none';
      }
    });

    // ── Click-to-navigate: send editor ID to parent ──
    document.addEventListener('click', function(e) {
      var el = e.target.closest('[data-editor-id]');
      if (el) {
        e.preventDefault();
        e.stopPropagation();
        window.parent.postMessage({ type: 'navigateToEditor', editorId: el.dataset.editorId }, '*');
      }
    }, true);

    var canvas = document.getElementById("gameCanvas");
    var ctx = canvas.getContext("2d");
    var GAMEWIDTH = ${c.gameWidth};
    var GAMEHEIGHT = ${c.gameHeight};
    canvas.width = GAMEWIDTH;
    canvas.height = GAMEHEIGHT;

    var scaleX = 1;
    var scaleY = 1;
    var offsetLeft = 0;
    var offsetTop = 0;

    function resizeCanvas() {
      var wrapper = document.getElementById("game-wrapper");
      var w = wrapper.clientWidth;
      var h = wrapper.clientHeight || (window.innerHeight * 0.7);
      var scale = Math.min(w / GAMEWIDTH, h / GAMEHEIGHT);
      var displayWidth = GAMEWIDTH * scale;
      var displayHeight = GAMEHEIGHT * scale;
      canvas.style.width = displayWidth + "px";
      canvas.style.height = displayHeight + "px";
      offsetLeft = (w - displayWidth) / 2;
      offsetTop = (h - displayHeight) / 2;
      canvas.style.left = offsetLeft + "px";
      canvas.style.top = offsetTop + "px";
      scaleX = GAMEWIDTH / displayWidth;
      scaleY = GAMEHEIGHT / displayHeight;
    }

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("orientationchange", resizeCanvas);
    window.addEventListener("load", resizeCanvas);
    document.addEventListener("visibilitychange", function() { if (!document.hidden) resizeCanvas(); });

    function getGameCoords(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      var x = (clientX - rect.left) * scaleX;
      var y = (clientY - rect.top) * scaleY;
      return { x: x, y: y };
    }

    var gameRunning = false, score = 0, health = ${c.startHealth}, level = 1;
    var enzymeType = "standard", enzymePower = 1;
    var enzymes = [], powerUps = [], effects = [], microplastics = [];
    var spawnTimer = 0, powerUpTimer = 0, difficultyTimer = 0, cellPulse = 0;
    var backgroundStars = [];

    var killCounts = {${c.mpTypes.map(t => ` ${t.short}: 0`).join(',')} };
    var marcActivations = 0;
    var paulActivations = 0;
    var vcCoinCount = 0;

    var marcImg = new Image();
    marcImg.src = "${escJS(c.marcImgSrc)}";
    var paulImg = new Image();
    paulImg.src = "${escJS(c.paulImgSrc)}";

    var marcVoice = new Audio("${escJS(c.marcVoiceSrc)}");
    var paulVoice = new Audio("${escJS(c.paulVoiceSrc)}");
    var currentCoFounder = null;

    var vcAudio = new Audio("${escJS(c.coinsAudioSrc)}");
    vcAudio.preload = "auto";
    var fightAudio = new Audio("${escJS(c.fightAudioSrc)}");
    fightAudio.loop = true;
    var fightMusicPlaying = false;
    var firstCofounderTriggered = false;

    var MPTYPES = ${mpTypesJS};

    var ROUNDMESSAGES = ${roundMsgsJS};

    var POWERUPTYPES = ${puTypesJS};

    var MARCPOWERUP = { name: "Marc Powerup", effect: "marc", color: "${c.marcColor}", emoji: "M", duration: 6000 };
    var PAULPOWERUP = { name: "Paul Powerup", effect: "paul", color: "${c.paulColor}", emoji: "P", duration: 6000 };

    for (var i = 0; i < ${c.starCount}; i++) {
      backgroundStars.push({
        x: Math.random() * GAMEWIDTH,
        y: Math.random() * GAMEHEIGHT,
        size: Math.random() * 2,
        alpha: Math.random() * 0.5 + 0.1,
        speed: Math.random() * 0.3 + 0.1
      });
    }

    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    var audioCtx = null;
    var muted = false;
    var audioInitialized = false;
    var sfxGainNode = null;
    var vcDuckTimeoutId = null;
    var vcSpeedActive = false;

    function initAudio() {
      if (audioInitialized) return;
      audioInitialized = true;
      try {
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === "suspended") audioCtx.resume();
        sfxGainNode = audioCtx.createGain();
        sfxGainNode.gain.value = 1.0;
        sfxGainNode.connect(audioCtx.destination);
        marcVoice.muted = true; paulVoice.muted = true;
        marcVoice.play().then(function() { marcVoice.pause(); }).catch(function() {});
        paulVoice.play().then(function() { paulVoice.pause(); }).catch(function() {});
        marcVoice.muted = false; paulVoice.muted = false;
      } catch (e) {}
    }

    function toggleMute() {
      muted = !muted;
      var mb = document.getElementById("hud-mute");
      if (mb) mb.textContent = muted ? "🔇" : "🔊";
      if (audioCtx) { if (muted) audioCtx.suspend(); else audioCtx.resume(); }
      marcVoice.muted = muted;
      paulVoice.muted = muted;
      fightAudio.muted = muted;
      vcAudio.muted = muted;
    }

    function duckMainAudioForCoins() {
      if (!sfxGainNode) return;
      if (vcDuckTimeoutId !== null) { clearTimeout(vcDuckTimeoutId); vcDuckTimeoutId = null; }
      sfxGainNode.gain.value = 0.5;
      vcDuckTimeoutId = setTimeout(function() { sfxGainNode.gain.value = 1.0; vcDuckTimeoutId = null; }, 5000);
    }

    function playVCSound() { try { vcAudio.currentTime = 0; vcAudio.play().catch(function() {}); duckMainAudioForCoins(); } catch (e) {} }

    function playFightMusic() {
      if (!audioCtx) initAudio();
      if (muted) return;
      fightAudio.currentTime = 0;
      fightAudio.play().catch(function() {});
      fightMusicPlaying = true;
    }

    function stopFightMusic() { fightAudio.pause(); fightAudio.currentTime = 0; fightMusicPlaying = false; }

    function playSound(type) {
      if (!audioCtx || muted || !sfxGainNode) return;
      var now = audioCtx.currentTime;
      var baseShoot = function() { var o=audioCtx.createOscillator();var g=audioCtx.createGain();o.connect(g);g.connect(sfxGainNode);o.type="sine";o.frequency.setValueAtTime(880,now);o.frequency.exponentialRampToValueAtTime(1760,now+0.05);o.frequency.exponentialRampToValueAtTime(440,now+0.1);g.gain.setValueAtTime(0.15,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.15);o.start(now);o.stop(now+0.15); };
      if(type==="shoot")baseShoot();
      else if(type==="shoot-marc"){var o=audioCtx.createOscillator();var g=audioCtx.createGain();o.connect(g);g.connect(sfxGainNode);o.type="square";o.frequency.setValueAtTime(1200,now);o.frequency.exponentialRampToValueAtTime(2400,now+0.06);g.gain.setValueAtTime(0.18,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.18);o.start(now);o.stop(now+0.18);}
      else if(type==="shoot-paul"){var o=audioCtx.createOscillator();var g=audioCtx.createGain();o.connect(g);g.connect(sfxGainNode);o.type="triangle";o.frequency.setValueAtTime(600,now);o.frequency.exponentialRampToValueAtTime(1600,now+0.08);g.gain.setValueAtTime(0.2,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.22);o.start(now);o.stop(now+0.22);}
      else if(type==="hit"){var o=audioCtx.createOscillator();var g=audioCtx.createGain();o.connect(g);g.connect(sfxGainNode);o.type="square";o.frequency.setValueAtTime(300,now);o.frequency.exponentialRampToValueAtTime(80,now+0.1);g.gain.setValueAtTime(0.12,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.12);o.start(now);o.stop(now+0.12);}
      else if(type==="destroy"){var o1=audioCtx.createOscillator();var o2=audioCtx.createOscillator();var g=audioCtx.createGain();o1.connect(g);o2.connect(g);g.connect(sfxGainNode);o1.type="sine";o1.frequency.setValueAtTime(600,now);o1.frequency.exponentialRampToValueAtTime(1200,now+0.08);o1.frequency.exponentialRampToValueAtTime(200,now+0.25);o2.type="triangle";o2.frequency.setValueAtTime(800,now);o2.frequency.exponentialRampToValueAtTime(100,now+0.3);g.gain.setValueAtTime(0.15,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.3);o1.start(now);o2.start(now);o1.stop(now+0.3);o2.stop(now+0.3);}
      else if(type==="powerup"){[523,659,784,1047].forEach(function(freq,i){var o=audioCtx.createOscillator();var g=audioCtx.createGain();o.connect(g);g.connect(sfxGainNode);o.type="sine";o.frequency.setValueAtTime(freq,now+i*0.08);g.gain.setValueAtTime(0,now+i*0.08);g.gain.linearRampToValueAtTime(0.12,now+i*0.08+0.02);g.gain.exponentialRampToValueAtTime(0.001,now+i*0.08+0.2);o.start(now+i*0.08);o.stop(now+i*0.08+0.2);});}
      else if(type==="damage"){var o=audioCtx.createOscillator();var g=audioCtx.createGain();var dist=audioCtx.createWaveShaper();var curve=new Float32Array(256);for(var i=0;i<256;i++){var x=(i*2)/256-1;curve[i]=(Math.PI+100)*x/(Math.PI+100*Math.abs(x));}dist.curve=curve;o.connect(dist);dist.connect(g);g.connect(sfxGainNode);o.type="sawtooth";o.frequency.setValueAtTime(150,now);o.frequency.exponentialRampToValueAtTime(40,now+0.3);g.gain.setValueAtTime(0.2,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.35);o.start(now);o.stop(now+0.35);}
      else if(type==="levelup"){[523,659,784,1047,784,1047].forEach(function(freq,i){var o=audioCtx.createOscillator();var g=audioCtx.createGain();o.connect(g);g.connect(sfxGainNode);o.type="triangle";o.frequency.setValueAtTime(freq,now+i*0.1);g.gain.setValueAtTime(0,now+i*0.1);g.gain.linearRampToValueAtTime(0.12,now+i*0.1+0.02);g.gain.exponentialRampToValueAtTime(0.001,now+i*0.1+0.15);o.start(now+i*0.1);o.stop(now+i*0.1+0.15);});}
      else if(type==="gameover"){[440,370,311,261,220,185].forEach(function(freq,i){var o=audioCtx.createOscillator();var g=audioCtx.createGain();o.connect(g);g.connect(sfxGainNode);o.type="sawtooth";o.frequency.setValueAtTime(freq,now+i*0.15);g.gain.setValueAtTime(0,now+i*0.15);g.gain.linearRampToValueAtTime(0.1,now+i*0.15+0.02);g.gain.exponentialRampToValueAtTime(0.001,now+i*0.15+0.2);o.start(now+i*0.15);o.stop(now+i*0.15+0.2);});}
    }

    function clearCofounderPower() { enzymeType="standard"; enzymePower=1; var he=document.getElementById("hud-enzyme"); if(he) he.textContent="Enzyme: Standard"; showPowerupBanner(false); showVcBanner(false); stopAllPowerupVoices(); currentCoFounder=null; }
    function stopAllPowerupVoices() { marcVoice.pause(); paulVoice.pause(); marcVoice.currentTime=0; paulVoice.currentTime=0; }
    marcVoice.addEventListener("ended",function(){ if(currentCoFounder==="marc") clearCofounderPower(); });
    paulVoice.addEventListener("ended",function(){ if(currentCoFounder==="paul") clearCofounderPower(); });
    canvas.addEventListener("click", initAudio, { once: true });
    canvas.addEventListener("touchstart", initAudio, { once: true });

    var eloraLogoImg = new Image();
    eloraLogoImg.src = "${escJS(c.eloraLogoSrc)}";

    function drawBackground() {
      var grad = ctx.createRadialGradient(GAMEWIDTH/2, GAMEHEIGHT/2, 50, GAMEWIDTH/2, GAMEHEIGHT/2, GAMEWIDTH/2);
      grad.addColorStop(0, "${c.bgGradInner}");
      grad.addColorStop(0.5, "${c.bgGradMid}");
      grad.addColorStop(1, "${c.bgGradOuter}");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, GAMEWIDTH, GAMEHEIGHT);
      backgroundStars.forEach(function(s) {
        s.y += s.speed;
        if (s.y > GAMEHEIGHT) { s.y = 0; s.x = Math.random() * GAMEWIDTH; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(100, 100, 200, " + s.alpha + ")";
        ctx.fill();
      });
    }

    var CELL_X_FRAC = ${c.cellPosX};
    var CELL_Y_BOTTOM = ${c.cellPosY};
    var CELL_RX = ${c.cellRX};
    var CELL_RY = ${c.cellRY};
    var CELL_BADGE_W = ${c.cellBadgeW};
    var CELL_BADGE_H = ${c.cellBadgeH};
    var HEALTH_RING_W = ${c.healthRingWidth};

    function drawCell() {
      var cx = GAMEWIDTH * CELL_X_FRAC;
      var cy = GAMEHEIGHT - CELL_Y_BOTTOM;
      cellPulse += 0.03;
      var pulse = Math.sin(cellPulse) * 3;
      ctx.save();
      var rX = CELL_RX + pulse * 1.2;
      var rY = CELL_RY + pulse;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rX, rY, 0.1, 0, Math.PI * 2);
      var memGrad = ctx.createLinearGradient(cx - rX, cy - rY, cx + rX, cy + rY);
      memGrad.addColorStop(0, "rgba(125, 211, 252, 0.4)");
      memGrad.addColorStop(1, "rgba(37, 99, 235, 0.95)");
      ctx.fillStyle = memGrad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.9)";
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rX - 10, rY - 10, 0.1, 0, Math.PI * 2);
      var cytGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, rY);
      cytGrad.addColorStop(0, "rgba(241, 245, 249, 0.95)");
      cytGrad.addColorStop(1, "rgba(59, 130, 246, 0.15)");
      ctx.fillStyle = cytGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - 20, cy - 8, 20, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(191, 219, 254, 0.95)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(30, 64, 175, 0.9)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 16, cy - 10, 9, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(30, 64, 175, 0.98)";
      ctx.fill();
      var badgeW = CELL_BADGE_W; var badgeH = CELL_BADGE_H;
      var bx = cx - badgeW / 2; var by = cy + ${c.badgeOffsetY};
      ctx.save();
      ctx.shadowColor = "rgba(37, 99, 235, 0.9)";
      ctx.shadowBlur = 14;
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, badgeW, badgeH, 10); else ctx.rect(bx, by, badgeW, badgeH);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(191, 219, 254, 0.95)";
      ctx.lineWidth = 2;
      ctx.stroke();
      if (eloraLogoImg.complete && eloraLogoImg.naturalWidth > 0) {
        var pad = 5; var lw = badgeW - pad * 2; var lh = badgeH - pad * 2;
        ctx.drawImage(eloraLogoImg, bx + pad, by + pad, lw, lh);
      } else {
        ctx.fillStyle = "#eff6ff"; ctx.font = "bold 14px Segoe UI, sans-serif"; ctx.textBaseline = "middle"; ctx.textAlign = "center";
        ctx.fillText("ELORA", cx, by + badgeH / 2 - 4); ctx.font = "8px Segoe UI, sans-serif"; ctx.fillText("THERAPEUTICS", cx, by + badgeH / 2 + 7);
      }
      ctx.restore();
      var ringR = Math.max(rX, rY) + ${c.healthRingGap};
      var ha = (health / ${c.startHealth}) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, -Math.PI / 2, -Math.PI / 2 + ha);
      ctx.strokeStyle = health > ${c.startHealth * 0.5} ? "${c.healthGood}" : (health > ${c.startHealth * 0.25} ? "${c.healthWarn}" : "${c.healthDanger}");
      ctx.lineWidth = HEALTH_RING_W;
      ctx.stroke();
      ctx.restore();
    }

    var MP_GLOW_ALPHA = "${glowAlpha}";
    var MP_LABEL_SIZE = ${c.mpLabelFontSize};
    var MP_LABEL_OFFSET = ${c.mpLabelOffset};
    var MP_ROT_MIN = ${c.mpRotSpeedMin};
    var MP_ROT_MAX = ${c.mpRotSpeedMax};

    function drawMicroplastic(mp) {
      ctx.save(); ctx.translate(mp.x, mp.y); ctx.rotate(mp.rotation);
      ${c.mpGlowIntensity > 0 ? `var glow = ctx.createRadialGradient(0,0,0,0,0,mp.size*1.5);
      glow.addColorStop(0, mp.color+MP_GLOW_ALPHA); glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow; ctx.fillRect(-mp.size*2,-mp.size*2,mp.size*4,mp.size*4);` : ''}
      ctx.fillStyle = mp.color; ctx.strokeStyle = mp.color; ctx.lineWidth = 2;
      if(mp.shape==="jagged"){ctx.beginPath();for(var i=0;i<7;i++){var a=(i/7)*Math.PI*2;var r=mp.size*(0.6+Math.random()*0.4);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();}
      else if(mp.shape==="foam"){for(var i=0;i<5;i++){ctx.beginPath();ctx.arc((Math.random()-0.5)*mp.size,(Math.random()-0.5)*mp.size,mp.size*0.4,0,Math.PI*2);ctx.fill();}}
      else if(mp.shape==="circle"){ctx.beginPath();ctx.arc(0,0,mp.size/2,0,Math.PI*2);ctx.fill();}
      else if(mp.shape==="block"){ctx.fillRect(-mp.size/2,-mp.size/2,mp.size,mp.size);}
      ctx.fillStyle="white";ctx.font=MP_LABEL_SIZE+"px monospace";ctx.textAlign="center";ctx.fillText(mp.short,0,mp.size+MP_LABEL_OFFSET);
      ctx.restore();
    }

    function drawEnzyme(e) {
      ctx.save(); ctx.translate(e.x, e.y);
      if(e.style==="marc"){ctx.beginPath();ctx.arc(0,0,e.size+6,0,Math.PI*2);ctx.strokeStyle="rgba(34,211,238,0.6)";ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.arc(0,0,e.size,0,Math.PI*2);ctx.fillStyle=e.color;ctx.fill();}
      else if(e.style==="paul"){var grad=ctx.createLinearGradient(-e.size*2,0,e.size,0);grad.addColorStop(0,"rgba(16,185,129,0)");grad.addColorStop(1,e.color);ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(0,0,e.size*2.2,e.size*0.7,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(0,0,e.size*0.7,0,Math.PI*2);ctx.fillStyle="#ecfdf5";ctx.fill();}
      else{ctx.beginPath();ctx.arc(0,0,e.size+4,0,Math.PI*2);ctx.fillStyle=e.color+"30";ctx.fill();ctx.beginPath();ctx.arc(0,0,e.size,0,Math.PI*2);ctx.fillStyle=e.color;ctx.fill();ctx.beginPath();ctx.arc(0,0,e.size*0.5,0,Math.PI*2);ctx.fillStyle="white";ctx.fill();}
      ctx.restore();
    }

    function drawPowerUp(p) {
      ctx.save(); ctx.translate(p.x, p.y); p.bobPhase += 0.05;
      var bob = Math.sin(p.bobPhase) * 5;
      if(p.type==="marc"&&marcImg.complete){var s=${c.marcPUImgSize};ctx.save();ctx.shadowColor="rgba(34,211,238,0.9)";ctx.shadowBlur=20;ctx.drawImage(marcImg,-s/2,bob-s/2,s,s);ctx.restore();}
      else if(p.type==="paul"&&paulImg.complete){var s=${c.paulPUImgSize};ctx.save();ctx.shadowColor="rgba(34,197,94,0.9)";ctx.shadowBlur=20;ctx.drawImage(paulImg,-s/2,bob-s/2,s,s);ctx.restore();}
      else{var radius=p.effect==="vc-slow"?22:18;ctx.beginPath();ctx.arc(0,bob,radius,0,Math.PI*2);ctx.fillStyle=p.color+"20";ctx.fill();ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.stroke();ctx.font="20px serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=p.color;ctx.fillText(p.emoji,0,bob);}
      ctx.font="9px monospace";ctx.fillStyle="#cbd5f5";ctx.textAlign="center";ctx.fillText(p.name,0,bob+40);
      ctx.restore();
    }

    var EFF_FADE = ${c.effectFadeSpeed};
    var EFF_GROW = ${c.effectGrowRate};
    var EFF_SPARKLES = ${c.sparkleCount};
    var SCORE_POP_SIZE = ${c.scorePopFontSize};
    var SCORE_POP_RISE = ${c.scorePopRiseSpeed};

    function drawEffect(e) {
      ctx.save(); ctx.translate(e.x, e.y); ctx.globalAlpha = e.alpha;
      if(e.type==="explosion"){ctx.beginPath();ctx.arc(0,0,e.radius,0,Math.PI*2);ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.stroke();}
      else if(e.type==="text"){ctx.font="bold "+SCORE_POP_SIZE+"px monospace";ctx.fillStyle=e.color;ctx.textAlign="center";ctx.fillText(e.text,0,0);}
      else if(e.type==="sparkle"){for(var i=0;i<EFF_SPARKLES;i++){var a=(i/EFF_SPARKLES)*Math.PI*2;var d=e.radius*0.7;ctx.beginPath();ctx.arc(Math.cos(a)*d,Math.sin(a)*d,2.2,0,Math.PI*2);ctx.fillStyle=e.color;ctx.fill();}}
      ctx.restore();
    }

    function spawnMicroplastic() {
      var r=Math.random();var type;
      if(r<0.4)type=MPTYPES[3];else if(r<0.6)type=MPTYPES[2];else if(r<0.75)type=MPTYPES[1];else type=MPTYPES[0];
      var side=Math.floor(Math.random()*3);var x,y;
      var targetX=GAMEWIDTH*CELL_X_FRAC+(Math.random()-0.5)*100;
      var targetY=GAMEHEIGHT-CELL_Y_BOTTOM;
      if(side===0){x=Math.random()*GAMEWIDTH;y=-20;}else if(side===1){x=-20;y=Math.random()*GAMEHEIGHT*0.5;}else{x=GAMEWIDTH+20;y=Math.random()*GAMEHEIGHT*0.5;}
      var angle=Math.atan2(targetY-y,targetX-x);
      var speed=type.speed+level*0.1+(Math.random()*0.3-0.15);
      var rotSpeed = MP_ROT_MIN + Math.random() * (MP_ROT_MAX - MP_ROT_MIN);
      if (Math.random() < 0.5) rotSpeed = -rotSpeed;
      microplastics.push({x:x,y:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,size:type.size,hp:type.hp+Math.floor(level/4),maxHp:type.hp+Math.floor(level/4),color:type.color,shape:type.shape,name:type.name,short:type.short,points:type.points,rotation:Math.random()*Math.PI*2,rotSpeed:rotSpeed});
    }

    function spawnPowerUp() {
      var roll=Math.random(); var p;
      if(roll<${c.marcChance}){p={x:Math.random()*(GAMEWIDTH-160)+80,y:-60,vy:0.9,bobPhase:Math.random()*Math.PI*2,name:"Marc x${c.marcPower}",type:"marc",effect:MARCPOWERUP.effect,color:MARCPOWERUP.color,emoji:MARCPOWERUP.emoji,duration:MARCPOWERUP.duration};}
      else if(roll<${c.marcChance + c.paulChance}){p={x:Math.random()*(GAMEWIDTH-160)+80,y:-60,vy:0.9,bobPhase:Math.random()*Math.PI*2,name:"Paul x${c.paulPower}",type:"paul",effect:PAULPOWERUP.effect,color:PAULPOWERUP.color,emoji:PAULPOWERUP.emoji,duration:PAULPOWERUP.duration};}
      else if(roll<${c.marcChance + c.paulChance + c.vcChance}){var type=POWERUPTYPES[POWERUPTYPES.length-1];p={x:Math.random()*(GAMEWIDTH-160)+80,y:-60,vy:0.9,bobPhase:Math.random()*Math.PI*2,name:type.name,type:"vc",effect:type.effect,color:type.color,emoji:type.emoji,duration:type.duration};}
      else{var type=POWERUPTYPES[Math.floor(Math.random()*(POWERUPTYPES.length-1))];p={x:Math.random()*(GAMEWIDTH-120)+60,y:-40,vy:0.9,bobPhase:Math.random()*Math.PI*2,name:type.name,type:"standard",effect:type.effect,color:type.color,emoji:type.emoji,duration:type.duration};}
      powerUps.push(p);
    }

    function fireEnzyme(targetX, targetY) {
      var startX=GAMEWIDTH*CELL_X_FRAC;var startY=GAMEHEIGHT-CELL_Y_BOTTOM;
      var angle=Math.atan2(targetY-startY,targetX-startX);
      var baseSpeed=${c.enzymeSpeed};var speed=vcSpeedActive?baseSpeed*0.5:baseSpeed;
      if(enzymeType==="marc"){playSound("shoot-marc");var streams=${c.marcStreams};var spread=0.4;for(var i=0;i<streams;i++){var t=i/(streams-1);var a=angle-spread/2+spread*t;enzymes.push({x:startX,y:startY,vx:Math.cos(a)*speed*1.3,vy:Math.sin(a)*speed*1.3,size:7,color:"${c.marcColor}",damage:enzymePower*${c.marcPower},style:"marc"});}return;}
      if(enzymeType==="paul"){playSound("shoot-paul");var streams=${c.paulStreams};var spread=0.6;for(var i=0;i<streams;i++){var t=i/(streams-1);var a=angle-spread/2+spread*t;enzymes.push({x:startX,y:startY,vx:Math.cos(a)*speed*1.15,vy:Math.sin(a)*speed*1.15,size:8,color:"${c.paulColor}",damage:enzymePower*${c.paulPower},style:"paul"});}return;}
      var color="#00e5ff";var size=6;var damage=enzymePower*0.5;
      if(enzymeType==="rapid"){playSound("shoot");for(var i=-1;i<=1;i++){var a=angle+i*0.15;enzymes.push({x:startX,y:startY,vx:Math.cos(a)*speed*1.3,vy:Math.sin(a)*speed*1.3,size:5,color:"#00e5ff",damage:enzymePower*0.6});}return;}
      if(enzymeType==="power"){playSound("shoot");color="#ffd32a";size=9;damage=enzymePower*2;}
      else if(enzymeType==="blast"){playSound("shoot");color="#a29bfe";size=11;damage=enzymePower*3;}
      else{playSound("shoot");}
      enzymes.push({x:startX,y:startY,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,size:size,color:color,damage:damage});
    }

    function updateKillBoard() {
      ${c.mpTypes.map(t => `var k${t.short}=document.getElementById("pf-kill-${t.short}"); if(k${t.short}) k${t.short}.textContent=killCounts.${t.short};`).join('\n      ')}
      var ma=document.getElementById("pf-marc-activations");if(ma)ma.textContent=marcActivations;
      var pa=document.getElementById("pf-paul-activations");if(pa)pa.textContent=paulActivations;
      var va=document.getElementById("pf-vc-activations");if(va)va.textContent=vcCoinCount;
    }

    function isCofounderPowerActive() { return enzymeType==="marc"||enzymeType==="paul"; }

    function checkCollisions() {
      var cellX=GAMEWIDTH*CELL_X_FRAC;var cellY=GAMEHEIGHT-CELL_Y_BOTTOM;
      for(var i=enzymes.length-1;i>=0;i--){var enzymeHitHandled=false;for(var j=microplastics.length-1;j>=0;j--){var e=enzymes[i];var m=microplastics[j];if(!e||!m)continue;if(Math.hypot(e.x-m.x,e.y-m.y)<m.size+e.size){m.hp-=e.damage;enzymes.splice(i,1);enzymeHitHandled=true;effects.push({x:m.x,y:m.y,type:"sparkle",color:e.color,alpha:1,radius:22});if(m.hp<=0){playSound("destroy");score+=m.points*level;if(m.short&&killCounts[m.short]!==undefined){killCounts[m.short]++;updateKillBoard();}effects.push({x:m.x,y:m.y,type:"explosion",color:m.color,alpha:1,radius:5});effects.push({x:m.x,y:m.y-20,type:"text",color:"${c.healthGood}",text:"+"+m.points*level,alpha:1,radius:0});microplastics.splice(j,1);}else{playSound("hit");}break;}}
      if(!enzymeHitHandled){for(var k=powerUps.length-1;k>=0;k--){var e=enzymes[i];var p=powerUps[k];if(!e||!p)continue;var radius=(p.type==="marc"||p.type==="paul"||p.type==="vc")?64:18;var dist=Math.hypot(e.x-p.x,e.y-p.y);if(dist<radius+e.size){activatePowerUp(p);powerUps.splice(k,1);effects.push({x:p.x,y:p.y,type:"sparkle",color:p.color,alpha:1,radius:32});enzymes.splice(i,1);enzymeHitHandled=true;break;}}}}
      for(var i=microplastics.length-1;i>=0;i--){var m=microplastics[i];if(Math.hypot(m.x-cellX,m.y-cellY)<40+m.size){health-=(${c.cellDamage}+level*${c.cellDamageScale});playSound("damage");effects.push({x:m.x,y:m.y,type:"explosion",color:"${c.healthDanger}",alpha:1,radius:5});microplastics.splice(i,1);if(health<=0){health=0;gameOver();}}}
      for(var i=powerUps.length-1;i>=0;i--){var p=powerUps[i];var radius=(p.type==="marc"||p.type==="paul"||p.type==="vc")?64:18;if(Math.hypot(p.x-cellX,p.y-cellY)<40+radius){activatePowerUp(p);powerUps.splice(i,1);}}
    }

    function showPowerupBanner(show){var el=document.getElementById("powerup-banner");if(el)el.style.display=show?"block":"none";}
    function showVcBanner(show){var el=document.getElementById("vc-banner");if(el)el.style.display=show?"block":"none";}

    function addEloraBurst() {
      var cx=GAMEWIDTH/2;var cy=GAMEHEIGHT/2;
      effects.push({x:cx,y:cy,type:"explosion",color:"#22d3ee",alpha:1,radius:0});
      for(var i=0;i<24;i++){effects.push({x:cx,y:cy,type:"sparkle",color:(i%2===0)?"#22d3ee":"#a855f7",alpha:1,radius:30+Math.random()*20});}
      effects.push({x:cx,y:cy-40,type:"text",color:"#e0f2fe",text:"x${c.marcPower} Enzyme Firepower",alpha:1.2,radius:0});
    }

    function flashAndShakeVC(){var flash=document.getElementById("vc-flash");var hudTop=document.getElementById("playfield-hud-top");if(flash)flash.style.opacity="1";if(hudTop)hudTop.classList.add("shake-vc");setTimeout(function(){if(flash)flash.style.opacity="0";if(hudTop)hudTop.classList.remove("shake-vc");},250);}

    function activatePowerUp(p) {
      if(p.effect==="vc-slow"){vcCoinCount+=1;updateKillBoard();}
      if(isCofounderPowerActive()&&!(p.effect==="marc"||p.effect==="paul")){effects.push({x:p.x,y:p.y-10,type:"text",color:"#cbd5f5",text:"Blocked (Co-founder active)",alpha:1,radius:0});if(p.effect==="vc-slow"){playVCSound();flashAndShakeVC();showVcBanner(true);setTimeout(function(){showVcBanner(false);},p.duration);}return;}
      if(p.effect==="vc-slow"){vcSpeedActive=true;var he=document.getElementById("hud-enzyme");if(he)he.textContent="Enzyme: VC Coins x0.5 speed";playVCSound();flashAndShakeVC();showVcBanner(true);effects.push({x:p.x,y:p.y,type:"text",color:p.color,text:p.name+"!",alpha:1,radius:0});var duration=p.duration;var startTime=Date.now();var interval=setInterval(function(){if(Date.now()-startTime>=duration){clearInterval(interval);vcSpeedActive=false;showVcBanner(false);if(!isCofounderPowerActive()){var he2=document.getElementById("hud-enzyme");if(he2)he2.textContent="Enzyme: Standard";}}},50);return;}
      playSound("powerup");effects.push({x:p.x,y:p.y,type:"text",color:p.color,text:p.name+"!",alpha:1,radius:0});
      if(p.effect==="heal"){health=Math.min(${c.startHealth},health+${c.healAmount});return;}
      if(p.effect==="marc"||p.effect==="paul"){if(!firstCofounderTriggered){stopFightMusic();firstCofounderTriggered=true;}enzymeType=p.effect;enzymePower=${c.marcPower};if(p.effect==="marc")marcActivations++;else paulActivations++;updateKillBoard();var he=document.getElementById("hud-enzyme");if(he)he.textContent="Enzyme: "+(p.effect==="marc"?"Marc x${c.marcPower}":"Paul x${c.paulPower}");showPowerupBanner(true);addEloraBurst();if(p.effect==="marc")playMarcVoiceLoop();else playPaulVoiceLoop();return;}
      enzymeType=p.effect;enzymePower=1;var he=document.getElementById("hud-enzyme");if(he)he.textContent="Enzyme: "+p.name;
      setTimeout(function(){if(!isCofounderPowerActive()&&!vcSpeedActive){enzymeType="standard";enzymePower=1;var he2=document.getElementById("hud-enzyme");if(he2)he2.textContent="Enzyme: Standard";showPowerupBanner(false);}},p.duration);
    }

    function playMarcVoiceLoop(){if(currentCoFounder==="marc")return;stopAllPowerupVoices();currentCoFounder="marc";marcVoice.loop=false;marcVoice.currentTime=0;marcVoice.play();}
    function playPaulVoiceLoop(){if(currentCoFounder==="paul")return;stopAllPowerupVoices();currentCoFounder="paul";paulVoice.loop=false;paulVoice.currentTime=0;paulVoice.play();}

    function updateGame() {
      if(!gameRunning) return;
      var speedFactor=vcSpeedActive?0.5:1;
      spawnTimer+=speedFactor;
      if(spawnTimer>Math.max(${c.minSpawnRate},${c.spawnRate}-level*${c.spawnReduction})){spawnMicroplastic();spawnTimer=0;}
      powerUpTimer+=speedFactor;
      if(powerUpTimer>${c.puSpawnRate}){spawnPowerUp();powerUpTimer=0;}
      difficultyTimer+=speedFactor;
      if(difficultyTimer>${c.levelTimer}){level++;difficultyTimer=0;playSound("levelup");effects.push({x:GAMEWIDTH/2,y:GAMEHEIGHT/2,type:"text",color:"#ffd32a",text:"LEVEL "+level,alpha:1,radius:0});}
      microplastics.forEach(function(m){m.x+=m.vx*speedFactor;m.y+=m.vy*speedFactor;m.rotation+=m.rotSpeed*speedFactor;});
      enzymes.forEach(function(e){e.x+=e.vx*speedFactor;e.y+=e.vy*speedFactor;});
      powerUps.forEach(function(p){p.y+=p.vy*speedFactor;});
      effects.forEach(function(e){e.alpha-=EFF_FADE*speedFactor;e.radius*=EFF_GROW;if(e.type==="text")e.y-=SCORE_POP_RISE*speedFactor;});
      enzymes=enzymes.filter(function(e){return e.x>-20&&e.x<GAMEWIDTH+20&&e.y>-20&&e.y<GAMEHEIGHT+20;});
      microplastics=microplastics.filter(function(m){return m.y<GAMEHEIGHT+50;});
      powerUps=powerUps.filter(function(p){return p.y<GAMEHEIGHT+80;});
      effects=effects.filter(function(e){return e.alpha>0;});
      checkCollisions();
      var healthPercent=Math.max(0,Math.round(health));
      var hs=document.getElementById("hud-score");if(hs)hs.textContent="Score: "+score;
      var hl=document.getElementById("hud-level");if(hl)hl.textContent="Level: "+level;
      var hh=document.getElementById("hud-health");if(hh)hh.textContent="Cell Health: "+healthPercent;
    }

    function render() { drawBackground(); drawCell(); microplastics.forEach(drawMicroplastic); enzymes.forEach(drawEnzyme); powerUps.forEach(drawPowerUp); effects.forEach(drawEffect); }

    function gameLoop() { updateGame(); render(); if(gameRunning) requestAnimationFrame(gameLoop); }

    canvas.addEventListener("click",function(e){if(!gameRunning)return;var p=getGameCoords(e.clientX,e.clientY);fireEnzyme(p.x,p.y);});
    canvas.addEventListener("touchstart",function(e){if(!gameRunning)return;var t=e.touches[0];var p=getGameCoords(t.clientX,t.clientY);fireEnzyme(p.x,p.y);},{passive:true});

    var _leaderboardCache=[];
    var _LS=window['local'+'Storage'];
    function getLeaderboard(){try{var raw=_LS?_LS.getItem("microplasticblasterleaderboard"):null;return raw?JSON.parse(raw):_leaderboardCache;}catch(e){return _leaderboardCache;}}
    function saveLeaderboard(lb){_leaderboardCache=lb;try{if(_LS)_LS.setItem("microplasticblasterleaderboard",JSON.stringify(lb));}catch(e){}}
    function addScoreToLeaderboard(score,level){var lb=getLeaderboard();var now=new Date();var day=now.getDate();var month=now.toLocaleString("en-US",{month:"short"});var entry={score:score,level:level,date:month+" "+day};lb.push(entry);lb.sort(function(a,b){return b.score-a.score;});var trimmed=lb.slice(0,5);saveLeaderboard(trimmed);return trimmed;}
    function renderLeaderboardRows(){var tbody=document.getElementById("leaderboard-rows");if(!tbody)return;var lb=getLeaderboard();if(!lb.length){tbody.innerHTML='<tr><td colspan="4" style="padding:2px 0; text-align:left;"><strong>Leaderboard</strong> – No scores yet.</td></tr>';return;}var html="";lb.forEach(function(e,i){html+='<tr><td style="padding:2px 0;">'+(i+1)+'</td><td style="text-align:right;padding:2px 0;">'+e.score+'</td><td style="text-align:right;padding:2px 0;">'+e.level+'</td><td style="text-align:right;padding:2px 0;">'+e.date+'</td></tr>';});tbody.innerHTML=html;}

    var hudMessageTimer=null;var hudMessagesRunning=false;
    function startHudMessages(){var el=document.getElementById("hud-message");if(!el)return;var prefix="${escJS(c.hudPrefix)}";function setRandomMessage(){var idx=Math.floor(Math.random()*ROUNDMESSAGES.length);el.textContent=prefix+ROUNDMESSAGES[idx];}setRandomMessage();hudMessagesRunning=true;if(hudMessageTimer)clearInterval(hudMessageTimer);hudMessageTimer=setInterval(setRandomMessage,8000);}
    function stopHudMessages(){if(hudMessageTimer)clearInterval(hudMessageTimer);hudMessageTimer=null;hudMessagesRunning=false;}
    function clearPlayfieldVisuals(){ctx.clearRect(0,0,GAMEWIDTH,GAMEHEIGHT);var ht=document.getElementById("playfield-hud-top");if(ht)ht.style.display="none";var ch=document.getElementById("playfield-corehud");if(ch)ch.style.display="none";var hm=document.getElementById("hud-message");if(hm)hm.textContent="";showPowerupBanner(false);showVcBanner(false);}

    function startGame() {
      initAudio();
      score=0;health=${c.startHealth};level=1;enzymeType="standard";enzymePower=1;vcSpeedActive=false;vcCoinCount=0;marcActivations=0;paulActivations=0;firstCofounderTriggered=false;
      microplastics=[];enzymes=[];powerUps=[];effects=[];spawnTimer=0;powerUpTimer=0;difficultyTimer=0;
      ${c.mpTypes.map(t => `killCounts.${t.short}=0;`).join('')}updateKillBoard();
      showPowerupBanner(false);showVcBanner(false);stopAllPowerupVoices();currentCoFounder=null;stopFightMusic();
      document.getElementById("start-screen").style.display="none";
      document.getElementById("game-over-screen").style.display="none";
      var ht=document.getElementById("playfield-hud-top");if(ht)ht.style.display="block";
      var ch=document.getElementById("playfield-corehud");if(ch)ch.style.display="block";
      var he=document.getElementById("hud-enzyme");if(he)he.textContent="Enzyme: Standard";
      startHudMessages();gameRunning=true;playFightMusic();gameLoop();
    }

    function gameOver() {
      gameRunning=false;stopHudMessages();showPowerupBanner(false);showVcBanner(false);stopAllPowerupVoices();currentCoFounder=null;vcSpeedActive=false;stopFightMusic();
      playSound("gameover");clearPlayfieldVisuals();
      document.getElementById("game-over-screen").style.display="block";
      document.getElementById("final-score").textContent=score;
      var lr=document.getElementById("level-reached");if(lr)lr.textContent="Reached Level "+level;
      var ef=document.getElementById("end-fact");if(ef)ef.innerHTML="${escJS(c.endFactText)}";
      var rm=document.getElementById("round-message");if(rm)rm.textContent="";
      ${c.mpTypes.map(t => `var fk${t.short}=document.getElementById("final-kill-${t.short}");if(fk${t.short})fk${t.short}.textContent=killCounts.${t.short};`).join('\n      ')}
      var fma=document.getElementById("final-marc-activations");if(fma)fma.textContent=marcActivations;
      var fpa=document.getElementById("final-paul-activations");if(fpa)fpa.textContent=paulActivations;
      var fva=document.getElementById("final-vc-activations");if(fva)fva.textContent=vcCoinCount;
      addScoreToLeaderboard(score,level);renderLeaderboardRows();
    }

    // Apply initial screen state
    (function() {
      var ss = document.getElementById('start-screen');
      var go = document.getElementById('game-over-screen');
      var ht = document.getElementById('playfield-hud-top');
      var ch = document.getElementById('playfield-corehud');
      if (ss) ss.style.display = '${startDisplay}';
      if (go) go.style.display = '${gameOverDisplay}';
      if (ht) ht.style.display = '${hudTopDisplay}';
      if (ch) ch.style.display = '${coreHudDisplay}';
      // Draw initial background
      drawBackground();
      drawCell();
    })();
  </script>
</body>
</html>`;
}

// ─── Helpers ──────────────────────────────────────────────────
function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function escJS(s) { return String(s).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n'); }

function hexToRGBA(hex, alpha) {
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ─── Preview ──────────────────────────────────────────────────
function updatePreview() {
  const config = readConfigFromUI();
  const html = buildHTML(config);
  const frame = document.getElementById('preview-frame');

  // Clean up old blob URL
  if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
  const blob = new Blob([html], { type: 'text/html' });
  currentBlobUrl = URL.createObjectURL(blob);
  frame.src = currentBlobUrl;

  // Update code view
  document.querySelector('#code-output code').textContent = html;
}

// Send screen switch via postMessage (no reload)
function switchPreviewScreen(screen) {
  const frame = document.getElementById('preview-frame');
  if (frame && frame.contentWindow) {
    frame.contentWindow.postMessage({ type: 'switchScreen', screen: screen }, '*');
  }
}

// ─── Click-to-navigate handler ───────────────────────────────
function handleNavigateMessage(e) {
  if (e.data && e.data.type === 'navigateToEditor') {
    const editorId = e.data.editorId;
    const targetEl = document.getElementById(editorId);
    if (!targetEl) return;

    // Find which tab this element is in
    const tabContent = targetEl.closest('.tab-content');
    if (tabContent) {
      const panelName = tabContent.dataset.panel;
      // Switch to that tab
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(p => p.classList.remove('active'));
      const tabBtn = document.querySelector(`.tab-btn[data-tab="${panelName}"]`);
      if (tabBtn) tabBtn.classList.add('active');
      tabContent.classList.add('active');
    }

    // Scroll to the element and flash it
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    targetEl.classList.add('highlight-flash');
    setTimeout(() => targetEl.classList.remove('highlight-flash'), 1500);
  }
}
window.addEventListener('message', handleNavigateMessage);

// ─── Event wiring ─────────────────────────────────────────────
function onChange() {
  pushUndo();
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(updatePreview, 300);
}

function debouncedChange() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    pushUndo();
    updatePreview();
  }, 500);
}

function pushUndo() {
  const state = readConfigFromUI();
  undoStack.push(JSON.stringify(state));
  if (undoStack.length > 50) undoStack.shift();
  redoStack = [];
}

function applyConfig(config) {
  // Apply colors
  document.querySelectorAll('input[type="color"][data-css-var]').forEach(el => {
    if (config[el.dataset.cssVar] !== undefined) {
      el.value = config[el.dataset.cssVar];
    }
  });
  document.querySelectorAll('input[type="text"][data-css-var]').forEach(el => {
    if (config[el.dataset.cssVar] !== undefined) {
      el.value = config[el.dataset.cssVar];
    }
  });

  // Apply sliders
  document.querySelectorAll('input[type="range"]').forEach(el => {
    if (config[el.id] !== undefined) {
      el.value = config[el.id];
      updateRangeLabel(el);
    }
  });

  // Apply numbers
  document.querySelectorAll('input[type="number"]').forEach(el => {
    if (el.id && config[el.id] !== undefined) el.value = config[el.id];
  });

  // Apply select
  if (config.fontFamily) document.getElementById('fontFamily').value = config.fontFamily;

  // Apply text inputs
  ['pageTitle','launchBtnText','subtitle','goTitle','goSubtitle','goScoreLabel',
   'ctaText','ctaUrl','ctaPill','retryBtnText','hudTitle','hudPrefix',
   'marcLinkedin','paulLinkedin','eloraUrl',
   'marcImgSrc','paulImgSrc','eloraLogoSrc','marcVoiceSrc','paulVoiceSrc','coinsAudioSrc','fightAudioSrc',
   'vcIconEmoji'].forEach(id => {
    const el = document.getElementById(id);
    if (el && config[id] !== undefined) el.value = config[id];
  });

  // Apply textareas
  ['narrative','factBoxText','instructions','footerText','endFactText',
   'puBanner','vcBanner'].forEach(id => {
    const el = document.getElementById(id);
    if (el && config[id] !== undefined) el.value = config[id];
  });

  if (config.roundMessages) {
    document.getElementById('roundMessages').value = config.roundMessages.join('\n');
  }

  // Checkboxes
  ['showFactBox','showInstructions','showFooter','showLeaderboard','showKillBreakdown',
   'showPowerupStats','showAvatars','showEndCTA','showHudMessage','showMuteBtn',
   'hudShowScore','hudShowLevel','hudShowHealth','hudShowEnzyme','hudShowKills',
   'hudShowActivations'].forEach(id => {
    const el = document.getElementById(id);
    if (el && config[id] !== undefined) el.checked = config[id];
  });

  // Co-founder colors
  if (config.marcColor) { document.getElementById('marcColor').value = config.marcColor; document.getElementById('marcColor-text').value = config.marcColor; }
  if (config.paulColor) { document.getElementById('paulColor').value = config.paulColor; document.getElementById('paulColor-text').value = config.paulColor; }

  // Extra color pickers
  ['marcAvatarBorderColor','paulAvatarBorderColor','vcIconBorderColor'].forEach(id => {
    if (config[id]) {
      const picker = document.getElementById(id);
      const text = document.getElementById(id + '-text');
      if (picker) picker.value = config[id];
      if (text) text.value = config[id];
    }
  });

  // Sync layout mirror sliders
  const layoutMirrors = {
    cellPosX: 'cellPosXLayout', cellPosY: 'cellPosYLayout',
    cellRX: 'cellRXLayout', cellRY: 'cellRYLayout',
    healthRingWidth: 'healthRingWidthLayout',
    cellBadgeW: 'badgeW', cellBadgeH: 'badgeH',
    hudTopOffset: 'scoreboardTopLayout',
    hudMaxWidth: ['scoreboardMaxWLayout','coreHudMaxWLayout'],
    hudRadius: 'scoreboardRadiusLayout',
    hudOpacity: 'sbBgOpacity',
    hudTitleFontSize: 'sbTitleFontSize',
    hudTitleColor: 'sbTitleColor',
    bottomHudPadding: 'bottomHudPaddingLayout',
    coreHudFontSize: 'coreItemFontSizeLayout',
    hudMessageFontSize: 'msgBarFontSizeLayout',
    killChipFontSize: 'killChipFontSizeLayout'
  };
  Object.entries(layoutMirrors).forEach(([primary, layout]) => {
    if (config[primary] !== undefined) {
      const targets = Array.isArray(layout) ? layout : [layout];
      targets.forEach(lid => {
        const el = document.getElementById(lid);
        if (el) {
          el.value = config[primary];
          updateRangeLabel(el);
          // Sync color text inputs too
          const txt = document.getElementById(lid + '-text');
          if (txt) txt.value = config[primary];
        }
      });
    }
  });

  // MP + PU types
  if (config.mpTypes) renderMPTypeCards(config.mpTypes);
  if (config.puTypes) renderPUTypeCards(config.puTypes);

  updatePreview();
}

function updateRangeLabel(el) {
  const valEl = document.getElementById(el.id + '-val');
  if (!valEl) return;
  const v = parseFloat(el.value);
  const id = el.id;

  // Units mapping
  const emFields = ['titleSize', 'btnFontSize', 'subtitleSize', 'infoTextSize', 'factBoxSize',
                     'hudFontSize', 'hudTitleFontSize', 'killChipFontSize', 'coreHudFontSize',
                     'hudMessageFontSize', 'bannerFontSize', 'vcIconEmojiSize', 'activationsFontSize',
                     'sbTitleLetterSpacing',
                     'sbTitleFontSize', 'killChipFontSizeLayout', 'coreItemFontSizeLayout', 'msgBarFontSizeLayout'];
  const pxFields = ['canvasRadius', 'btnRadius', 'btnPadH', 'overlayRadius', 'overlayMaxW',
                     'hudRadius', 'hudTopOffset', 'hudMaxWidth', 'bottomHudPadding',
                     'cellPosY', 'startPadding', 'startGap', 'mpLabelFontSize', 'mpLabelOffset',
                     'scorePopFontSize', 'cellPosYLayout', 'healthRingWidthLayout',
                     'badgeOffsetY', 'scoreboardTopLayout', 'scoreboardMaxWLayout',
                     'scoreboardPadding', 'scoreboardRadiusLayout',
                     'marcAvatarSize', 'marcAvatarBorderW', 'paulAvatarSize', 'paulAvatarBorderW',
                     'vcIconSize', 'goMarcAvatarSize', 'goPaulAvatarSize', 'goVcAvatarSize',
                     'sbBoxShadowBlur', 'sbBorderWidth', 'sbTitleMarginBottom', 'sbRowGap',
                     'sbAvatarsGap', 'sbAvatarGlowBlur',
                     'killChipPadV', 'killChipPadH', 'killChipGap', 'killIconSize',
                     'bottomHudPaddingLayout', 'coreHudRadius', 'coreHudPadV', 'coreHudPadH',
                     'coreHudMaxWLayout', 'coreHudBorderWidth',
                     'coreItemRadius', 'coreItemPadV', 'coreItemPadH', 'coreItemGap',
                     'msgBarPadTop', 'msgBarPadBottom'];
  const pctFields = ['puBannerTop', 'vcBannerTop', 'marcChance', 'paulChance', 'vcChance'];
  const dec2Fields = ['overlayOpacity', 'hudOpacity', 'factBgOpacity', 'cellPosX', 'cellPosXLayout',
                       'mpGlowIntensity', 'effectFadeSpeed',
                       'sbBgOpacity', 'sbAvatarGlowOpacity',
                       'killChipBgOpacity', 'killChipBorderOpacity',
                       'coreHudBgOpacity', 'coreItemBgOpacity'];

  if (emFields.includes(id)) valEl.textContent = v.toFixed(2) + 'em';
  else if (pxFields.includes(id)) valEl.textContent = v + 'px';
  else if (id === 'marcChance' || id === 'paulChance' || id === 'vcChance') valEl.textContent = Math.round(v * 100) + '%';
  else if (id === 'puBannerTop' || id === 'vcBannerTop') valEl.textContent = v + '%';
  else if (dec2Fields.includes(id)) valEl.textContent = v.toFixed(2);
  else if (id === 'effectGrowRate' || id === 'mpRotSpeedMin' || id === 'mpRotSpeedMax' || id === 'scorePopRiseSpeed' || id === 'cellDamageScale') valEl.textContent = v.toFixed(3);
  else valEl.textContent = v;
}

// ─── Sortable drag-and-drop ──────────────────────────────────
function initSortable() {
  const list = document.getElementById('element-order');
  let dragItem = null;

  list.addEventListener('dragstart', e => {
    dragItem = e.target.closest('li');
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => dragItem.style.opacity = '0.4', 0);
  });

  list.addEventListener('dragend', e => {
    dragItem.style.opacity = '1';
    list.querySelectorAll('li').forEach(li => li.classList.remove('drag-over'));
    onChange();
  });

  list.addEventListener('dragover', e => {
    e.preventDefault();
    const target = e.target.closest('li');
    if (target && target !== dragItem) {
      list.querySelectorAll('li').forEach(li => li.classList.remove('drag-over'));
      target.classList.add('drag-over');
    }
  });

  list.addEventListener('drop', e => {
    e.preventDefault();
    const target = e.target.closest('li');
    if (target && target !== dragItem) {
      const items = [...list.querySelectorAll('li')];
      const dragIdx = items.indexOf(dragItem);
      const dropIdx = items.indexOf(target);
      if (dragIdx < dropIdx) target.after(dragItem);
      else target.before(dragItem);
    }
  });
}

// ─── Toast ────────────────────────────────────────────────────
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// ─── Init ─────────────────────────────────────────────────────
async function init() {
  await loadSourceHTML();

  const defaults = getDefaults();
  currentConfig = { ...defaults };

  // Render dynamic cards
  renderMPTypeCards(defaults.mpTypes);
  renderPUTypeCards(defaults.puTypes);

  // Wire up tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.querySelector(`[data-panel="${btn.dataset.tab}"]`).classList.add('active');
    });
  });

  // Wire up color sync (color picker <-> text input)
  document.querySelectorAll('.color-row').forEach(row => {
    const picker = row.querySelector('input[type="color"]');
    const text = row.querySelector('.color-text');
    if (!picker || !text) return;
    picker.addEventListener('input', () => { text.value = picker.value; onChange(); });
    text.addEventListener('input', () => {
      if (/^#[0-9a-f]{6}$/i.test(text.value)) { picker.value = text.value; onChange(); }
    });
  });

  // Wire up sliders
  document.querySelectorAll('input[type="range"]').forEach(el => {
    updateRangeLabel(el);
    el.addEventListener('input', () => { updateRangeLabel(el); debouncedChange(); });
  });

  // Wire up all other inputs
  document.querySelectorAll('select, input[type="number"]').forEach(el => {
    el.addEventListener('change', onChange);
  });
  document.querySelectorAll('input[type="text"]:not([data-css-var]):not(.color-text), textarea').forEach(el => {
    el.addEventListener('input', debouncedChange);
  });
  document.querySelectorAll('input[type="checkbox"]').forEach(el => {
    el.addEventListener('change', onChange);
  });

  // Cofounder color sync
  const marcPicker = document.getElementById('marcColor');
  const marcText = document.getElementById('marcColor-text');
  marcPicker.addEventListener('input', () => { marcText.value = marcPicker.value; onChange(); });
  marcText.addEventListener('input', () => { if (/^#[0-9a-f]{6}$/i.test(marcText.value)) { marcPicker.value = marcText.value; onChange(); } });
  const paulPicker = document.getElementById('paulColor');
  const paulText = document.getElementById('paulColor-text');
  paulPicker.addEventListener('input', () => { paulText.value = paulPicker.value; onChange(); });
  paulText.addEventListener('input', () => { if (/^#[0-9a-f]{6}$/i.test(paulText.value)) { paulPicker.value = paulText.value; onChange(); } });

  // Wire up extra color pickers (avatar borders, VC icon, HUD styles)
  ['marcAvatarBorderColor','paulAvatarBorderColor','vcIconBorderColor',
   'sbTextColor','sbBorderColor','sbTitleColor','activationsTextColor','activationsNumColor',
   'killChipBorderColor','killChipTextColor','coreHudBorderColor','coreItemColor','msgBarColor'].forEach(id => {
    const picker = document.getElementById(id);
    const text = document.getElementById(id + '-text');
    if (picker && text) {
      picker.addEventListener('input', () => { text.value = picker.value; onChange(); });
      text.addEventListener('input', () => { if (/^#[0-9a-f]{6}$/i.test(text.value)) { picker.value = text.value; onChange(); } });
    }
  });

  // Bidirectional sync for mirrored sliders (Layout tab <-> Game Config tab)
  const mirrorPairs = [
    ['cellPosX', 'cellPosXLayout'],
    ['cellPosY', 'cellPosYLayout'],
    ['cellRX', 'cellRXLayout'],
    ['cellRY', 'cellRYLayout'],
    ['healthRingWidth', 'healthRingWidthLayout'],
    ['cellBadgeW', 'badgeW'],
    ['cellBadgeH', 'badgeH'],
    ['hudOpacity', 'sbBgOpacity'],
    ['hudTitleFontSize', 'sbTitleFontSize'],
    ['hudTitleColor', 'sbTitleColor'],
    ['bottomHudPadding', 'bottomHudPaddingLayout'],
    ['coreHudFontSize', 'coreItemFontSizeLayout'],
    ['hudMessageFontSize', 'msgBarFontSizeLayout'],
    ['killChipFontSize', 'killChipFontSizeLayout'],
    ['hudTopOffset', 'scoreboardTopLayout'],
    ['hudMaxWidth', 'scoreboardMaxWLayout'],
    ['hudMaxWidth', 'coreHudMaxWLayout'],
    ['hudRadius', 'scoreboardRadiusLayout']
  ];
  mirrorPairs.forEach(([a, b]) => {
    const elA = document.getElementById(a);
    const elB = document.getElementById(b);
    if (elA && elB) {
      elA.addEventListener('input', () => { elB.value = elA.value; updateRangeLabel(elB); });
      elB.addEventListener('input', () => { elA.value = elB.value; updateRangeLabel(elA); });
    }
  });

  // Bidirectional sync for mirrored COLOR pickers (Layout tab <-> Game Config tab)
  const colorMirrorPairs = [
    ['hudTitleColor', 'sbTitleColor']
  ];
  colorMirrorPairs.forEach(([a, b]) => {
    const pA = document.getElementById(a);
    const tA = document.getElementById(a + '-text');
    const pB = document.getElementById(b);
    const tB = document.getElementById(b + '-text');
    if (pA && pB) {
      pA.addEventListener('input', () => { pB.value = pA.value; if (tB) tB.value = pA.value; });
      pB.addEventListener('input', () => { pA.value = pB.value; if (tA) tA.value = pB.value; });
      if (tA) tA.addEventListener('input', () => { if (/^#[0-9a-f]{6}$/i.test(tA.value)) { pB.value = tA.value; if (tB) tB.value = tA.value; } });
      if (tB) tB.addEventListener('input', () => { if (/^#[0-9a-f]{6}$/i.test(tB.value)) { pA.value = tB.value; if (tA) tA.value = tB.value; } });
    }
  });

  initSortable();

  // Preview size buttons
  document.querySelectorAll('.preview-size').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preview-size').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const frame = document.getElementById('preview-frame');
      frame.style.width = btn.dataset.w;
      frame.style.height = btn.dataset.h;
      const dims = document.getElementById('preview-dims');
      if (btn.dataset.w === '100%') dims.textContent = 'Desktop';
      else dims.textContent = `${btn.dataset.w} × ${btn.dataset.h}`;
    });
  });

  // Preview screen selector — use postMessage for live switching
  const screenSelect = document.getElementById('preview-screen');
  screenSelect.addEventListener('change', () => {
    const screen = screenSelect.value;
    // Try postMessage first for instant switch
    const frame = document.getElementById('preview-frame');
    if (frame && frame.contentWindow) {
      try {
        frame.contentWindow.postMessage({ type: 'switchScreen', screen: screen }, '*');
        return; // Success — no reload needed
      } catch(e) { /* postMessage failed, fall through to reload */ }
    }
    // Fallback to full reload
    updatePreview();
  });

  // Refresh button
  document.getElementById('btn-refresh').addEventListener('click', updatePreview);

  // Undo / Redo
  document.getElementById('btn-undo').addEventListener('click', () => {
    if (undoStack.length < 2) return;
    redoStack.push(undoStack.pop());
    const prev = JSON.parse(undoStack[undoStack.length - 1]);
    applyConfig(prev);
  });

  document.getElementById('btn-redo').addEventListener('click', () => {
    if (!redoStack.length) return;
    const next = JSON.parse(redoStack.pop());
    undoStack.push(JSON.stringify(next));
    applyConfig(next);
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); document.getElementById('btn-undo').click(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); document.getElementById('btn-redo').click(); }
  });

  // Reset
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (!confirm('Reset all changes to defaults?')) return;
    const defs = getDefaults();
    applyConfig(defs);
    showToast('Reset to defaults');
  });

  // Export
  document.getElementById('btn-export').addEventListener('click', () => {
    const config = readConfigFromUI();
    const html = buildHTML(config);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'microplastic_blaster_edited.html';
    a.click();
    URL.revokeObjectURL(url);
    showToast('HTML file exported');
  });

  // Copy code
  document.getElementById('btn-copy-code').addEventListener('click', () => {
    const code = document.querySelector('#code-output code').textContent;
    navigator.clipboard.writeText(code).then(() => showToast('Copied to clipboard'));
  });

  // Initial preview
  pushUndo();
  updatePreview();
  document.getElementById('preview-dims').textContent = 'Desktop';
}

init();
