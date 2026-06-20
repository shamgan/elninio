/* ══════════════════════════════════════════
   מצב גלובלי
══════════════════════════════════════════ */
const STATE = {
  completed: new Set(),      // מספרי שלבים שהושלמו (1–9)
  // כוחות
  selectedPressure: null,
  placedWest: null,
  placedEast: null,
  coriolisOn: false,
  forcesSubStep: 1,          // 1|2|3
  q_s1_done: false,
  q_s2_done: false,
  windAnim: null,
  // ציר זמן
  tlSliderVal: 0,
  tlQuestionAnswered: false,
  // ENSO
  ensoInteracted: false,
  ensoQuestionAnswered: false,
  // טכנולוגיה
  buoysCollected: new Set(),
  // ישראל
  scenariosViewed: new Set(),
  isrQDone: false,
};

/* ══════════════════════════════════════════
   נתוני תחנות
══════════════════════════════════════════ */
const STATIONS = [
  { num:1, title:'לחץ אוויר',       icon:'🔵', group:'forces',   desc:'הכוח הראשון: הפרש לחצים יוצר רוח',          groupLabel:'פיזיקה',       groupColor:'#00B4D8' },
  { num:2, title:'כוח קוריוליס',    icon:'🌀', group:'forces',   desc:'סיבוב כדור הארץ מסיט את הרוח',              groupLabel:'פיזיקה',       groupColor:'#00B4D8' },
  { num:3, title:'רוחות הסחר',      icon:'🌬️', group:'forces',   desc:'התוצאה: רוחות קבועות ממזרח למערב',          groupLabel:'פיזיקה',       groupColor:'#00B4D8' },
  { num:4, title:'מצב רגיל',        icon:'⚖️', group:'timeline', desc:'מחזור ווקר — שיווי משקל אוקיינוסי',         groupLabel:'האוקיינוס',    groupColor:'#0277BD' },
  { num:5, title:'אל ניניו',        icon:'🔥', group:'timeline', desc:'ההיפוך: מים חמים נודדים מזרחה',             groupLabel:'האוקיינוס',    groupColor:'#0277BD' },
  { num:6, title:'מחזור ENSO',      icon:'🌊', group:'enso',     desc:'המטוטלת האקלימית — שלושה מצבים',            groupLabel:'ENSO',         groupColor:'#6A1B9A' },
  { num:7, title:'השפעות עולמיות',  icon:'🌍', group:'enso',     desc:'תגובת שרשרת ברחבי העולם',                   groupLabel:'ENSO',         groupColor:'#6A1B9A' },
  { num:8, title:'טכנולוגיה',       icon:'📡', group:'tech',     desc:'מצופים, לוויינים וחיזוי',                   groupLabel:'כלים',         groupColor:'#2E7D32' },
  { num:9, title:'ישראל',           icon:'🇮🇱', group:'israel',  desc:'ההשפעה העקיפה הלא-עקבית',                   groupLabel:'אצלנו',        groupColor:'#C62828' },
];

function stationScreen(num) {
  if (num <= 3) return 'forces';
  if (num <= 5) return 'timeline';
  if (num <= 7) return 'enso';
  if (num === 8) return 'tech';
  return 'israel';
}

function isUnlocked(num) {
  if (num <= 3) return true;
  if (num <= 5) return STATE.completed.has(3);
  if (num <= 7) return STATE.completed.has(5);
  if (num === 8) return STATE.completed.has(7);
  if (num === 9) return STATE.completed.has(8);
  return false;
}

/* ══════════════════════════════════════════
   ניווט מסכים
══════════════════════════════════════════ */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  window.scrollTo(0, 0);
}

function showDashboard() {
  renderDashboard();
  showScreen('dashboard');
}

function startMission() {
  createStars();
  showDashboard();
}

/* ══════════════════════════════════════════
   לוח מחוונים
══════════════════════════════════════════ */
function renderDashboard() {
  const done = STATE.completed.size;
  const pct  = Math.round(done / 9 * 100);
  document.getElementById('progress-text').textContent = `${done} מתוך 9 תחנות הופעלו`;
  document.getElementById('progress-pct').textContent  = `${pct}%`;
  document.getElementById('progress-fill').style.width = `${pct}%`;

  const grid = document.getElementById('stations-grid');
  grid.innerHTML = '';

  STATIONS.forEach(st => {
    const isDone      = STATE.completed.has(st.num);
    const unlocked    = isUnlocked(st.num);
    const isAvailable = unlocked && !isDone;

    const card = document.createElement('div');
    card.className = 'station-card' +
      (isDone      ? ' done'      : '') +
      (!unlocked   ? ' locked'    : '') +
      (isAvailable ? ' available' : '');

    card.innerHTML = `
      <div class="sc-group-chip" style="background:${st.groupColor}22;color:${st.groupColor};border:1px solid ${st.groupColor}44">${st.groupLabel}</div>
      <div class="sc-num">תחנה ${st.num}</div>
      <div class="sc-icon">${st.icon}</div>
      <div class="sc-title">${st.title}</div>
      <div class="sc-desc">${st.desc}</div>
      ${!unlocked ? '<div class="sc-lock">🔒</div>' : ''}
    `;

    if (unlocked) {
      card.onclick = () => goToStation(st.num);
    } else {
      card.onclick = () => shakeCard(card);
    }
    grid.appendChild(card);
  });

  // לחצן סיום אחרי כל 9 שלבים
  if (done === 9) {
    const finaleBtn = document.createElement('div');
    finaleBtn.style.cssText = 'grid-column:1/-1;text-align:center;padding-top:8px';
    finaleBtn.innerHTML = `<button class="btn-primary btn-large" onclick="showScreen('finale')">🎓 כתוב את דו"ח המומחה שלך →</button>`;
    grid.appendChild(finaleBtn);
  }
}

function shakeCard(card) {
  card.style.animation = 'shake .35s ease';
  setTimeout(() => { card.style.animation = ''; }, 400);
}

function goToStation(num) {
  const scr = stationScreen(num);
  initScreen(scr);
  showScreen(scr);
}

function initScreen(scr) {
  if (scr === 'forces')   initForces();
  if (scr === 'timeline') initTimeline();
  if (scr === 'enso')     initENSO();
  if (scr === 'tech')     initTech();
  if (scr === 'israel')   initIsrael();
}

/* ══════════════════════════════════════════
   פתיחה — כוכבים
══════════════════════════════════════════ */
function createStars() {
  const c = document.getElementById('stars-container');
  if (!c || c.children.length > 0) return;
  for (let i = 0; i < 120; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    s.style.cssText = `
      left:${Math.random()*100}%;top:${Math.random()*100}%;
      --dur:${2+Math.random()*4}s;--delay:${Math.random()*4}s;
      width:${1+Math.random()*2}px;height:${1+Math.random()*2}px;
    `;
    c.appendChild(s);
  }
}
createStars();

/* ══════════════════════════════════════════
   שלבים 1–3: מסך כוחות
══════════════════════════════════════════ */
function initForces() {
  // איפוס אם לא הושלם
  if (STATE.completed.has(3)) return;
  stopWindCanvas();
  goToForcesSubStep(STATE.forcesSubStep);
  updateForceBadges();
}

function updateForceBadges() {
  [1,2,3].forEach(n => {
    const el = document.getElementById('fbadge-' + n);
    if (!el) return;
    el.className = 'stage-badge' +
      (STATE.completed.has(n) ? ' done'   : '') +
      (n === STATE.forcesSubStep && !STATE.completed.has(n) ? ' active' : '');
  });
  const counter = document.getElementById('forces-step-counter');
  if (counter) counter.textContent = `שלב ${STATE.forcesSubStep} מתוך 3`;
}

function goToForcesSubStep(n) {
  STATE.forcesSubStep = n;
  document.querySelectorAll('.substep').forEach(el => { el.style.display = 'none'; });
  const target = document.getElementById('forces-s' + n);
  if (target) target.style.display = 'block';
  updateForceBadges();
}

/* ── תת-שלב 1: לחץ אוויר ── */
function selectPressureItem(type) {
  if (STATE.selectedPressure === type) {
    STATE.selectedPressure = null;
    document.getElementById('item-' + type).classList.remove('selected');
    clearDropZoneHighlights();
    return;
  }
  STATE.selectedPressure = type;
  document.querySelectorAll('.pressure-item').forEach(el => el.classList.remove('selected'));
  document.getElementById('item-' + type).classList.add('selected');
  // הדגש אזורי נחיתה
  highlightDropZones(type);
}

function highlightDropZones(selectedType) {
  ['west','east'].forEach(side => {
    const dz = document.getElementById('dz-' + side);
    if (!dz || dz.classList.contains('filled')) return;
    const expects = dz.dataset.expects;
    dz.classList.toggle('selected-target', expects === selectedType);
  });
}

function clearDropZoneHighlights() {
  document.querySelectorAll('.drop-zone').forEach(dz => dz.classList.remove('selected-target'));
}

function placePressureInZone(side) {
  if (!STATE.selectedPressure) return;
  const dz     = document.getElementById('dz-' + side);
  if (!dz || dz.classList.contains('filled')) return;
  const expects = dz.dataset.expects;

  if (STATE.selectedPressure === expects) {
    // נכון!
    dz.classList.add('filled');
    dz.classList.remove('selected-target');
    dz.innerHTML = `<div class="placed-badge ${expects}">${expects}</div>`;
    document.getElementById('item-' + expects).classList.add('placed');
    if (side === 'west') STATE.placedWest = expects;
    else                 STATE.placedEast = expects;
    STATE.selectedPressure = null;
    clearDropZoneHighlights();
    checkBothPressuresPlaced();
  } else {
    // שגוי
    dz.classList.add('wrong-shake');
    setTimeout(() => dz.classList.remove('wrong-shake'), 400);
  }
}

function checkBothPressuresPlaced() {
  if (STATE.placedWest === 'L' && STATE.placedEast === 'H') {
    startWindCanvas();
    setTimeout(() => {
      document.getElementById('q-s1').style.display = 'block';
    }, 600);
  }
}

/* אנימציית חלקיקי רוח */
function startWindCanvas() {
  const canvas = document.getElementById('wind-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const particles = [];
  for (let i = 0; i < 35; i++) {
    particles.push(makeParticle(W, H, true));
  }
  function makeParticle(W, H, randomX) {
    return {
      x:     randomX ? Math.random() * W : W,
      y:     H * (.15 + Math.random() * .7),
      speed: 1.2 + Math.random() * 2,
      size:  1.5 + Math.random() * 2,
      alpha: .4 + Math.random() * .6,
      tail:  10 + Math.random() * 20,
    };
  }
  stopWindCanvas();
  function frame() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x -= p.speed;
      if (p.x < -p.tail) Object.assign(p, makeParticle(W, H, false));
      const grad = ctx.createLinearGradient(p.x + p.tail, p.y, p.x, p.y);
      grad.addColorStop(0, `rgba(72,202,228,0)`);
      grad.addColorStop(1, `rgba(72,202,228,${p.alpha})`);
      ctx.beginPath();
      ctx.moveTo(p.x + p.tail, p.y);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = p.size;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * .7, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(72,202,228,${p.alpha})`;
      ctx.fill();
    });
    STATE.windAnim = requestAnimationFrame(frame);
  }
  frame();
}

function stopWindCanvas() {
  if (STATE.windAnim) { cancelAnimationFrame(STATE.windAnim); STATE.windAnim = null; }
  const canvas = document.getElementById('wind-canvas');
  if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
}

/* ── תת-שלב 2: קוריוליס ── */
function activateCoriolis() {
  if (STATE.coriolisOn) return;
  STATE.coriolisOn = true;
  document.getElementById('cor-straight').style.display   = 'none';
  document.getElementById('cor-deflected').style.display  = '';
  document.getElementById('cor-rotation').style.display   = '';
  document.getElementById('cor-result').style.display     = '';
  document.getElementById('btn-coriolis').disabled        = true;
  document.getElementById('btn-coriolis').textContent     = '✅ קוריוליס פעיל';
  setTimeout(() => {
    document.getElementById('q-s2').style.display = 'block';
  }, 700);
}

/* ── סיום כל שלבי כוחות ── */
function completeForces() {
  stopWindCanvas();
  [1,2,3].forEach(n => STATE.completed.add(n));
  STATE.forcesSubStep = 3;
  showDashboard();
}

/* קריאה מה-HTML: אחרי שאלה q-s1 עוברים לסאב-סטפ 2 */
function onForcesS1Done() {
  STATE.q_s1_done = true;
  goToForcesSubStep(2);
}
function onForcesS2Done() {
  STATE.q_s2_done = true;
  goToForcesSubStep(3);
}

/* ══════════════════════════════════════════
   שלבים 4–5: ציר הזמן
══════════════════════════════════════════ */
function initTimeline() {
  updateForceBadgesTL();
  applyTimelineState(STATE.tlSliderVal);
  document.getElementById('tl-slider').value = STATE.tlSliderVal;
  document.getElementById('btn-complete-tl').style.display = 'none';
  if (STATE.tlSliderVal >= 70) {
    document.getElementById('q-tl').style.display = 'block';
  }
  if (STATE.tlQuestionAnswered) {
    document.getElementById('btn-complete-tl').style.display = 'inline-block';
  }
}

function updateForceBadgesTL() {
  [4,5].forEach(n => {
    const el = document.getElementById('tbadge-' + n);
    if (!el) return;
    el.className = 'stage-badge' +
      (STATE.completed.has(n) ? ' done' : ' active');
  });
}

function handleTimelineSlider(val) {
  val = parseInt(val);
  STATE.tlSliderVal = val;
  document.getElementById('tl-slider-pct').textContent = `${val}% לאל ניניו`;
  applyTimelineState(val);
  if (val >= 70 && !STATE.tlQuestionAnswered) {
    document.getElementById('q-tl').style.display = 'block';
  }
}

function applyTimelineState(val) {
  const t = val / 100; // 0=normal, 1=elnino
  // כותרות
  const titleEl    = document.getElementById('tl-title');
  const taglineEl  = document.getElementById('tl-tagline');
  if (val < 40) {
    titleEl.textContent   = 'מצב רגיל — מחזור ווקר';
    taglineEl.textContent = 'האוקיינוס בשיווי משקל: מים חמים במערב, מים קרים ודגים במזרח';
  } else if (val < 70) {
    titleEl.textContent   = 'מעבר — הרוחות מתחילות להיחלש';
    taglineEl.textContent = 'מחזור ווקר מאט, המים החמים מתחילים לנדוד מזרחה...';
  } else {
    titleEl.textContent   = 'אל ניניו — ההיפוך הגדול';
    taglineEl.textContent = 'המים החמים הגיעו לפרו, הדגים נעלמו, הגשם נודד מזרחה';
  }

  // צבעי מים
  const wWest = document.getElementById('water-west');
  const wEast = document.getElementById('water-east');
  if (wWest) wWest.style.background = lerpColor('rgba(180,60,20,.35)', 'rgba(180,60,20,.15)', t);
  if (wEast) wEast.style.background = lerpColor('rgba(0,100,200,.35)', 'rgba(180,60,20,.40)', t);

  // טמפרטורות
  const twWest = Math.round(29 - t * 3);
  const twEast = Math.round(20 + t * 10);
  const tmpW = document.getElementById('temp-west');
  const tmpE = document.getElementById('temp-east');
  if (tmpW) tmpW.textContent = `~${twWest}°C`;
  if (tmpE) tmpE.textContent = `~${twEast}°C`;
  if (tmpE) tmpE.style.color = t > .5 ? '#FF8C69' : '#48CAE4';

  // ענן/שמש
  const cloudW = document.getElementById('cloud-west');
  const cloudE = document.getElementById('cloud-east');
  if (cloudW) cloudW.textContent = t < .5 ? '☁️ 🌧️' : '☀️';
  if (cloudE) cloudE.textContent = t < .5 ? '☀️'     : '☁️ 🌧️';

  // תיאורים
  const pdW = document.getElementById('pdesc-west');
  const pdE = document.getElementById('pdesc-east');
  if (pdW) pdW.textContent = t < .5 ? 'גשמים כבדים · עננים · לחות גבוהה'  : 'שמש · יבש · גשמים פחתו';
  if (pdE) pdE.textContent = t < .5 ? 'שמש · מים קרים · שפע דגים'          : 'גשמים · מים חמים · ללא דגים';

  // תוויות מים
  const wlW = document.getElementById('wlabel-west');
  const wlE = document.getElementById('wlabel-east');
  if (wlW) wlW.textContent = t < .5 ? 'מים חמים'  : 'מים מתקררים';
  if (wlE) wlE.textContent = t < .5 ? 'מים קרים'  : 'מים חמים!';

  // דגים
  const fishE = document.getElementById('fish-east');
  if (fishE) {
    if (t < .3)       fishE.textContent = '🐟 🐟 🐟';
    else if (t < .6)  fishE.textContent = '🐟 🐟';
    else if (t < .8)  fishE.textContent = '🐟';
    else              fishE.textContent = '';
  }

  // מחזור ווקר
  const walkerSvg = document.getElementById('walker-svg');
  const walkerLbl = document.getElementById('walker-label');
  if (walkerSvg) {
    const opacity = Math.max(0, 1 - t * 1.3);
    walkerSvg.style.opacity = opacity;
  }
  if (walkerLbl) {
    if (t < .3)       walkerLbl.textContent = 'פעיל';
    else if (t < .7)  walkerLbl.textContent = 'מאט...';
    else              walkerLbl.textContent  = 'עצר';
  }

  // רוחות
  const windFlow = document.getElementById('wind-flow-arrows');
  if (windFlow) {
    const wOpacity = Math.max(0, 1 - t * 1.4);
    windFlow.style.opacity = wOpacity;
  }

  // אם אל ניניו מלא — הפסק רוחות ויזואלית
  const windStrip = document.getElementById('wind-strip');
  if (windStrip) {
    const stripLabel = windStrip.querySelector('.wind-strip-label');
    if (stripLabel) {
      stripLabel.textContent = t > .7 ? '⚠ רוחות הסחר נחלשות' : '← רוחות הסחר';
      stripLabel.style.color = t > .7 ? '#FF8C69' : '';
    }
  }
}

function lerpColor(a, b, t) {
  // פשוט מחזיר צבע לפי t (0→a, 1→b) — כאן נשתמש ב-opacity trick
  return t < .5 ? a : b;
}

function completeTimeline() {
  [4,5].forEach(n => STATE.completed.add(n));
  showDashboard();
}

/* ══════════════════════════════════════════
   שלבים 6–7: ENSO
══════════════════════════════════════════ */
const WORLD_EFFECTS = {
  normal: {
    aus: { text: '⚖ גשמים ממוצעים',      cls: '' },
    sam: { text: '⚖ מזג אוויר רגיל',     cls: '' },
    ind: { text: '⚖ מונסון רגיל',         cls: '' },
    eaf: { text: '⚖ רגיל',               cls: '' },
    nam: { text: '⚖ חורף ממוצע',          cls: '' },
    isr: { text: '⚖ השפעה עקיפה ומורכבת', cls: '' },
  },
  elnino: {
    aus: { text: '🔥 בצורת קשה + סכנת שריפות', cls: 'warm-effect' },
    sam: { text: '🌊 שיטפונות · גשמים שוטפים', cls: 'warm-effect' },
    ind: { text: '🏜️ מונסון חלש — בצורת',       cls: 'warm-effect' },
    eaf: { text: '🌧️ גשמים מוגברים',            cls: 'warm-effect' },
    nam: { text: '🌧️ גשמים בדרום + קור קל',     cls: 'warm-effect' },
    isr: { text: '🔄 לא חד-משמעי (ראה שלב 9)',  cls: '' },
  },
  lanina: {
    aus: { text: '🌧️ גשמים מרובים — שיטפונות', cls: 'cold-effect' },
    sam: { text: '🏜️ בצורת בחופי פרו',         cls: 'cold-effect' },
    ind: { text: '💧 מונסון חזק — שיטפונות',    cls: 'cold-effect' },
    eaf: { text: '🌬️ תנאים יבשים יחסית',        cls: 'cold-effect' },
    nam: { text: '❄️ קור קיצוני בצפון-מזרח',    cls: 'cold-effect' },
    isr: { text: '🔄 לא חד-משמעי (ראה שלב 9)',  cls: '' },
  },
};

function initENSO() {
  updateENSOBadges();
  updatePendulum(0);
  document.getElementById('wind-strength').value = 0;
  if (STATE.ensoQuestionAnswered) {
    document.getElementById('btn-complete-enso').style.display = 'inline-block';
  }
}

function updateENSOBadges() {
  [6,7].forEach(n => {
    const el = document.getElementById('ebadge-' + n);
    if (!el) return;
    el.className = 'stage-badge' + (STATE.completed.has(n) ? ' done' : ' active');
  });
}

function updatePendulum(rawVal) {
  const val = parseFloat(rawVal);
  STATE.ensoInteracted = true;

  // חישוב זווית
  const angle = val * 30; // -60..+60 degrees
  const rad   = angle * Math.PI / 180;
  const pivX  = 150, pivY = 28, len = 197;
  const ballX = pivX + len * Math.sin(rad);
  const ballY = pivY + len * Math.cos(rad);

  const rod  = document.getElementById('pend-rod');
  const ball = document.getElementById('pend-ball');
  const emoj = document.getElementById('pend-emoji');
  if (!rod || !ball) return;

  rod.setAttribute('x2', ballX.toFixed(1));
  rod.setAttribute('y2', ballY.toFixed(1));
  ball.setAttribute('cx', ballX.toFixed(1));
  ball.setAttribute('cy', ballY.toFixed(1));
  if (emoj) { emoj.setAttribute('x', ballX.toFixed(1)); emoj.setAttribute('y', (ballY+6).toFixed(1)); }

  let mode = 'normal';
  if (val < -.5) mode = 'lanina';
  else if (val > .5) mode = 'elnino';

  // צבע כדור
  const fillMap = { lanina:'url(#ball-grad-cold)', normal:'url(#ball-grad-neutral)', elnino:'url(#ball-grad-warm)' };
  ball.setAttribute('fill', fillMap[mode]);
  if (emoj) emoj.textContent = { lanina:'❄', normal:'⚖', elnino:'🔥' }[mode];

  // תצוגת מצב
  const stateDisp = document.getElementById('enso-state-disp');
  if (stateDisp) {
    const labels = { lanina:'<strong style="color:#29B6F6">לה ניניה ❄</strong>', normal:'<strong>רגיל ⚖</strong>', elnino:'<strong style="color:#FF6B35">אל ניניו 🔥</strong>' };
    stateDisp.innerHTML = 'מצב: ' + labels[mode];
  }

  // סימון תוויות פעילות
  ['lanina','normal','elnino'].forEach(m => {
    const lbl = document.getElementById('psl-' + m);
    if (lbl) lbl.classList.toggle('active-state', m === mode);
  });

  // עדכון השפעות עולמיות
  updateWorldEffects(mode);

  // סופר אל ניניו
  const superNote = document.getElementById('super-note');
  if (superNote) superNote.style.display = (val > 1.7) ? 'block' : 'none';

  // שאלה אחרי אינטרקציה
  if (Math.abs(val) > .8) {
    const qEl = document.getElementById('q-enso');
    if (qEl && !STATE.ensoQuestionAnswered) qEl.style.display = 'block';
  }
}

function updateWorldEffects(mode) {
  const data = WORLD_EFFECTS[mode];
  ['aus','sam','ind','eaf','nam','isr'].forEach(r => {
    const el  = document.getElementById('eff-' + r);
    const sel = document.getElementById('eff-' + r + '-s');
    if (!el || !sel) return;
    el.className  = 'effect-card ' + data[r].cls;
    sel.textContent = data[r].text;
  });
}

function completeENSO() {
  [6,7].forEach(n => STATE.completed.add(n));
  showDashboard();
}

/* ══════════════════════════════════════════
   שלב 8: טכנולוגיה
══════════════════════════════════════════ */
const BUOY_DATA = {
  1: {
    name: 'TAO‑W1 (מערב)',
    lon: '165°מזרח',
    rows: [
      { label:'טמפרטורת פני ים', value:'29.4°C (+1.2°)' },
      { label:'עומק תרמוקליין',  value:'140 מטר' },
      { label:'מהירות רוח',      value:'4.8 מ"ש ← (חלשה)' },
      { label:'לחות יחסית',      value:'88%' },
    ],
    alert: '⚠ ירידה בעוצמת רוחות הסחר — 18% מתחת לנורמה',
  },
  2: {
    name: 'TAO‑C1 (מרכז-מערב)',
    lon: '170°מערב',
    rows: [
      { label:'טמפרטורת פני ים', value:'28.1°C (+1.8°)' },
      { label:'עומק תרמוקליין',  value:'110 מטר' },
      { label:'מהירות רוח',      value:'5.2 מ"ש ← (ממוצע)' },
      { label:'גובה פני הים',    value:'+8 ס"מ מהנורמה' },
    ],
    alert: '📈 חריגה חיובית בגובה פני הים — מצביע על כניסת מים חמים',
  },
  3: {
    name: 'TAO‑C2 (מרכז-מזרח)',
    lon: '140°מערב',
    rows: [
      { label:'טמפרטורת פני ים', value:'26.7°C (+2.4°)' },
      { label:'עומק תרמוקליין',  value:'80 מטר (רדוד!)' },
      { label:'מהירות רוח',      value:'3.9 מ"ש ← (חלשה)' },
      { label:'גובה פני הים',    value:'+14 ס"מ מהנורמה' },
    ],
    alert: '🔴 חריגת טמפרטורה חמורה — +2.4°C! אזור Niño-3.4 במצב אל ניניו',
  },
  4: {
    name: 'TAO‑E1 (מזרח — פרו)',
    lon: '110°מערב',
    rows: [
      { label:'טמפרטורת פני ים', value:'24.3°C (+3.1°)' },
      { label:'עליית מים קרים',  value:'חלשה — Upwelling מדוכא' },
      { label:'מהירות רוח',      value:'3.1 מ"ש ← (חלשה מאוד)' },
      { label:'ריכוז פלנקטון',   value:'נמוך מהנורמה ב-40%' },
    ],
    alert: '🐟 Upwelling מדוכא — הסבר לעלמות הדגים בחופי פרו',
  },
};

function initTech() {
  updateBuoyCount();
  const dp = document.getElementById('data-rows');
  if (dp) {
    if (STATE.buoysCollected.size === 0) {
      dp.innerHTML = '<p class="data-placeholder">לחץ על מצוף באוקיינוס לאיסוף נתונים...</p>';
    } else {
      renderDataRows();
    }
  }
  if (STATE.buoysCollected.size >= 4) {
    document.getElementById('tech-analysis').style.display = 'block';
    document.getElementById('btn-complete-tech').style.display = 'inline-block';
  }
  // עדכן מצופים שנאספו
  STATE.buoysCollected.forEach(id => markBuoyCollected(id));
}

function updateBuoyCount() {
  const el = document.getElementById('buoy-count');
  if (el) el.textContent = STATE.buoysCollected.size;
}

function collectBuoy(id) {
  if (STATE.buoysCollected.has(id)) return;
  STATE.buoysCollected.add(id);
  markBuoyCollected(id);
  updateBuoyCount();
  showBuoyPopup(id);
  renderDataRows();
  if (STATE.buoysCollected.size >= 4) {
    setTimeout(() => {
      closeBuoyPopup();
      document.getElementById('tech-analysis').style.display = 'block';
      document.getElementById('btn-complete-tech').style.display = 'inline-block';
    }, 1400);
  }
}

function markBuoyCollected(id) {
  const el = document.getElementById('buoy-' + id);
  if (el) el.classList.add('collected');
}

function showBuoyPopup(id) {
  const data   = BUOY_DATA[id];
  const popup  = document.getElementById('buoy-popup');
  const title  = document.getElementById('popup-buoy-name');
  const content= document.getElementById('popup-data-content');
  if (!popup || !data) return;
  title.textContent = data.name;
  let html = '';
  data.rows.forEach(r => {
    html += `<div class="popup-data-row"><span class="pd-label">${r.label}</span><span class="pd-value">${r.value}</span></div>`;
  });
  html += `<div style="margin-top:8px;font-size:.8rem;color:#FF8C69;background:rgba(255,107,53,.1);padding:6px 8px;border-radius:6px;">${data.alert}</div>`;
  content.innerHTML = html;
  // מיקום ליד המצוף
  const buoyEl = document.getElementById('buoy-' + id);
  const map    = document.getElementById('tech-map');
  if (buoyEl && map) {
    const bRect = buoyEl.getBoundingClientRect();
    const mRect = map.getBoundingClientRect();
    const relLeft = bRect.left - mRect.left;
    const relTop  = bRect.top  - mRect.top;
    popup.style.left = Math.min(relLeft, mRect.width - 260) + 'px';
    popup.style.top  = Math.max(10, relTop - 160) + 'px';
    popup.style.transform = 'none';
  }
  popup.style.display = 'block';
}

function closeBuoyPopup() {
  const p = document.getElementById('buoy-popup');
  if (p) p.style.display = 'none';
}

function renderDataRows() {
  const dp = document.getElementById('data-rows');
  if (!dp) return;
  let html = '';
  STATE.buoysCollected.forEach(id => {
    const d = BUOY_DATA[id];
    const mainRow = d.rows[0];
    html += `<div class="data-row">
      <span class="data-buoy-name">${d.name.split('(')[0]}</span>
      <span>${mainRow.label}: <strong>${mainRow.value}</strong></span>
    </div>`;
  });
  dp.innerHTML = html;
}

function completeTech() {
  STATE.completed.add(8);
  showDashboard();
}

/* ══════════════════════════════════════════
   שלב 9: ישראל
══════════════════════════════════════════ */
const SCENARIOS = {
  '1997': {
    title:    'אל ניניו 1997–98',
    strength: 'סופר אל ניניו — החריג בהיסטוריה',
    pacific:  '+2.3°C מעל הממוצע באיזור 3.4',
    result:   '🌧️ חורף גשום יחסית בצפון, מעורב בדרום',
    pct:      '115% מהממוצע הרב-שנתי',
    color:    '#2196F3',
    note:     'ישראל חוותה חורף גשום מעל הממוצע — אך ייתכן שהיה כך גם ללא אל ניניו, בשל מערכות לחץ מאירופה.',
  },
  '2015': {
    title:    'אל ניניו 2015–16',
    strength: 'אל ניניו חזק מאוד',
    pacific:  '+2.2°C מעל הממוצע באיזור 3.4',
    result:   '☀️ חורף יבש במיוחד',
    pct:      '72% מהממוצע הרב-שנתי',
    color:    '#FF6B35',
    note:     'למרות אל ניניו חזק מאוד — ישראל חוותה חורף יבש. ההיפך ממה שציפו! הסיבה: מערכות הלחץ מהאטלנטי שלטו.',
  },
  '2009': {
    title:    'אל ניניו 2009–10',
    strength: 'אל ניניו מתון',
    pacific:  '+1.0°C מעל הממוצע באיזור 3.4',
    result:   '⚖️ חורף קרוב לממוצע',
    pct:      '98% מהממוצע הרב-שנתי',
    color:    '#4CAF50',
    note:     'אל ניניו מתון — כמעט ללא השפעה ניכרת על ישראל. החורף היה רגיל לחלוטין.',
  },
};

function initIsrael() {
  const ib = document.getElementById('ibadge-9');
  if (ib) ib.className = 'stage-badge' + (STATE.completed.has(9) ? ' done' : ' active');
}

function showScenario(year) {
  STATE.scenariosViewed.add(year);
  const sc = SCENARIOS[year];
  if (!sc) return;

  // הדגש כפתור פעיל
  ['1997','2015','2009'].forEach(y => {
    const btn = document.getElementById('sc-' + y);
    if (btn) btn.classList.toggle('active', y === year);
  });

  const disp = document.getElementById('scenario-display');
  disp.style.display = 'block';
  disp.innerHTML = `
    <h3 style="color:${sc.color};margin-bottom:14px">${sc.title}</h3>
    <div class="sc-grid">
      <div class="sc-cell">
        <div class="sc-cell-label">עוצמת אל ניניו</div>
        <div class="sc-cell-value">${sc.strength}</div>
      </div>
      <div class="sc-cell">
        <div class="sc-cell-label">חריגה בפסיפיק</div>
        <div class="sc-cell-value">${sc.pacific}</div>
      </div>
      <div class="sc-cell">
        <div class="sc-cell-label">תוצאה בישראל</div>
        <div class="sc-cell-value" style="font-size:1.1rem">${sc.result}</div>
      </div>
      <div class="sc-cell">
        <div class="sc-cell-label">כמות גשם (נורמה)</div>
        <div class="sc-cell-value">${sc.pct}</div>
      </div>
      <div class="sc-note">${sc.note}</div>
    </div>
  `;

  if (STATE.scenariosViewed.size >= 2) {
    document.getElementById('israel-key-msg').style.display = 'block';
    document.getElementById('q-isr').style.display = 'block';
  }
}

function completeIsrael() {
  STATE.completed.add(9);
  showDashboard();
}

/* ══════════════════════════════════════════
   מנגנון שאלות
══════════════════════════════════════════ */
function answerMC(btn, qId, nextAction) {
  const isOk = btn.dataset.ok === 'true';
  const opts  = btn.closest('.mc-opts');
  const fb    = document.getElementById('fb-' + qId);
  if (!opts) return;

  // נעל כל האפשרויות
  opts.querySelectorAll('.mc-opt').forEach(b => {
    b.disabled = true;
    b.classList.remove('correct','wrong');
    if (b.dataset.ok === 'true') b.classList.add('correct');
  });
  if (!isOk) btn.classList.add('wrong');

  if (fb) {
    fb.style.display = 'block';
    if (isOk) {
      fb.className = 'q-feedback fb-ok';
      fb.textContent = '✅ נכון! ' + getFeedbackText(qId, true);
    } else {
      fb.className = 'q-feedback fb-err';
      fb.textContent = '❌ לא בדיוק. ' + getFeedbackText(qId, false);
    }
  }

  if (isOk && nextAction) {
    setTimeout(() => executeNextAction(nextAction), 900);
  }
}

function getFeedbackText(qId, isOk) {
  const texts = {
    'q-s1': {
      ok:  'הפרש לחצים הוא הדלק שמניע את כל הרוחות בעולם.',
      err: 'הפרש לחצים (ולא טמפרטורה או לחות לבדן) הוא הגורם הישיר לרוח.',
    },
    'q-s2': {
      ok:  'בחצי הצפוני — ימינה; בדרומי — שמאלה. לכן סופות מסתובבות בכיוונים הפוכים!',
      err: 'כוח קוריוליס מסיט לכיוונים שונים בין שני חצאי כדור הארץ.',
    },
    'q-isr': {
      ok:  'בדיוק! מערכות לחץ מהאטלנטי ומאירופה הן הגורמים העיקריים לאקלימנו.',
      err: 'הגורם העיקרי הוא ריבוי השפעות: אטלנטי, אירופה ואל ניניו — לא ניתן לייחד גורם יחיד.',
    },
  };
  const t = texts[qId];
  return t ? (isOk ? t.ok : t.err) : '';
}

function executeNextAction(action) {
  if (action === 'forces-s1-done') onForcesS1Done();
  if (action === 'forces-s2-done') onForcesS2Done();
  if (action === 'isr-done') {
    STATE.isrQDone = true;
    document.getElementById('btn-complete-isr').style.display = 'inline-block';
  }
}

/* שאלה פתוחה */
function submitOpen(type) {
  const ansEl  = document.getElementById('ans-' + type);
  const expEl  = document.getElementById('exp-' + type);
  if (!ansEl || !expEl) return;
  const val = ansEl.value.trim();
  if (!val) { ansEl.style.border = '1px solid #EF476F'; return; }
  ansEl.style.border = '';
  ansEl.disabled = true;
  expEl.style.display = 'block';

  if (type === 'tl') {
    STATE.tlQuestionAnswered = true;
    document.getElementById('btn-complete-tl').style.display = 'inline-block';
  }
  if (type === 'enso') {
    STATE.ensoQuestionAnswered = true;
    document.getElementById('btn-complete-enso').style.display = 'inline-block';
  }
}

/* ══════════════════════════════════════════
   מסך סיום
══════════════════════════════════════════ */
function submitReport() {
  const ta = document.getElementById('expert-report');
  if (!ta || !ta.value.trim()) {
    ta.style.border = '2px solid #EF476F';
    return;
  }
  ta.style.border = '';
  ta.disabled = true;
  document.querySelector('.expert-report-section .btn-primary').style.display = 'none';
  document.getElementById('report-done').style.display = 'block';
}

/* ══════════════════════════════════════════
   מילון מושגים
══════════════════════════════════════════ */
function openGlossary() {
  document.getElementById('glossary-modal').style.display = 'flex';
}

function closeGlossary(e) {
  if (!e || e.target === document.getElementById('glossary-modal') || !e.target.closest) {
    document.getElementById('glossary-modal').style.display = 'none';
  }
}

/* ══════════════════════════════════════════
   אתחול
══════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeGlossary();
});
