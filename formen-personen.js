// Formen-Trainer: Personen und Suffix-Regeln. Ausschließlich Ägyptisch-Arabisch (Kairo), kein Hocharabisch.
// Reihenfolge der Personen ist überall gleich: ana, inta, inti, huwwa, hiyya, iḥna, intu, humma.
window.FORMEN = window.FORMEN || {};

// Format pro Zeile: Schlüssel | Pronomen arabisch | Pronomen Umschrift | Anzeige Deutsch | Deutsch Verb-Index (0=ich 1=du 2=er/sie 3=wir 4=ihr 5=sie Pl.) | Possessiv Deutsch m./n. | Possessiv Deutsch f./Pl.
FORMEN.personen = `
ana|أنا|ana|ich|0|mein|meine
inta|إنت|inta|du (m.)|1|dein|deine
inti|إنتي|inti|du (f.)|1|dein|deine
huwwa|هو|huwwa|er|2|sein|seine
hiyya|هي|hiyya|sie|2|ihr|ihre
iḥna|إحنا|iḥna|wir|3|unser|unsere
intu|إنتو|intu|ihr|4|euer|eure
humma|همّ|humma|sie (Pl.)|5|ihr|ihre
`;

// Possessivsuffixe an Nomen, je Nomen-Klasse (siehe formen-nomen.js).
// Werte in Personen-Reihenfolge, durch Komma getrennt.
// Spalte "kurz": 1 = an dieser Stelle wird der Kurzstamm benutzt (langer Vokal wird kurz vor zwei Konsonanten).
FORMEN.suffixe = {
  // K: endet auf einen Konsonanten nach Vokal (kitāb, ʔalam, raʔam)
  K:  { tr: ['i', 'ak', 'ik', 'u', 'ha', 'na', 'ku', 'hum'],      kurz: [0, 0, 0, 0, 1, 1, 1, 1] },
  // KK: endet auf zwei Konsonanten (ʔumm, uxt, ism, kalb): Hilfsvokal vor -ha, -na, -ku, -hum
  KK: { tr: ['i', 'ak', 'ik', 'u', 'aha', 'ina', 'uku', 'uhum'],  kurz: [0, 0, 0, 0, 0, 0, 0, 0] },
  // F: Femininum auf -a (ʕarabiyya): -a wird -it, dann wie K (ʕarabiyyiti, ʕarabiyyitha)
  F:  { tr: ['i', 'ak', 'ik', 'u', 'ha', 'na', 'ku', 'hum'],      kurz: [0, 0, 0, 0, 0, 0, 0, 0] },
  // Arabische Schrift: für alle Klassen gleich. Bei F wird ة zu ت.
  ar: ['ي', 'ك', 'ك', 'ه', 'ها', 'نا', 'كو', 'هم']
};
// V (endet auf Vokal, z. B. ʔabu, ʔaxu): Formen stehen ausgeschrieben in formen-nomen.js.
