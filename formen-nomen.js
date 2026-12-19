// Formen-Trainer: Nomen mit Possessivsuffix (mein Buch, dein Auto …).
// Ausschließlich Ägyptisch-Arabisch (Kairo), kein Hocharabisch.
//
// Format pro Zeile:
// Arabisch | Umschrift | Deutsch mit Artikel | Klasse | Stamm vor Suffix | Kurzstamm | Stufe | Formen Umschrift (nur V) | Formen Arabisch (nur V)
//
// Klassen (Regeln in formen-personen.js → FORMEN.suffixe):
//   K  = endet auf Konsonant nach Vokal. Kurzstamm vor -ha/-na/-ku/-hum, falls angegeben (kitāb → kitabha).
//   KK = endet auf zwei Konsonanten. Hilfsvokal: ʔumm → ʔummaha, ʔummina, ʔummuku, ʔummuhum.
//   F  = Femininum auf -a. -a wird -it: ʕarabiyya → ʕarabiyyiti, ʕarabiyyitha. Arabisch: ة → ت.
//   V  = endet auf Vokal. Alle 8 Formen ausgeschrieben (Komma-getrennt, Personen-Reihenfolge).
// "Stamm vor Suffix" leer = Umschrift selbst (bei F: Umschrift ohne -a, plus -it).
// Deutsch: der/das → mein, dein …; die → meine, deine … (Possessiv steht in formen-personen.js).
window.FORMEN = window.FORMEN || {};

FORMEN.nomen = `
كتاب|kitāb|das Buch|K||kitab|1
قلم|ʔalam|der Stift|K|||1
رقم|raʔam|die Nummer|K|||1
بلد|balad|das Land|K|||2
خال|xāl|der Onkel (mütterlicherseits)|K||xal|2
فلوس|fulūs|das Geld|K||fulus|1
اسم|ism|der Name|KK|||1
أم|ʔumm|die Mutter|KK|||1
أخت|uxt|die Schwester|KK|||1
بنت|bint|die Tochter|KK|||1
ابن|ibn|der Sohn|KK|||1
عم|ʕamm|der Onkel (väterlicherseits)|KK|||2
أهل|ʔahl|die Familie|KK|||1
صاحب|ṣāḥib|der Freund|KK|ṣaḥb||1
شغل|šuġl|die Arbeit|KK|||1
وقت|waʔt|die Zeit|KK|||1
كلب|kalb|der Hund|KK|||2
قلب|ʔalb|das Herz|KK|||2
أكل|ʔakl|das Essen|KK|||1
عربية|ʕarabiyya|das Auto|F|||1
شقة|šaʔʔa|die Wohnung|F|||1
شنطة|šanṭa|die Tasche|F|||1
عمة|ʕamma|die Tante (väterlicherseits)|F|||2
فكرة|fikra|die Idee|F|||2
قطة|ʔuṭṭa|die Katze|F|||2
أبو|ʔabu|der Vater|V|||1|ʔabūya,ʔabūk,ʔabūki,ʔabū,ʔabūha,ʔabūna,ʔabūku,ʔabūhum|أبويا,أبوك,أبوكي,أبوه,أبوها,أبونا,أبوكو,أبوهم
أخو|ʔaxu|der Bruder|V|||1|ʔaxūya,ʔaxūk,ʔaxūki,ʔaxū,ʔaxūha,ʔaxūna,ʔaxūku,ʔaxūhum|أخويا,أخوك,أخوكي,أخوه,أخوها,أخونا,أخوكو,أخوهم
`;
