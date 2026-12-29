(function () {

// Week keys are "<KW>-<Jahr>" for any block that crosses a year boundary
// (Block 5 onward), so KW1-KW3 2027 can never collide with a future
// block's own KW1-KW3. Older blocks kept plain "42".."48" keys since they
// never needed the disambiguation - those are left untouched on purpose.
// Display/ordering always follows this array's order, not a numeric sort,
// so a block that wraps the year (...53, 1, 2, 3) still shows correctly.
const WEEKS = ['49-2026', '50-2026', '51-2026', '52-2026', '53-2026', '1-2027', '2-2027', '3-2027'];
const WEEK_TYPE = {
  '49-2026': 'Volumen', '50-2026': 'Intensität', '51-2026': 'Volumen', '52-2026': 'Maximum',
  '53-2026': 'Volumen', '1-2027': 'Intensität', '2-2027': 'Volumen', '3-2027': 'Deload'
};
const WEEK_COLOR = {
  'Deload': 'var(--accent-deload)',
  'Volumen': 'var(--accent-v)',
  'Intensität': 'var(--accent-i)',
  'Maximum': 'var(--accent-m)'
};

function weekNumOf(weekKey) { return String(weekKey).split('-')[0]; }
function weekYearOf(weekKey) {
  const parts = String(weekKey).split('-');
  return parts.length > 1 ? parts[1] : null;
}
function weekLabelOf(weekKey) {
  const year = weekYearOf(weekKey);
  return year ? `KW${weekNumOf(weekKey)} (${year})` : `KW${weekNumOf(weekKey)}`;
}

// weeks: { '49-2026': [vorgabe, ergebnis?, doneOverride?], ... }
// doneOverride lets a week be seeded as "done" without an Ergebnis text
// (i.e. the exercise was simply checked off, matching the Vorgabe exactly -
// shows green, not the pink "deviation" styling an Ergebnis text triggers).
// Without it, done defaults to whether an Ergebnis was given.
// extra: { hint?: string (fixed hint shown every week), weekHints?: {week: string} }
function ex(key, name, scheme, weeks, extra) {
  const w = {};
  Object.keys(weeks).forEach(week => {
    const [vorgabe, ergebnis, doneOverride] = weeks[week];
    const erg = ergebnis || '';
    w[week] = { vorgabe, ergebnis: erg, doneDefault: doneOverride !== undefined ? doneOverride : !!erg };
  });
  return {
    key, name, scheme, weeks: w,
    hint: (extra && extra.hint) || '',
    weekHints: (extra && extra.weekHints) || {}
  };
}

// Default notes to restore alongside the Ergebnis defaults (see
// seedDefaults). Empty for a freshly started block - nothing trained yet.
const NOTES_DEFAULTS = {
  B: { '49-2026': 'Klimmzüge (assistiert) – Referenz: 35 kg Unterstützung × 10.' },
  C: {
    44: 'Wadenheben ab KW44 stehend statt sitzend.',
    '1-2027': 'Beintag spätestens Samstag – Follow-up Mo 11.1.'
  }
};

// Block 5 (KW49/2026 - KW3/2027). Exercises dropped from this block
// (Frontheben, KH Kickbacks, Preacher Curl, KH Rudern einarmig, the old
// Reverse Flys (KH), Nacken KH, Crunches (Kabel), Beinheben) simply no
// longer appear here - their historical weeks/results stay untouched in
// IndexedDB, just no longer shown, same as every earlier block swap.
const DAYS = [
  {
    id: 'A', label: 'Push', cardio: true,
    exercises: [
      ex('bankdruecken-lh', 'Bankdrücken (LH)', '4×10/6/10/5/8/6/8', {
        '49-2026': ['67,5×10'], '50-2026': ['77,5×6'], '51-2026': ['70×10'], '52-2026': ['85×5'],
        '53-2026': ['72,5×8'], '1-2027': ['82,5×6'], '2-2027': ['72,5×8'], '3-2027': ['47,5×8']
      }, { weekHints: { '52-2026': 'Mit Spotter' } }),
      ex('trizeps-overhead-extension-kh', 'Trizeps Pushdown Kabel', '3×12', {
        '49-2026': ['27,5×12'], '50-2026': ['30×12'], '51-2026': ['27,5×12'], '52-2026': ['32,5×12'],
        '53-2026': ['30×12'], '1-2027': ['32,5×12'], '2-2027': ['30×12'], '3-2027': ['17,5×12']
      }),
      ex('schraegbank-kh', 'Schrägbank (KH)', '3×10/6/10/5/8/6/8', {
        '49-2026': ['26×10'], '50-2026': ['28×6'], '51-2026': ['26×10'], '52-2026': ['34×5'],
        '53-2026': ['28×8'], '1-2027': ['32×6'], '2-2027': ['28×8'], '3-2027': ['18×8']
      }),
      ex('seitheben-kh', 'Seitheben (KH)', '2×12', {
        '49-2026': ['10×12'], '50-2026': ['12×12'], '51-2026': ['10×12'], '52-2026': ['12×12'],
        '53-2026': ['10×12'], '1-2027': ['12×12'], '2-2027': ['10×12'], '3-2027': ['6×12']
      }),
      ex('kh-schulterdruecken', 'KH Schulterdrücken', '4×10/6/10/5/8/6/8', {
        '49-2026': ['20×10'], '50-2026': ['26×6'], '51-2026': ['22×10'], '52-2026': ['30×5'],
        '53-2026': ['26×8'], '1-2027': ['28×6'], '2-2027': ['26×8'], '3-2027': ['16×8']
      }),
      ex('kh-flys', 'KH Flys', '3×10', {
        '49-2026': ['12×12'], '50-2026': ['14×12'], '51-2026': ['12×12'], '52-2026': ['14×12'],
        '53-2026': ['12×10'], '1-2027': ['14×10'], '2-2027': ['12×10'], '3-2027': ['8×12']
      }),
      ex('dips', 'Dips', '3×10/6/10/5/8/6/8', {
        '49-2026': ['KG×10'], '50-2026': ['−5kg×6'], '51-2026': ['−10kg×10'], '52-2026': ['KG×5'],
        '53-2026': ['+5kg×8'], '1-2027': ['+17,5kg×6'], '2-2027': ['+5kg×8'], '3-2027': ['−15kg×6']
      }, { hint: 'Minus = Unterstützung an der Maschine' }),
      ex('trizeps-overhead-kabel', 'Trizeps Overhead Kabel', '3×12', {
        '49-2026': ['20×12'], '50-2026': ['25×12'], '51-2026': ['25×12'], '52-2026': ['27,5×12'],
        '53-2026': ['25×12'], '1-2027': ['30×12'], '2-2027': ['27,5×12'], '3-2027': ['15×12']
      })
    ]
  },
  {
    id: 'B', label: 'Pull', cardio: true,
    exercises: [
      ex('kreuzheben', 'Kreuzheben (LH)', '4×10/6/10/5/8/6/8', {
        '49-2026': ['85×10'], '50-2026': ['92,5×6'], '51-2026': ['87,5×10'], '52-2026': ['105×5'],
        '53-2026': ['90×8'], '1-2027': ['100×6'], '2-2027': ['90×8'], '3-2027': ['55×8']
      }, { hint: 'Straps nur bei schweren Sätzen in Intensitäts- und Maximumwochen' }),
      ex('bizeps-curl-sz', 'Bizeps Curl (SZ)', '3×10/6/10/5/8/6/8', {
        '49-2026': ['50×10'], '50-2026': ['62,5×6'], '51-2026': ['52,5×10'], '52-2026': ['72,5×5'],
        '53-2026': ['62,5×8'], '1-2027': ['70×6'], '2-2027': ['62,5×8'], '3-2027': ['32,5×8']
      }),
      // Only trained through KW49 - the plan moves on to Negative Klimmzüge
      // from KW50. KW49 stays exactly as recorded; no later weeks defined,
      // so its card simply stops appearing from KW50 onward.
      ex('klimmzuege-assistiert', 'Klimmzüge (assistiert)', '3×10/6/10/5/10/6/10', {
        '49-2026': ['Test → X×10']
      }, { hint: 'X = Unterstützung in kg aus KW49, wird danach nachgetragen. Intensität/Maximum: nach letztem Satz 2–3 Negative (4–5 Sek ablassen).' }),
      ex('latzug-weit', 'Latzug (weit)', '4×10/6/10/5/8/6/8', {
        '49-2026': ['65×10'], '50-2026': ['77,5×6'], '51-2026': ['70×10'], '52-2026': ['85×5'],
        '53-2026': ['70×8'], '1-2027': ['82,5×6'], '2-2027': ['70×8'], '3-2027': ['47,5×8']
      }, { hint: 'Straps nur bei schweren Sätzen in Intensitäts- und Maximumwochen' }),
      ex('hammer-curl', 'Hammer Curl (KH, Fat Grips)', '3×12', {
        '49-2026': ['12×12'], '50-2026': ['14×12'], '51-2026': ['12×12'], '52-2026': ['14×12'],
        '53-2026': ['12×12'], '1-2027': ['14×12'], '2-2027': ['12×12'], '3-2027': ['8×12']
      }, { hint: 'Mit Fat Grips' }),
      ex('kabelrudern-sitzend', 'Kabelrudern sitzend', '3×10/6/10/5/8/6/8', {
        '49-2026': ['55×10'], '50-2026': ['65×6'], '51-2026': ['57,5×10'], '52-2026': ['72,5×5'],
        '53-2026': ['67,5×8'], '1-2027': ['80×6'], '2-2027': ['67,5×8'], '3-2027': ['40×8']
      }, { hint: 'Fat Grips optional nur in Volumenwochen, dann −10–15 % Gewicht' }),
      ex('reverse-flys-kabel', 'Reverse Flys Kabel', '2×12', {
        '49-2026': ['5×12'], '50-2026': ['12,5×12'], '51-2026': ['10×12'], '52-2026': ['15×12'],
        '53-2026': ['12,5×12'], '1-2027': ['15×12'], '2-2027': ['12,5×12'], '3-2027': ['7,5×12']
      }),
      // New from KW50, continuing where Klimmzüge (assistiert) left off -
      // no KW49 entry since it wasn't part of the plan yet.
      ex('negative-klimmzuege', 'Negative Klimmzüge', '3 Sätze (negativ)', {
        '50-2026': ['3×4'], '51-2026': ['3×3'], '52-2026': ['1 Versuch ohne Hilfe + 3×3'],
        '53-2026': ['3×4'], '1-2027': ['3×5'], '2-2027': ['3×5'], '3-2027': ['2×2']
      }, { hint: 'Erster Satz: 1–2 ganze Klimmzüge ohne Hilfe, dann Negative. Hochspringen/Hocker, 4–5 Sek kontrolliert ablassen.' }),
      ex('farmers-carry-kh', "Farmer's Carry (KH)", '3 Sätze auf Zeit', {
        '49-2026': ['2×24kg 40s'], '50-2026': ['2×30kg 30s'], '51-2026': ['2×26kg 40s'], '52-2026': ['2×34kg 30s'],
        '53-2026': ['2×28kg 40s'], '1-2027': ['2×34kg 30s'], '2-2027': ['2×30kg 40s'], '3-2027': ['2×20kg 30s']
      })
    ]
  },
  {
    id: 'C', label: 'Beine + Core', cardio: true,
    exercises: [
      ex('kniebeugen-lh', 'Kniebeugen (LH)', '4×10/6/10/5/8/6/8', {
        '49-2026': ['67,5×10'], '50-2026': ['77,5×6'], '51-2026': ['72,5×10'], '52-2026': ['85×5'],
        '53-2026': ['72,5×8'], '1-2027': ['82,5×6'], '2-2027': ['72,5×8'], '3-2027': ['45×8']
      }),
      ex('hip-thrust-lh', 'Hip Thrust (LH)', '3×10/6/10/5/8/6/8', {
        '49-2026': ['67,5×10'], '50-2026': ['75×6'], '51-2026': ['70×10'], '52-2026': ['82,5×5'],
        '53-2026': ['77,5×8'], '1-2027': ['87,5×6'], '2-2027': ['77,5×8'], '3-2027': ['45×8']
      }),
      ex('rum-kreuzheben-lh', 'Rum. Kreuzheben (LH)', '3×10/6/10/5/8/6/8', {
        '49-2026': ['65×10'], '50-2026': ['77,5×6'], '51-2026': ['70×10'], '52-2026': ['87,5×5'],
        '53-2026': ['80×8'], '1-2027': ['87,5×6'], '2-2027': ['80×8'], '3-2027': ['45×8']
      }),
      ex('pallof-press-kabel', 'Pallof Press (Kabel)', '3×12/Seite', {
        '49-2026': ['10×12'], '50-2026': ['17,5×12'], '51-2026': ['15×12'], '52-2026': ['20×12'],
        '53-2026': ['17,5×12'], '1-2027': ['22,5×12'], '2-2027': ['20×12'], '3-2027': ['10×12']
      }),
      ex('ausfallschritte', 'Bulgarian Split Squats', '3×10/Seite', {
        '49-2026': ['10×10'], '50-2026': ['12×10'], '51-2026': ['10×10'], '52-2026': ['12×10'],
        '53-2026': ['12×10'], '1-2027': ['14×8'], '2-2027': ['12×10'], '3-2027': ['6×10']
      }),
      ex('beinbeuger', 'Beinbeuger sitzend', '3×10/6/10/5/8/6/8', {
        '49-2026': ['40×10'], '50-2026': ['40×6'], '51-2026': ['37,5×10'], '52-2026': ['47,5×5'],
        '53-2026': ['45×8'], '1-2027': ['52,5×6'], '2-2027': ['45×8'], '3-2027': ['25×8']
      }),
      ex('wadenheben', 'Wadenheben (stehend)', '3×15', {
        '49-2026': ['45×15'], '50-2026': ['50×15'], '51-2026': ['47,5×15'], '52-2026': ['55×15'],
        '53-2026': ['50×15'], '1-2027': ['55×15'], '2-2027': ['52,5×15'], '3-2027': ['30×15']
      }),
      ex('bauchmuskel-maschine', 'Bauchmuskel Maschine', '3×15', {
        '49-2026': ['40×15'], '50-2026': ['45×15'], '51-2026': ['42,5×15'], '52-2026': ['50×15'],
        '53-2026': ['45×15'], '1-2027': ['52,5×15'], '2-2027': ['47,5×15'], '3-2027': ['25×15']
      })
    ]
  }
];

// Exercise keys in the order they used to be stored (index-based) before
// storage switched to key-based lookup. Used once to migrate any
// previously saved state so it keeps pointing at the right exercise
// after an exercise list gets reordered or an exercise is removed.
const LEGACY_KEY_ORDER = {
  A: ['bankdruecken-lh', 'schraegbank-kh', 'dips', 'trizeps-pushdown', 'kh-flys', 'plank', 'beinheben'],
  B: ['kreuzheben', 'latzug-weit', 'bizeps-curl-sz', 'kabelrow', 'hammer-curl', 'reverse-flys', 'crunches-kabel'],
  C: ['beinpresse', 'schulterdruecken-lh', 'beinbeuger', 'frontheben-kh', 'ausfallschritte', 'seitheben-kh', 'wadenheben', 'nacken-kh', 'russian-twist']
};

function migrateLegacyIndexState(raw) {
  const migrated = { A: {}, B: {}, C: {} };
  Object.keys(raw || {}).forEach(dayId => {
    const legacyOrder = LEGACY_KEY_ORDER[dayId];
    const weeks = raw[dayId] || {};
    migrated[dayId] = {};
    Object.keys(weeks).forEach(w => {
      const weekData = weeks[w] || {};
      migrated[dayId][w] = {};
      Object.keys(weekData).forEach(k => {
        const isLegacyIndex = /^\d+$/.test(k) && legacyOrder && legacyOrder[k] !== undefined;
        const targetKey = isLegacyIndex ? legacyOrder[k] : k;
        migrated[dayId][w][targetKey] = weekData[k];
      });
    });
  });
  return migrated;
}

// ---- state ----
let state = { A: {}, B: {}, C: {} }; // state[day][week][exerciseKey] = {ergebnis, done}
let activeDay = 'A';
let activeWeek = '49-2026';
let saveTimeout = null;
// Custom exercise order per day, chosen by the user (array of exercise
// keys). null means "use the built-in order from DAYS". Stored separately
// from `state` since it isn't week-specific.
let exerciseOrder = { A: null, B: null, C: null };

function seedDefaults() {
  DAYS.forEach(day => {
    WEEKS.forEach(w => {
      if (!state[day.id][w]) state[day.id][w] = {};
      day.exercises.forEach(exo => {
        const wk = exo.weeks[w];
        // An exercise that only entered or left the plan mid-block (e.g.
        // "Negative Klimmzüge" starting KW50, or "Klimmzüge (assistiert)"
        // ending after KW49) has no weeks[w] entry outside its active
        // range - nothing to seed, and render() skips its card for w too.
        if (!wk) return;
        const existing = state[day.id][w][exo.key];
        const orig = wk.ergebnis;
        const origDone = wk.doneDefault;
        // Adopt the built-in default not just when nothing is stored yet,
        // but also when a blank/untouched placeholder is sitting there
        // (e.g. after a data reset) and a real recorded default exists in
        // code - that placeholder isn't something the user deliberately
        // entered, so it's safe to fill in.
        const isBlankPlaceholder = existing && !existing.ergebnis && !existing.done;
        if (!existing || (isBlankPlaceholder && (orig || origDone))) {
          state[day.id][w][exo.key] = { ergebnis: orig, done: origDone };
        }
      });
      if (state[day.id][w].__notes === undefined || state[day.id][w].__notes === '') {
        const defaultNote = NOTES_DEFAULTS[day.id] && NOTES_DEFAULTS[day.id][w];
        state[day.id][w].__notes = defaultNote || '';
      }
    });
  });
}

// Returns this day's exercises in the user's chosen order, falling back to
// the built-in DAYS order. Exercises removed from a future plan update just
// drop out; newly added ones are appended at the end.
function getOrderedExercises(day) {
  const customOrder = exerciseOrder[day.id];
  if (!customOrder || !customOrder.length) return day.exercises;
  const byKey = {};
  day.exercises.forEach(exo => { byKey[exo.key] = exo; });
  const ordered = [];
  customOrder.forEach(key => {
    if (byKey[key]) { ordered.push(byKey[key]); delete byKey[key]; }
  });
  day.exercises.forEach(exo => {
    if (byKey[exo.key]) ordered.push(exo);
  });
  return ordered;
}

function persistOrder() {
  window.stapelDB.set('stapel-order', exerciseOrder).catch(() => {});
}

function moveExercise(key, delta) {
  const day = DAYS.find(d => d.id === activeDay);
  const keys = getOrderedExercises(day).map(exo => exo.key);
  const idx = keys.indexOf(key);
  const newIdx = idx + delta;
  if (idx === -1 || newIdx < 0 || newIdx >= keys.length) return;
  [keys[idx], keys[newIdx]] = [keys[newIdx], keys[idx]];
  exerciseOrder[activeDay] = keys;
  persistOrder();
  render();
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function loadState() {
  try {
    const saved = await window.stapelDB.get('stapel-state');
    if (saved) {
      state = Object.assign({ A: {}, B: {}, C: {} }, migrateLegacyIndexState(saved));
    }
  } catch (e) { /* no saved state yet */ }
  seedDefaults();

  try {
    const view = await window.stapelDB.get('stapel-view');
    if (view && DAYS.some(d => d.id === view.activeDay) && WEEKS.includes(view.activeWeek)) {
      activeDay = view.activeDay;
      activeWeek = view.activeWeek;
    }
  } catch (e) { /* no saved view yet */ }

  try {
    const savedOrder = await window.stapelDB.get('stapel-order');
    if (savedOrder) {
      exerciseOrder = Object.assign({ A: null, B: null, C: null }, savedOrder);
    }
  } catch (e) { /* no saved order yet */ }
}

async function persist() {
  try {
    await window.stapelDB.set('stapel-state', state);
    flashSaveNote('gespeichert');
  } catch (e) {
    flashSaveNote('speichern fehlgeschlagen');
  }
}

function persistView() {
  window.stapelDB.set('stapel-view', { activeDay, activeWeek }).catch(() => {});
}

function scheduleSave() {
  clearTimeout(saveTimeout);
  flashSaveNote('speichert…');
  saveTimeout = setTimeout(persist, 500);
}

function flashSaveNote(text) {
  const el = document.getElementById('save-note');
  if (!el) return;
  el.textContent = text;
  el.style.opacity = '1';
  if (text === 'gespeichert') {
    setTimeout(() => { if (el.textContent === 'gespeichert') el.style.opacity = '0'; }, 1200);
  }
}

function downloadBackup() {
  const payload = {
    app: 'stapel',
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
    order: exerciseOrder
  };
  const dateStr = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `stapel-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function restoreFromFile(file) {
  let parsed;
  try {
    const text = await file.text();
    parsed = JSON.parse(text);
  } catch (e) {
    alert('Diese Datei konnte nicht gelesen werden. Ist es eine gültige Stapel-Sicherung?');
    return;
  }

  if (!parsed || typeof parsed !== 'object' || !parsed.state || typeof parsed.state !== 'object') {
    alert('Diese Datei sieht nicht wie eine Stapel-Sicherung aus.');
    return;
  }

  const ok = confirm('Aktuelle Daten in der App durch diese Sicherung ersetzen? Das kann nicht rückgängig gemacht werden.');
  if (!ok) return;

  state = Object.assign({ A: {}, B: {}, C: {} }, migrateLegacyIndexState(parsed.state));
  if (parsed.order && typeof parsed.order === 'object') {
    exerciseOrder = Object.assign({ A: null, B: null, C: null }, parsed.order);
    persistOrder();
  }
  seedDefaults();
  await persist();
  render();
}

function render() {
  // Rebuilding the whole #app subtree on every change (e.g. a blurred
  // Ergebnis field re-rendering to pick up its own new value) can leave
  // the page shorter for an instant, which makes the browser clamp the
  // scroll position down to the new max - i.e. "jump to the bottom".
  // Restore the exact scroll position afterwards to prevent that.
  const scrollY = window.scrollY;
  const app = document.getElementById('app');
  const day = DAYS.find(d => d.id === activeDay);
  const weekType = WEEK_TYPE[activeWeek];
  const wc = WEEK_COLOR[weekType];

  // Exercises that only joined or left the plan mid-block have no
  // weeks[activeWeek] entry outside their active range - drop those for
  // this particular week instead of showing an empty "-" placeholder card.
  const exercises = getOrderedExercises(day).filter(exo => exo.weeks[activeWeek] && exo.weeks[activeWeek].vorgabe);
  const total = exercises.length;
  const doneCount = exercises.filter(exo => state[day.id][activeWeek][exo.key].done).length;

  let html = '';

  html += `<div class="header">
    <div>
      <div class="title"><span class="xmas-deco">❄</span>STAPEL<span class="xmas-deco">❄</span></div>
      <div class="subtitle">Wave-Periodisierung · Block 5 · KW49 (2026) – KW3 (2027)</div>
    </div>
  </div>`;

  html += `<div class="toolbar">
    <button class="toolbar-btn" id="export-btn">Export</button>
    <button class="toolbar-btn" id="backup-btn">Sichern</button>
    <button class="toolbar-btn" id="restore-btn">Wiederherstellen</button>
    <input type="file" id="restore-file-input" accept="application/json" style="display:none" />
  </div>`;

  html += `<div class="day-tabs">`;
  DAYS.forEach(d => {
    html += `<div class="day-tab ${d.id === activeDay ? 'active' : ''}" data-day="${d.id}">
      ${d.id} — ${d.label.split(' ')[0]}<span class="sub">${d.label}</span>
    </div>`;
  });
  html += `</div>`;

  if (exerciseOrder[activeDay]) {
    html += `<button class="reset-order-btn" id="reset-order-btn">Reihenfolge auf Plan-Standard zurücksetzen</button>`;
  }

  html += `<div class="week-select-wrap" style="--wc:${wc}">
    <select id="week-select" class="week-select">`;
  WEEKS.forEach(w => {
    const type = WEEK_TYPE[w];
    const weekLabel = weekLabelOf(w);
    const label = type === 'Deload' ? `${weekLabel} Deload – 2 Sets` : `${weekLabel} · ${type}`;
    html += `<option value="${w}" ${w === activeWeek ? 'selected' : ''}>${label}</option>`;
  });
  html += `</select>
  </div>`;

  html += `<div class="stack" style="--wc:${wc}">
    <div class="stack-plates">`;
  for (let i = 0; i < total; i++) {
    html += `<div class="plate ${i < doneCount ? 'filled' : ''}" style="--wc:${wc}"></div>`;
  }
  html += `</div><div class="stack-label">${doneCount}/${total}</div></div>`;

  exercises.forEach((exo, idx) => {
    const st = state[day.id][activeWeek][exo.key];
    const wdata = exo.weeks[activeWeek];
    const hasTarget = !!wdata.vorgabe;
    // Green = done, hit the Vorgabe exactly (no note needed). Orange =
    // done but with a recorded Ergebnis, i.e. a deviation from Vorgabe.
    const hasErgebnis = !!(st.ergebnis && st.ergebnis.trim());
    const deviated = st.done && hasErgebnis;
    const cardClass = st.done ? (deviated ? 'done deviated' : 'done') : '';
    const checkClass = st.done ? (deviated ? 'checked deviated' : 'checked') : '';
    const isFirst = idx === 0;
    const isLast = idx === exercises.length - 1;
    const hintParts = [];
    if (exo.hint) hintParts.push(exo.hint);
    if (exo.weekHints[activeWeek]) hintParts.push(exo.weekHints[activeWeek]);
    const hintText = hintParts.join(' · ');
    html += `<div class="card ${cardClass}" data-key="${exo.key}">
      <div class="card-top">
        <div>
          <div class="ex-name">${exo.name}</div>
          <div class="ex-scheme">${exo.scheme}</div>
          ${hintText ? `<div class="ex-hint">${escapeHtml(hintText)}</div>` : ''}
        </div>
        <div class="card-controls">
          <div class="reorder-btns">
            <button class="reorder-btn" data-action="move-up" data-key="${exo.key}" ${isFirst ? 'disabled' : ''}>▲</button>
            <button class="reorder-btn" data-action="move-down" data-key="${exo.key}" ${isLast ? 'disabled' : ''}>▼</button>
          </div>
          <button class="check-btn ${checkClass}" data-action="toggle" data-key="${exo.key}">✓</button>
        </div>
      </div>
      <div class="card-body">
        <div class="vorgabe-box" style="--wc:${wc}">
          <div class="vorgabe-label">Vorgabe</div>
          <div class="vorgabe-value" style="--wc:${wc}">${hasTarget ? wdata.vorgabe : '—'}</div>
        </div>
        <div class="ergebnis-box">
          <div class="ergebnis-label">Ergebnis</div>
          <input class="ergebnis-input" style="--wc:${wc}" data-action="input" data-key="${exo.key}"
            value="${st.ergebnis || ''}" placeholder="eintragen" ${hasTarget ? '' : 'disabled'} />
        </div>
      </div>
    </div>`;
  });

  if (day.cardio) {
    html += `<div class="cardio">
      <div class="cardio-label">Optional: <b>20 Min Cardio</b></div>
    </div>`;
  }

  const notesValue = state[day.id][activeWeek].__notes || '';
  html += `<div class="notes-box">
    <div class="notes-label">Notizen</div>
    <textarea class="notes-input" id="notes-input" placeholder="z.B. Cardio-Minuten, Auffälligkeiten...">${escapeHtml(notesValue)}</textarea>
  </div>`;

  html += `<div class="save-note" id="save-note"></div>`;

  app.innerHTML = html;
  attachHandlers();
  window.scrollTo(0, scrollY);
}

function buildExportText() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('de-DE');
  let lines = [];
  lines.push('STAPEL — Ergebnisse');
  lines.push('Exportiert am: ' + dateStr);
  lines.push('');
  DAYS.forEach(day => {
    lines.push('== ' + day.id + ' — ' + day.label + ' ==');
    WEEKS.forEach(w => {
      const note = state[day.id][w] && state[day.id][w].__notes;
      if (note && note.trim()) {
        lines.push('  Notiz ' + weekLabelOf(w) + ': ' + note.trim());
      }
    });
    lines.push('');
    getOrderedExercises(day).forEach(exo => {
      lines.push(exo.name + '  (' + exo.scheme + ')');
      if (exo.hint) lines.push('  Hinweis: ' + exo.hint);
      WEEKS.forEach(w => {
        const wdata = exo.weeks[w];
        if (!wdata || !wdata.vorgabe) { return; }
        const st = state[day.id][w][exo.key];
        const type = WEEK_TYPE[w];
        const typeText = type === 'Deload' ? 'Deload – 2 Sets' : type;
        const hasErgebnis = !!(st.ergebnis && st.ergebnis.trim());
        // Spell out "matched the target" instead of a bare dash, so the
        // export reads unambiguously as fulfilled even without cross-
        // checking the [✓] marker (e.g. when pasted into another chat).
        const erg = hasErgebnis ? st.ergebnis : (st.done ? 'wie Vorgabe' : '–');
        const mark = st.done ? '✓' : ' ';
        const weekHint = exo.weekHints[w] ? '   Hinweis: ' + exo.weekHints[w] : '';
        lines.push('  ' + weekLabelOf(w) + ' (' + typeText + ') [' + mark + ']  Vorgabe: ' + wdata.vorgabe + '   Ergebnis: ' + erg + weekHint);
      });
      lines.push('');
    });
  });
  return lines.join('\n');
}

function openExport() {
  const text = buildExportText();
  document.getElementById('export-text').textContent = text;
  document.getElementById('export-overlay').classList.remove('hidden');
}

function closeExport() {
  document.getElementById('export-overlay').classList.add('hidden');
}

async function copyExport() {
  const text = document.getElementById('export-text').textContent;
  const btn = document.getElementById('export-copy');
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch (e) {
    try {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById('export-text'));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      ok = document.execCommand('copy');
      sel.removeAllRanges();
    } catch (e2) { ok = false; }
  }
  btn.textContent = ok ? 'Kopiert ✓' : 'Bitte manuell markieren & kopieren';
  btn.classList.toggle('copied', ok);
  setTimeout(() => {
    btn.textContent = 'In Zwischenablage kopieren';
    btn.classList.remove('copied');
  }, 1800);
}

function attachHandlers() {
  const exportBtn = document.getElementById('export-btn');
  if (exportBtn) exportBtn.addEventListener('click', openExport);
  const backupBtn = document.getElementById('backup-btn');
  if (backupBtn) backupBtn.addEventListener('click', downloadBackup);
  const restoreBtn = document.getElementById('restore-btn');
  const restoreFileInput = document.getElementById('restore-file-input');
  if (restoreBtn && restoreFileInput) {
    restoreBtn.addEventListener('click', () => restoreFileInput.click());
    restoreFileInput.addEventListener('change', () => {
      const file = restoreFileInput.files && restoreFileInput.files[0];
      if (file) restoreFromFile(file);
      restoreFileInput.value = '';
    });
  }
  document.querySelectorAll('.day-tab').forEach(el => {
    el.addEventListener('click', () => {
      activeDay = el.getAttribute('data-day');
      persistView();
      render();
    });
  });
  const weekSelect = document.getElementById('week-select');
  if (weekSelect) {
    weekSelect.addEventListener('change', () => {
      activeWeek = weekSelect.value;
      persistView();
      render();
    });
  }
  document.querySelectorAll('[data-action="toggle"]').forEach(el => {
    el.addEventListener('click', () => {
      const key = el.getAttribute('data-key');
      const st = state[activeDay][activeWeek][key];
      st.done = !st.done;
      scheduleSave();
      render();
    });
  });
  document.querySelectorAll('[data-action="input"]').forEach(el => {
    el.addEventListener('input', () => {
      const key = el.getAttribute('data-key');
      const st = state[activeDay][activeWeek][key];
      st.ergebnis = el.value;
      if (el.value && !st.done) { st.done = true; }
      scheduleSave();
    });
    el.addEventListener('blur', () => {
      // Defer to the next tick so a click landing on another control at
      // the same moment (e.g. a toolbar button right after editing a
      // field) still reaches its target before this re-render replaces it.
      setTimeout(render, 0);
    });
  });
  document.querySelectorAll('[data-action="move-up"]').forEach(el => {
    el.addEventListener('click', () => moveExercise(el.getAttribute('data-key'), -1));
  });
  document.querySelectorAll('[data-action="move-down"]').forEach(el => {
    el.addEventListener('click', () => moveExercise(el.getAttribute('data-key'), 1));
  });
  const resetOrderBtn = document.getElementById('reset-order-btn');
  if (resetOrderBtn) {
    resetOrderBtn.addEventListener('click', () => {
      exerciseOrder[activeDay] = null;
      persistOrder();
      render();
    });
  }
  const notesInput = document.getElementById('notes-input');
  if (notesInput) {
    notesInput.addEventListener('input', () => {
      state[activeDay][activeWeek].__notes = notesInput.value;
      scheduleSave();
    });
  }
}

async function init() {
  document.getElementById('app').innerHTML = '<div style="padding:40px;text-align:center;color:#93969D;font-family:Inter,sans-serif;">Lädt…</div>';
  await loadState();
  render();
  // Persist silently so a migrated/seeded state is durably saved without
  // flashing the "gespeichert" note on every app launch.
  try { await window.stapelDB.set('stapel-state', state); } catch (e) { /* ignore */ }
  document.getElementById('export-close').addEventListener('click', closeExport);
  document.getElementById('export-copy').addEventListener('click', copyExport);
  document.getElementById('export-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'export-overlay') closeExport();
  });
}

init();

})();
