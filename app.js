{
// ---------- Daten ----------
const CATS = (window.WORDS || []).map(c => c[0]);
const W = [];
const seenIds = new Set();
(window.WORDS || []).forEach(([cat, text], ci) => {
  text.split('\n').map(l => l.trim()).filter(Boolean).forEach(line => {
    const [ar, tr, de, lv, note] = line.split('|').map(s => (s || '').trim());
    let id = ar + '|' + de;
    while (seenIds.has(id)) id += '*';
    seenIds.add(id);
    W.push({ id, ar, tr, de, lv: +lv || 2, note: note || '', cat, ci, ord: W.length });
  });
});
const byId = Object.fromEntries(W.map(w => [w.id, w]));

// ---------- Speicher ----------
const KEY = 'eg-vokabeln-v1';
const defOpt = {
  newPerDay: 15, dir: 'ar', tr: true, voice: true, levels: [1, 2, 3], cats: [],
  // Formen-Trainer
  fNew: 10, fTopics: ['praep', 'nomen', 'verb'], fForms: ['grund', 'bi', 'ha', 'neg'],
  fPers: ['ana', 'inta', 'inti', 'huwwa', 'hiyya', 'iḥna', 'intu', 'humma']
};
let S;
function load() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = raw && typeof raw === 'object' ? raw : {};
  S.cards = S.cards || {};
  S.opt = Object.assign({}, defOpt, S.opt || {});
  S.day = S.day || { d: 0, n: 0 };
  S.fday = S.fday || { d: 0, n: 0 };
  S.streak = S.streak || { last: 0, n: 0 };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (window.syncSoon) window.syncSoon(); }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
load();

const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
function newToday() { if (S.day.d !== today()) S.day = { d: today(), n: 0 }; return S.day.n; }
function touchStreak() {
  const t = today();
  if (S.streak.last === t) return;
  S.streak.n = S.streak.last === t - 1 ? S.streak.n + 1 : 1;
  S.streak.last = t;
}

// ---------- Hilfen ----------
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pool = () => W.filter(w => S.opt.levels.includes(w.lv) && (!S.opt.cats.length || S.opt.cats.includes(w.cat)));
const isDue = w => { const c = S.cards[w.id]; return c && c.due <= today(); };
const status = w => { const c = S.cards[w.id]; return !c ? 'neu' : c.i >= 21 ? 'sicher' : 'lernt'; };
const stLabel = { neu: 'neu', lernt: 'am Lernen', sicher: 'sicher' };
const pickDir = () => S.opt.dir === 'mix' ? (Math.random() < .5 ? 'ar' : 'de') : S.opt.dir;
const days = n => n < 1 ? '<1 Min' : n === 1 ? '1 Tag' : n < 31 ? n + ' Tage' : Math.round(n / 30) + ' Mon.';

// ---------- Vorlesen ----------
let voice = null;
function findVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  voice = vs.find(v => /^ar[-_]EG/i.test(v.lang)) || vs.find(v => /^ar/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { findVoice(); speechSynthesis.onvoiceschanged = () => { findVoice(); route(); }; }
const canSay = () => S.opt.voice && voice;
function say(text) {
  if (!canSay()) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\.\.\.|…|\//g, ' '));
    u.voice = voice; u.lang = voice.lang; u.rate = .85;
    speechSynthesis.speak(u);
  } catch (e) {}
}
const sayBtn = w => canSay() ? `<button class="say" data-say="${esc(w.id)}" aria-label="Vorlesen" title="Vorlesen">🔊</button>` : '';
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) { e.stopPropagation(); say(byId[b.dataset.say].ar); } });

// ---------- Kopfzeile ----------
function renderStats() {
  const p = pool();
  const due = p.filter(isDue).length;
  const learned = W.filter(w => S.cards[w.id] && S.cards[w.id].r > 0).length;
  $('stats').innerHTML = [
    [due, 'fällig'],
    [`${Math.min(newToday(), S.opt.newPerDay)}/${S.opt.newPerDay}`, 'neu heute'],
    [learned, `von ${W.length} gelernt`],
    [S.streak.last >= today() - 1 ? S.streak.n : 0, 'Tage in Folge']
  ].map(([b, s]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
}

// ---------- Lernen (Karteikarten mit Wiederholung) ----------
let Q = [], cur = null, flipped = false, curDir = 'ar', extraNew = 0;
function buildQueue() {
  const p = pool();
  const due = shuffle(p.filter(isDue)).sort((a, b) => S.cards[a.id].due - S.cards[b.id].due);
  const left = Math.max(0, S.opt.newPerDay - newToday()) + extraNew;
  const fresh = p.filter(w => !S.cards[w.id]).sort((a, b) => a.lv - b.lv || a.ord - b.ord).slice(0, left);
  Q = [];
  while (due.length || fresh.length) {
    if (due.length) Q.push(due.shift());
    if (due.length) Q.push(due.shift());
    if (fresh.length) Q.push(fresh.shift());
  }
}
function preview(w, q) {
  const c = S.cards[w.id] || { r: 0, i: 0, e: 2.5 };
  if (q === 0) return 0;
  if (c.r === 0) return q === 3 ? 4 : 1;
  if (c.r === 1) return [0, 2, 3, 6][q];
  return Math.max(c.i + 1, Math.round(c.i * [0, 1.2, c.e, c.e * 1.3][q]));
}
// Bewertet eine Karte (Wort oder Form) und gibt zurück, ob sie neu war. Speichert nicht.
function applyRating(id, q) {
  const fresh = !S.cards[id];
  const c = S.cards[id] || { r: 0, i: 0, e: 2.5, due: today(), l: 0 };
  const iv = preview({ id }, q);
  if (q === 0) {
    c.l++; c.r = 0; c.i = 0; c.e = Math.max(1.3, c.e - .2); c.due = today();
  } else {
    c.e = Math.min(3, Math.max(1.3, c.e + [0, -.15, 0, .15][q]));
    c.i = iv; c.r++; c.due = today() + iv;
  }
  c.t = Date.now();
  S.cards[id] = c;
  return fresh;
}
function rate(q) {
  const w = cur; if (!w) return;
  const fresh = applyRating(w.id, q);
  if (q === 0) Q.splice(Math.min(3, Q.length), 0, w);
  if (fresh) { newToday(); S.day.n++; if (extraNew) extraNew--; }
  touchStreak(); save();
  nextCard();
}
function nextCard() {
  cur = Q.shift() || null; flipped = false; curDir = pickDir();
  renderLearn(); renderStats();
}
function renderLearn() {
  const v = $('v-lernen');
  if (!cur) {
    const p = pool();
    const rest = p.filter(w => !S.cards[w.id]).length;
    v.innerHTML = `<div class="done">
      <div class="big-ar" lang="ar">خلصنا!</div>
      <p class="tr">xalaṣna! (wir sind fertig)</p>
      <p>Für heute ist alles wiederholt. Morgen warten die nächsten Karten.</p>
      <div class="btns" style="justify-content:center">
        ${rest ? '<button class="btn" id="more">Noch 10 neue Wörter</button>' : ''}
        <a class="btn ghost" href="#quiz" style="text-decoration:none;display:inline-flex;align-items:center">Quiz machen</a>
      </div></div>`;
    const m = $('more'); if (m) m.onclick = () => { extraNew += 10; buildQueue(); nextCard(); };
    return;
  }
  const w = cur, isNew = !S.cards[w.id];
  const front = curDir === 'ar'
    ? `<div class="big-ar" lang="ar">${esc(w.ar)}</div>${S.opt.tr ? `<div class="tr">${esc(w.tr)}</div>` : ''}`
    : `<div class="big-de">${esc(w.de)}</div>`;
  const back = curDir === 'ar'
    ? `${S.opt.tr ? '' : `<div class="tr">${esc(w.tr)}</div>`}<div class="sep"></div><div class="de">${esc(w.de)}</div>`
    : `<div class="sep"></div><div class="big-ar" lang="ar">${esc(w.ar)}</div><div class="tr">${esc(w.tr)}</div>`;
  v.innerHTML = `<div class="stage">
    <div class="card" id="card">
      <div class="meta"><span>${esc(w.cat)} · Stufe ${w.lv}</span>${isNew ? '<span class="tag new">neu</span>' : `<span>noch ${Q.length + 1}</span>`}</div>
      ${front}
      ${flipped ? back + (w.note ? `<div class="note">${esc(w.note)}</div>` : '') : ''}
      ${(flipped || curDir === 'ar') ? sayBtn(w) : ''}
    </div>
    ${flipped
      ? `<div class="rate">${['Nochmal', 'Schwer', 'Gut', 'Leicht'].map((t, q) => `<button class="r${q}" data-q="${q}">${t}<small>${days(preview(w, q))}</small></button>`).join('')}</div>
         <p class="hint">Tasten 1–4 · Wie gut wusstest du es?</p>`
      : `<button class="btn reveal" id="flip">Aufdecken</button><p class="hint">Leertaste oder Enter zum Aufdecken</p>`}
  </div>`;
  if (!flipped) $('flip').onclick = flip;
  v.querySelectorAll('[data-q]').forEach(b => b.onclick = () => rate(+b.dataset.q));
}
function flip() { flipped = true; renderLearn(); if (curDir === 'de') say(cur.ar); }

// ---------- Quiz (Multiple Choice) ----------
let qz = null, qs = { ok: 0, all: 0, run: 0 };
function quizPool() {
  const p = pool();
  const learned = p.filter(w => S.cards[w.id]);
  return learned.length >= 8 ? learned : p;
}
function newQuiz() {
  const p = quizPool();
  if (p.length < 4) { qz = null; return; }
  const w = p[Math.floor(Math.random() * p.length)];
  const dir = pickDir();
  const clash = o => o.id === w.id || o.ar === w.ar || o.de === w.de;
  const same = shuffle(W.filter(o => o.ci === w.ci && !clash(o)));
  const other = shuffle(W.filter(o => o.ci !== w.ci && !clash(o)));
  const opts = shuffle([w, ...same.concat(other).slice(0, 3)]);
  qz = { w, dir, opts, done: false, pick: -1 };
}
function renderQuiz() {
  const v = $('v-quiz');
  if (!qz) newQuiz();
  if (!qz) { v.innerHTML = '<div class="done"><p>Zu wenige Wörter ausgewählt. Wähle in den Optionen mehr Themen oder Stufen.</p></div>'; return; }
  const { w, dir, opts, done, pick } = qz;
  const fromLearned = quizPool().some(o => S.cards[o.id]);
  v.innerHTML = `<div class="stage">
    <div class="score"><span>Richtig <b>${qs.ok}</b> von <b>${qs.all}</b></span><span>Serie <b>${qs.run}</b></span></div>
    <div class="card" style="min-height:220px">
      <div class="meta"><span>${esc(w.cat)}</span><span>${fromLearned ? 'aus deinen Wörtern' : 'aus allen Wörtern'}</span></div>
      ${dir === 'ar' ? `<div class="big-ar" lang="ar">${esc(w.ar)}</div>${S.opt.tr || done ? `<div class="tr">${esc(w.tr)}</div>` : ''}` : `<div class="big-de">${esc(w.de)}</div>${done ? `<div class="tr">${esc(w.tr)}</div>` : ''}`}
      ${done && w.note ? `<div class="note">${esc(w.note)}</div>` : ''}
      ${(done || dir === 'ar') ? sayBtn(w) : ''}
    </div>
    <div class="opts4">${opts.map((o, i) => {
      const cls = done ? (o === w ? ' ok' : i === pick ? ' bad' : '') : '';
      return dir === 'ar'
        ? `<button class="opt${cls}" data-i="${i}">${i + 1}. ${esc(o.de)}</button>`
        : `<button class="opt ar${cls}" data-i="${i}" lang="ar">${esc(o.ar)}${done || S.opt.tr ? `<br><small class="tr" style="font-size:14px;font-family:Cairo,sans-serif" lang="de">${esc(o.tr)}</small>` : ''}</button>`;
    }).join('')}</div>
    <div class="res ${done ? (opts[pick] === w ? 'ok' : 'bad') : ''}">${done ? (opts[pick] === w ? 'Richtig! ' + (qs.run >= 5 ? 'ʕaẓīm! (großartig)' : 'Šāṭir!') : 'Leider falsch. Das Wort kommt heute nochmal in der Wiederholung.') : ''}</div>
    ${done ? '<button class="btn reveal" id="qnext">Weiter</button><p class="hint">Enter für weiter</p>' : '<p class="hint">Tasten 1–4</p>'}
  </div>`;
  v.querySelectorAll('[data-i]').forEach(b => b.onclick = () => answerQuiz(+b.dataset.i));
  const n = $('qnext'); if (n) { n.onclick = () => { newQuiz(); renderQuiz(); }; n.focus(); }
}
function answerQuiz(i) {
  if (!qz || qz.done) return;
  qz.done = true; qz.pick = i;
  const ok = qz.opts[i] === qz.w;
  qs.all++; if (ok) { qs.ok++; qs.run++; } else { qs.run = 0; punish(qz.w); }
  if (qz.dir === 'de' || ok) say(qz.w.ar);
  renderQuiz();
}
function punish(w) {
  const c = S.cards[w.id];
  if (c && c.due > today()) { c.t = Date.now(); c.due = today(); c.r = Math.max(1, c.r - 1); c.i = Math.max(1, Math.round(c.i / 2)); save(); renderStats(); }
}

// ---------- Schreiben ----------
const normAr = s => s.replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\u0621-\u064A]/g, '');
function normTr(s) {
  s = s.toLowerCase()
    .replace(/[ʕʿ3]/g, '').replace(/[ʔʾ'’`2]/g, '')
    .replace(/š/g, 'sh').replace(/ġ/g, 'gh').replace(/x|5/g, 'kh').replace(/[ḥ7]/g, 'h')
    .replace(/ṭ/g, 't').replace(/ḍ/g, 'd').replace(/ṣ/g, 's').replace(/ẓ/g, 'z').replace(/[žj]/g, 'g')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/e/g, 'i').replace(/o/g, 'u').replace(/[^a-z]/g, '');
  return s.replace(/(.)\1+/g, '$1');
}
function variants(w) {
  const ars = [w.ar, ...w.ar.split('/')].map(normAr).filter(Boolean);
  const trs = [w.tr, ...w.tr.split('/')].map(normTr).filter(Boolean);
  return { ars, trs };
}
let ty = null, ts = { ok: 0, all: 0 };
function newType() {
  const p = quizPool();
  if (!p.length) { ty = null; return; }
  ty = { w: p[Math.floor(Math.random() * p.length)], done: false, ok: false, val: '' };
}
function renderType() {
  const v = $('v-schreiben');
  if (!ty) newType();
  if (!ty) { v.innerHTML = '<div class="done"><p>Keine Wörter ausgewählt.</p></div>'; return; }
  const { w, done, ok, val } = ty;
  v.innerHTML = `<div class="stage">
    <div class="score"><span>Richtig <b>${ts.ok}</b> von <b>${ts.all}</b></span></div>
    <div class="card" style="min-height:220px">
      <div class="meta"><span>${esc(w.cat)}</span><span>Stufe ${w.lv}</span></div>
      <div class="big-de">${esc(w.de)}</div>
      ${done ? `<div class="sep"></div><div class="big-ar" lang="ar">${esc(w.ar)}</div><div class="tr">${esc(w.tr)}</div>${w.note ? `<div class="note">${esc(w.note)}</div>` : ''}${sayBtn(w)}` : ''}
    </div>
    <form class="typebox" id="tform" autocomplete="off">
      <input id="ans" type="text" dir="auto" lang="ar" placeholder="Auf Ägyptisch: arabisch oder Umschrift" aria-label="Deine Antwort" value="${esc(val)}" ${done ? 'readonly' : ''} autocapitalize="off" spellcheck="false">
      ${done ? '' : '<button class="btn" type="submit">Prüfen</button><button class="btn ghost" type="button" id="tshow">Zeigen</button>'}
    </form>
    <div class="res ${done ? (ok ? 'ok' : 'bad') : ''}">${done ? (ok ? 'Richtig!' : (val ? 'Nicht ganz. So heißt es richtig:' : 'So heißt es:')) : ''}</div>
    ${done ? `<div class="btns" style="justify-content:center"><button class="btn" id="tnext">Weiter</button>${!ok && val ? '<button class="btn ghost" id="tfix">War doch richtig</button>' : ''}</div>` : '<p class="hint">Umschrift ohne Sonderzeichen geht auch: 3 für ʕ, 2 für ʔ, 7 für ḥ, kh, sh, gh.</p>'}
  </div>`;
  const f = $('tform');
  f.onsubmit = e => { e.preventDefault(); if (!ty.done) checkType($('ans').value); else nextType(); };
  if (!done) { $('ans').focus(); $('tshow').onclick = () => checkType(''); }
  else { $('tnext').onclick = nextType; $('tnext').focus(); const fx = $('tfix'); if (fx) fx.onclick = () => { ty.ok = true; ts.ok++; renderType(); }; }
}
function checkType(val) {
  const { ars, trs } = variants(ty.w);
  const a = normAr(val), t = normTr(val);
  const ok = !!val.trim() && ((a && ars.includes(a)) || (!a && t && trs.includes(t)));
  ty.done = true; ty.ok = ok; ty.val = val; ts.all++; if (ok) ts.ok++; else punish(ty.w);
  say(ty.w.ar);
  renderType();
}
function nextType() { newType(); renderType(); }

// ---------- Wortliste ----------
function renderList() {
  const q = $('q').value.trim().toLowerCase(), fc = $('fcat').value, fs = $('fst').value;
  const qa = normAr(q), qt = normTr(q);
  const rows = W.filter(w => (!fc || w.cat === fc) && (!fs || status(w) === fs) &&
    (!q || w.de.toLowerCase().includes(q) || w.tr.toLowerCase().includes(q) || (qa && normAr(w.ar).includes(qa)) || (!qa && qt.length > 1 && normTr(w.tr).includes(qt))));
  $('lcount').textContent = `${rows.length} Wörter` + (canSay() ? ' · Tippe auf ein arabisches Wort zum Vorlesen' : '');
  let last = '';
  $('lbody').innerHTML = rows.map(w => {
    const head = w.cat !== last ? `<tr class="cat"><td colspan="4">${esc(w.cat)}</td></tr>` : '';
    last = w.cat;
    const s = status(w);
    return head + `<tr><td class="a" lang="ar" ${canSay() ? `data-say="${esc(w.id)}" style="cursor:pointer"` : ''}>${esc(w.ar)}</td><td class="t">${esc(w.tr)}</td><td>${esc(w.de)}${w.note ? `<br><span class="muted small">${esc(w.note)}</span>` : ''}${window.FormenUI ? FormenUI.listButton(w) : ''}</td><td><span class="st ${s}">${stLabel[s]}</span></td></tr>`;
  }).join('');
}
$('fcat').innerHTML = '<option value="">Alle Themen</option>' + CATS.map(c => `<option>${esc(c)}</option>`).join('');
['q', 'fcat', 'fst'].forEach(id => $(id).addEventListener('input', renderList));
addEventListener('claude:export', e => e.detail && e.detail.setRows && e.detail.setRows('.list', W.map(w => ({ Arabisch: w.ar, Umschrift: w.tr, Deutsch: w.de, Notiz: w.note, Thema: w.cat, Stufe: String(w.lv), Status: stLabel[status(w)] }))));

// ---------- Optionen ----------
function renderOpts() {
  $('o-new').value = S.opt.newPerDay; $('o-new-v').textContent = S.opt.newPerDay;
  document.querySelectorAll('input[name=dir]').forEach(r => r.checked = r.value === S.opt.dir);
  document.querySelectorAll('input[name=lv]').forEach(c => c.checked = S.opt.levels.includes(+c.value));
  $('o-tr').checked = S.opt.tr; $('o-voice').checked = S.opt.voice;
  $('o-cats').innerHTML = CATS.map((c, i) => `<label class="chip"><input type="checkbox" value="${i}" ${S.opt.cats.includes(c) ? 'checked' : ''}>${esc(c)} <span class="muted">${W.filter(w => w.cat === c).length}</span></label>`).join('');
  $('o-cats').querySelectorAll('input').forEach(c => c.onchange = () => {
    S.opt.cats = [...$('o-cats').querySelectorAll('input:checked')].map(x => CATS[+x.value]);
    changed();
  });
}
function resetSessions() { Q = []; cur = null; qz = null; ty = null; if (window.FormenUI) FormenUI.reset(); }
function changed() { S.optT = Date.now(); save(); resetSessions(); renderStats(); }
$('o-new').oninput = e => { S.opt.newPerDay = +e.target.value; $('o-new-v').textContent = S.opt.newPerDay; changed(); };
document.querySelectorAll('input[name=dir]').forEach(r => r.onchange = () => { S.opt.dir = r.value; changed(); });
document.querySelectorAll('input[name=lv]').forEach(c => c.onchange = () => {
  const lv = [...document.querySelectorAll('input[name=lv]:checked')].map(x => +x.value);
  if (!lv.length) { c.checked = true; return; }
  S.opt.levels = lv; changed();
});
$('o-tr').onchange = e => { S.opt.tr = e.target.checked; changed(); };
$('o-voice').onchange = e => { S.opt.voice = e.target.checked; changed(); };
$('o-exp').onclick = async () => {
  const txt = JSON.stringify(S);
  $('o-txt').value = txt;
  try { await navigator.clipboard.writeText(txt); $('o-msg').textContent = 'Kopiert. Auf dem anderen Gerät hier einfügen und „Einfügen & laden“ drücken.'; }
  catch (e) { $('o-txt').select(); $('o-msg').textContent = 'Text steht im Feld oben: markieren und kopieren.'; }
};
$('o-imp').onclick = () => {
  try {
    const d = JSON.parse($('o-txt').value);
    if (!d || typeof d.cards !== 'object') throw 0;
    localStorage.setItem(KEY, JSON.stringify(d)); load(); changed(); renderOpts();
    $('o-msg').textContent = `Geladen: ${Object.keys(S.cards).length} Karten.`;
  } catch (e) { $('o-msg').textContent = 'Das sieht nicht wie ein gespeicherter Fortschritt aus.'; }
};
let resetArmed = false;
$('o-reset').onclick = () => {
  if (!resetArmed) { resetArmed = true; $('o-reset').textContent = 'Sicher? Nochmal tippen zum Löschen'; setTimeout(() => { resetArmed = false; $('o-reset').textContent = 'Allen Fortschritt löschen'; }, 4000); return; }
  S.cards = {}; S.day = { d: 0, n: 0 }; S.fday = { d: 0, n: 0 }; S.streak = { last: 0, n: 0 }; S.resetAt = Date.now(); changed();
  resetArmed = false; $('o-reset').textContent = 'Allen Fortschritt löschen'; $('o-msg').textContent = 'Fortschritt gelöscht.';
};

// ---------- Navigation ----------
const VIEWS = ['lernen', 'quiz', 'schreiben', 'formen', 'liste', 'optionen'];
let view = 'lernen';
function route() {
  const h = location.hash.slice(1);
  view = VIEWS.includes(h) ? h : 'lernen';
  VIEWS.forEach(n => { $('v-' + n).hidden = n !== view; });
  document.querySelectorAll('.tabs a').forEach(a => { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (view === 'lernen') { if (!cur && !Q.length) { buildQueue(); cur = Q.shift() || null; flipped = false; curDir = pickDir(); } renderLearn(); }
  if (view === 'quiz') renderQuiz();
  if (view === 'schreiben') renderType();
  if (view === 'liste') renderList();
  if (view === 'optionen') renderOpts();
  if (window.FormenUI) FormenUI.route(view);
  renderStats();
}
addEventListener('hashchange', route);

document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
  if (view === 'formen') { if (window.FormenUI) FormenUI.key(e); }
  else if (view === 'lernen' && cur) {
    if (!flipped && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); flip(); }
    else if (flipped && /^[1-4]$/.test(e.key)) rate(+e.key - 1);
  } else if (view === 'quiz' && qz) {
    if (!qz.done && /^[1-4]$/.test(e.key)) answerQuiz(+e.key - 1);
  }
});


// ---------- Sync über privaten GitHub Gist ----------
const SKEY = 'eg-vokabeln-sync', FILE = 'kalam-masri.json', DESC = 'Kalam Masri Lernfortschritt';
let SY = {}; try { SY = JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) {}
const saveSY = () => { try { localStorage.setItem(SKEY, JSON.stringify(SY)); } catch (e) {} };
let syncing = false, again = false, timer = 0;
function merge(a, b) {
  const resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
  const cards = {};
  for (const src of [a.cards || {}, b.cards || {}]) for (const [id, c] of Object.entries(src)) {
    if (!cards[id] || (c.t || 0) > (cards[id].t || 0)) cards[id] = c;
  }
  if (resetAt) for (const id in cards) if ((cards[id].t || 0) <= resetAt) delete cards[id];
  const pick = (x, y, k) => (x[k] || 0) >= (y[k] || 0) ? x : y;
  const da = a.day || { d: 0, n: 0 }, db = b.day || { d: 0, n: 0 };
  const fa = a.fday || { d: 0, n: 0 }, fb = b.fday || { d: 0, n: 0 };
  const sa = a.streak || { last: 0, n: 0 }, sb = b.streak || { last: 0, n: 0 };
  return {
    cards, resetAt,
    opt: pick(a, b, 'optT').opt || a.opt || b.opt, optT: Math.max(a.optT || 0, b.optT || 0),
    day: da.d === db.d ? { d: da.d, n: Math.max(da.n, db.n) } : (da.d > db.d ? da : db),
    fday: fa.d === fb.d ? { d: fa.d, n: Math.max(fa.n, fb.n) } : (fa.d > fb.d ? fa : fb),
    streak: sa.last === sb.last ? { last: sa.last, n: Math.max(sa.n, sb.n) } : (sa.last > sb.last ? sa : sb)
  };
}
async function gh(path, opts = {}) {
  const r = await fetch('https://api.github.com' + path, Object.assign({}, opts, { headers: { Authorization: 'Bearer ' + SY.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } }));
  if (r.status === 401) throw new Error('Token ungültig oder abgelaufen.');
  if (r.status === 403 || r.status === 404) throw new Error('Token hat keine Gist-Berechtigung.');
  if (!r.ok) throw new Error('GitHub antwortet mit Fehler ' + r.status + '.');
  return r.json();
}
async function findGist() {
  for (let page = 1; page <= 5; page++) {
    const list = await gh('/gists?per_page=100&page=' + page);
    const g = list.find(x => x.files && x.files[FILE]);
    if (g) return g.id;
    if (list.length < 100) break;
  }
  const g = await gh('/gists', { method: 'POST', body: JSON.stringify({ description: DESC, public: false, files: { [FILE]: { content: JSON.stringify(S) } } }) });
  return g.id;
}
function syncMsg(t) { $('s-msg').textContent = t; $('syncline').textContent = SY.token ? t : ''; }
async function sync() {
  if (!SY.token) return;
  if (syncing) { again = true; return; }
  syncing = true;
  try {
    if (!SY.gist) { SY.gist = await findGist(); saveSY(); }
    const g = await gh('/gists/' + SY.gist);
    const f = g.files && g.files[FILE];
    let remote = {};
    if (f) remote = JSON.parse(f.truncated ? await (await fetch(f.raw_url)).text() : (f.content || '{}'));
    const before = JSON.stringify(S);
    const m = merge(S, remote && typeof remote === 'object' ? remote : {});
    Object.assign(S, m);
    S.opt = Object.assign({}, defOpt, S.opt || {});
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    const out = JSON.stringify(S);
    if (out !== JSON.stringify(remote)) await gh('/gists/' + SY.gist, { method: 'PATCH', body: JSON.stringify({ files: { [FILE]: { content: out } } }) });
    if (out !== before) { resetSessions(); route(); }
    SY.last = Date.now(); saveSY();
    syncMsg('Synchronisiert um ' + new Date(SY.last).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + '.');
  } catch (e) {
    syncMsg('Sync fehlgeschlagen: ' + (e && e.message && !/fetch/i.test(e.message) ? e.message : 'keine Verbindung zu GitHub.') + ' Dein Fortschritt ist lokal gespeichert.');
  } finally {
    syncing = false;
    if (again) { again = false; sync(); }
  }
}
window.syncSoon = () => { if (!SY.token) return; clearTimeout(timer); timer = setTimeout(sync, 4000); };
function renderSync() {
  $('s-setup').hidden = !!SY.token; $('s-on').hidden = !SY.token;
  if (!SY.token) syncMsg('');
}
$('s-con').onclick = async () => {
  const t = $('s-tok').value.trim();
  if (!t) { syncMsg('Bitte zuerst den Token einfügen.'); return; }
  SY = { token: t }; saveSY(); $('s-tok').value = '';
  renderSync(); syncMsg('Verbinde …');
  await sync();
  if (!SY.last) { const m = $('s-msg').textContent; SY = {}; saveSY(); renderSync(); syncMsg(m || 'Verbindung fehlgeschlagen.'); }
};
$('s-now').onclick = () => { syncMsg('Synchronisiere …'); sync(); };
$('s-off').onclick = () => { SY = {}; saveSY(); clearTimeout(timer); renderSync(); syncMsg('Getrennt. Der Gist auf GitHub bleibt erhalten.'); };
document.addEventListener('visibilitychange', () => {
  if (!SY.token) return;
  if (document.visibilityState === 'hidden' && timer) { clearTimeout(timer); timer = 0; sync(); }
  if (document.visibilityState === 'visible') sync();
});
renderSync();
if (SY.token) sync();

// Für den Formen-Trainer (formen-ui.js): bewusst freigegebene Helfer aus diesem Block.
window.KM = {
  get S() { return S; },
  $, esc, shuffle, today, preview, applyRating, punish, touchStreak, save, changed, pickDir, days, stLabel,
  normAr, normTr, say, canSay, route: () => route(), get view() { return view; }
};

$('total').textContent = W.length;
$('ncat').textContent = CATS.length;
const hot = window.claude && window.claude.hot;
if (hot) { hot.snapshot(() => ({ q: $('q').value })); }
const start = d => { if (d && d.q) $('q').value = d.q; route(); };
if (hot && hot.ready) hot.ready(start); else start({});
}
