Ägyptisch arabisch lernapp

## Formen-Trainer

Der Tab **Formen** übt Wortformen statt einzelner Wörter: Präpositionen mit Endung (ʕandi, maʕāya, maʕandīš), Nomen mit Besitz (kitābi, ʕarabiyyitak) und Verben im Präsens (aktib, baktib, ḥaktib, mabaktibš, miš ḥaktib). Jede Form ist eine eigene Karte im selben Wiederholungssystem wie die Wörter und wird über den Gist mit synchronisiert (Ids wie `f|verb|yiktib|bi|inti`).

Alles ist nur Ägyptisch-Arabisch (Kairo), kein Hocharabisch.

### Dateien

| Datei | Inhalt |
| --- | --- |
| `formen-personen.js` | die 8 Personen (ana … humma) mit deutschen Bezeichnungen und Possessiven, dazu die Suffix-Regeln für Nomen |
| `formen-praepositionen.js` | Präpositionen; alle Formen ausgeschrieben, positiv und verneint |
| `formen-nomen.js` | Nomen mit Klasse K, KK, F oder V (V: alle 8 Formen ausgeschrieben) |
| `formen-verben.js` | Verben: Er-Form im Präsens, Vergangenheit, Deutsch, Klasse, Stufe, Vokalstamm, Ausnahmen |
| `formen-saetze.js` | Lückensätze, jeder zeigt mit „Bezug“ auf die Form, die er abfragt |
| `formen-pruefliste.js` | von Hand geprüfte Formen, die der Generator genau so erzeugen muss |
| `formen-engine.js` | erzeugt aus den Daten alle Formen (ohne DOM, läuft auch unter Node) |
| `formen-ui.js` | die Oberfläche: Tab, Formentabelle, Optionen, Knopf in der Wortliste |

Das Format jeder Datei steht im Kommentar oben in der Datei. `/` in einem Feld heißt: mehrere richtige Antworten, die erste wird angezeigt.

### Ein Verb hinzufügen

Eine Zeile in `formen-verben.js`, zum Beispiel:

```
يلعب|yilʕab|liʕib|لعب|spielen|spiele,spielst,spielt,spielen,spielt,spielen|regulär|1||
```

Die Formen entstehen aus der Er-Form (yilʕab / يلعب). Nur wenn eine Form anders ist als die Regel:

- **Vokalstamm** (vorletzte Spalte): der Stamm, an den -i (inti) und -u (intu, humma) kommen, z. B. `ākl` für yākul → tākli, yāklu.
- **Ausnahmen** (letzte Spalte): einzelne Formen, `person=Umschrift/Arabisch`, mehrere mit `;`, z. B. `ana=āgi/آجي`. Eine Ausnahme bei ana gilt auch für b- und ḥa- (bāgi, ḥāgi).

Lieber einen Vokalstamm oder eine Ausnahme eintragen als die Regeln im Code zu ändern.

### Prüfen

```
node tools/formen-pruefen.js
```

Prüft, dass jede Zeile aller Datendateien stimmt, dass jede Zeile der Prüfliste genau herauskommt und dass jeder Lückensatz auf eine passende Form zeigt. Gibt `OK` aus oder listet die Abweichungen auf. Nach jeder Änderung an den Formen-Dateien ausführen; neue schwierige Formen gern in `formen-pruefliste.js` eintragen.
