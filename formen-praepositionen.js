// Formen-Trainer: Präpositionen mit Pronomensuffix, positiv und verneint (ma-…-š).
// Alle Formen ausgeschrieben (keine Regel nötig), weil Präpositionen viele Sonderformen haben.
// Ausschließlich Ägyptisch-Arabisch (Kairo), kein Hocharabisch.
// Format pro Zeile: Präposition | Person | Arabisch | Umschrift | Deutsch | verneint Arabisch | verneint Umschrift | verneint Deutsch
// Mehrere richtige Formen mit / trennen (wie in den Wortdateien). Leere Verneinungs-Felder = diese Verneinung wird nicht abgefragt.
window.FORMEN = window.FORMEN || {};

// Kopfzeilen der Präpositionen: Schlüssel | Arabisch | Umschrift | Deutsch | Stufe | Notiz
FORMEN.praepositionenInfo = `
ʕand|عند|ʕand|bei; haben|1|„haben“ heißt wörtlich „bei mir ist“: ʕandi ʕarabiyya = ich habe ein Auto.
maʕa|مع|maʕa|mit; dabeihaben|1|maʕāya fulūs = ich habe Geld dabei.
li|لـ|li-|für, zu; gehören|1|il-kitāb da liyya = das Buch ist für mich. malīš daʕwa = geht mich nichts an.
fi|في|fi|in|1|fīh = es gibt, mafīš = es gibt nicht.
min|من|min|von, aus|2|
`;

FORMEN.praepositionen = `
ʕand|ana|عندي|ʕandi|ich habe|معنديش|maʕandīš|ich habe nicht / kein
ʕand|inta|عندك|ʕandak|du hast (m.)|معندكش|maʕandakš|du hast nicht / kein (m.)
ʕand|inti|عندك|ʕandik|du hast (f.)|معندكيش|maʕandikīš|du hast nicht / kein (f.)
ʕand|huwwa|عنده|ʕandu|er hat|معندوش|maʕandūš|er hat nicht / kein
ʕand|hiyya|عندها|ʕandaha|sie hat|معندهاش|maʕandahāš|sie hat nicht / kein
ʕand|iḥna|عندنا|ʕandina|wir haben|معندناش|maʕandināš|wir haben nicht / kein
ʕand|intu|عندكو|ʕanduku|ihr habt|معندكوش|maʕandukūš|ihr habt nicht / kein
ʕand|humma|عندهم|ʕanduhum|sie haben|معندهمش|maʕanduhumš|sie haben nicht / kein

maʕa|ana|معايا|maʕāya|mit mir; ich habe dabei|مامعاياش/معيش|mamaʕayāš/maʕīš|ich habe nicht dabei
maʕa|inta|معاك|maʕāk|mit dir (m.); du hast dabei|مامعاكش|mamaʕakš|du hast nicht dabei (m.)
maʕa|inti|معاكي|maʕāki|mit dir (f.); du hast dabei|مامعاكيش|mamaʕakīš|du hast nicht dabei (f.)
maʕa|huwwa|معاه|maʕā|mit ihm; er hat dabei|مامعاهوش|mamaʕahūš|er hat nicht dabei
maʕa|hiyya|معاها|maʕāha|mit ihr; sie hat dabei|مامعاهاش|mamaʕahāš|sie hat nicht dabei
maʕa|iḥna|معانا|maʕāna|mit uns; wir haben dabei|مامعاناش|mamaʕanāš|wir haben nicht dabei
maʕa|intu|معاكو|maʕāku|mit euch; ihr habt dabei|مامعاكوش|mamaʕakūš|ihr habt nicht dabei
maʕa|humma|معاهم|maʕāhum|mit ihnen; sie haben dabei|مامعاهمش|mamaʕahumš|sie haben nicht dabei

li|ana|ليّا|liyya|für mich, mir|مليش|malīš|ich habe kein … (malīš daʕwa: geht mich nichts an)
li|inta|ليك|lak|für dich, dir (m.)|ملكش|malakš|du hast kein … (m.)
li|inti|ليكي|liki|für dich, dir (f.)|ملكيش|malkīš|du hast kein … (f.)
li|huwwa|ليه|lu|für ihn, ihm|ملوش|malūš|er hat kein …
li|hiyya|ليها|laha|für sie, ihr|ملهاش|malhāš|sie hat kein …
li|iḥna|لينا|lina|für uns|ملناش|malnāš|wir haben kein …
li|intu|ليكو|luku|für euch|ملكوش|malkūš|ihr habt kein …
li|humma|ليهم|luhum|für sie, ihnen (Pl.)|ملهمش|malhumš|sie haben kein … (Pl.)

fi|ana|فيّا|fiyya|in mir, an mir|مفياش|mafiyyāš|nicht in mir
fi|inta|فيك|fīk|in dir (m.)|مفيكش|mafikš|nicht in dir (m.)
fi|inti|فيكي|fīki|in dir (f.)|مفيكيش|mafikīš|nicht in dir (f.)
fi|huwwa|فيه|fīh|in ihm; es gibt|مفيش|mafīš|es gibt nicht / kein
fi|hiyya|فيها|fīha|in ihr|مفيهاش|mafihāš|nicht in ihr
fi|iḥna|فينا|fīna|in uns|مفيناش|mafināš|nicht in uns
fi|intu|فيكو|fīku|in euch|مفيكوش|mafikūš|nicht in euch
fi|humma|فيهم|fīhum|in ihnen|مفيهمش|mafihumš|nicht in ihnen

min|ana|منّي|minni|von mir|||
min|inta|منّك|minnak|von dir (m.)|||
min|inti|منّك|minnik|von dir (f.)|||
min|huwwa|منّه|minnu|von ihm|||
min|hiyya|منها|minha|von ihr|||
min|iḥna|منّا|minna|von uns|||
min|intu|منكو|minku|von euch|||
min|humma|منهم|minhum|von ihnen|||
`;
