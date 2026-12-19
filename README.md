# Kalām Maṣri – Vokabeltrainer für Ägyptisch-Arabisch

Statische Webapp (nur HTML, CSS, JavaScript, kein Server, kein Build). 1089 Wörter des ägyptischen Dialekts (ʕāmmiyya, kein Hocharabisch) in 17 Themen und 3 Stufen.

## Funktionen

- **Lernen:** Karteikarten mit Wiederholungssystem (wie Anki). Du bewertest jede Karte mit Nochmal / Schwer / Gut / Leicht, die App plant die nächste Wiederholung. Standard: 15 neue Wörter pro Tag, Stufe 1 (Basis) zuerst.
- **Quiz:** Multiple Choice mit 4 Antworten, Ablenker aus demselben Thema.
- **Schreiben:** Deutsches Wort sehen, ägyptisch eintippen, in arabischer Schrift oder Umschrift (3 = ʕ, 2 = ʔ, 7 = ḥ, kh, sh, gh gehen auch).
- **Wortliste:** alle Wörter durchsuchen und filtern, mit Lernstatus.
- **Optionen:** Richtung (AR→DE, DE→AR, gemischt), Themen, Stufen, Umschrift ein/aus, Fortschritt kopieren und auf ein anderes Gerät übertragen.
- Fortschritt wird im Browser gespeichert (localStorage). Tastatur: Leertaste = aufdecken, 1–4 = bewerten.

## Auf GitHub Pages veröffentlichen

1. Auf github.com ein neues Repository anlegen, z. B. `aegyptisch-vokabeln` (öffentlich; private Repos brauchen für Pages ein bezahltes Konto).
2. „Add file“ → „Upload files“ und diese Dateien hochladen: `index.html`, `style.css`, `app.js`, `words1.js` bis `words4.js` (README ist optional). Dann „Commit changes“.
3. Im Repository: **Settings → Pages** → bei „Source“ **Deploy from a branch** wählen, Branch `main`, Ordner `/ (root)`, **Save**.
4. Nach ein bis zwei Minuten läuft die App unter `https://DEIN-NAME.github.io/aegyptisch-vokabeln/`.

Tipp: Auf dem Handy die Seite öffnen und „Zum Home-Bildschirm“ wählen, dann startet sie wie eine App.

Man kann `index.html` auch einfach lokal per Doppelklick öffnen.

## Wörter ändern oder ergänzen

Die Wörter stehen in `words1.js` bis `words4.js`, eine Zeile pro Wort:

```
Arabisch|Umschrift|Deutsch|Stufe|Notiz
عايز|ʕāyiz|wollend (ich will)|1|f. ʕayza, Pl. ʕayzīn
```

Ein neues Thema ist ein neuer `WORDS.push(["Thema", \`...\`]);`-Block. Der Fortschritt hängt an Arabisch + Deutsch: wenn du eins davon änderst, gilt das Wort als neu.
