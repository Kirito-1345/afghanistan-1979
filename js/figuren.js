// Kleine Figuren, die sich über die Karte bewegen: Menschen, Fahrzeuge und Nachrichten.
// Jede Figur folgt einer Linie auf der Karte (erkannt am Attribut data-strecke).
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const LAUFZEIT = 3;        // Sekunden, die eine Figur unterwegs ist
  const VERSATZ = 0.3;       // Sekunden zwischen zwei Figuren
  const SCHRITTE = 2.6;      // Schritte pro Sekunde
  const EINSCHWENKEN = 0.6;  // ab diesem Teil des Weges geht es auf den eigenen Platz
  const ZU_FUSS = ["soldat", "gefluechtet", "berater", "kaempfer"];

  let lauf = 0;

  function neu(name, attribute, text) {
    const knoten = document.createElementNS(NS, name);
    for (const [schluessel, wert] of Object.entries(attribute || {})) {
      knoten.setAttribute(schluessel, wert);
    }
    if (text !== undefined) knoten.textContent = text;
    return knoten;
  }

  // Fahrzeuge sind von der Seite gezeichnet (Flugzeug von oben) und zeigen nach rechts.
  const FAHRZEUGE = {
    panzer: () => [
      neu("rect", { x: -22, y: -11, width: 44, height: 11, rx: 5 }),
      neu("path", { d: "M-19,-12 L-14,-19 L13,-19 L19,-12 Z" }),
      neu("rect", { x: -9, y: -28, width: 18, height: 10, rx: 3 }),
      neu("line", { x1: 8, y1: -24, x2: 29, y2: -24 })
    ],
    lkw: () => [
      neu("rect", { x: -25, y: -32, width: 30, height: 22, rx: 2 }),
      neu("path", { d: "M8,-10 L8,-27 L18,-27 L25,-18 L25,-10 Z" }),
      neu("circle", { cx: -15, cy: -6, r: 6 }),
      neu("circle", { cx: 15, cy: -6, r: 6 })
    ],
    flugzeug: () => [
      neu("path", { d: "M24,0 L17,-4 L4,-4 L-6,-22 L-13,-22 L-7,-4 L-16,-3 L-20,-11 L-25,-11 L-22,0 " +
        "L-25,11 L-20,11 L-16,3 L-7,4 L-13,22 L-6,22 L4,4 L17,4 Z" })
    ]
  };

  // Was die einzelnen Menschen zusätzlich tragen
  const AUSRUESTUNG = {
    soldat: () => [
      neu("path", { d: "M-8,-37 A8,8 0 0 1 8,-37 Z", class: "helm" }),
      // Gewehr vor dem Körper, fast senkrecht
      neu("line", { x1: 7, y1: -12, x2: 13, y2: -38, class: "gewehr" })
    ],
    kaempfer: () => [
      neu("path", { d: "M-8,-39 C-10,-50 10,-50 8,-39 Z" }), // Turban
      neu("line", { x1: -6, y1: -40, x2: -10, y2: -30 }),
      neu("line", { x1: 7, y1: -12, x2: 13, y2: -38, class: "gewehr" })
    ],
    gefluechtet: () => [neu("circle", { cx: -8, cy: -26, r: 7, class: "buendel" })], // Bündel
    berater: () => [
      neu("rect", { x: 5, y: -19, width: 12, height: 9, rx: 2 }), // Aktentasche
      neu("line", { x1: -8, y1: -41, x2: 8, y2: -41 })            // Schirmmütze
    ]
  };

  // Die Teile einer Figur. Der Ursprung liegt am Boden (beim Flugzeug in der Mitte).
  function koerper(art, klasse) {
    const gruppe = neu("g", { class: klasse });
    if (FAHRZEUGE[art]) {
      gruppe.append(...FAHRZEUGE[art]());
      return gruppe;
    }
    gruppe.append(
      neu("line", { x1: 0, y1: -16, x2: -5, y2: 0, class: "bein bein-l" }),
      neu("line", { x1: 0, y1: -16, x2: 5, y2: 0, class: "bein bein-r" }),
      neu("line", { x1: 0, y1: -15, x2: 0, y2: -30, class: "rumpf" }),
      neu("line", { x1: 0, y1: -26, x2: 9, y2: -20 }),
      neu("circle", { cx: 0, cy: -36, r: 6, class: "kopf" }),
      ...AUSRUESTUNG[art]()
    );
    return gruppe;
  }

  function huelle(art, seite, strecke, verzug, dauer) {
    return neu("g", {
      class: "figur figur-" + art + " figur-" + seite,
      "data-art": art, "data-strecke": strecke, "data-verzug": verzug, "data-dauer": dauer
    });
  }

  // verzug und dauer in Sekunden; platz: [x, y], wo die Figur am Ende steht
  function figur(art, seite, strecke, verzug, dauer, [x, y]) {
    const gruppe = huelle(art, seite, strecke, verzug, dauer);
    gruppe.setAttribute("data-x", x);
    gruppe.setAttribute("data-y", y);
    gruppe.append(koerper(art, "umriss"), koerper(art, "farbe"));
    return gruppe;
  }

  // Eine kleine Kolonne: Die Figuren starten nacheinander und sammeln sich am Ziel.
  // plaetze: wo jede Figur am Ende steht, die erste zuerst; ab: Start der ersten in Sekunden
  function kolonne(art, seite, strecke, plaetze, ab = 0, dauer = LAUFZEIT) {
    return plaetze.map((platz, i) => figur(art, seite, strecke, ab + i * VERSATZ, dauer, platz));
  }

  // Sprechblase, die bis ans Ende ihrer Linie wandert und dort stehen bleibt.
  function nachricht(text, breite, strecke, ab, dauer) {
    const gruppe = huelle("nachricht", "nachricht", strecke, ab, dauer);
    gruppe.append(
      neu("rect", { x: -breite / 2, y: -24, width: breite, height: 48, rx: 22, class: "blase" }),
      neu("text", { x: 0, y: 10, "text-anchor": "middle", class: "blase-text" }, text)
    );
    return gruppe;
  }

  // Ort einer Figur, wenn sie den Anteil a (0 bis 1) ihres Weges hinter sich hat:
  // erst auf der Linie, gegen Ende schwenkt sie auf ihren Platz ein.
  function ortBei(pfad, laenge, platz, a) {
    const p = pfad.getPointAtLength(laenge * a);
    const ende = pfad.getPointAtLength(laenge);
    const s = Math.min(Math.max((a - EINSCHWENKEN) / (1 - EINSCHWENKEN), 0), 1);
    const schwenk = s * s * (3 - 2 * s);
    return { x: p.x + (platz[0] - ende.x) * schwenk, y: p.y + (platz[1] - ende.y) * schwenk };
  }

  // Stellt alles so hin, wie es nach "sekunden" aussieht.
  function setzeFiguren(svg, sekunden) {
    svg.querySelectorAll(".figur").forEach((knoten, nummer) => {
      const art = knoten.dataset.art;
      const pfad = svg.querySelector('path[data-strecke="' + knoten.dataset.strecke + '"]');
      const laenge = pfad.getTotalLength();
      const ende = pfad.getPointAtLength(laenge);
      // Nachrichten haben keinen eigenen Platz, sie bleiben am Ende der Linie.
      const platz = knoten.dataset.x === undefined
        ? [ende.x, ende.y]
        : [Number(knoten.dataset.x), Number(knoten.dataset.y)];
      const verzug = Number(knoten.dataset.verzug);
      const anteil = Math.min(Math.max((sekunden - verzug) / Number(knoten.dataset.dauer), 0), 1);
      const hier = ortBei(pfad, laenge, platz, anteil);
      const davor = ortBei(pfad, laenge, platz, Math.max(anteil - 0.02, 0));
      const danach = ortBei(pfad, laenge, platz, Math.min(anteil + 0.02, 1));

      // 0.999 statt 1: Rundungsreste sollen niemanden mitten im Schritt stehen lassen.
      const geht = anteil > 0 && anteil < 0.999 && ZU_FUSS.includes(art);
      const takt = Math.sin((sekunden * SCHRITTE + nummer * 0.3) * 2 * Math.PI);
      const hub = geht ? -Math.abs(takt) * 3 : 0;
      const winkel = geht ? takt * 24 : 0;

      let haltung = "";
      if (art === "flugzeug") {
        haltung = " rotate(" + (Math.atan2(danach.y - davor.y, danach.x - davor.x) * 180 / Math.PI).toFixed(1) + ")";
      } else if (art !== "nachricht") {
        haltung = " scale(" + (danach.x - davor.x < -0.5 ? -1 : 1) + " 1)";
      }

      knoten.setAttribute("transform",
        "translate(" + hier.x.toFixed(1) + " " + (hier.y + hub).toFixed(1) + ")" + haltung);
      knoten.setAttribute("opacity", sekunden >= verzug ? 1 : 0);
      knoten.querySelectorAll(".bein-l").forEach((bein) => bein.setAttribute("transform", "rotate(" + winkel + " 0 -16)"));
      knoten.querySelectorAll(".bein-r").forEach((bein) => bein.setAttribute("transform", "rotate(" + -winkel + " 0 -16)"));
    });
    // Beschriftungen und Gebiete, die erst zu einem bestimmten Zeitpunkt erscheinen
    svg.querySelectorAll(".spaeter").forEach((knoten) => {
      knoten.setAttribute("opacity", sekunden >= Number(knoten.dataset.ab) ? 1 : 0);
    });
  }

  // Sekunden, bis alles am Ziel und zu sehen ist
  function laufDauer(svg) {
    const figuren = [...svg.querySelectorAll(".figur")].map((f) => Number(f.dataset.verzug) + Number(f.dataset.dauer));
    const spaeter = [...svg.querySelectorAll(".spaeter")].map((s) => Number(s.dataset.ab));
    return Math.max(0, ...figuren, ...spaeter);
  }

  function haltFiguren() {
    cancelAnimationFrame(lauf);
  }

  // Lässt alles einmal loslaufen. Am Ende bleiben die Figuren stehen.
  function laufeFiguren(svg) {
    haltFiguren();
    const dauer = laufDauer(svg);
    if (dauer === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setzeFiguren(svg, dauer);
      return;
    }
    let start = null;
    function schritt(zeit) {
      if (start === null) start = zeit;
      const sekunden = (zeit - start) / 1000;
      setzeFiguren(svg, Math.min(sekunden, dauer));
      if (sekunden < dauer) lauf = requestAnimationFrame(schritt);
    }
    lauf = requestAnimationFrame(schritt);
  }

  window.kolonne = kolonne;
  window.nachricht = nachricht;
  window.setzeFiguren = setzeFiguren;
  window.laufDauer = laufDauer;
  window.laufeFiguren = laufeFiguren;
  window.haltFiguren = haltFiguren;
})();
