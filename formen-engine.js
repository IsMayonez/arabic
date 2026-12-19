// Formen-Trainer: Formen-Generator. Reine Funktionen, kein DOM, kein localStorage.
// Liest die FORMEN.*-Texte aus den formen-*.js-Dateien und erzeugt alle Formen.
// Läuft im Browser (window.FormenEngine) und unter Node (globalThis.FormenEngine, siehe tools/formen-pruefen.js).
// Ausschließlich Ägyptisch-Arabisch (Kairo), kein Hocharabisch.
(function (G) {
'use strict';

const PERSONEN = ['ana', 'inta', 'inti', 'huwwa', 'hiyya', 'iḥna', 'intu', 'humma'];
const VERB_FORMEN = ['grund', 'bi', 'ha', 'neg_bi', 'neg_ha'];
const NOMEN_KLASSEN = ['K', 'KK', 'F', 'V'];
const VERB_KLASSEN = ['regulär', 'hohl', 'schwach', 'verdoppelt', 'unregelmäßig'];
const THEMEN = { praeposition: 'praep', nomen: 'nomen', verb: 'verb' };
const FORM_NAME = { pos: 'positiv', neg: 'verneint', poss: 'Besitz', grund: 'Grundform', bi: 'Gegenwart (b-)', ha: 'Zukunft (ḥa-)', neg_bi: 'verneint (b-)', neg_ha: 'verneint (ḥa-)' };
const PERSON_HINWEIS = { inta: '(zu einem Mann)', inti: '(zu einer Frau)', hiyya: '(von ihr)', humma: '(von ihnen)' };
const WERDEN = ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'];

// ---------- Zerlegen der Texte ----------
const rows = s => String(s || '').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//'));
const cells = l => l.split('|').map(x => x.trim());
const first = s => String(s).split('/')[0].trim();

// Teilt eine ausgeschriebene Form in [Vorsilbe, Stamm, Endung], indem der Grundwortstamm darin gesucht wird.
// Lange Vokale (ā = a) und arabische Zusatzzeichen (Schadda, Hamza-Träger, Tatweel) zählen dabei nicht.
const KURZ = { 'ā': 'a', 'ī': 'i', 'ū': 'u', 'ē': 'e', 'ō': 'o', '-': '' };
const AR_GLEICH = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ى': 'ي', 'ة': 'ت', 'ـ': '' };
function splitBy(form, base, ar) {
  const n = ar ? c => (/[\u064B-\u0652\u0670]/.test(c) ? '' : (c in AR_GLEICH ? AR_GLEICH[c] : c)) : c => (c in KURZ ? KURZ[c] : c);
  const fs = [], fm = [];
  for (let i = 0; i < form.length; i++) { const x = n(form[i]); if (x) { fs.push(x); fm.push(i); } }
  const f = fs.join(''), b = [...base].map(n).join('');
  if (!b || !f) return ['', form, ''];
  let k = f.indexOf(b), len = b.length;
  if (k < 0) {
    k = 0; len = 0;
    while (len < b.length && len < f.length && f[len] === b[len]) len++;
    if (!len) return ['', form, ''];
  }
  const start = fm[k], end = k + len < fm.length ? fm[k + len] : form.length;
  return [form.slice(0, start), form.slice(start, end), form.slice(end)];
}

function parse(F) {
  F = F || {};
  const errors = [];
  const err = (file, line, msg) => errors.push(`${file}: ${msg}${line ? `\n    ${line}` : ''}`);

  // Personen
  const personen = {};
  rows(F.personen).forEach(l => {
    const c = cells(l);
    if (c.length !== 7) return err('formen-personen.js', l, `7 Spalten erwartet, ${c.length} gefunden`);
    const [key, ar, tr, label, vi, possM, possF] = c;
    if (!PERSONEN.includes(key)) return err('formen-personen.js', l, `unbekannte Person „${key}“`);
    if (!/^[0-5]$/.test(vi)) err('formen-personen.js', l, 'Verb-Index muss 0–5 sein');
    personen[key] = { key, ar, tr, label, vi: +vi, possM, possF };
  });
  PERSONEN.forEach(p => { if (!personen[p]) err('formen-personen.js', '', `Person „${p}“ fehlt`); });

  // Suffixe
  const suffixe = F.suffixe || {};
  ['K', 'KK', 'F'].forEach(k => {
    const s = suffixe[k];
    if (!s || !Array.isArray(s.tr) || s.tr.length !== 8 || !Array.isArray(s.kurz) || s.kurz.length !== 8) err('formen-personen.js', '', `FORMEN.suffixe.${k} braucht tr und kurz mit je 8 Werten`);
  });
  if (!Array.isArray(suffixe.ar) || suffixe.ar.length !== 8) err('formen-personen.js', '', 'FORMEN.suffixe.ar braucht 8 Werte');

  const stufe = (file, l, v) => { if (!/^[123]$/.test(v)) err(file, l, `Stufe „${v}“ muss 1, 2 oder 3 sein`); return +v || 2; };

  // Präpositionen
  const praepInfo = [];
  rows(F.praepositionenInfo).forEach(l => {
    const c = cells(l);
    if (c.length !== 6) return err('formen-praepositionen.js', l, `6 Spalten erwartet, ${c.length} gefunden`);
    const [key, ar, tr, de, lv, note] = c;
    praepInfo.push({ key, ar, tr, de, lv: stufe('formen-praepositionen.js', l, lv), note });
  });
  const praep = {};
  rows(F.praepositionen).forEach(l => {
    const c = cells(l);
    if (c.length !== 8) return err('formen-praepositionen.js', l, `8 Spalten erwartet, ${c.length} gefunden`);
    const [key, p, ar, tr, de, nar, ntr, nde] = c;
    if (!praepInfo.some(x => x.key === key)) return err('formen-praepositionen.js', l, `Präposition „${key}“ fehlt in FORMEN.praepositionenInfo`);
    if (!PERSONEN.includes(p)) return err('formen-praepositionen.js', l, `unbekannte Person „${p}“`);
    if (!ar || !tr || !de) err('formen-praepositionen.js', l, 'Arabisch, Umschrift und Deutsch dürfen nicht leer sein');
    const neg = [nar, ntr, nde].filter(Boolean).length;
    if (neg && neg < 3) err('formen-praepositionen.js', l, 'Verneinung: alle drei Felder füllen oder alle leer lassen');
    if (nar && nar.split('/').length !== ntr.split('/').length) err('formen-praepositionen.js', l, 'Verneinung: gleich viele Varianten in Arabisch und Umschrift');
    if (ar.split('/').length !== tr.split('/').length) err('formen-praepositionen.js', l, 'gleich viele Varianten in Arabisch und Umschrift');
    praep[key] = praep[key] || {};
    if (praep[key][p]) err('formen-praepositionen.js', l, `Person „${p}“ doppelt`);
    praep[key][p] = { ar, tr, de, nar: neg === 3 ? nar : '', ntr: neg === 3 ? ntr : '', nde: neg === 3 ? nde : '' };
  });
  praepInfo.forEach(x => PERSONEN.forEach(p => { if (!(praep[x.key] || {})[p]) err('formen-praepositionen.js', '', `${x.key}: Person „${p}“ fehlt`); }));

  // Nomen
  const nomen = [];
  rows(F.nomen).forEach(l => {
    const c = cells(l);
    const [ar, tr, de, k, stamm, kurz, lv, vtr, var_] = c;
    if (!NOMEN_KLASSEN.includes(k)) return err('formen-nomen.js', l, `unbekannte Klasse „${k}“ (K, KK, F oder V)`);
    if (k === 'V' ? c.length !== 9 : (c.length < 7 || c.length > 9)) return err('formen-nomen.js', l, `falsche Spaltenzahl (${c.length})`);
    if (!/^(der|die|das) \S/.test(de)) err('formen-nomen.js', l, 'Deutsch muss mit der/die/das beginnen');
    if (k === 'F' && !stamm && !/a$/.test(tr)) err('formen-nomen.js', l, 'Klasse F: Umschrift muss auf -a enden (oder Stamm angeben)');
    let vt = [], va = [];
    if (k === 'V') {
      vt = vtr.split(',').map(s => s.trim()); va = var_.split(',').map(s => s.trim());
      if (vt.length !== 8 || va.length !== 8 || vt.concat(va).some(s => !s)) err('formen-nomen.js', l, 'Klasse V braucht je 8 Formen in Umschrift und Arabisch');
    }
    nomen.push({ ar, tr, de, k, stamm, kurz, lv: stufe('formen-nomen.js', l, lv), vt, va });
  });

  // Verben
  const verben = [];
  rows(F.verben).forEach(l => {
    const c = cells(l);
    if (c.length !== 10) return err('formen-verben.js', l, `10 Spalten erwartet, ${c.length} gefunden`);
    const [ar, tr, ptr, par, inf, des, k, lv, vokal, ausn] = c;
    if (!VERB_KLASSEN.includes(k)) err('formen-verben.js', l, `unbekannte Klasse „${k}“`);
    const de = des.split(',').map(s => s.trim());
    if (de.length !== 6 || de.some(s => !s)) err('formen-verben.js', l, '6 deutsche Präsensformen erwartet (ich,du,er,wir,ihr,sie)');
    if (!/^y/.test(tr) || !/^ي/.test(ar)) err('formen-verben.js', l, 'Er-Form muss mit y / ي beginnen');
    const ex = {};
    if (ausn) ausn.split(';').map(s => s.trim()).filter(Boolean).forEach(a => {
      const m = a.match(/^([^=]+)=([^/]+)\/(.+)$/);
      if (!m) return err('formen-verben.js', l, `Ausnahme „${a}“: Format person=Umschrift/Arabisch`);
      const p = m[1].trim();
      if (!PERSONEN.includes(p)) return err('formen-verben.js', l, `Ausnahme: unbekannte Person „${p}“`);
      ex[p] = { tr: m[2].trim(), ar: m[3].trim() };
    });
    verben.push({ ar, tr, ptr, par, inf, de, k, lv: stufe('formen-verben.js', l, lv), vokal, ex });
  });

  // Sätze
  const saetze = [];
  rows(F.saetze).forEach(l => {
    const c = cells(l);
    if (c.length !== 8) return err('formen-saetze.js', l, `8 Spalten erwartet, ${c.length} gefunden`);
    const [de, ar, tr, sar, str, thema, bezug, hint] = c;
    if (!THEMEN[thema]) return err('formen-saetze.js', l, `unbekanntes Thema „${thema}“`);
    if (!ar.includes('___') || !tr.includes('___')) err('formen-saetze.js', l, 'Lücke ___ fehlt in Arabisch oder Umschrift');
    const b = bezug.split(':');
    let id = '';
    if (thema === 'praeposition' && (b.length === 2 || (b.length === 3 && b[2] === 'neg'))) id = `f|praep|${b[0]}|${b[2] ? 'neg' : 'pos'}|${b[1]}`;
    else if (thema === 'nomen' && b.length === 2) id = `f|nomen|${b[0]}|poss|${b[1]}`;
    else if (thema === 'verb' && b.length === 3) id = `f|verb|${b[0]}|${b[1]}|${b[2]}`;
    else return err('formen-saetze.js', l, `Bezug „${bezug}“ passt nicht zum Thema`);
    saetze.push({ de, ar, tr, sar, str, thema, bezug, hint, id, line: l });
  });

  // Prüfliste
  const pruefliste = [];
  rows(F.pruefliste).forEach(l => {
    const c = cells(l);
    if (c.length !== 6) return err('formen-pruefliste.js', l, `6 Spalten erwartet, ${c.length} gefunden`);
    const [art, wort, form, p, tr, ar] = c;
    if (!['nomen', 'verb'].includes(art)) return err('formen-pruefliste.js', l, `unbekannte Art „${art}“`);
    if (!PERSONEN.includes(p)) return err('formen-pruefliste.js', l, `unbekannte Person „${p}“`);
    pruefliste.push({ id: `f|${art}|${wort}|${form}|${p}`, tr, ar, line: l });
  });

  return { personen, suffixe, praepInfo, praep, nomen, verben, saetze, pruefliste, errors };
}

// ---------- Nomen ----------
function nomenFormen(n, SUF) {
  return PERSONEN.map((p, i) => {
    if (n.k === 'V') return { tr: n.vt[i], ar: n.va[i], p: splitBy(n.vt[i], n.tr), pa: splitBy(n.va[i], n.ar, true) };
    const R = SUF[n.k];
    const stem = n.stamm || (n.k === 'F' ? n.tr.replace(/a$/, '') + 'it' : n.tr);
    const base = R.kurz[i] ? (n.kurz || stem) : stem;
    const arBase = n.k === 'F' ? n.ar.replace(/ة$/, 'ت') : n.ar;
    const tr = base + R.tr[i], ar = arBase + SUF.ar[i];
    const fem = n.k === 'F' && /it$/.test(base) && /ت$/.test(arBase);
    return {
      tr, ar,
      p: fem ? ['', base.slice(0, -2), 'it' + R.tr[i]] : ['', base, R.tr[i]],
      pa: fem ? ['', arBase.slice(0, -1), 'ت' + SUF.ar[i]] : ['', arBase, SUF.ar[i]]
    };
  });
}

// ---------- Verben ----------
const LANG = { a: 'ā', i: 'ī', u: 'ū' };
function verbGrund(v) {
  const T = v.tr, A = v.ar;
  const R = T.replace(/^y/, ''), Ra = A.replace(/^ي/, '');
  const V = v.vokal || (/[aiu]$/.test(R) ? R.slice(0, -1) : R);
  const Va = Ra.replace(/[يىا]$/, '');
  // Ein i am Anfang gehört für die Färbung zur Vorsilbe: t-i-ktib → „ti“ + „ktib“.
  const ri = /^i/.test(R) ? 'i' : '', R0 = R.slice(ri.length);
  const vi = /^i/.test(V) ? 'i' : '', V0 = V.slice(vi.length);
  const tr = {
    ana: ri ? ['a', R0, ''] : ['', R, ''],
    inta: ['t' + ri, R0, ''], inti: ['t' + vi, V0, 'i'], huwwa: ['y' + ri, R0, ''], hiyya: ['t' + ri, R0, ''],
    iḥna: ['n' + ri, R0, ''], intu: ['t' + vi, V0, 'u'], humma: ['y' + vi, V0, 'u']
  };
  const ar = {
    ana: /^ا/.test(Ra) ? ['آ', Ra.slice(1), ''] : ['أ', Ra, ''],
    inta: ['ت', Ra, ''], inti: ['ت', Va, 'ي'], huwwa: ['ي', Ra, ''], hiyya: ['ت', Ra, ''],
    iḥna: ['ن', Ra, ''], intu: ['ت', Va, 'وا'], humma: ['ي', Va, 'وا']
  };
  for (const p in v.ex) { tr[p] = splitBy(v.ex[p].tr, R0); ar[p] = splitBy(v.ex[p].ar, Ra, true); }
  return { tr, ar };
}
const pre = (parts, s) => [s + parts[0], parts[1], parts[2]];
function arAnaPre(parts, s) { // أكتب → باكتب: Hamza-Träger am Wortanfang wird zu ا
  const q = parts.slice();
  const i = q[0] ? 0 : 1;
  q[i] = q[i].replace(/^[أآ]/, 'ا');
  return pre(q, s);
}
function lastPart(parts, f) {
  const q = parts.slice(), i = q[2] ? 2 : 1;
  q[i] = f(q[i]);
  return q;
}
function verbFormen(v) {
  const g = verbGrund(v);
  const out = { grund: {}, bi: {}, ha: {}, neg_bi: {}, neg_ha: {} };
  PERSONEN.forEach(p => {
    const t = g.tr[p], a = g.ar[p], ana = p === 'ana';
    out.grund[p] = { p: t, pa: a };
    const bi = { p: pre(t, ana ? 'b' : 'bi'), pa: ana ? arAnaPre(a, 'ب') : pre(a, 'ب') };
    const ha = { p: pre(t, ana ? 'ḥ' : 'ḥa'), pa: ana ? arAnaPre(a, 'ح') : pre(a, 'ح') };
    out.bi[p] = bi; out.ha[p] = ha;
    const nt = lastPart(pre(bi.p, 'ma'), s => s.replace(/[aiu]$/, c => LANG[c]));
    nt[2] += 'š';
    const na = lastPart(pre(bi.pa, 'م'), s => s.replace(/وا$/, 'و').replace(/ى$/, 'ا'));
    na[2] += 'ش';
    out.neg_bi[p] = { p: nt, pa: na };
    out.neg_ha[p] = { p: pre(ha.p, 'miš '), pa: pre(ha.pa, 'مش ') };
  });
  for (const f in out) for (const p in out[f]) { const x = out[f][p]; x.tr = x.p.join(''); x.ar = x.pa.join(''); }
  return out;
}

// ---------- Alles erzeugen ----------
function build(F) {
  const D = parse(F || G.FORMEN);
  const { personen } = D;
  const P = p => personen[p] || { label: p, vi: 0, possM: '', possF: '' };
  const words = [], forms = [];
  const add = (w, form, p, x, de, extra) => {
    const f = Object.assign({
      id: `f|${w.art}|${w.wort}|${form}|${p}`, art: w.art, wort: w.wort, key: w.key, form, person: p, pi: PERSONEN.indexOf(p),
      tr: x.tr, ar: x.ar, de, p: x.p, pa: x.pa, lv: w.lv, hint: ''
    }, extra || {});
    if (!f.p) f.p = splitBy(first(f.tr), w.tr);
    if (!f.pa) f.pa = splitBy(first(f.ar), w.ar, true);
    forms.push(f);
    (w.forms[form] = w.forms[form] || {})[p] = f;
    return f;
  };

  // Präpositionen: alles ausgeschrieben
  D.praepInfo.forEach((x, wi) => {
    const w = { key: 'praep|' + x.key, art: 'praep', wort: x.key, ar: x.ar, tr: x.tr, de: x.de, lv: x.lv, note: x.note, wi, forms: {},
      formen: ['pos', 'neg'], matchAr: [x.ar], matchTr: [x.tr] };
    words.push(w);
    PERSONEN.forEach(p => {
      const r = (D.praep[x.key] || {})[p]; if (!r) return;
      add(w, 'pos', p, { tr: r.tr, ar: r.ar }, r.de);
      if (r.ntr) add(w, 'neg', p, { tr: r.ntr, ar: r.nar }, r.nde);
    });
    if (!w.forms.neg) w.formen = ['pos'];
  });

  // Nomen
  D.nomen.forEach((n, wi) => {
    const art = n.de.split(' ')[0], rest = n.de.slice(art.length + 1);
    const w = { key: 'nomen|' + n.tr, art: 'nomen', wort: n.tr, ar: n.ar, tr: n.tr, de: n.de, lv: n.lv, note: '', wi, forms: {}, klasse: n.k,
      formen: ['poss'], matchAr: [n.ar], matchTr: [n.tr] };
    words.push(w);
    if (n.k !== 'V' && !D.suffixe[n.k]) return;
    nomenFormen(n, D.suffixe).forEach((x, i) => {
      const p = PERSONEN[i], pp = P(p);
      const de = `${art === 'die' ? pp.possF : pp.possM} ${rest}${PERSON_HINWEIS[p] ? ' ' + PERSON_HINWEIS[p] : ''}`;
      add(w, 'poss', p, x, de);
    });
  });

  // Verben
  D.verben.forEach((v, wi) => {
    const inf = v.inf.split(',')[0].trim();
    const w = { key: 'verb|' + v.tr, art: 'verb', wort: v.tr, ar: v.ar, tr: v.tr, de: v.inf, lv: v.lv, wi, forms: {},
      klasse: v.k, regel: !v.vokal && !Object.keys(v.ex).length,
      note: `Vergangenheit (er): ${v.ptr} · ${v.par}`,
      formen: ['grund', 'bi', 'ha', 'neg_bi', 'neg_ha'], matchAr: [v.ar, v.par], matchTr: [v.tr, v.ptr] };
    words.push(w);
    const all = verbFormen(v);
    VERB_FORMEN.forEach(form => PERSONEN.forEach(p => {
      const pp = P(p), vf = v.de[pp.vi] || '', wd = WERDEN[pp.vi];
      const de = {
        grund: `(dass) ${pp.label} ${vf}`,
        bi: `${pp.label} ${vf}`,
        ha: `${pp.label} ${wd} ${inf}`,
        neg_bi: `${pp.label} ${vf} nicht`,
        neg_ha: `${pp.label} ${wd} nicht ${inf}`
      }[form];
      const hint = form === 'grund' ? `Nach ʕāyiz, lāzim, mumkin: ʕāyiz ${all.grund.ana.tr} = ich will ${inf}` : '';
      add(w, form, p, all[form][p], de, { hint });
    }));
  });

  // Reihenfolge für neue Karten: Stufe, dann Thema/Form, dann Wort (Dateireihenfolge), dann Person
  const RANG = { 'praep|pos': [0, 0], 'praep|neg': [1, 0], 'nomen|poss': [2, 0], 'verb|bi': [3, 0], 'verb|ha': [4, 0], 'verb|grund': [5, 0], 'verb|neg_bi': [6, 0], 'verb|neg_ha': [6, 1] };
  const wIdx = Object.fromEntries(words.map(w => [w.key, w.wi]));
  const key = f => { const r = RANG[f.art + '|' + f.form] || [9, 0]; return [f.lv, r[0], wIdx[f.key], r[1], f.pi]; };
  forms.sort((a, b) => { const x = key(a), y = key(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; });
  forms.forEach((f, i) => { f.ord = i; });

  const byId = Object.fromEntries(forms.map(f => [f.id, f]));
  const wordByKey = Object.fromEntries(words.map(w => [w.key, w]));
  const saetze = D.saetze.map(s => Object.assign({}, s, { form: byId[s.id] || null }));
  return { personen, words, forms, byId, wordByKey, saetze, pruefliste: D.pruefliste, errors: D.errors };
}

// Erlaubte Antworten (roh, noch nicht normalisiert): alle /-Varianten plus typisch ägyptische Schreibweisen.
function answerVariants(f) {
  const isVerb = f.art === 'verb', neg = /^neg/.test(f.form);
  const grow = (set, re, to) => { [...set].forEach(s => { const t = s.replace(re, to); if (t !== s) set.add(t); }); };
  const tr = new Set(String(f.tr).split('/').map(s => s.trim()).filter(Boolean));
  const ar = new Set(String(f.ar).split('/').map(s => s.trim()).filter(Boolean));
  if (isVerb) {
    grow(tr, /^(ma|m)?bi(?=[tyn])/, '$1b');        // bitiktib → btiktib, mabitiktibš → mabtiktibš
    grow(tr, /^(miš )?ḥa(?=[tyn])/, '$1ḥ');        // ḥatiktib → ḥtiktib
    grow(ar, /^(مش )?ح/, '$1ه');                    // حيكتب → هيكتب, حاكتب → هاكتب
    grow(ar, /وا$/, 'و');                           // بيكتبوا → بيكتبو
  }
  if (neg) {
    grow(tr, /^ma(?=\S)/, 'm');                     // mabaktibš → mbaktibš
    grow(ar, /^م(?!ا|ش )/, 'ما');                   // مبكتبش → مابكتبش
    grow(ar, /^ما(?=\S)/, 'م');
  }
  return { tr: [...tr], ar: [...ar] };
}

G.FormenEngine = { PERSONEN, VERB_FORMEN, FORM_NAME, parse, build, answerVariants, splitBy, first };
})(typeof window !== 'undefined' ? window : globalThis);
