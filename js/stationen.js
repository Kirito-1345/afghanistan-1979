/*
  Alle Texte der Website stehen in dieser Datei.
  Zum Ändern nur den Text zwischen den Anführungszeichen bearbeiten, speichern
  und die Seite im Browser neu laden (F5). Pro Station und Akteur höchstens drei Stichpunkte.

  "kurz" (wenn vorhanden) steht statt des Datums in der Zeitleiste unten.
  "regiert" sind die Zeilen im Namensschild oben rechts auf der Karte.
  "ort" ist [Länge, Breite] der Marke in der Übersicht (die Welt hat keine).
  "info" ist die große Zahl im roten Feld (zahl, text, quelle); sie darf fehlen.
  "ebenen" legt fest, was die Karte zusätzlich zeigt. Diese Namen nicht ändern.
*/
window.STATIONEN = [
  {
    id: "welt",
    datum: "1970er",
    titel: "Die Welt im Kalten Krieg",
    punkte: [
      "Zwei Blöcke stehen sich gegenüber: NATO und Warschauer Pakt",
      "USA und UdSSR ringen weltweit um Einfluss",
      "Afghanistan liegt an der Südgrenze der Sowjetunion"
    ],
    ebenen: ["welt"],
    regiert: [],
    ort: null
  },
  {
    id: "lage",
    datum: "Vor 1978",
    titel: "Die Ausgangslage",
    punkte: [
      "Afghanistan grenzt direkt an die Sowjetunion",
      "Offiziell neutral, aber mit viel sowjetischer Hilfe",
      "Iran und Pakistan sind mit dem Westen verbündet"
    ],
    ebenen: ["bloecke"],
    regiert: ["Daoud (seit 1973)"],
    ort: [64.5, 33.5]
  },
  {
    id: "saur",
    datum: "April 1978",
    titel: "Kommunisten übernehmen die Macht",
    punkte: [
      "Umsturz in Kabul (Saur-Revolution)",
      "Radikale Reformen, z. B. bei Landbesitz und Ehe",
      "Widerstand im Land, Streit in der Partei"
    ],
    ebenen: ["kabul"],
    regiert: ["bisher: Daoud", "neu: Taraki"],
    ort: [69.17, 34.53]
  },
  {
    id: "herat",
    datum: "März 1979",
    titel: "Aufstand in Herat",
    punkte: [
      "Bevölkerung und Soldaten erheben sich",
      "Kabul bittet Moskau um Truppen",
      "Moskau lehnt ab und schickt Waffen und Berater"
    ],
    ebenen: ["herat"],
    regiert: ["Taraki"],
    ort: [62.2, 34.34]
  },
  {
    id: "kreml",
    datum: "März–Dezember 1979",
    kurz: "Kreml",
    titel: "Die Entscheidung im Kreml",
    punkte: [
      "März: Das Politbüro sagt Nein zu Truppen",
      "September: Amin stürzt Taraki und lässt ihn im Oktober töten",
      "12. Dezember: Ein kleiner Kreis um Breschnew sagt Ja"
    ],
    ebenen: ["kreml"],
    regiert: ["bis September: Taraki", "dann: Amin"],
    ort: [37.62, 55.75]
  },
  {
    id: "warum",
    datum: "Damals und heute",
    kurz: "Warum?",
    titel: "Warum marschierten sie ein?",
    punkte: [
      "Viele im Westen vermuten damals: Moskau will ans Meer",
      "Die Akten zeigen: Moskau misstraut Amin",
      "Dazu Angst vor US-Einfluss und US-Raketen"
    ],
    ebenen: ["warum"],
    regiert: ["Amin"],
    ort: [37.62, 55.75]
  },
  {
    id: "einmarsch",
    datum: "Dezember 1979",
    kurz: "Dez. 1979",
    titel: "Der Einmarsch",
    punkte: [
      "Ab 25. Dezember: Luftbrücke nach Kabul, Bodentruppen über Termez und Kuschka",
      "27./28. Dezember: Palast gestürmt, Amin tot, Karmal eingesetzt",
      "Einziger Einmarsch der UdSSR außerhalb des Ostblocks im Kalten Krieg"
    ],
    info: {
      zahl: "104 : 18",
      text: "Staaten fordern in der UNO den Abzug der fremden Truppen (14. Januar 1980)",
      quelle: "UN Digital Library"
    },
    ebenen: ["einmarsch"],
    regiert: ["bisher: Amin", "neu: Karmal"],
    ort: [67.28, 37.22]
  },
  {
    id: "krieg",
    datum: "1980–1988",
    titel: "Ein langer Krieg",
    punkte: [
      "Die Armee hält die Städte, auf dem Land kämpfen die Mudschahedin",
      "Ein Stellvertreterkrieg: USA, Pakistan, Saudi-Arabien u. a. helfen dem Widerstand",
      "Millionen fliehen nach Pakistan und Iran"
    ],
    info: {
      zahl: "6,2 Mio.",
      text: "Geflüchtete in Pakistan und Iran auf dem Höchststand (um 1990)",
      quelle: "UNHCR 1997"
    },
    ebenen: ["kampf", "flucht", "hilfe"],
    regiert: ["Karmal", "ab 1986: Nadschibullah"],
    ort: [67.5, 33.0]
  },
  {
    id: "abzug",
    datum: "1988–1989",
    titel: "Der Abzug",
    punkte: [
      "Gorbatschow will den Krieg beenden: eine „blutende Wunde“",
      "Neue Entspannung mit dem Westen: April 1988 Genfer Abkommen",
      "15. Februar 1989: Die letzten Truppen gehen"
    ],
    ebenen: ["abzug"],
    regiert: ["Nadschibullah"],
    ort: [67.28, 37.22]
  },
  {
    id: "folgen",
    datum: "Danach",
    titel: "Die Folgen",
    punkte: [
      "Rund 1 Mio. afghanische und 14.500 sowjetische Tote",
      "Über 6 Mio. Geflüchtete, das Land ist zerstört und vermint",
      "Bürgerkrieg, 1996 nehmen die Taliban Kabul ein"
    ],
    ebenen: ["folgen"],
    regiert: ["bis 1992: Nadschibullah", "danach: Mudschahedin", "ab 1996: Taliban"],
    ort: [65.71, 31.61]
  }
];

/* Wer außerdem mitmischte. Nicht in der Zeitleiste, erreichbar über die Rauten auf der Karte. */
window.AKTEURE = [
  {
    id: "usa",
    name: "USA",
    rolle: "Gegenspieler der UdSSR",
    punkte: [
      "Carter-Doktrin: Die USA wollen das Öl am Golf schützen",
      "Getreide-Embargo, SALT II auf Eis, Boykott der Spiele in Moskau",
      "Die CIA kauft Waffen, z. B. in Ägypten und China, und liefert sie über Pakistan"
    ],
    info: {
      zahl: "fast 3 Mrd. $",
      text: "verdeckte Hilfe des US-Kongresses für die Mudschahedin",
      quelle: "Galster 2001"
    },
    ebenen: ["akteur-usa"],
    ort: [-98, 39]
  },
  {
    id: "pakistan",
    name: "Pakistan",
    rolle: "Hinterland des Widerstands",
    punkte: [
      "Gibt dem Widerstand Zuflucht: Seine Parteien sitzen in Pakistan",
      "Der Geheimdienst ISI bildet die Mudschahedin aus, verteilt CIA-Waffen",
      "Nimmt über 3 Mio. Geflüchtete auf"
    ],
    ebenen: ["akteur-pakistan"],
    ort: [70.5, 30.5]
  },
  {
    id: "saudi",
    name: "Saudi-Arabien",
    rolle: "Geldgeber des Widerstands",
    punkte: [
      "Zahlt viel Geld für den Widerstand, zum Teil über ein Konto der CIA",
      "Unterstützt direkt islamistische Gruppen",
      "Hält Hilfe zurück, bis sich die Parteien zusammenschließen"
    ],
    ebenen: ["akteur-saudi"],
    ort: [45, 24]
  },
  {
    id: "iran",
    name: "Iran",
    rolle: "Nachbar mit eigener Revolution",
    punkte: [
      "1979 stürzt der Schah, eine islamische Regierung übernimmt",
      "Unterstützt schiitische Parteien, die vom Iran aus kämpfen",
      "Nimmt Geflüchtete auf, 1991 über 3 Mio."
    ],
    ebenen: ["akteur-iran"],
    ort: [54.5, 32.5]
  },
  {
    id: "brd",
    name: "BRD",
    rolle: "Westdeutschland, in der NATO",
    punkte: [
      "Boykottiert mit den USA die Spiele 1980 in Moskau",
      "Flüchtlings- und Entwicklungshilfe für Pakistan, keine Waffen",
      "BND-Hilfsgüter für die Mudschahedin („Sommerregen“)"
    ],
    ebenen: ["akteur-brd"],
    ort: [8.7, 50.6]
  },
  {
    id: "ddr",
    name: "DDR",
    rolle: "Ostdeutschland, im Warschauer Pakt",
    punkte: [
      "Stimmt in der UNO gegen die Forderung nach Abzug",
      "Bildet afghanische Offiziere aus, keine Truppen",
      "Feiert die Spiele 1980 in Moskau, sagt 1984 Los Angeles ab"
    ],
    ebenen: ["akteur-ddr"],
    ort: [12.8, 52.2]
  }
];

/* Text im roten Feld, solange die Übersicht zu sehen ist */
window.UEBERSICHT_TEXT = {
  datum: "1978–1989",
  titel: "Der sowjetische Einmarsch in Afghanistan",
  punkte: [
    "Tippe auf eine Nummer oder drücke Weiter",
    "Zoomen: zwei Finger, Mausrad oder + und −"
  ],
  akteure: "Wer mischte mit?"
};

/* Wörter, die auf der Karte vorkommen, je ein Satz */
window.BEGRIFFE = [
  { wort: "Kalter Krieg", text: "Machtkampf zwischen den USA und der UdSSR von etwa 1947 bis 1991, ohne direkten Krieg zwischen den beiden." },
  { wort: "Ostblock, Warschauer Pakt", text: "Die UdSSR und die mit ihr verbündeten Staaten in Osteuropa; ihr Militärbündnis hieß Warschauer Pakt." },
  { wort: "NATO", text: "Militärbündnis der USA, Kanadas und westeuropäischer Staaten, gegründet 1949." },
  { wort: "Politbüro", text: "Führungsgremium der Kommunistischen Partei der Sowjetunion. Hier fielen die wichtigen Entscheidungen." },
  { wort: "Saur-Revolution", text: "Machtübernahme der afghanischen Kommunisten im April 1978. „Saur“ heißt der Monat im afghanischen Kalender." },
  { wort: "Mudschahedin", text: "„Glaubenskämpfer“: die afghanischen Widerstandsgruppen gegen die Regierung und die sowjetischen Truppen." },
  { wort: "Stellvertreterkrieg", text: "Krieg, in dem Großmächte nicht selbst gegeneinander kämpfen, sondern verschiedene Seiten unterstützen." },
  { wort: "CIA, ISI, BND", text: "Geheimdienste: CIA der USA, ISI des pakistanischen Militärs, BND der Bundesrepublik." },
  { wort: "Carter-Doktrin", text: "Ankündigung von US-Präsident Carter im Januar 1980: Die USA verteidigen den Persischen Golf notfalls mit Gewalt." },
  { wort: "SALT II", text: "Vertrag von 1979 zwischen den USA und der UdSSR, der Atomwaffen begrenzen sollte. Der US-Senat stimmte nie zu." },
  { wort: "Embargo, Boykott", text: "Embargo: Verbot, bestimmte Waren zu liefern. Boykott: bewusstes Fernbleiben, etwa von Olympischen Spielen." },
  { wort: "Entspannung", text: "Phasen, in denen Ost und West verhandeln und Verträge schließen, etwa in den 1970ern und ab Mitte der 1980er." },
  { wort: "Genfer Abkommen", text: "Verträge vom April 1988 zwischen Afghanistan und Pakistan über den Abzug der Truppen; UdSSR und USA sind Garantiemächte." },
  { wort: "Taliban", text: "„Schüler“ religiöser Schulen: islamistische Bewegung, die ab 1994 von Kandahar aus große Teile Afghanistans erobert." },
  { wort: "Sunniten, Schiiten", text: "Die zwei großen Richtungen des Islam. In Afghanistan sind die meisten Menschen Sunniten." },
  { wort: "islamistisch", text: "Politische Richtung, die Staat und Gesellschaft streng nach religiösen Regeln ordnen will." }
];

/* Nur Quellen eintragen, die ihr selbst gelesen oder geprüft habt. */
window.QUELLEN = [
  "National Security Archive, 2001: Steve Galster, Afghanistan: The Making of U.S. Policy, 1973–1990. nsarchive2.gwu.edu/NSAEBB/NSAEBB57/essay.html; Svetlana Savranskaya (Hrsg.), The Soviet Experience in Afghanistan, …/soviet.html",
  "National Security Archive: Afghanistan and the Soviet Withdrawal 1989, 2009. nsarchive2.gwu.edu/NSAEBB/NSAEBB272/",
  "National Security Archive: Briefing Book 657, The Soviet Invasion of Afghanistan, 1979. 2019, nsarchive.gwu.edu",
  "Wilson Center Digital Archive (heute Univ. of Maryland): Politbüro März/April 1979. digitalarchive.umd.edu/document/110060, …/113260, …/113266",
  "Telefongespräch Kossygin–Taraki, 18. März 1979: Wilson Center, CWIHP e-Dossier 4, 2001, S. 145 f.",
  "FRUS 1977–1980, Bd. XII: Afghanistan, Dok. 95, 98, 105, 120. history.state.gov/historicaldocuments/frus1977-80v12/d95, …/d98, …/d105, …/d120",
  "Office of the Historian: The Soviet Invasion of Afghanistan and the U.S. Response, 1978–1980. history.state.gov/milestones/1977-1980/soviet-invasion-afghanistan; Jimmy Carter, …/1977-1980/foreword",
  "RFE/RL, Frud Bezhan 2019: The Secret Soviet Invasion of Afghanistan. rferl.org/a/poisonings-assassination-and-a-coup-the-secret-soviet-invasion-of-afghanistan/30347215.html",
  "UNO: Abstimmung über A/RES/ES-6/2, 14.1.1980, digitallibrary.un.org/record/616935; Genfer Abkommen, Dokument S/19835 (1988)",
  "bpb: 1989: Sowjetischer Abzug aus Afghanistan, 2014. bpb.de/kurz-knapp/hintergrund-aktuell/178868/1989-sowjetischer-abzug-aus-afghanistan/",
  "bpb, Manfred Görtemaker: Krise und Neubeginn der Ost-West-Kooperation. bpb.de/izpb/10352/krise-und-neubeginn-der-ost-west-kooperation",
  "bpb, Deutschland Archiv: Olympia in Moskau 1980. bpb.de/themen/deutschlandarchiv/520998/",
  "bpb, Deutschland-Chronik: 21.7.1980 und 10.5.1984. bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131780/21-juli-1980/, …/deutschland-chronik/132060/10-mai-1984/",
  "Tim C. B. Jahn: West Germany’s Relations with the Mujahideen, 1979–1987, International History Review 2020. researchonline.lse.ac.uk/id/eprint/115682",
  "UNHCR: Refugees Magazine 108, 1997. unhcr.org/publications/refugees-magazine-issue-108-afghanistan-unending-crisis-biggest-caseload-world; Jahreszahlen: api.unhcr.org",
  "Zahlen zu den Folgen: Khalidi 1991; Human Rights Watch 1991, 2001 (hrw.org/legacy/reports/2001/afghan2/); FAO; Prawda 1989 nach Deseret News; Grau/Jorgensen 1995",
  "Bundestag: Drucksache 19/32251 (2021); Sachstand WD 2 – 3000 – 048/10 (2010); Bulletin der Bundesregierung 76/1988",
  "Library of Congress: Afghanistan. A Country Study, 2001. countrystudies.us/afghanistan/ (S. 89, 96, 122)",
  "Arab News: 1995 – Taliban rise to power. arabnews.com/node/2597292",
  "Wilson Center: Konferenzbericht „Towards an International History of the War in Afghanistan“, April 2002, wilsoncenter.org",
  "Kartendaten: Natural Earth 1:50m, gemeinfrei. Grenzen um 1979 vereinfacht.",
  "KI-Nutzung: Diese Karte entstand im Dezember 2026 mit Claude (Anthropic, Opus 5.5 und Sonnet 5.5). Die KI hat programmiert, gezeichnet, recherchiert und Texte entworfen. Thema, Auswahl und Vorgaben kommen von uns."
];
