// Formen-Trainer: handgeprüfte Formen als Sicherheitsnetz für den Formen-Generator.
// Der Generator muss für jede Zeile genau diese Umschrift und dieses Arabisch erzeugen.
// Abweichung = Fehler in der Regel oder in den Daten. Nicht automatisch erzeugen, nur von Hand ergänzen.
//
// Format pro Zeile: Art | Wort (Umschrift wie in der Datendatei) | Form | Person | erwartete Umschrift | erwartetes Arabisch
// Art: nomen oder verb. Form bei nomen: poss. Form bei verb: grund, bi, ha, neg_bi, neg_ha.
window.FORMEN = window.FORMEN || {};

FORMEN.pruefliste = `
nomen|kitāb|poss|ana|kitābi|كتابي
nomen|kitāb|poss|hiyya|kitabha|كتابها
nomen|kitāb|poss|humma|kitabhum|كتابهم
nomen|ʔalam|poss|iḥna|ʔalamna|قلمنا
nomen|fulūs|poss|intu|fulusku|فلوسكو
nomen|ism|poss|inti|ismik|اسمك
nomen|ism|poss|hiyya|ismaha|اسمها
nomen|ʔumm|poss|iḥna|ʔummina|أمنا
nomen|uxt|poss|intu|uxtuku|أختكو
nomen|ṣāḥib|poss|ana|ṣaḥbi|صاحبي
nomen|ṣāḥib|poss|humma|ṣaḥbuhum|صاحبهم
nomen|ʕarabiyya|poss|ana|ʕarabiyyiti|عربيتي
nomen|ʕarabiyya|poss|hiyya|ʕarabiyyitha|عربيتها
nomen|šaʔʔa|poss|inta|šaʔʔitak|شقتك
nomen|ʔabu|poss|ana|ʔabūya|أبويا
nomen|ʔabu|poss|inti|ʔabūki|أبوكي
nomen|ʔaxu|poss|huwwa|ʔaxū|أخوه
verb|yiktib|grund|ana|aktib|أكتب
verb|yiktib|grund|inti|tiktibi|تكتبي
verb|yiktib|bi|ana|baktib|باكتب
verb|yiktib|bi|inta|bitiktib|بتكتب
verb|yiktib|bi|huwwa|biyiktib|بيكتب
verb|yiktib|bi|iḥna|biniktib|بنكتب
verb|yiktib|bi|humma|biyiktibu|بيكتبوا
verb|yiktib|ha|ana|ḥaktib|حاكتب
verb|yiktib|ha|hiyya|ḥatiktib|حتكتب
verb|yiktib|neg_bi|ana|mabaktibš|مباكتبش
verb|yiktib|neg_bi|inti|mabitiktibīš|مبتكتبيش
verb|yiktib|neg_bi|intu|mabitiktibūš|مبتكتبوش
verb|yiktib|neg_ha|ana|miš ḥaktib|مش حاكتب
verb|yirūḥ|bi|ana|barūḥ|باروح
verb|yirūḥ|ha|iḥna|ḥanirūḥ|حنروح
verb|yiḥibb|bi|inti|bitiḥibbi|بتحبي
verb|yākul|grund|ana|ākul|آكل
verb|yākul|grund|inti|tākli|تاكلي
verb|yākul|bi|ana|bākul|باكل
verb|yākul|bi|humma|biyāklu|بياكلوا
verb|yākul|neg_bi|huwwa|mabiyākulš|مبياكلش
verb|yāxud|ha|ana|ḥāxud|حاخد
verb|yāxud|bi|intu|bitāxdu|بتاخدوا
verb|yīgi|grund|ana|āgi|آجي
verb|yīgi|bi|ana|bāgi|باجي
verb|yīgi|bi|huwwa|biyīgi|بييجي
verb|yīgi|ha|intu|ḥatīgu|حتيجوا
verb|yīgi|neg_ha|ana|miš ḥāgi|مش حاجي
verb|yimši|grund|inti|timši|تمشي
verb|yimši|bi|intu|bitimšu|بتمشوا
verb|yimši|neg_bi|huwwa|mabiyimšīš|مبيمشيش
verb|yinsa|grund|ana|ansa|أنسى
verb|yinsa|bi|inti|bitinsi|بتنسي
verb|yinsa|neg_bi|huwwa|mabiyinsāš|مبينساش
verb|yiʔra|bi|inti|bitiʔri|بتقري
verb|yiʔra|neg_bi|ana|mabaʔrāš|مباقراش
verb|yiddi|bi|humma|biyiddu|بيدوا
verb|yisāfir|bi|inti|bitisāfri|بتسافري
verb|yistanna|bi|inti|bitistanni|بتستني
verb|yistanna|neg_bi|iḥna|mabinistannāš|مبنستناش
verb|yitkallim|bi|humma|biyitkallimu|بيتكلموا
verb|yifham|neg_bi|ana|mabafhamš|مبافهمش
`;
