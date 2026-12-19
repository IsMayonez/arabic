#!/usr/bin/env node
// Prüft die Formen-Daten und den Formen-Generator.
// Aufruf im Projektordner: node tools/formen-pruefen.js
// Gibt OK aus oder listet alle Abweichungen auf (Exit-Code 1).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const files = ['formen-personen.js', 'formen-praepositionen.js', 'formen-nomen.js', 'formen-verben.js', 'formen-saetze.js', 'formen-pruefliste.js', 'formen-engine.js'];
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });

const E = ctx.FormenEngine;
const D = E.build(ctx.FORMEN);
const bad = D.errors.slice();

// 1. Prüfliste: jede Zeile muss exakt herauskommen
for (const r of D.pruefliste) {
  const f = D.byId[r.id];
  if (!f) { bad.push(`formen-pruefliste.js: Form ${r.id} gibt es nicht\n    ${r.line}`); continue; }
  if (f.tr !== r.tr || f.ar !== r.ar) bad.push(`formen-pruefliste.js: ${r.id}\n    erwartet: ${r.tr}  ${r.ar}\n    erzeugt:  ${f.tr}  ${f.ar}`);
}

// 2. Lückensätze: Bezug muss existieren und die erste Antwort gleich der Lösung sein
for (const s of D.saetze) {
  const f = s.form;
  if (!f) { bad.push(`formen-saetze.js: Bezug „${s.bezug}“ zeigt auf keine Form (${s.id})\n    ${s.line}`); continue; }
  if (E.first(f.tr) !== E.first(s.str) || E.first(f.ar) !== E.first(s.sar)) bad.push(`formen-saetze.js: Lösung passt nicht zu ${s.id}\n    Satz: ${E.first(s.str)}  ${E.first(s.sar)}\n    Form: ${E.first(f.tr)}  ${E.first(f.ar)}`);
}

// 3. Plausibilität: Teile ergeben die erste Form, keine leeren Formen, keine doppelten Ids
const seen = new Set();
for (const f of D.forms) {
  if (seen.has(f.id)) bad.push(`doppelte Form ${f.id}`);
  seen.add(f.id);
  if (!f.tr || !f.ar || !f.de) bad.push(`leere Form ${f.id}`);
  if (f.p.join('') !== E.first(f.tr) || f.pa.join('') !== E.first(f.ar)) bad.push(`Teile passen nicht zur Form ${f.id}: ${f.p.join('+')} / ${f.pa.join('+')}`);
}

if (bad.length) {
  console.log(`${bad.length} Problem(e):\n`);
  bad.forEach(b => console.log('- ' + b));
  process.exit(1);
}
console.log(`OK: ${D.words.length} Wörter, ${D.forms.length} Formen, ${D.pruefliste.length} Prüfformen, ${D.saetze.length} Lückensätze.`);
