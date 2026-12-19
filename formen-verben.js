// Formen-Trainer: Verben im Präsens (Grundform, b-, ḥa-) und ihre Verneinung.
// Ausschließlich Ägyptisch-Arabisch (Kairo), kein Hocharabisch.
//
// Format pro Zeile:
// Arabisch (er, Präsens ohne b-) | Umschrift (er, Präsens ohne b-) | Vergangenheit er (Umschrift) | Vergangenheit er (Arabisch)
//   | Deutsch Infinitiv | Deutsch Präsens: ich,du,er,wir,ihr,sie | Klasse | Stufe | Vokalstamm | Ausnahmen
//
// Klasse: regulär, hohl, schwach, verdoppelt, unregelmäßig. Für das Präsens nur Info (für die spätere Vergangenheit wichtig).
// Vokalstamm: Stamm ohne Personen-Vorsilbe, an den -i (inti) und -u (intu, humma) gehängt werden,
//   falls er anders ist als die Regel ergibt (z. B. yākul → tākli, yāklu: Vokalstamm "ākl").
//   Leer = Regel: Umschrift ohne y; endet sie auf Vokal (yimši, yinsa), fällt der Vokal weg.
// Ausnahmen: Einzelformen, die von der Regel abweichen. Format: person=Umschrift/Arabisch; mehrere mit Semikolon.
//   Eine Ausnahme bei "ana" gilt auch für die b- und ḥa-Form (bāgi, ḥāgi werden davon abgeleitet).
window.FORMEN = window.FORMEN || {};

FORMEN.verben = `
يكتب|yiktib|katab|كتب|schreiben|schreibe,schreibst,schreibt,schreiben,schreibt,schreiben|regulär|1||
يروح|yirūḥ|rāḥ|راح|(hin)gehen|gehe,gehst,geht,gehen,geht,gehen|hohl|1||
يشوف|yišūf|šāf|شاف|sehen|sehe,siehst,sieht,sehen,seht,sehen|hohl|1||
يعمل|yiʕmil|ʕamal|عمل|machen|mache,machst,macht,machen,macht,machen|regulär|1||
يعرف|yiʕraf|ʕirif|عرف|wissen, kennen|weiß,weißt,weiß,wissen,wisst,wissen|regulär|1||
يشرب|yišrab|širib|شرب|trinken|trinke,trinkst,trinkt,trinken,trinkt,trinken|regulär|1||
ياكل|yākul|kal|كل|essen|esse,isst,isst,essen,esst,essen|unregelmäßig|1|ākl|
ياخد|yāxud|xad|خد|nehmen|nehme,nimmst,nimmt,nehmen,nehmt,nehmen|unregelmäßig|1|āxd|
ييجي|yīgi|gih|جه|kommen|komme,kommst,kommt,kommen,kommt,kommen|unregelmäßig|1||ana=āgi/آجي
يقول|yiʔūl|ʔāl|قال|sagen|sage,sagst,sagt,sagen,sagt,sagen|hohl|1||
يحب|yiḥibb|ḥabb|حب|mögen, lieben|mag,magst,mag,mögen,mögt,mögen|verdoppelt|1||
ينام|yinām|nām|نام|schlafen|schlafe,schläfst,schläft,schlafen,schlaft,schlafen|hohl|1||
يمشي|yimši|miši|مشي|(zu Fuß) gehen, weggehen|laufe,läufst,läuft,laufen,lauft,laufen|schwach|1||
ينسى|yinsa|nisi|نسي|vergessen|vergesse,vergisst,vergisst,vergessen,vergesst,vergessen|schwach|1||
يقرا|yiʔra|ʔara|قرا|lesen|lese,liest,liest,lesen,lest,lesen|schwach|1||
يدي|yiddi|idda|ادى|geben|gebe,gibst,gibt,geben,gebt,geben|schwach|1||
يفهم|yifham|fihim|فهم|verstehen|verstehe,verstehst,versteht,verstehen,versteht,verstehen|regulär|1||
يقدر|yiʔdar|ʔidir|قدر|können|kann,kannst,kann,können,könnt,können|regulär|1||
يشتغل|yištaġal|ištaġal|اشتغل|arbeiten|arbeite,arbeitest,arbeitet,arbeiten,arbeitet,arbeiten|regulär|2||
يتكلم|yitkallim|itkallim|اتكلم|sprechen|spreche,sprichst,spricht,sprechen,sprecht,sprechen|regulär|2||
يسافر|yisāfir|sāfir|سافر|reisen|reise,reist,reist,reisen,reist,reisen|regulär|2|isāfr|
يستنى|yistanna|istanna|استنى|warten|warte,wartest,wartet,warten,wartet,warten|schwach|2||
`;
