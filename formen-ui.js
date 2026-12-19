// Formen-Trainer: Oberfläche (Tab „Formen“, Formentabelle, Optionen-Panel, Knopf in der Wortliste).
// Nutzt den Generator (formen-engine.js) und die bewusst freigegebenen Helfer aus app.js (window.KM).
// Formen-Karten liegen in S.cards mit Ids wie f|verb|yiktib|bi|inti und werden wie Wortkarten geplant und synchronisiert.
(function () {
'use strict';
const K = window.KM, E = window.FormenEngine;
if (!K || !E || !window.FORMEN) return;
const D = E.build(window.FORMEN);
if (D.errors.length && window.console) console.warn('Formen-Daten:', D.errors);
const { $, esc, shuffle, today, normAr, normTr } = K;
const S = () => K.S;
const PERS = E.PERSONEN;
const P = D.personen;
const ART_NAME = { praep: 'Präposition', nomen: 'Nomen', verb: 'Verb' };
const plabel = p => (P[p] || {}).label || p;
const rnd = a => a[Math.floor(Math.random() * a.length)];
const word = f => D.wordByKey[f.key];

// ---------- Auswahl & Status ----------
const formGroup = f => (/^neg/.test(f.form) ? 'neg' : f.form);
function formOn(f) {
  const o = S().opt;
  return o.levels.includes(f.lv) && o.fPers.includes(f.person) && o.fTopics.includes(f.art) &&
    (f.art !== 'verb' || o.fForms.includes(formGroup(f)));
}
const fpool = () => D.forms.filter(formOn);
const card = f => S().cards[f.id];
const isDue = f => { const c = card(f); return !!c && c.due <= today(); };
const fstatus = f => { const c = card(f); return !c ? 'neu' : c.i >= 21 ? 'sicher' : 'lernt'; };
function fNewToday() { const s = S(); if (!s.fday || s.fday.d !== today()) s.fday = { d: today(), n: 0 }; return s.fday.n; }
function countNew() { fNewToday(); S().fday.n++; }
function practicePool() { const p = fpool(); const l = p.filter(card); return l.length >= 8 ? l : p; }

// ---------- Darstellung ----------
const fx = s => (s ? `<span class="fx">${esc(s)}</span>` : '');
const colTr = f => `<span class="ftr">${fx(f.p[0])}${esc(f.p[1])}${fx(f.p[2])}</span>`;
const colAr = f => `${fx(f.pa[0])}${esc(f.pa[1])}${fx(f.pa[2])}`;
const rest = s => String(s).split('/').slice(1).map(x => x.trim()).filter(Boolean);
function altLine(f) {
  const t = rest(f.tr), a = rest(f.ar);
  return t.length || a.length ? `<div class="note">auch: <span lang="ar">${esc(a.join(' / '))}</span> ${esc(t.join(' / '))}</div>` : '';
}
const hintLine = f => (f.hint ? `<div class="note">${esc(f.hint)}</div>` : '');
const tableLink = f => `<button class="linkbtn" type="button" data-ftab="${esc(f.key)}">Ganze Tabelle zeigen</button>`;
const sayBtn = f => (K.canSay() ? `<button class="say" data-fsay="${esc(f.id)}" aria-label="Vorlesen" title="Vorlesen">🔊</button>` : '');
const sayForm = f => K.say(E.first(f.ar));
const meta = f => `${esc(word(f).tr)} · ${esc(E.FORM_NAME[f.form])}`;
// Präpositionen: Person zusätzlich nennen, z. B. „mit ihnen (sie, Pl.)“
const personTag = f => (f.art === 'praep' ? ` <span class="muted">(${esc(plabel(f.person).replace(' (', ', ').replace(')', ''))})</span>` : '');
const promptDe = f => f.de + (f.art === 'praep' ? ' …?' : '?');
const formBlock = f => `<div class="big-ar" lang="ar">${colAr(f)}</div><div class="tr">${colTr(f)}</div>${altLine(f)}`;

document.addEventListener('click', e => {
  const s = e.target.closest('[data-fsay]');
  if (s) { e.stopPropagation(); const f = D.byId[s.dataset.fsay]; if (f) sayForm(f); return; }
  const t = e.target.closest('[data-ftab]');
  if (t) { e.preventDefault(); openTable(t.dataset.ftab); }
});

// Antwort prüfen: alle Varianten aus den Daten plus ägyptische Schreibweisen (siehe answerVariants)
function matches(val, f, extra) {
  const v = E.answerVariants(f);
  const ars = v.ar.concat(extra ? extra.ar : []).map(normAr).filter(Boolean);
  const trs = v.tr.concat(extra ? extra.tr : []).map(normTr).filter(Boolean);
  const a = normAr(val), t = normTr(val);
  return !!val.trim() && ((a && ars.includes(a)) || (!a && t && trs.includes(t)));
}

// ---------- Karten ----------
let FQ = [], fcur = null, fflip = false, fdir = 'ar', fextra = 0, fbuilt = false;
const groupKey = f => f.key + '|' + f.form;
function buildFQ() {
  const p = fpool();
  const due = shuffle(p.filter(isDue)).sort((a, b) => card(a).due - card(b).due);
  const left = Math.max(0, S().opt.fNew - fNewToday()) + fextra;
  // Neue Formen in fester Reihenfolge; eine angefangene Wortgruppe (alle Personen) wird nicht zerrissen.
  const fresh = [];
  for (const f of p) {
    if (card(f)) continue;
    if (fresh.length >= left && (!fresh.length || groupKey(fresh[fresh.length - 1]) !== groupKey(f))) break;
    fresh.push(f);
  }
  FQ = [];
  while (due.length || fresh.length) {
    if (due.length) FQ.push(due.shift());
    if (due.length) FQ.push(due.shift());
    if (fresh.length) FQ.push(fresh.shift());
  }
  fbuilt = true;
  fcur = FQ.shift() || null; fflip = false; fdir = K.pickDir();
}
function frate(q) {
  const f = fcur; if (!f) return;
  const fresh = K.applyRating(f.id, q);
  if (q === 0) FQ.splice(Math.min(3, FQ.length), 0, f);
  if (fresh) { countNew(); if (fextra) fextra--; }
  K.touchStreak(); K.save();
  fcur = FQ.shift() || null; fflip = false; fdir = K.pickDir();
  render();
}
function fflipNow() { fflip = true; render(); if (fdir === 'de') sayForm(fcur); }
function statsLine() {
  const p = fpool();
  const due = p.filter(isDue).length, learned = p.filter(f => card(f) && card(f).r > 0).length;
  return `<div class="score"><span>Fällig <b>${due}</b></span><span>Neu heute <b>${Math.min(fNewToday(), S().opt.fNew)}/${S().opt.fNew}</b></span><span>Gelernt <b>${learned}</b> von <b>${p.length}</b></span></div>`;
}
function renderKarten(v) {
  if (!fbuilt) buildFQ();
  if (!fpool().length) { v.innerHTML = emptyPool(); return; }
  if (!fcur) {
    const restNew = fpool().some(f => !card(f));
    v.innerHTML = `${statsLine()}<div class="done">
      <div class="big-ar" lang="ar">خلصنا!</div>
      <p class="tr">xalaṣna! (wir sind fertig)</p>
      <p>Heute keine Formen fällig. Morgen geht's weiter${restNew ? ', oder hol dir neue Formen.' : '. Alle ausgewählten Formen sind schon dabei.'}</p>
      <div class="btns" style="justify-content:center">
        ${restNew ? '<button class="btn" id="f-more">+10 neue Formen</button>' : ''}
        <button class="btn ghost" data-go="erkennen">Erkennen üben</button>
      </div></div>`;
    const m = $('f-more'); if (m) m.onclick = () => { fextra += 10; buildFQ(); render(); };
    return;
  }
  const f = fcur, w = word(f), isNew = !card(f), showTr = S().opt.tr;
  const front = fdir === 'de'
    ? `<div class="big-de"><span class="ftr">${esc(w.tr)}</span> · ${esc(plabel(f.person))}</div>
       <div class="fbase" lang="ar">${esc(w.ar)}</div>
       <div class="de">${esc(promptDe(f))}</div>`
    : `<div class="big-ar" lang="ar">${colAr(f)}</div>${showTr ? `<div class="tr">${colTr(f)}</div>` : ''}`;
  const back = fdir === 'de'
    ? `<div class="sep"></div>${formBlock(f)}<div class="de">${esc(f.de)}</div>`
    : `${showTr ? '' : `<div class="tr">${colTr(f)}</div>`}${altLine(f)}<div class="sep"></div><div class="de">${esc(f.de)}${personTag(f)}</div>
       <div class="note">zu ${esc(w.tr)} · <span lang="ar">${esc(w.ar)}</span> (${esc(w.de)})</div>`;
  v.innerHTML = `${statsLine()}<div class="stage">
    <div class="card">
      <div class="meta"><span>${meta(f)} · Stufe ${f.lv}</span>${isNew ? '<span class="tag new">neu</span>' : `<span>noch ${FQ.length + 1}</span>`}</div>
      ${front}
      ${fflip ? back + hintLine(f) + tableLink(f) : ''}
      ${(fflip || fdir === 'ar') ? sayBtn(f) : ''}
    </div>
    ${fflip
      ? `<div class="rate">${['Nochmal', 'Schwer', 'Gut', 'Leicht'].map((t, q) => `<button class="r${q}" data-fq="${q}">${t}<small>${K.days(K.preview(f, q))}</small></button>`).join('')}</div>
         <p class="hint">Tasten 1–4 · Wie gut wusstest du es?</p>`
      : `<button class="btn reveal" id="f-flip">Aufdecken</button><p class="hint">Leertaste oder Enter zum Aufdecken</p>`}
  </div>`;
  if (!fflip) $('f-flip').onclick = fflipNow;
  v.querySelectorAll('[data-fq]').forEach(b => b.onclick = () => frate(+b.dataset.fq));
}
const emptyPool = () => `<div class="done"><p>Keine Formen ausgewählt. Schalte in den <a href="#optionen">Optionen</a> unter „Formen“ Themen, Personen oder Stufen ein.</p></div>`;

// ---------- Erkennen (Multiple Choice) ----------
let rc = null, rs = { ok: 0, all: 0, run: 0 };
const ntr = f => normTr(E.first(f.tr));
function newRec() {
  rc = null;
  const p = practicePool();
  for (let tries = 0; tries < 25 && !rc && p.length; tries++) {
    const f = rnd(p), w = word(f);
    const all = Object.values(w.forms).flatMap(o => Object.values(o));
    // Richtige Antwort: alle Formen des Wortes, die gleich klingen (bitiktib = du (m.) / sie)
    const same = all.filter(x => ntr(x) === ntr(f));
    const pickFrom = list => {
      const groups = new Map();
      list.filter(x => ntr(x) !== ntr(f)).forEach(x => { const k = ntr(x); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(x); });
      return shuffle([...groups.values()]);
    };
    // Ablenker: andere Personen derselben Form; bei Verben zusätzlich 1–2 andere Zeiten (biyiktib / ḥayiktib / mabiyiktibš)
    const verb = f.art === 'verb';
    const sameForm = all.filter(x => x.form === f.form), otherForm = verb ? all.filter(x => x.form !== f.form) : [];
    let a = pickFrom(sameForm.filter(formOn)), b = pickFrom(otherForm.filter(formOn));
    if (a.length + b.length < 3) { a = pickFrom(sameForm); b = pickFrom(otherForm); }
    const nb = verb ? Math.min(b.length, 1 + (Math.random() < .5 ? 1 : 0)) : 0;
    const groups = b.slice(0, nb).concat(a, b.slice(nb)).slice(0, 3);
    if (groups.length < 3) continue;
    const label = g => g.map(x => x.de).join(' / ');
    const opts = shuffle([{ ok: true, text: label(same) }, ...groups.map(g => ({ ok: false, text: label(g) }))]);
    if (new Set(opts.map(o => o.text)).size < 4) continue;
    rc = { f, opts, done: false, pick: -1 };
  }
}
function renderErkennen(v) {
  if (!rc) newRec();
  if (!rc) { v.innerHTML = fpool().length ? '<div class="done"><p>Zu wenige Formen für diese Übung. Schalte mehr Personen oder Themen ein.</p></div>' : emptyPool(); return; }
  const { f, opts, done, pick } = rc, ok = done && opts[pick].ok;
  v.innerHTML = `<div class="stage">
    <div class="score"><span>Richtig <b>${rs.ok}</b> von <b>${rs.all}</b></span><span>Serie <b>${rs.run}</b></span></div>
    <div class="card" style="min-height:220px">
      <div class="meta"><span>${esc(ART_NAME[f.art])}</span><span>${card(f) ? 'aus deinen Formen' : 'neue Form'}</span></div>
      ${formBlock(f)}
      <div class="note">Wer ist gemeint?</div>
      ${done ? hintLine(f) + tableLink(f) : ''}
      ${sayBtn(f)}
    </div>
    <div class="opts4">${opts.map((o, i) => `<button class="opt${done ? (o.ok ? ' ok' : i === pick ? ' bad' : '') : ''}" data-fi="${i}">${i + 1}. ${esc(o.text)}</button>`).join('')}</div>
    <div class="res ${done ? (ok ? 'ok' : 'bad') : ''}">${done ? (ok ? 'Richtig! ' + (rs.run >= 5 ? 'ʕaẓīm! (großartig)' : 'Šāṭir!') : 'Leider falsch. Die Form kommt bald wieder dran.') : ''}</div>
    ${done ? '<button class="btn reveal" id="f-rnext">Weiter</button><p class="hint">Enter für weiter</p>' : '<p class="hint">Tasten 1–4</p>'}
  </div>`;
  v.querySelectorAll('[data-fi]').forEach(b => b.onclick = () => answerRec(+b.dataset.fi));
  const n = $('f-rnext'); if (n) { n.onclick = () => { newRec(); render(); }; n.focus(); }
}
function answerRec(i) {
  if (!rc || rc.done) return;
  rc.done = true; rc.pick = i;
  const ok = rc.opts[i].ok;
  rs.all++; if (ok) { rs.ok++; rs.run++; } else { rs.run = 0; K.punish(rc.f); }
  sayForm(rc.f);
  render();
}

// ---------- Schreiben ----------
let wt = null, ws = { ok: 0, all: 0 };
function newWrite() {
  wt = null;
  const p = practicePool(); if (!p.length) return;
  const f = rnd(p), w = word(f);
  const kinds = ['de'];
  const src = { neg_bi: 'bi', neg_ha: 'ha', neg: 'pos' }[f.form];
  const negFrom = src && w.forms[src] && w.forms[src][f.person];
  if (negFrom) kinds.push('neg');
  const others = PERS.filter(p2 => p2 !== f.person && w.forms[f.form][p2] && ntr(w.forms[f.form][p2]) !== ntr(f));
  if (others.length) kinds.push('pers');
  const kind = rnd(kinds);
  const from = kind === 'neg' ? negFrom : kind === 'pers' ? w.forms[f.form][rnd(others)] : null;
  wt = { f, kind, from, done: false, ok: false, val: '' };
}
function writePrompt() {
  const { f, kind, from } = wt, w = word(f);
  if (kind === 'de') return `<div class="big-de">${esc(f.de)}</div><div class="note">zu ${esc(w.tr)} · <span lang="ar">${esc(w.ar)}</span> · ${esc(E.FORM_NAME[f.form])}</div>`;
  const arrow = kind === 'neg' ? 'verneinen' : plabel(f.person);
  return `<div class="big-ar" lang="ar">${colAr(from)}</div><div class="tr">${colTr(from)}</div><div class="big-de">→ ${esc(arrow)}</div>`;
}
function renderWrite(v) {
  if (!wt) newWrite();
  if (!wt) { v.innerHTML = emptyPool(); return; }
  const { f, done, ok, val } = wt;
  v.innerHTML = `<div class="stage">
    <div class="score"><span>Richtig <b>${ws.ok}</b> von <b>${ws.all}</b></span></div>
    <div class="card" style="min-height:220px">
      <div class="meta"><span>${esc(ART_NAME[f.art])} · Stufe ${f.lv}</span><span>${esc(E.FORM_NAME[f.form])}</span></div>
      ${writePrompt()}
      ${done ? `<div class="sep"></div>${formBlock(f)}<div class="de">${esc(f.de)}${personTag(f)}</div>${hintLine(f)}${tableLink(f)}${sayBtn(f)}` : ''}
    </div>
    ${typeBox(done, val)}
    ${resultBlock(done, ok, val)}
  </div>`;
  bindType(v, val2 => checkWrite(val2), () => { newWrite(); render(); }, () => { wt.ok = true; ws.ok++; render(); });
}
function checkWrite(val) {
  const ok = matches(val, wt.f);
  wt.done = true; wt.ok = ok; wt.val = val; ws.all++;
  if (ok) ws.ok++; else K.punish(wt.f);
  sayForm(wt.f);
  render();
}

// Gemeinsames Eingabefeld für Schreiben und Lückensatz
function typeBox(done, val) {
  return `<form class="typebox" id="f-tform" autocomplete="off">
    <input id="f-ans" type="text" dir="auto" lang="ar" placeholder="Arabisch oder Umschrift" aria-label="Deine Antwort" value="${esc(val)}" ${done ? 'readonly' : ''} autocapitalize="off" autocomplete="off" spellcheck="false">
    ${done ? '' : '<button class="btn" type="submit">Prüfen</button><button class="btn ghost" type="button" id="f-tshow">Zeigen</button>'}
  </form>`;
}
function resultBlock(done, ok, val) {
  return `<div class="res ${done ? (ok ? 'ok' : 'bad') : ''}">${done ? (ok ? 'Richtig!' : (val ? 'Nicht ganz. So heißt es richtig:' : 'So heißt es:')) : ''}</div>
    ${done ? `<div class="btns" style="justify-content:center"><button class="btn" id="f-tnext">Weiter</button>${!ok && val ? '<button class="btn ghost" id="f-tfix">War doch richtig</button>' : ''}</div>`
      : '<p class="hint">Umschrift ohne Sonderzeichen geht auch: 3 für ʕ, 2 für ʔ, 7 für ḥ, kh, sh, gh. bt-/by- statt bit-/biy- und h statt ḥ sind auch richtig.</p>'}`;
}
function bindType(v, check, next, fix) {
  const done = !!$('f-tnext');
  $('f-tform').onsubmit = e => { e.preventDefault(); if (!done) check($('f-ans').value); else next(); };
  if (!done) { $('f-ans').focus(); $('f-tshow').onclick = () => check(''); }
  else { $('f-tnext').onclick = next; $('f-tnext').focus(); const fx2 = $('f-tfix'); if (fx2) fx2.onclick = fix; }
}

// ---------- Lückensatz ----------
let st = null, ss = { ok: 0, all: 0 }, lastSatz = null;
const satzPool = () => D.saetze.filter(s => s.form && formOn(s.form));
function newSatz() {
  const list = satzPool();
  st = null; if (!list.length) return;
  let s = rnd(list);
  if (list.length > 1 && s === lastSatz) s = rnd(list.filter(x => x !== lastSatz));
  lastSatz = s;
  st = { s, done: false, ok: false, val: '' };
}
function fillGap(text, sol, done) {
  return esc(text).replace('___', done ? `<span class="gap filled">${esc(E.first(sol))}</span>` : '<span class="gap" aria-label="Lücke">&nbsp;</span>');
}
function renderSatz(v) {
  if (!st) newSatz();
  if (!st) { v.innerHTML = fpool().length ? '<div class="done"><p>Für deine Auswahl gibt es noch keine Lückensätze. Schalte mehr Themen, Personen oder Formen ein.</p></div>' : emptyPool(); return; }
  const { s, done, ok, val } = st, f = s.form;
  v.innerHTML = `<div class="stage">
    <div class="score"><span>Richtig <b>${ss.ok}</b> von <b>${ss.all}</b></span></div>
    <div class="card" style="min-height:220px">
      <div class="meta"><span>Lückensatz · ${esc(ART_NAME[f.art])}</span><span>${esc(word(f).tr)}</span></div>
      <div class="big-de fsent-de">${esc(s.de)}</div>
      <div class="fsent-ar" lang="ar" dir="rtl">${fillGap(s.ar, s.sar, done)}</div>
      <div class="tr">${fillGap(s.tr, s.str, done)}</div>
      ${done ? `${altLine({ tr: s.str, ar: s.sar })}${s.hint ? `<div class="note">${esc(s.hint)}</div>` : ''}<div class="note">${esc(f.de)}${personTag(f)}</div>${tableLink(f)}${sayBtn(f)}` : ''}
    </div>
    ${typeBox(done, val)}
    ${resultBlock(done, ok, val)}
  </div>`;
  bindType(v, checkSatz, () => { newSatz(); render(); }, () => { st.ok = true; ss.ok++; credit(st.s.form); render(); });
}
// Richtige Antwort zählt für die Form im Bezug: fällig oder neu → wie „Gut“ bewertet.
function credit(f) {
  const c = card(f);
  if (c && c.due > today()) return;
  if (K.applyRating(f.id, 2)) countNew();
  K.touchStreak(); K.save();
}
function checkSatz(val) {
  const { s } = st;
  const ok = matches(val, s.form, { ar: s.sar.split('/'), tr: s.str.split('/') });
  st.done = true; st.ok = ok; st.val = val; ss.all++;
  if (ok) { ss.ok++; credit(s.form); } else K.punish(s.form);
  sayForm(s.form);
  render();
}

// ---------- Formentabelle ----------
const COLS = {
  praep: [['pos', 'positiv'], ['neg', 'verneint']],
  nomen: [['poss', 'mein … / dein …']],
  verb: [['grund', 'Grundform'], ['bi', 'b-'], ['ha', 'ḥa-'], ['neg_bi,neg_ha', 'verneint']]
};
const dotLabel = { neu: 'neu', lernt: 'am Lernen', sicher: 'sicher' };
function cell(f) {
  const s = fstatus(f);
  return `<div class="fcell" title="${esc(f.de)}">
    <span class="fa" lang="ar">${colAr(f)}</span>
    <span class="ft"><span class="dot ${s}" role="img" aria-label="${dotLabel[s]}"></span>${colTr(f)}</span>
    ${f.art === 'nomen' ? `<span class="muted small">${esc(f.de.replace(/ \(.*\)$/, ''))}</span>` : ''}
  </div>`;
}
const personHead = p => `<span lang="ar">${esc((P[p] || {}).ar || '')}</span> <span class="ftr">${esc((P[p] || {}).tr || p)}</span><br><span class="muted small">${esc(plabel(p))}</span>`;
function openTable(key) {
  const w = D.wordByKey[key], dlg = $('ftab');
  if (!w || !dlg) return;
  const cols = COLS[w.art].filter(([forms]) => forms.split(',').some(x => w.forms[x]));
  $('ftab-h').innerHTML = `Formen von <span class="ftr">${esc(w.tr)}</span> <span lang="ar">${esc(w.ar)}</span>`;
  $('ftab-body').innerHTML = `<p class="muted small">${esc(w.de)}${w.note ? ' · ' + esc(w.note) : ''}</p>
    <div class="scroll"><table class="forms">
      <thead><tr><th>Person</th>${cols.map(c => `<th>${esc(c[1])}</th>`).join('')}</tr></thead>
      <tbody>${PERS.map(p => `<tr${S().opt.fPers.includes(p) ? '' : ' class="off"'}>
        <th>${personHead(p)}</th>
        ${cols.map(([forms]) => `<td>${forms.split(',').map(x => (w.forms[x] || {})[p]).filter(Boolean).map(cell).join('')}</td>`).join('')}
      </tr>`).join('')}</tbody>
    </table></div>
    <p class="muted small legend-dots"><span class="dot sicher"></span> sicher <span class="dot lernt"></span> am Lernen <span class="dot neu"></span> neu</p>`;
  if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
}
(function bindTable() {
  const dlg = $('ftab'); if (!dlg) return;
  const close = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
  $('ftab-x').onclick = close;
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
})();

// ---------- Tabellen (Nachschlagen) ----------
// Jede Ansicht: Auswahl oben, erster Eintrag = Überblick (Muster), danach die einzelnen Wörter.
let lk = { art: 'verb', sel: { verb: '', praep: '', nomen: '' } };
const LK_ARTEN = [['verb', 'Verben'], ['praep', 'Präpositionen'], ['nomen', 'Nomen']];
const VERB_SPALTEN = [['grund', 'Grundform'], ['bi', 'b-'], ['ha', 'ḥa-'], ['neg_bi', 'verneint b-'], ['neg_ha', 'verneint ḥa-']];
const wordsOf = art => D.words.filter(w => w.art === art);
const dots = '<span class="muted">…</span>';
// Nur Vorsilbe und Endung, Stamm als „…“
const patCell = f => (f ? `<div class="fcell">
    <span class="fa" lang="ar">${fx(f.pa[0])}${dots}${fx(f.pa[2])}</span>
    <span class="ft">${fx(f.p[0])}${dots}${fx(f.p[2])}</span>
  </div>` : '');
const exCell = f => (f ? `<div class="fcell"><span class="ft">${colTr(f)}</span><span class="muted small" lang="ar" dir="rtl">${colAr(f)}</span></div>` : '');
function personTable(cols, cellFn) {
  return `<div class="scroll lk-scroll"><table class="forms lk">
    <thead><tr><th>Person</th>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead>
    <tbody>${PERS.map(p => `<tr><th>${personHead(p)}</th>${cols.map(c => `<td>${cellFn(c[1], p)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}
const head = w => `<span class="ftr">${esc(w.tr)}</span> <span lang="ar">${esc(w.ar)}</span>`;
function lkSelect(options) {
  const cur = lk.sel[lk.art];
  return `<select id="lk-sel" aria-label="Auswahl">${options.map(([v, t]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
}
const LOOKUP = {
  verb() {
    const ws = wordsOf('verb');
    const sel = lkSelect([['', 'Muster: Vorsilben und Endungen'], ...ws.map(w => [w.key, `${w.tr} · ${w.ar} – ${w.de}`])]);
    const w = D.wordByKey[lk.sel.verb];
    if (w) return sel + `<h3>${head(w)} <span class="muted small">${esc(w.de)}</span></h3>` +
      personTable(VERB_SPALTEN.map(([f, t]) => [esc(t), f]), (f, p) => (w.forms[f] && w.forms[f][p] ? cell(w.forms[f][p]) : ''));
    const m = ws.find(x => x.regel && x.klasse === 'regulär') || ws[0];
    if (!m) return sel;
    return sel + `<h3>Muster <span class="muted small">wie ${esc(m.tr)}</span></h3>` +
      personTable(VERB_SPALTEN.map(([f, t]) => [esc(t), f]), (f, p) => patCell(m.forms[f] && m.forms[f][p]));
  },
  praep() {
    const ws = wordsOf('praep');
    const sel = lkSelect([['', 'Alle Präpositionen'], ['neg', 'Alle Präpositionen, verneint'], ...ws.map(w => [w.key, `${w.tr} · ${w.ar} – ${w.de}`])]);
    const w = D.wordByKey[lk.sel.praep];
    if (w) return sel + `<h3>${head(w)} <span class="muted small">${esc(w.de)}</span></h3>` +
      personTable([['positiv', 'pos'], ['verneint', 'neg']].filter(c => w.forms[c[1]]), (f, p) => (w.forms[f][p] ? cell(w.forms[f][p]) : ''));
    const form = lk.sel.praep === 'neg' ? 'neg' : 'pos';
    return sel + personTable(ws.filter(x => x.forms[form]).map(x => [head(x), x]), (x, p) => (x.forms[form][p] ? cell(x.forms[form][p]) : ''));
  },
  nomen() {
    const ws = wordsOf('nomen');
    const sel = lkSelect([['', 'Muster: Endungen'], ...ws.map(w => [w.key, `${w.tr} · ${w.ar} – ${w.de}`])]);
    const w = D.wordByKey[lk.sel.nomen];
    if (w) return sel + `<h3>${head(w)} <span class="muted small">${esc(w.de)}</span></h3>` +
      personTable([['Besitz', 'poss']], (f, p) => (w.forms.poss && w.forms.poss[p] ? cell(w.forms.poss[p]) : ''));
    // Eine Spalte je Nomen-Klasse, mit dem ersten Nomen der Klasse als Beispiel
    const ex = ['K', 'KK', 'F', 'V'].map(k => ws.find(x => x.klasse === k && x.forms.poss)).filter(Boolean);
    return sel + personTable(ex.map(x => [`wie ${head(x)}`, x]), (x, p) => {
      const f = x.forms.poss[p];
      return f ? patCell(f) + exCell(f) : '';
    });
  }
};
function renderLookup(v) {
  v.innerHTML = `<div class="lk-tabs" role="tablist" aria-label="Thema">${LK_ARTEN.map(([a, t]) => `<button role="tab" data-lk="${a}" aria-selected="${a === lk.art}">${t}</button>`).join('')}</div>
    <div class="panel lk-panel">${LOOKUP[lk.art]()}</div>`;
  v.querySelectorAll('[data-lk]').forEach(b => b.onclick = () => { lk.art = b.dataset.lk; render(); });
  const s = $('lk-sel');
  if (s) s.onchange = () => { lk.sel[lk.art] = s.value; render(); $('lk-sel').focus(); };
}

// ---------- Wortliste: Knopf „Formen“ ----------
// Einträge im Thema „Verben“ (katab / yiktib) passen nur zu Verben, alle anderen nur zu Präpositionen und Nomen.
const trKey = s => s.trim().toLowerCase().replace(/-$/, '');
const verbIdx = new Map(), otherIdx = new Map();
D.words.forEach(w => {
  const idx = w.art === 'verb' ? verbIdx : otherIdx;
  w.matchAr.forEach(a => { const k = normAr(a); if (k && !idx.has('a:' + k)) idx.set('a:' + k, w.key); });
  w.matchTr.forEach(t => { const k = trKey(t); if (k && !idx.has('t:' + k)) idx.set('t:' + k, w.key); });
});
const listCache = new Map();
function wordFor(lw) {
  if (listCache.has(lw.id)) return listCache.get(lw.id);
  const verb = lw.cat === 'Verben', idx = verb ? verbIdx : otherIdx;
  const alts = s => (verb ? s.split('/') : [s]);
  let key = '';
  for (const a of alts(lw.ar)) { key = key || idx.get('a:' + normAr(a)) || ''; }
  for (const t of alts(lw.tr)) { key = key || idx.get('t:' + trKey(t)) || ''; }
  listCache.set(lw.id, key);
  return key;
}
function listButton(lw) {
  const key = wordFor(lw);
  return key ? `<br><button class="fbtn" type="button" data-ftab="${esc(key)}" aria-label="Formen von ${esc(lw.tr)} zeigen">Formen</button>` : '';
}

// ---------- Optionen ----------
function renderOpts() {
  const o = S().opt;
  $('o-fnew').value = o.fNew; $('o-fnew-v').textContent = o.fNew;
  $('o-ftopics').querySelectorAll('input').forEach(c => { c.checked = o.fTopics.includes(c.value); });
  $('o-fforms').querySelectorAll('input').forEach(c => { c.checked = o.fForms.includes(c.value); });
  $('o-fpers').innerHTML = PERS.map(p => `<label class="chip"><input type="checkbox" value="${esc(p)}" ${o.fPers.includes(p) ? 'checked' : ''}>${esc(plabel(p))}</label>`).join('');
  bindGroup('o-fpers', 'fPers');
}
function bindGroup(id, optKey) {
  $(id).querySelectorAll('input').forEach(c => c.onchange = () => {
    const vals = [...$(id).querySelectorAll('input:checked')].map(x => x.value);
    if (!vals.length) { c.checked = true; return; }
    S().opt[optKey] = vals; K.changed();
  });
}
if ($('o-fnew')) {
  $('o-fnew').oninput = e => { S().opt.fNew = +e.target.value; $('o-fnew-v').textContent = S().opt.fNew; K.changed(); };
  bindGroup('o-ftopics', 'fTopics');
  bindGroup('o-fforms', 'fForms');
}

// ---------- Modus & Navigation ----------
let mode = 'karten';
const MODES = { karten: renderKarten, erkennen: renderErkennen, schreiben: renderWrite, satz: renderSatz, tabellen: renderLookup };
function render() {
  if (K.view !== 'formen') return;
  document.querySelectorAll('[data-fmode]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.fmode === mode)));
  MODES[mode]($('f-body'));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fmode],[data-go]');
  if (!b) return;
  mode = b.dataset.fmode || b.dataset.go;
  render();
});
function key(e) {
  if (mode === 'karten' && fcur) {
    if (!fflip && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); fflipNow(); }
    else if (fflip && /^[1-4]$/.test(e.key)) frate(+e.key - 1);
  } else if (mode === 'erkennen' && rc && !rc.done && /^[1-4]$/.test(e.key)) answerRec(+e.key - 1);
}
function reset() { FQ = []; fcur = null; fbuilt = false; rc = null; wt = null; st = null; }
function route(view) {
  if (view === 'formen') render();
  if (view === 'optionen') renderOpts();
}

window.FormenUI = { route, key, reset, listButton, openTable, data: D };
K.route(); // app.js hat schon gerendert, bevor diese Datei geladen war
})();
