// Steuerung: Übersicht, Stationen, Akteure, Tafeln (Begriffe, Quellen).
(function () {
  "use strict";

  const VORWAERTS = ["ArrowRight", "PageDown", " "];
  const ZURUECK = ["ArrowLeft", "PageUp"];

  const FAHRT = 2000;       // Millisekunden für eine Kamerafahrt zu einer Station
  const FAHRT_KURZ = 1200;  // zurück zur Übersicht oder zur ganzen Welt
  const KNOPF_ZOOM = 1.6;   // ein Druck auf + oder −

  // modus: "uebersicht", "station" oder "akteur"; station: zuletzt gezeigte Station (-1: noch keine)
  const zustand = { modus: "uebersicht", station: -1, akteur: null, tafel: null };
  const besucht = new Set();

  let zoomLauf = 0;
  let nachDerFahrt = null;
  let markenGeplant = 0;

  // ---------- Reine Regeln (siehe tests.html) ----------

  // Nächster Zustand für Weiter (+1) und Zurück (-1)
  function naechsterZustand(z, schritt, anzahl) {
    if (schritt > 0) {
      return z.station < anzahl - 1 ? { modus: "station", station: z.station + 1 } : { modus: z.modus, station: z.station };
    }
    if (z.modus === "station") {
      return z.station > 0 ? { modus: "station", station: z.station - 1 } : { modus: "uebersicht", station: -1 };
    }
    return z.station > 0 ? { modus: "station", station: z.station - 1 } : { modus: z.modus, station: z.station };
  }

  function schrittFuerTaste(taste) {
    if (VORWAERTS.includes(taste)) return 1;
    if (ZURUECK.includes(taste)) return -1;
    return 0;
  }

  // Beschriftung in der Zeitleiste: Kurzname, sonst Datum, sonst Titel
  function zeitleistenText(station) {
    return station.kurz || station.datum || station.titel;
  }

  // ---------- Kamera ----------

  function element(id) {
    return document.getElementById(id);
  }

  function aktuelleAnsicht() {
    return element("karte").getAttribute("viewBox").split(" ").map(Number);
  }

  function setzeAnsicht(svg, ansicht) {
    svg.setAttribute("viewBox", ansicht.map((z) => z.toFixed(1)).join(" "));
    svg.dataset.stufe = stufeFuer(ansicht);
    // Namen der Übersicht behalten so ihre Größe auf dem Bildschirm (siehe style.css)
    svg.style.setProperty("--k", (ansicht[2] / 1000).toFixed(4));
    planeMarken();
  }

  // Hält eine laufende Kamerafahrt an; was nach der Fahrt kommen sollte, passiert sofort.
  function halteFahrt() {
    if (!zoomLauf) return;
    cancelAnimationFrame(zoomLauf);
    zoomLauf = 0;
    element("karte").classList.remove("zoomt");
    const danach = nachDerFahrt;
    nachDerFahrt = null;
    if (danach) danach();
    planeMarken();
  }

  // Fährt vom gerade sichtbaren Ausschnitt zum Ziel. Ruft danach "fertig" auf.
  function zoomZu(svg, ziel, fertig, dauer) {
    cancelAnimationFrame(zoomLauf);
    zoomLauf = 0;
    const von = aktuelleAnsicht();
    const schonDa = von.every((z, i) => Math.abs(z - ziel[i]) < 1);
    const wenigBewegung = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    nachDerFahrt = fertig;

    function angekommen() {
      zoomLauf = 0;
      svg.classList.remove("zoomt");
      setzeAnsicht(svg, ziel);
      const danach = nachDerFahrt;
      nachDerFahrt = null;
      if (danach) danach();
    }
    if (schonDa || wenigBewegung) { angekommen(); return; }

    svg.classList.add("zoomt");
    let start = null;
    function schritt(zeit) {
      if (start === null) start = zeit;
      const t = Math.min((zeit - start) / (dauer || FAHRT), 1);
      const sanft = t < 0.5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2;
      if (t < 1) {
        setzeAnsicht(svg, zwischenAnsicht(von, ziel, sanft));
        zoomLauf = requestAnimationFrame(schritt);
      } else {
        angekommen();
      }
    }
    zoomLauf = requestAnimationFrame(schritt);
  }

  // Übersicht so groß wie möglich: passt sich dem Format des Kartenfelds an
  function uebersichtsZiel() {
    const r = element("karte").getBoundingClientRect();
    if (!r.width || !r.height) return ANSICHTEN.uebersicht.slice();
    return passendeAnsicht(UEBERSICHT_INHALT, r.width / r.height);
  }

  // Zoomknöpfe: kurze Fahrt um die Mitte des Ausschnitts
  function zoomeKnopf(faktor) {
    halteFahrt();
    const a = aktuelleAnsicht();
    const ziel = begrenze(zoomeUm(a, faktor, [a[0] + a[2] / 2, a[1] + a[3] / 2]));
    zoomZu(element("karte"), ziel, null, 350);
  }

  function zeigeAlles() {
    halteFahrt();
    zoomZu(element("karte"), ANSICHTEN.welt, null, FAHRT_KURZ);
  }

  // ---------- Marken ----------

  function planeMarken() {
    if (markenGeplant || zustand.modus !== "uebersicht" || zustand.tafel) return;
    markenGeplant = requestAnimationFrame(() => {
      markenGeplant = 0;
      if (zustand.modus !== "uebersicht" || zustand.tafel) return;
      const svg = element("karte");
      stelleMarken(svg, element("kartenfeld"), stufeFuer(aktuelleAnsicht()), besucht, waehleMarke);
    });
  }

  function waehleMarke(m) {
    if (m.art === "station") zeigeStation(m.index);
    else if (m.art === "akteur") zeigeAkteur(m.id);
    else zoomZu(element("karte"), uebersichtsZiel(), null, FAHRT_KURZ);
  }

  // ---------- Rotes Feld ----------

  function fuelleFeld({ datum, titel, punkte, info, akteure }) {
    element("datum").textContent = datum || "";
    element("titel").textContent = titel;
    element("punkte").replaceChildren(...punkte.map((p) => {
      const zeile = document.createElement("li");
      if (typeof p === "string") zeile.textContent = p;
      else {
        const wort = document.createElement("strong");
        wort.textContent = p.wort;
        zeile.append(wort, document.createTextNode(" " + p.text));
      }
      return zeile;
    }));
    const karte = element("info");
    karte.hidden = !info;
    if (info) {
      element("info-zahl").textContent = info.zahl;
      element("info-text").textContent = info.text;
      element("info-quelle").textContent = "Quelle: " + info.quelle;
    }
    const liste = element("akteurliste");
    liste.hidden = !akteure;
    if (akteure) element("akteure-titel").textContent = akteure;
  }

  function aktualisiereSteuerung() {
    const n = STATIONEN.length;
    element("zeitleiste").querySelectorAll("button").forEach((knopf, i) => {
      knopf.classList.toggle("besucht", besucht.has(i));
      if (zustand.modus === "station" && i === zustand.station) knopf.setAttribute("aria-current", "step");
      else knopf.removeAttribute("aria-current");
    });
    const z = { modus: zustand.modus, station: zustand.station };
    const vor = naechsterZustand(z, 1, n);
    const zurueck = naechsterZustand(z, -1, n);
    element("weiter").disabled = vor.modus === z.modus && vor.station === z.station;
    element("zurueck").disabled = zurueck.modus === z.modus && zurueck.station === z.station;
    element("uebersicht").setAttribute("aria-pressed", String(zustand.modus === "uebersicht" && !zustand.tafel));
    element("begriffe").setAttribute("aria-pressed", String(zustand.tafel === "begriffe"));
    element("quellen").setAttribute("aria-pressed", String(zustand.tafel === "quellen"));
    document.body.classList.toggle("modus-uebersicht", zustand.modus === "uebersicht");
    document.body.classList.toggle("modus-station", zustand.modus === "station");
    document.body.classList.toggle("modus-akteur", zustand.modus === "akteur");
  }

  // ---------- Ansichten ----------

  function schliesseTafelStill() {
    zustand.tafel = null;
    document.body.classList.remove("ansicht-tafel");
  }

  function zeigeStation(index) {
    schliesseTafelStill();
    halteFahrt();
    zustand.modus = "station";
    zustand.station = index;
    zustand.akteur = null;
    besucht.add(index);
    const station = STATIONEN[index];
    const karte = element("karte");
    haltFiguren();
    zeichneKarte(karte, station.ebenen, station.regiert);
    setzeFiguren(karte, 0);
    zoomZu(karte, ansichtFuer(station.ebenen), () => laufeFiguren(karte));
    fuelleFeld(station);
    karte.setAttribute("aria-label", "Karte zur Station " + (index + 1) + ": " + station.titel);
    aktualisiereSteuerung();
  }

  function zeigeAkteur(id) {
    schliesseTafelStill();
    halteFahrt();
    const akteur = AKTEURE.find((a) => a.id === id);
    zustand.modus = "akteur";
    zustand.akteur = id;
    const karte = element("karte");
    haltFiguren();
    zeichneKarte(karte, akteur.ebenen, []);
    setzeFiguren(karte, 0);
    zoomZu(karte, ansichtFuer(akteur.ebenen), () => laufeFiguren(karte));
    fuelleFeld({ datum: akteur.rolle, titel: akteur.name, punkte: akteur.punkte, info: akteur.info });
    karte.setAttribute("aria-label", "Karte zum Akteur " + akteur.name);
    aktualisiereSteuerung();
  }

  // ziel: Ausschnitt, auf den die Kamera fährt (ohne Angabe: die Region mit allen Stationen)
  function zeigeUebersicht(ziel) {
    schliesseTafelStill();
    halteFahrt();
    const warSchon = zustand.modus === "uebersicht";
    zustand.modus = "uebersicht";
    zustand.akteur = null;
    const karte = element("karte");
    haltFiguren();
    if (!warSchon || !karte.querySelector('[data-ebene="uebersicht"]')) zeichneUebersicht(karte);
    fuelleFeld(UEBERSICHT_TEXT);
    karte.setAttribute("aria-label", "Übersichtskarte mit allen Stationen und Akteuren");
    aktualisiereSteuerung();
    zoomZu(karte, ziel || uebersichtsZiel(), planeMarken, FAHRT_KURZ);
    planeMarken();
  }

  function zeigeTafel(name) {
    if (zustand.tafel === name) { schliesseTafel(); return; }
    halteFahrt();
    zustand.tafel = name;
    document.body.classList.add("ansicht-tafel");
    if (name === "begriffe") fuelleFeld({ datum: "", titel: "Begriffe", punkte: BEGRIFFE });
    else fuelleFeld({ datum: "", titel: "Quellen", punkte: QUELLEN });
    aktualisiereSteuerung();
    element("tafel-zu").focus({ preventScroll: true });
  }

  // Zurück zu dem, was vor der Tafel zu sehen war
  function schliesseTafel() {
    schliesseTafelStill();
    if (zustand.modus === "station") fuelleFeld(STATIONEN[zustand.station]);
    else if (zustand.modus === "akteur") {
      const a = AKTEURE.find((x) => x.id === zustand.akteur);
      fuelleFeld({ datum: a.rolle, titel: a.name, punkte: a.punkte, info: a.info });
    } else fuelleFeld(UEBERSICHT_TEXT);
    aktualisiereSteuerung();
    planeMarken();
  }

  function blaettere(schritt) {
    const z = naechsterZustand({ modus: zustand.modus, station: zustand.station }, schritt, STATIONEN.length);
    if (z.modus === zustand.modus && z.station === zustand.station) {
      if (zustand.tafel) schliesseTafel();
      return;
    }
    if (z.modus === "station") zeigeStation(z.station);
    else { zustand.station = z.station; zeigeUebersicht(ANSICHTEN.welt); }
  }

  // ---------- Aufbau ----------

  function baueZeitleiste() {
    STATIONEN.forEach((station, index) => {
      const knopf = document.createElement("button");
      knopf.type = "button";
      knopf.textContent = zeitleistenText(station);
      knopf.setAttribute("aria-label", "Station " + (index + 1) + ": " + station.titel);
      knopf.addEventListener("click", () => zeigeStation(index));
      const eintrag = document.createElement("li");
      eintrag.append(knopf);
      element("zeitleiste").append(eintrag);
    });
  }

  function baueAkteurliste() {
    const liste = element("akteurknoepfe");
    AKTEURE.forEach((a) => {
      const knopf = document.createElement("button");
      knopf.type = "button";
      const raute = document.createElement("span");
      raute.className = "raute";
      raute.setAttribute("aria-hidden", "true");
      knopf.append(raute, document.createTextNode(a.name));
      knopf.addEventListener("click", () => zeigeAkteur(a.id));
      const eintrag = document.createElement("li");
      eintrag.append(knopf);
      liste.append(eintrag);
    });
  }

  function starte() {
    baueZeitleiste();
    baueAkteurliste();
    element("zurueck").addEventListener("click", () => blaettere(-1));
    element("weiter").addEventListener("click", () => blaettere(1));
    element("uebersicht").addEventListener("click", () => zeigeUebersicht());
    element("begriffe").addEventListener("click", () => zeigeTafel("begriffe"));
    element("quellen").addEventListener("click", () => zeigeTafel("quellen"));
    element("tafel-zu").addEventListener("click", schliesseTafel);
    element("rein").addEventListener("click", () => zoomeKnopf(KNOPF_ZOOM));
    element("raus").addEventListener("click", () => zoomeKnopf(1 / KNOPF_ZOOM));
    element("alles").addEventListener("click", zeigeAlles);

    const karte = element("karte");
    richteGestenEin(karte, element("kartenfeld"), {
      ansicht: aktuelleAnsicht,
      setze: (a) => setzeAnsicht(karte, a),
      beginn: halteFahrt
    });

    document.addEventListener("keydown", (ereignis) => {
      if (ereignis.ctrlKey || ereignis.altKey || ereignis.metaKey) return;
      const taste = ereignis.key;
      if (taste === "Escape") {
        if (zustand.tafel) schliesseTafel();
        else if (zustand.modus !== "uebersicht") zeigeUebersicht();
        return;
      }
      if (zustand.tafel === null && (taste === "+" || taste === "=")) { zoomeKnopf(KNOPF_ZOOM); return; }
      if (zustand.tafel === null && (taste === "-" || taste === "_")) { zoomeKnopf(1 / KNOPF_ZOOM); return; }
      const schritt = schrittFuerTaste(taste);
      if (schritt === 0) return;
      ereignis.preventDefault();
      blaettere(schritt);
    });
    // Sonst löst die Leertaste zusätzlich den zuletzt angeklickten Knopf aus.
    document.addEventListener("keyup", (ereignis) => {
      if (ereignis.key === " ") ereignis.preventDefault();
    });
    window.addEventListener("resize", planeMarken);

    // Beim Öffnen: die ganze Welt, ohne Fahrt
    setzeAnsicht(karte, ANSICHTEN.welt);
    zeigeUebersicht(ANSICHTEN.welt);
  }

  window.naechsterZustand = naechsterZustand;
  window.schrittFuerTaste = schrittFuerTaste;
  window.zeitleistenText = zeitleistenText;
  window.zeigeStation = zeigeStation;
  window.zeigeAkteur = zeigeAkteur;
  window.zeigeUebersicht = zeigeUebersicht;
  window.zeigeTafel = zeigeTafel;
  window.schliesseTafel = schliesseTafel;

  // tests.html lädt diese Datei ohne Seitengerüst.
  if (element("zeitleiste")) starte();
})();
