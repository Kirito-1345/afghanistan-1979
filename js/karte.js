// Zeichnet die Karte. Die Ländergrenzen stehen in js/geodaten.js.
// Orte sind als [Länge, Breite] angegeben, Pfeile und Beschriftungen direkt in
// Kartenpunkten. Die Nahansicht ist 1000 breit und 645 hoch, die Weltansicht
// nutzt dieselben Punkte und zeigt nur einen größeren Ausschnitt (Zoom).
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";

  function projiziere(lon, lat) {
    return [(lon - 52) * 35.7, (42 - lat) * 43];
  }

  // [x, y, Breite, Höhe], alle im Verhältnis 1000 : 645
  const NAH = [0, 0, 1000, 645];
  const WELT = [-6319, -1634, 9282, 5987]; // von 125° West bis 135° Ost
  const KREML = [-800, -720, 2000, 1290]; // Moskau oben links, Afghanistan unten rechts
  const REGION = [-300, -60, 1450, 935.25]; // von der Südgrenze der UdSSR bis zum Golf und zum Indischen Ozean
  const UEBERSICHT = [-900, -760, 2500, 1612.5]; // alle Stationen und die nahen Akteure: Moskau bis Saudi-Arabien
  const EUROPA = [-1900, -800, 2900, 1870.5]; // Deutschland, Moskau und Afghanistan
  const AUSSCHNITTE = {
    welt: WELT, kreml: KREML, warum: REGION,
    "akteur-usa": WELT, "akteur-saudi": REGION, "akteur-brd": EUROPA, "akteur-ddr": EUROPA
  };
  const ANSICHTEN = { nah: NAH, welt: WELT, kreml: KREML, region: REGION, uebersicht: UEBERSICHT, europa: EUROPA };
  // Was die Übersicht mindestens zeigen soll: Moskau, Saudi-Arabien und alle Marken dazwischen (kein festes Format)
  const UEBERSICHT_INHALT = [-640, -790, 1520, 1670];

  function ansichtFuer(ebenen) {
    const name = ebenen.find((ebene) => AUSSCHNITTE[ebene]);
    return (name ? AUSSCHNITTE[name] : NAH).slice();
  }

  // Ort auf der Überlagerung eines Ausschnitts (siehe bildschirm)
  function aufBildschirm(ansicht, lon, lat) {
    const [px, py] = projiziere(lon, lat);
    const faktor = 1000 / ansicht[2];
    return [(px - ansicht[0]) * faktor, (py - ansicht[1]) * faktor];
  }

  // Ausschnitt während des Zooms: die Größe ändert sich gleichmäßig im Verhältnis,
  // die Lage so, dass es wie eine Kamerafahrt auf das Ziel wirkt.
  function zwischenAnsicht(von, nach, t) {
    const breite = von[2] * Math.pow(nach[2] / von[2], t);
    const hoehe = von[3] * Math.pow(nach[3] / von[3], t);
    const anteil = Math.abs(nach[2] - von[2]) < 0.001 ? t : (breite - von[2]) / (nach[2] - von[2]);
    const mitteX = von[0] + von[2] / 2 + (nach[0] + nach[2] / 2 - von[0] - von[2] / 2) * anteil;
    const mitteY = von[1] + von[3] / 2 + (nach[1] + nach[3] / 2 - von[1] - von[3] / 2) * anteil;
    return [mitteX - breite / 2, mitteY - hoehe / 2, breite, hoehe];
  }

  // Innerdeutsche Grenze (vereinfacht), von der Ostsee bis zur Tschechoslowakei
  const GRENZE_DEUTSCH = [
    [10.9, 53.96], [10.6, 53.6], [10.9, 53.3], [11.6, 53.0], [10.95, 52.85], [11.0, 52.2],
    [10.6, 51.9], [10.4, 51.6], [9.95, 51.35], [10.2, 50.9], [9.95, 50.65], [10.45, 50.4],
    [10.9, 50.35], [11.9, 50.4], [12.2, 50.3]
  ];
  // Alles östlich dieser Grenze gilt auf der Karte als DDR, alles westlich als BRD.
  const OSTEN = GRENZE_DEUTSCH.concat([[17, 50.3], [17, 56], [10.9, 56]]);
  const WESTEN = GRENZE_DEUTSCH.concat([[14, 50.2], [14, 46], [4, 46], [4, 56], [10.9, 56]]);

  // Aus mehreren heutigen Staaten zusammengesetzt: innere Grenzen nicht zeigen
  const ZUSAMMENGESETZT = ["udssr", "cssr", "jugoslawien", "sudan", "aethiopien"];

  // label: [x, y, Ausrichtung] der Städtenamen
  const STAEDTE = {
    kabul: { name: "Kabul", ort: [69.17, 34.53], label: [613, 354, "middle"] },
    herat: { name: "Herat", ort: [62.2, 34.34], label: [326, 340, "end"] },
    kandahar: { name: "Kandahar", ort: [65.71, 31.61], label: [489, 482, "middle"] },
    termiz: { name: "Termez", ort: [67.28, 37.22], label: [533, 192, "end"] },
    kuschka: { name: "Kuschka", ort: [62.35, 35.28], label: [355, 277, "end"] }
  };
  const MOSKAU = [37.62, 55.75];
  const PESCHAWAR = [71.58, 34.01];
  const RIAD = [46.7, 24.7];
  const BONN = [7.1, 50.73];
  const BERLIN = [13.4, 52.52];

  const WEG_OST = "M545,132 L545,205 Q557,262 603,306";
  const WEG_WEST = "M388,222 Q362,256 369,292 L365,328 Q345,430 472,446";
  // Endet etwas tiefer als der Hinweg beginnt: Darüber ist Platz für die angekommenen Soldaten.
  const WEG_OST_ZURUECK = "M603,306 Q557,262 545,205 L545,158";
  const WEG_WEST_ZURUECK = "M472,446 Q345,430 365,328 L369,292 Q362,256 388,222";
  // März 1979: die Bitte nach Moskau, die Antwort zurück und die Lieferungen
  const WEG_BITTE = "M588,298 C520,170 420,90 232,90";
  const WEG_ANTWORT = "M232,142 C420,130 640,150 745,250";
  const WEG_LIEFERUNG = "M545,132 L545,200 Q548,232 556,248";
  // April 1978: Panzer von Westen, Flugzeuge von Norden
  const WEG_PANZER = "M398,334 L560,334";
  const WEG_LUFT = "M540,215 L612,268";
  // Dezember 1979: Luftbrücke aus der UdSSR nach Kabul und Bagram
  const WEG_LUFTBRUECKE = "M700,118 Q690,200 655,250";
  // Akteure: Waffen über Pakistan, Hilfe aus dem Iran für schiitische Parteien
  const WEG_ISI = "M694,336 Q676,280 628,262";
  const WEG_SCHIITEN = "M262,240 Q400,230 500,318";
  const WEG_FLUCHT_IRAN = "M342,392 Q292,372 212,396";
  const WEG_FLUCHT_PAKISTAN = "M580,418 Q585,482 628,526";
  // Die Taliban von Kandahar aus
  const WEG_NACH_HERAT = "M462,438 Q402,430 372,356";
  const WEG_NACH_KABUL = "M516,442 Q576,430 594,376";

  // Wo die Figuren am Ende stehen (Füße, beim Flugzeug die Mitte), die erste der Kolonne zuerst
  const PLAETZE = {
    panzer: [[566, 318], [542, 350]],                                      // am Palast
    luft: [[622, 260], [560, 262]],                                        // über dem Palast
    lkw: [[588, 300], [540, 300]],                                         // nördlich von Kabul
    berater: [[500, 300], [478, 300]],
    talibanHerat: [[378, 418], [352, 412]],
    talibanKabul: [[572, 320], [548, 320]],
    einmarschOst: [[580, 320], [560, 320], [540, 320], [520, 320]],       // westlich von Kabul
    luftbruecke: [[634, 254], [684, 244]],                                // nördlich von Kabul
    einmarschWest: [[558, 447], [540, 447], [522, 447], [504, 447]],      // bei Kandahar
    abzugOst: [[512, 136], [578, 136], [534, 136], [556, 136]],           // zurück in der UdSSR
    abzugWest: [[358, 196], [418, 196], [378, 196], [398, 196]],
    fluchtIran: [[136, 392], [158, 392], [180, 392]],
    fluchtPakistan: [[578, 578], [600, 578], [622, 578]]
  };

  function neu(name, attribute, text) {
    const knoten = document.createElementNS(NS, name);
    for (const [schluessel, wert] of Object.entries(attribute || {})) {
      knoten.setAttribute(schluessel, wert);
    }
    if (text !== undefined) knoten.textContent = text;
    return knoten;
  }

  function punktliste(orte) {
    return orte.map(([lon, lat]) => projiziere(lon, lat).map((z) => z.toFixed(1)).join(",")).join(" ");
  }

  // Fläche eines Landes oder einer Ländergruppe aus den Kartendaten
  function land(name, klasse) {
    return neu("path", { d: window.GEO[name], class: klasse });
  }

  function schrift(x, y, text, klasse, ausrichtung) {
    return neu("text", { x, y, class: klasse, "text-anchor": ausrichtung || "middle" }, text);
  }

  function schriftBei(lon, lat, text, klasse) {
    const [x, y] = projiziere(lon, lat);
    return schrift(x, y, text, klasse);
  }

  function pfeil(weg, art, strecke) {
    const linie = neu("path", { d: weg, class: "pfeil pfeil-" + art, "marker-end": "url(#spitze-" + art + ")" });
    if (strecke) linie.setAttribute("data-strecke", strecke);
    return linie;
  }

  function ring(stadt) {
    return ringBei(...projiziere(...STAEDTE[stadt].ort));
  }

  function ringBei(x, y) {
    // Heller Grund unter den Ringen, damit sie sich von Figuren und Grenzen abheben
    return [
      neu("circle", { cx: x, cy: y, r: 19, class: "ring-grund" }),
      neu("circle", { cx: x, cy: y, r: 31, class: "ring-grund" }),
      neu("circle", { cx: x, cy: y, r: 19, class: "ring" }),
      neu("circle", { cx: x, cy: y, r: 31, class: "ring ring-aussen" })
    ];
  }

  function gebiet(cx, cy, rx, ry) {
    return neu("ellipse", { cx, cy, rx, ry, class: "kampfgebiet" });
  }

  // Unsichtbare oder dünne Linie, der eine Figur folgt
  function linie(weg, klasse, strecke) {
    return neu("path", { d: weg, class: klasse, "data-strecke": strecke });
  }

  // Erscheint erst "ab" Sekunden nach Beginn der Bewegung
  function spaeter(ab, ...teile) {
    const gruppe = neu("g", { class: "spaeter", "data-ab": ab });
    gruppe.append(...teile);
    return gruppe;
  }

  // Gebiet unter Kontrolle der Taliban mit der Jahreszahl daneben
  function talibanGebiet(ort, ab, [cx, cy, rx, ry], [x, y, ausrichtung], jahr) {
    const gruppe = spaeter(ab,
      neu("ellipse", { cx, cy, rx, ry, class: "taliban-gebiet" }),
      schrift(x, y, jahr, "hinweis", ausrichtung));
    gruppe.setAttribute("data-ort", ort);
    return gruppe;
  }

  // Der Präsidentenpalast als kleines Gebäude über dem Stadtpunkt
  function palast() {
    const [x, y] = projiziere(...STAEDTE.kabul.ort);
    const gruppe = neu("g", { class: "palast", transform: "translate(" + x.toFixed(1) + " " + (y - 8).toFixed(1) + ")" });
    gruppe.append(
      neu("rect", { x: -16, y: -18, width: 32, height: 18 }),
      neu("path", { d: "M-21,-18 L0,-33 L21,-18 Z" }),
      neu("rect", { x: -4, y: -11, width: 8, height: 11, class: "palast-tuer" })
    );
    return gruppe;
  }

  // Überlagerung für Beschriftungen und Tafeln: Sie misst immer 1000 x 645 Punkte wie die Nahansicht,
  // egal wie groß der Kartenausschnitt ist. So bleiben die Schriften überall gleich groß.
  function bildschirm(ansicht, ...teile) {
    const [x, y, breite] = ansicht;
    const gruppe = neu("g", { class: "bildschirm", transform: "translate(" + x + " " + y + ") scale(" + breite / 1000 + ")" });
    gruppe.append(...teile);
    return gruppe;
  }

  // ---------- Die Entscheidung im Kreml (Politbüro-Protokolle März 1979, Beschluss 12. Dezember 1979) ----------

  const POLITBUERO = ["Breschnew", "Andropow", "Gromyko", "Ustinow", "Kossygin"];
  // Plätze am Tisch von oben gesehen, von der Tischmitte aus: drei hinten, zwei vorn
  const TISCHPLAETZE = [[-100, -52], [0, -52], [100, -52], [-55, 52], [55, 52]];

  // antworten: je Platz "Nein", "Ja" oder "–" (keine Unterschrift)
  function tisch(monat, cx, kopf, unterzeile, beschluss, antworten) {
    const gruppe = neu("g", { "data-monat": monat });
    gruppe.append(
      schrift(cx, 166, kopf, "hinweis"),
      schrift(cx, 194, unterzeile, "hinweis-klein"),
      neu("rect", { x: cx - 125, y: 292, width: 250, height: 44, rx: 22, class: "tisch" }),
      schrift(cx, 322, beschluss, "tisch-text")
    );
    POLITBUERO.forEach((name, i) => {
      const [dx, dy] = TISCHPLAETZE[i];
      const [x, y] = [cx + dx, 314 + dy];
      const art = { Ja: "sitz sitz-ja", Nein: "sitz" }[antworten[i]] || "sitz sitz-leer";
      const sitz = neu("g", { "data-sitz": name });
      sitz.append(
        neu("circle", { cx: x, cy: y, r: 22, class: art }),
        schrift(x, y + 6, antworten[i], "sitz-antwort"),
        schrift(x, dy < 0 ? y - 32 : y + 48, name, "sitz-name")
      );
      gruppe.append(sitz);
    });
    return gruppe;
  }

  function kremlNamen() {
    const [mx, my] = aufBildschirm(KREML, ...MOSKAU);
    const [kx, ky] = aufBildschirm(KREML, ...STAEDTE.kabul.ort);
    const gruppe = neu("g", { class: "namen" });
    gruppe.append(
      schrift(470, 92, "UdSSR", "land auf-rot"),
      schrift(660, 604, "Afghanistan", "land"),
      neu("circle", { cx: mx, cy: my, r: 7, class: "stadt", "data-stadt": "moskau" }),
      schrift(mx + 16, my + 10, "Moskau", "stadtname", "start"),
      neu("circle", { cx: kx, cy: ky, r: 7, class: "stadt", "data-stadt": "kabul" }),
      schrift(kx + 16, ky + 10, "Kabul", "stadtname", "start"),
      schrift(988, 633, "Vereinfachte Darstellung", "fussnote", "end")
    );
    return gruppe;
  }

  // ---------- Warum? Die Vermutung des Westens und die Gründe aus den Akten ----------

  // Ein großes X, das eine Vermutung durchstreicht
  function kreuz(x, y) {
    const d = 28;
    const gruppe = neu("g", { class: "durchgestrichen" });
    for (const klasse of ["kreuz-grund", "kreuz"]) {
      gruppe.append(
        neu("line", { x1: x - d, y1: y - d, x2: x + d, y2: y + d, class: klasse }),
        neu("line", { x1: x - d, y1: y + d, x2: x + d, y2: y - d, class: klasse })
      );
    }
    return gruppe;
  }

  // Ein Grund aus den Akten, erscheint "ab" Sekunden nach Beginn
  function grund(name, ab, ...teile) {
    const gruppe = spaeter(ab, ...teile);
    gruppe.setAttribute("data-grund", name);
    return gruppe;
  }

  function regionNamen() {
    const [kx, ky] = aufBildschirm(REGION, ...STAEDTE.kabul.ort);
    const gruppe = neu("g", { class: "namen" });
    gruppe.append(
      schrift(330, 60, "UdSSR", "land auf-rot"),
      schrift(210, 400, "Iran", "land"),
      schrift(690, 420, "Pakistan", "land"),
      schrift(470, 320, "Afghanistan", "land"),
      neu("circle", { cx: kx, cy: ky, r: 7, class: "stadt", "data-stadt": "kabul" }),
      schrift(kx, ky + 60, "Kabul", "stadtname"),
      schrift(988, 633, "Vereinfachte Darstellung", "fussnote", "end")
    );
    return gruppe;
  }

  // Namensschild oben rechts: Wer regiert gerade?
  function namensschild(zeilen) {
    const breite = 340;
    const x = 986 - breite;
    const gruppe = neu("g", { class: "schild" });
    gruppe.append(
      neu("rect", { x, y: 12, width: breite, height: 68 + 29 * (zeilen.length - 1), rx: 10, class: "schild-feld" }),
      schrift(x + breite / 2, 40, "Wer regiert in Kabul?", "schild-titel"),
      ...zeilen.map((zeile, i) => schrift(x + breite / 2, 70 + 29 * i, zeile, "schild-name"))
    );
    return gruppe;
  }

  // Weltkarte: die beiden Blöcke um 1979 (mitRing: Kreis um Afghanistan)
  function weltbloecke(mitRing = true) {
    const deutschlandOst = land("deutschland", "welt-ost");
    deutschlandOst.setAttribute("clip-path", "url(#ost-deutschland)");
    const grenze = neu("polyline", {
      points: punktliste(GRENZE_DEUTSCH), class: "grenze-deutsch", "clip-path": "url(#in-deutschland)"
    });
    const [x, y] = projiziere(66, 34);
    return [
      land("nato", "welt-west"),
      land("deutschland", "welt-west"),
      land("udssr", "welt-ost"),
      land("warschau", "welt-ost"),
      land("cssr", "welt-ost"),
      deutschlandOst,
      grenze,
      land("afghanistan", "welt-afghanistan"),
      ...(mitRing ? [neu("circle", { cx: x, cy: y, r: 290, class: "welt-ring" })] : [])
    ];
  }

  const EBENEN = {
    welt: weltbloecke,
    bloecke: () => [
      land("udssr", "block-ost"),
      // Grenze Afghanistans noch einmal, damit die rote Fläche sie nicht verdeckt
      land("afghanistan", "afghanistan-umriss"),
      land("iran", "block-west"),
      land("pakistan", "block-west"),
      schrift(500, 102, "Ostblock", "hinweis auf-rot"),
      schrift(143, 468, "West-Verbündete", "hinweis"),
      schrift(718, 420, "West-", "hinweis"),
      schrift(718, 452, "Verbündete", "hinweis")
    ],
    kabul: () => [
      ...ring("kabul"),
      palast(),
      schrift(668, 268, "Umsturz", "hinweis", "start"),
      schrift(668, 300, "Präsidentenpalast", "hinweis-klein", "start"),
      linie(WEG_PANZER, "weg", "panzer"),
      linie(WEG_LUFT, "weg", "luft"),
      ...kolonne("panzer", "umsturz", "panzer", PLAETZE.panzer),
      ...kolonne("flugzeug", "umsturz", "luft", PLAETZE.luft)
    ],
    // Erst die Bitte nach Moskau, dann die Absage, dann die Lieferungen
    herat: () => [
      ...ring("herat"),
      schrift(332, 386, "Aufstand", "hinweis", "end"),
      linie(WEG_BITTE, "weg", "bitte"),
      linie(WEG_ANTWORT, "weg", "antwort"),
      schrift(24, 46, "Moskau", "hinweis", "start"),
      pfeil(WEG_LIEFERUNG, "lieferung", "liefer"),
      spaeter(2.7, schrift(575, 190, "Waffen + Berater", "hinweis-klein", "start")),
      ...kolonne("lkw", "lieferung", "liefer", PLAETZE.lkw, 2.7, 2.2),
      ...kolonne("berater", "lieferung", "liefer", PLAETZE.berater, 3.3, 2.2),
      nachricht("Kabul: „Schickt Truppen!“", 390, "bitte", 0, 1.3),
      nachricht("Moskau: „Nein.“", 250, "antwort", 1.6, 1.1)
    ],
    // Die Kamera fährt nach Moskau: erst der Tisch vom März, neun Monate später derselbe Tisch im Dezember.
    kreml: () => {
      const [mx, my] = aufBildschirm(KREML, ...MOSKAU);
      return [bildschirm(KREML,
        neu("line", { x1: mx, y1: my + 8, x2: mx, y2: 130, class: "faden" }),
        neu("rect", { x: 20, y: 130, width: 680, height: 322, class: "tafel" }),
        tisch("maerz", 175, "17.–19. März 1979", "drei Tage Beratung", "Keine Truppen",
          ["Nein", "Nein", "Nein", "Nein", "Nein"]),
        spaeter(1,
          neu("path", { d: "M308,314 L366,314", class: "zeitpfeil", "marker-end": "url(#spitze-zeit)" }),
          schrift(338, 360, "9 Monate", "hinweis-klein")),
        spaeter(2,
          tisch("dezember", 515, "12. Dezember 1979", "ohne Aussprache", "Truppen schicken",
            ["Ja", "Ja", "Ja", "Ja", "–"]),
          schrift(570, 442, "Unterschrift fehlt", "hinweis-klein"))
      )];
    },
    // Erst die Vermutung des Westens (Pfeile bis ans Meer), dann wird sie durchgestrichen,
    // dann erscheinen nacheinander die Gründe, die die geöffneten Akten zeigen.
    warum: () => {
      const [kx, ky] = aufBildschirm(REGION, ...STAEDTE.kabul.ort);
      const [tx, ty] = aufBildschirm(REGION, ...STAEDTE.termiz.ort);
      return [bildschirm(REGION,
        pfeil("M544,356 Q520,470 482,606", "vermutung"),
        pfeil("M496,352 Q360,400 248,512", "vermutung"),
        schrift(20, 556, "Damals im Westen vermutet:", "hinweis", "start"),
        schrift(20, 588, "Moskau greift nach dem Golf", "hinweis-klein", "start"),
        schrift(20, 616, "und dem Indischen Ozean", "hinweis-klein", "start"),
        spaeter(2,
          kreuz(516, 476), kreuz(366, 416),
          schrift(560, 470, "Die Akten zeigen:", "hinweis", "start"),
          schrift(560, 502, "andere Gründe", "hinweis", "start")),
        grund("amin", 3,
          ...ringBei(kx, ky),
          schrift(668, 242, "Misstrauen gegen Amin", "hinweis", "start"),
          schrift(668, 272, "Wechselt er zu den USA?", "hinweis-klein", "start")),
        grund("suedgrenze", 3.8,
          neu("line", { x1: tx, y1: 152, x2: tx, y2: ty - 8, class: "faden" }),
          schrift(380, 118, "Angst um die Südgrenze", "hinweis auf-rot", "start"),
          schrift(380, 146, "US-Raketen in Afghanistan?", "hinweis-klein auf-rot", "start")),
        grund("iran", 4.6,
          schrift(60, 300, "Revolution im Iran", "hinweis", "start"),
          schrift(60, 328, "Suchen die USA Ersatz?", "hinweis-klein", "start"))
      )];
    },
    // Erst die Luftbrücke (25. Dezember), dann die Bodentruppen, zuletzt der Sturm auf den Palast (27. Dezember)
    einmarsch: () => [
      pfeil(WEG_OST, "einmarsch", "ost"),
      pfeil(WEG_WEST, "einmarsch", "west"),
      linie(WEG_LUFTBRUECKE, "weg", "luftbruecke"),
      schrift(565, 146, "Einmarsch", "hinweis auf-rot", "start"),
      schrift(716, 256, "Luftbrücke", "hinweis", "start"),
      ...kolonne("flugzeug", "einmarsch", "luftbruecke", PLAETZE.luftbruecke, 0, 2.4),
      ...kolonne("soldat", "einmarsch", "ost", PLAETZE.einmarschOst, 1),
      ...kolonne("soldat", "einmarsch", "west", PLAETZE.einmarschWest, 1),
      spaeter(4, palast(), schrift(644, 316, "27.12.: Palast gestürmt", "hinweis", "start"))
    ],
    kampf: () => [
      gebiet(643, 271, 40, 27),
      gebiet(528, 335, 45, 28),
      gebiet(455, 262, 30, 23),
      gebiet(389, 339, 26, 27),
      gebiet(470, 421, 36, 21),
      schrift(498, 316, "Widerstand", "hinweis")
    ],
    flucht: () => [
      pfeil(WEG_FLUCHT_IRAN, "flucht", "iran"),
      pfeil(WEG_FLUCHT_PAKISTAN, "flucht", "pakistan"),
      schrift(262, 434, "Flucht", "hinweis"),
      schrift(570, 522, "Flucht", "hinweis", "end"),
      ...kolonne("gefluechtet", "flucht", "iran", PLAETZE.fluchtIran),
      ...kolonne("gefluechtet", "flucht", "pakistan", PLAETZE.fluchtPakistan)
    ],
    // Pfeil und Text bleiben innerhalb Pakistans: Die Hilfe lief über Pakistan, nicht über Indien.
    hilfe: () => [
      pfeil("M625,628 Q700,520 648,404", "hilfe"),
      schrift(405, 598, "Hilfe aus:", "hinweis", "start"),
      schrift(405, 622, "USA, Saudi-Arabien,", "hinweis-klein", "start"),
      schrift(405, 643, "China u. a.", "hinweis-klein", "start")
    ],
    abzug: () => [
      pfeil(WEG_OST_ZURUECK, "abzug", "ost"),
      pfeil(WEG_WEST_ZURUECK, "abzug", "west"),
      schrift(565, 185, "Abzug", "hinweis auf-rot", "start"),
      ...kolonne("soldat", "abzug", "ost", PLAETZE.abzugOst),
      ...kolonne("soldat", "abzug", "west", PLAETZE.abzugWest)
    ],
    folgen: () => [
      pfeil(WEG_NACH_HERAT, "taliban", "taliban-herat"),
      pfeil(WEG_NACH_KABUL, "taliban", "taliban-kabul"),
      talibanGebiet("kandahar", 0, [489, 447, 70, 34], [430, 452, "end"], "1994"),
      talibanGebiet("herat", 2.6, [368, 332, 50, 40], [330, 392, "end"], "1995"),
      talibanGebiet("kabul", 4.8, [613, 321, 48, 36], [652, 310, "start"], "1996"),
      schrift(525, 240, "Vormarsch der Taliban", "hinweis"),
      ...kolonne("kaempfer", "taliban", "taliban-herat", PLAETZE.talibanHerat, 0.4, 2.2),
      ...kolonne("kaempfer", "taliban", "taliban-kabul", PLAETZE.talibanKabul, 2.6, 2.2)
    ],

    // ---------- Akteure: was von ihrem Land ausging (Belege in js/stationen.js und Konzept.md) ----------

    // Waffen und Geld aus den USA über Pakistan; die Carter-Doktrin für den Golf
    "akteur-usa": () => {
      const [ux, uy] = aufBildschirm(WELT, -88, 40);
      const [px, py] = aufBildschirm(WELT, ...PESCHAWAR);
      const [gx, gy] = aufBildschirm(WELT, 51.5, 26.5);
      return [...weltbloecke(false), bildschirm(WELT,
        pfeil(weg([ux, uy], [(ux + px) / 2, 0], [px + 4, py - 2]), "hilfe"),
        schrift(455, 104, "Waffen und Geld", "hinweis"),
        schrift(455, 132, "über Pakistan", "hinweis-klein"),
        ...ringBei(gx, gy),
        schrift(gx - 40, gy + 52, "Carter-Doktrin:", "hinweis-klein", "end"),
        schrift(gx - 40, gy + 78, "Golf schützen", "hinweis-klein", "end")
      )];
    },
    // Zuflucht, Waffen über den ISI, Geflüchtete
    "akteur-pakistan": () => {
      const [sx, sy] = projiziere(...PESCHAWAR);
      return [
        akteurLand("pakistan"),
        land("afghanistan", "afghanistan-umriss"),
        pfeil(WEG_ISI, "hilfe"),
        pfeil(WEG_FLUCHT_PAKISTAN, "flucht", "pakistan"),
        neu("circle", { cx: sx, cy: sy, r: 7, class: "stadt" }),
        schrift(sx + 14, sy - 12, "Peschawar", "stadtname", "start"),
        schrift(700, 236, "ISI verteilt", "hinweis", "start"),
        schrift(700, 262, "die Waffen", "hinweis-klein", "start"),
        schrift(570, 522, "Flucht", "hinweis", "end"),
        ...kolonne("gefluechtet", "flucht", "pakistan", PLAETZE.fluchtPakistan)
      ];
    },
    // Geflüchtete im Iran, Hilfe für schiitische Parteien in der Mitte Afghanistans
    "akteur-iran": () => [
      akteurLand("iran"),
      land("afghanistan", "afghanistan-umriss"),
      pfeil(WEG_FLUCHT_IRAN, "flucht", "iran"),
      pfeil(WEG_SCHIITEN, "hilfe"),
      schrift(262, 434, "Flucht", "hinweis"),
      schrift(30, 262, "Hilfe für", "hinweis", "start"),
      schrift(30, 290, "schiitische Parteien", "hinweis-klein", "start"),
      ...kolonne("gefluechtet", "flucht", "iran", PLAETZE.fluchtIran)
    ],
    // Geld aus Saudi-Arabien für den Widerstand in Pakistan
    "akteur-saudi": () => {
      const [rx, ry] = aufBildschirm(REGION, ...RIAD);
      const [px, py] = aufBildschirm(REGION, 70.4, 31.6);
      return [bildschirm(REGION,
        pfeil(weg([rx + 16, ry - 4], [470, 610], [px, py]), "hilfe"),
        neu("circle", { cx: rx, cy: ry, r: 7, class: "stadt" }),
        schrift(rx - 12, ry - 16, "Riad", "stadtname", "start"),
        schrift(24, 628, "Saudi-Arabien", "land", "start"),
        schrift(310, 604, "Geld für den Widerstand", "hinweis", "start")
      )];
    },
    // Westdeutschland: Geld für die Lager in Pakistan, Boykott der Spiele in Moskau
    "akteur-brd": () => {
      const [bx, by] = aufBildschirm(EUROPA, ...BONN);
      const [sx, sy] = aufBildschirm(EUROPA, ...PESCHAWAR);
      const [mx, my] = aufBildschirm(EUROPA, ...MOSKAU);
      return [
        akteurLand("deutschland", "url(#west-deutschland)"),
        bildschirm(EUROPA,
          pfeil(weg([bx + 6, by + 4], [560, 470], [sx - 6, sy]), "hilfe"),
          schrift(520, 446, "Hilfe für die Lager", "hinweis"),
          schrift(520, 474, "der Geflüchteten", "hinweis-klein"),
          ...ringBei(mx, my),
          schrift(mx, my + 62, "Spiele 1980:", "hinweis-klein"),
          schrift(mx, my + 88, "Boykott", "hinweis-klein")
        )
      ];
    },
    // Ostdeutschland: an der Seite der UdSSR
    "akteur-ddr": () => {
      const [bx, by] = aufBildschirm(EUROPA, ...BERLIN);
      const [mx, my] = aufBildschirm(EUROPA, ...MOSKAU);
      return [
        akteurLand("deutschland", "url(#ost-deutschland)"),
        bildschirm(EUROPA,
          pfeil(weg([bx + 8, by - 6], [(bx + mx) / 2, by - 70], [mx - 16, my + 2]), "hilfe"),
          schrift((bx + mx) / 2, by - 62, "Spiele 1980: dabei", "hinweis"),
          schrift(bx, by + 70, "UNO 1980: Nein", "hinweis"),
          schrift(bx, by + 96, "zur Forderung nach Abzug", "hinweis-klein")
        )
      ];
    }
  };

  // Quadratische Kurve von a über den Kontrollpunkt k nach b
  function weg(a, k, b) {
    const z = (p) => p.map((w) => w.toFixed(1)).join(",");
    return "M" + z(a) + " Q" + z(k) + " " + z(b);
  }

  // Land eines Akteurs, gepunktet; mit Ausschnitt (clip) für die beiden deutschen Staaten
  function akteurLand(name, clip) {
    const flaeche = land(name, "akteur-land");
    if (clip) flaeche.setAttribute("clip-path", clip);
    return flaeche;
  }

  function schraffur(id, groesse, grund, strich) {
    const muster = neu("pattern", {
      id, width: groesse, height: groesse,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)"
    });
    muster.append(
      neu("rect", { width: groesse, height: groesse, class: grund }),
      neu("line", { x1: 0, y1: 0, x2: 0, y2: groesse, class: strich })
    );
    return muster;
  }

  // Schraffuren, Pfeilspitzen und Ausschnitte, damit Flächen und Pfeile nicht nur an der Farbe erkennbar sind.
  function vorlagen() {
    const defs = neu("defs");

    const kampf = neu("pattern", {
      id: "muster-kampf", width: 10, height: 10,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(-45)"
    });
    kampf.append(neu("line", { x1: 0, y1: 0, x2: 0, y2: 10, class: "muster-kampf-strich" }));

    const osten = neu("clipPath", { id: "ost-deutschland" });
    osten.append(neu("polygon", { points: punktliste(OSTEN) }));
    const westen = neu("clipPath", { id: "west-deutschland" });
    westen.append(neu("polygon", { points: punktliste(WESTEN) }));

    // Punkte für das Land eines Akteurs: nicht rot, nicht gestreift wie die Bündnisse
    const akteur = neu("pattern", { id: "muster-akteur", width: 9, height: 9, patternUnits: "userSpaceOnUse" });
    akteur.append(
      neu("rect", { width: 9, height: 9, class: "muster-akteur-grund" }),
      neu("circle", { cx: 4.5, cy: 4.5, r: 1.9, class: "muster-akteur-punkt" })
    );
    const deutschland = neu("clipPath", { id: "in-deutschland" });
    deutschland.append(neu("path", { d: window.GEO.deutschland }));

    const taliban = neu("pattern", {
      id: "muster-taliban", width: 9, height: 9,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)"
    });
    taliban.append(neu("line", { x1: 0, y1: 0, x2: 0, y2: 9, class: "muster-taliban-strich" }));

    defs.append(
      schraffur("muster-west", 14, "muster-west-grund", "muster-west-strich"),
      schraffur("muster-welt-west", 110, "muster-west-grund", "muster-welt-strich"),
      kampf, taliban, osten, westen, deutschland, akteur
    );

    for (const art of ["einmarsch", "abzug", "flucht", "hilfe", "lieferung", "taliban", "vermutung", "zeit"]) {
      const spitze = neu("marker", {
        id: "spitze-" + art, viewBox: "0 0 10 10", refX: 5, refY: 5,
        markerWidth: 26, markerHeight: 26, markerUnits: "userSpaceOnUse", orient: "auto"
      });
      spitze.append(neu("path", { d: "M0,0 L10,5 L0,10 Z", class: "spitze-" + art }));
      defs.append(spitze);
    }
    return defs;
  }

  function grundkarte() {
    const gruppe = neu("g", { class: "grundkarte" });
    // Das Meer reicht weit über jede Ansicht hinaus.
    gruppe.append(neu("rect", { x: -20000, y: -10000, width: 40000, height: 24000, class: "meer" }));
    for (const name of Object.keys(window.GEO)) {
      const flaeche = land(name, name === "afghanistan" ? "afghanistan" : "nachbar");
      flaeche.setAttribute("data-land", name);
      gruppe.append(flaeche);
      // Zweite Füllung ohne Rand deckt die Grenzen im Inneren zu.
      if (ZUSAMMENGESETZT.includes(name)) gruppe.append(land(name, "nachbar ohne-rand"));
    }
    return gruppe;
  }

  // Namen und Städte der Nahansicht liegen über allen Ebenen.
  function namen() {
    const gruppe = neu("g", { class: "namen" });
    gruppe.append(
      schriftBei(66, 40.5, "UdSSR", "land auf-rot"),
      schriftBei(56, 32, "Iran", "land"),
      schriftBei(72.4, 33.35, "Pakistan", "land"),
      schriftBei(77.5, 38, "China", "land"),
      schrift(525, 392, "Afghanistan", "land land-mitte")
    );
    for (const [kennung, stadt] of Object.entries(STAEDTE)) {
      const [x, y] = projiziere(...stadt.ort);
      const [lx, ly, ausrichtung] = stadt.label;
      gruppe.append(
        neu("circle", { cx: x, cy: y, r: 7, class: "stadt", "data-stadt": kennung }),
        schrift(lx, ly, stadt.name, "stadtname", ausrichtung)
      );
    }
    gruppe.append(schrift(12, 633, "Vereinfachte Darstellung", "fussnote", "start"));
    return gruppe;
  }

  // knapp: ohne die kleinen Namen am Golf (dort steht beim Akteur USA die Carter-Doktrin)
  function weltnamen(knapp) {
    const gruppe = neu("g", { class: "welt-namen" });
    gruppe.append(
      schriftBei(-100, 39, "USA", "welt-name"),
      schriftBei(-38, 47, "NATO", "welt-name welt-block"),
      schriftBei(80, 62, "UdSSR", "welt-name auf-rot"),
      schriftBei(80, 53, "Warschauer Pakt", "welt-name welt-block auf-rot"),
      schriftBei(104, 33, "China", "welt-name"),
      schrift(-6100, 3100, "Grenzen um 1979, vereinfacht", "welt-klein welt-fussnote", "start")
    );
    if (!knapp) {
      gruppe.append(
        // Rechts neben dem Ring, nicht auf der roten Fläche: Afghanistan gehörte nicht zum Ostblock.
        schrift(820, 640, "Afghanistan", "welt-name welt-ziel", "start"),
        schriftBei(53, 30, "Iran", "welt-klein"),
        schriftBei(73, 22, "Pakistan", "welt-klein"),
        schriftBei(42, 21, "Saudi-Arabien", "welt-klein")
      );
    }
    return gruppe;
  }

  // Namen für Deutschland, Moskau und Afghanistan (Akteure BRD und DDR)
  function europaNamen() {
    const ort = (lonLat) => aufBildschirm(EUROPA, ...lonLat);
    const [mx, my] = ort(MOSKAU);
    const [bx, by] = ort(BONN);
    const [ex, ey] = ort(BERLIN);
    const [kx, ky] = ort(STAEDTE.kabul.ort);
    const [sx, sy] = ort(PESCHAWAR);
    const gruppe = neu("g", { class: "namen" });
    gruppe.append(
      schrift(700, 160, "UdSSR", "land auf-rot"),
      schrift(810, 452, "Afghanistan", "land"),
      schrift(930, 500, "Pakistan", "land"),
      neu("circle", { cx: mx, cy: my, r: 6, class: "stadt" }),
      schrift(mx + 14, my - 10, "Moskau", "stadtname", "start"),
      neu("circle", { cx: bx, cy: by, r: 6, class: "stadt" }),
      schrift(bx - 12, by + 8, "Bonn", "stadtname", "end"),
      neu("circle", { cx: ex, cy: ey, r: 6, class: "stadt" }),
      schrift(ex - 12, ey - 10, "Ost-Berlin", "stadtname", "end"),
      neu("circle", { cx: kx, cy: ky, r: 6, class: "stadt" }),
      neu("circle", { cx: sx, cy: sy, r: 6, class: "stadt" }),
      schrift(988, 633, "Vereinfachte Darstellung", "fussnote", "end")
    );
    return gruppe;
  }

  // ---------- Übersicht ----------

  // Namen der Übersicht behalten beim Zoomen ihre Größe (CSS-Variable --k, siehe app.js).
  // Je nach Zoomstufe ist nur eine Gruppe zu sehen. Iran, Pakistan, Saudi-Arabien, die USA
  // und die beiden deutschen Staaten nennen die Marken der Akteure, darum stehen sie hier nicht.
  function ueName(lonLat, text, klasse, dy) {
    const t = schriftBei(lonLat[0], lonLat[1], text, "ue-name " + (klasse || ""));
    if (dy) t.setAttribute("dy", dy);
    return t;
  }

  // Stadtpunkt mit fester Größe auf dem Bildschirm (Strich der Länge null mit runden Enden)
  function ueStadt(lonLat) {
    const [x, y] = projiziere(...lonLat);
    return neu("path", { d: "M" + x.toFixed(1) + "," + y.toFixed(1) + " h0.01", class: "ue-stadt" });
  }

  function uebersichtNamen() {
    const welt = neu("g", { class: "nur-welt" });
    welt.append(
      ueName([-38, 47], "NATO", "ue-block"),
      ueName([85, 63], "UdSSR", "ue-gross auf-rot"),
      ueName([85, 56], "Warschauer Pakt", "ue-block auf-rot"),
      ueName([104, 33], "China")
    );
    const region = neu("g", { class: "nur-region" });
    region.append(
      ueName([62, 50], "UdSSR", "ue-gross auf-rot"),
      ueStadt(MOSKAU),
      ueName(MOSKAU, "Moskau", "ue-stadtname", "2.4em"),
      ueName([82, 36], "China"),
      ueName([63.6, 30.6], "Afghanistan", "ue-land")
    );
    const nah = neu("g", { class: "nur-nah" });
    nah.append(
      ueName([66, 40.5], "UdSSR", "ue-gross auf-rot"),
      ueName([77.5, 38], "China"),
      ueName([63.6, 30.6], "Afghanistan", "ue-land"),
      ...Object.values(STAEDTE).flatMap((stadt) => [ueStadt(stadt.ort), ueName(stadt.ort, stadt.name, "ue-stadtname", "2.4em")])
    );
    const gruppe = neu("g", { class: "ue-namen" });
    gruppe.append(welt, region, nah);
    return gruppe;
  }

  // Die große Karte zum Erkunden: Blöcke wie auf der Weltkarte, ohne Pfeile und Figuren
  function zeichneUebersicht(svg) {
    svg.replaceChildren(vorlagen(), grundkarte());
    const gruppe = neu("g", { "data-ebene": "uebersicht", class: "ebene" });
    gruppe.append(...weltbloecke(false));
    svg.append(gruppe, uebersichtNamen());
  }

  // regiert: Zeilen des Namensschilds (leer oder weggelassen: kein Schild)
  function zeichneKarte(svg, ebenen, regiert) {
    // Beim Wechsel von der Weltkarte zur Nahansicht blenden die Blockfarben während des Zooms aus.
    const alteWelt = ebenen.includes("welt") ? null : svg.querySelector('[data-ebene="welt"]');
    svg.replaceChildren(vorlagen(), grundkarte());
    if (alteWelt) {
      alteWelt.removeAttribute("data-ebene");
      alteWelt.setAttribute("class", "ausblenden");
      svg.append(alteWelt);
    }
    // Eine Ebene wird zwischen Grundkarte und Namen eingefügt.
    for (const name of ebenen) {
      if (!EBENEN[name]) continue;
      const gruppe = neu("g", { "data-ebene": name, class: "ebene" });
      gruppe.append(...EBENEN[name]());
      svg.append(gruppe);
    }
    svg.append(namenFuer(ebenen));
    if (regiert && regiert.length) svg.append(bildschirm(ansichtFuer(ebenen), namensschild(regiert)));
  }

  // Jeder Ausschnitt hat eigene Namen. Die der größeren Ausschnitte liegen in der Überlagerung.
  function namenFuer(ebenen) {
    if (ebenen.includes("welt")) return weltnamen();
    if (ebenen.includes("akteur-usa")) return weltnamen(true);
    if (ebenen.includes("kreml")) return bildschirm(KREML, kremlNamen());
    if (ebenen.includes("warum") || ebenen.includes("akteur-saudi")) return bildschirm(REGION, regionNamen());
    if (ebenen.includes("akteur-brd") || ebenen.includes("akteur-ddr")) return bildschirm(EUROPA, europaNamen());
    return namen();
  }

  window.projiziere = projiziere;
  window.ANSICHTEN = ANSICHTEN;
  window.UEBERSICHT_INHALT = UEBERSICHT_INHALT;
  window.ansichtFuer = ansichtFuer;
  window.zwischenAnsicht = zwischenAnsicht;
  window.zeichneKarte = zeichneKarte;
  window.zeichneUebersicht = zeichneUebersicht;
})();
