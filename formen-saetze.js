// Formen-Trainer: Lückensätze für die Übung „Lückensatz“.
// Ausschließlich Ägyptisch-Arabisch (Kairo), kein Hocharabisch. ___ markiert die Lücke.
//
// Format pro Zeile:
// Deutsch | Arabisch mit ___ | Umschrift mit ___ | Lösung Arabisch | Lösung Umschrift | Thema | Bezug | Hinweis (optional)
// Thema: praeposition, nomen, verb.
// Bezug: welche Form abgefragt wird, damit der Satz zum Fortschritt dieser Form zählen kann.
//   praeposition: Präposition:Person (ʕand:ana), verneint mit :neg (ʕand:ana:neg)
//   nomen:        Umschrift:Person (kitāb:ana)
//   verb:         Umschrift:Form:Person, Form = grund, bi, ha, neg_bi, neg_ha (yiktib:bi:ana)
window.FORMEN = window.FORMEN || {};

FORMEN.saetze = `
Ich habe ein Auto.|___ عربية.|___ ʕarabiyya.|عندي|ʕandi|praeposition|ʕand:ana|
Hast du (m.) Zeit?|___ وقت؟|___ waʔt?|عندك|ʕandak|praeposition|ʕand:inta|
Ich habe keine Zeit.|___ وقت.|___ waʔt.|معنديش|maʕandīš|praeposition|ʕand:ana:neg|
Sie hat keine Kinder.|___ عيال.|___ ʕiyāl.|معندهاش|maʕandahāš|praeposition|ʕand:hiyya:neg|
Ich habe kein Geld dabei.|___ فلوس.|___ fulūs.|مامعاياش/معيش|mamaʕayāš/maʕīš|praeposition|maʕa:ana:neg|Beides geht: maʕīš ist die kurze Alltagsform.
Komm mit uns!|تعالى ___!|taʕāla ___!|معانا|maʕāna|praeposition|maʕa:iḥna|
Ist dein (m.) Pass bei dir?|الباسبور ___؟|il-basbōr ___?|معاك|maʕāk|praeposition|maʕa:inta|
Es gibt kein Brot.|___ عيش.|___ ʕēš.|مفيش|mafīš|praeposition|fi:huwwa:neg|
Gibt es Wasser?|___ ميّة؟|___ mayya?|فيه|fīh|praeposition|fi:huwwa|
Das ist für dich (f.).|ده ___.|da ___.|ليكي|liki|praeposition|li:inti|
Das geht mich nichts an.|___ دعوة.|___ daʕwa.|مليش|malīš|praeposition|li:ana:neg|
Das ist mein Buch.|ده ___.|da ___.|كتابي|kitābi|nomen|kitāb:ana|
Wo ist dein (m.) Auto?|فين ___؟|fēn ___?|عربيتك|ʕarabiyyitak|nomen|ʕarabiyya:inta|
Ihre (sie, Sg.) Wohnung ist groß.|___ كبيرة.|___ kbīra.|شقتها|šaʔʔitha|nomen|šaʔʔa:hiyya|
Mein Vater arbeitet in Kairo.|___ بيشتغل في مصر.|___ biyištaġal fi maṣr.|أبويا|ʔabūya|nomen|ʔabu:ana|Maṣr heißt im Alltag Kairo und Ägypten.
Wie heißt du (f.)?|___ إيه؟|___ ē?|اسمك|ismik|nomen|ism:inti|
Das ist unser Freund.|ده ___.|da ___.|صاحبنا|ṣaḥbina|nomen|ṣāḥib:iḥna|
Ich schreibe gerade eine Nachricht.|___ رسالة.|___ risāla.|باكتب|baktib|verb|yiktib:bi:ana|
Was machst du (m.)?|___ إيه؟|___ ē?|بتعمل|bitiʕmil|verb|yiʕmil:bi:inta|
Wir gehen morgen ans Meer.|بكرة ___ البحر.|bukra ___ il-baḥr.|حنروح|ḥanirūḥ|verb|yirūḥ:ha:iḥna|
Ich verstehe nicht.|أنا ___.|ana ___.|مبافهمش|mabafhamš|verb|yifham:neg_bi:ana|
Er isst kein Fleisch.|___ لحمة.|___ laḥma.|مبياكلش|mabiyākulš|verb|yākul:neg_bi:huwwa|
Sie (Pl.) sprechen Arabisch.|___ عربي.|___ ʕarabi.|بيتكلموا|biyitkallimu|verb|yitkallim:bi:humma|
Ich werde nicht kommen.|___.|___.|مش حاجي|miš ḥāgi|verb|yīgi:neg_ha:ana|
Ich will Tee trinken.|عايز ___ شاي.|ʕāyiz ___ šāy.|أشرب|ašrab|verb|yišrab:grund:ana|Nach ʕāyiz steht die Grundform ohne b-.
Was willst du (f.) essen?|عايزة ___ إيه؟|ʕayza ___ ē?|تاكلي|tākli|verb|yākul:grund:inti|Nach ʕāyiz steht die Grundform ohne b-.
Liest du (f.) Bücher?|إنتي ___ كتب؟|inti ___ kutub?|بتقري|bitiʔri|verb|yiʔra:bi:inti|
Ihr vergesst immer alles.|إنتو دايماً ___ كل حاجة.|intu dayman ___ kull ḥāga.|بتنسوا|bitinsu|verb|yinsa:bi:intu|
Ich trinke keinen Kaffee.|أنا ___ قهوة.|ana ___ ʔahwa.|مباشربش|mabašrabš|verb|yišrab:neg_bi:ana|
Sie reist nächste Woche.|___ الأسبوع الجاي.|___ il-usbūʕ ig-gayy.|حتسافر|ḥatisāfir|verb|yisāfir:ha:hiyya|
`;
