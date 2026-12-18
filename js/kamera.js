// Freies Zoomen und Verschieben der Karte: zwei Finger, eine Hand, Mausrad.
// Die Rechnungen oben sind reine Funktionen (siehe tests.html), darunter die Gesten.
(function () {
  "use strict";

  const MIN_BREITE = 250;            // so nah darf man höchstens heran (Kartenpunkte)
  const VERHAELTNIS = 645 / 1000;    // Höhe zu Breite, wie in allen Ausschnitten
  const ZIEHEN_AB = 6;               // Bildpunkte, ab denen ein Tippen zum Ziehen wird

  // Vergrößert um "faktor" (größer als 1 = näher heran); der Punkt [ux, uy] bleibt an seiner Stelle.
  function zoomeUm(ansicht, faktor, [ux, uy]) {
    const breite = ansicht[2] / faktor;
    const hoehe = ansicht[3] / faktor;
    const ax = (ux - ansicht[0]) / ansicht[2];
    const ay = (uy - ansicht[1]) / ansicht[3];
    return [ux - ax * breite, uy - ay * hoehe, breite, hoehe];
  }

  function verschiebe(ansicht, dx, dy) {
    return [ansicht[0] + dx, ansicht[1] + dy, ansicht[2], ansicht[3]];
  }

  // Hält den Ausschnitt zwischen größter Nähe und ganzer Welt; die Mitte bleibt auf der Weltkarte.
  function begrenze(ansicht) {
    const welt = window.ANSICHTEN.welt;
    const breite = Math.min(Math.max(ansicht[2], MIN_BREITE), welt[2]);
    const hoehe = breite * VERHAELTNIS;
    const mitteX = Math.min(Math.max(ansicht[0] + ansicht[2] / 2, welt[0]), welt[0] + welt[2]);
    const mitteY = Math.min(Math.max(ansicht[1] + ansicht[3] / 2, welt[1]), welt[1] + welt[3]);
    return [mitteX - breite / 2, mitteY - hoehe / 2, breite, hoehe];
  }

  // Kleinster Ausschnitt (im Format 1000 : 645), bei dem "inhalt" ganz zu sehen ist.
  // format: Breite durch Höhe des Kartenfelds. Ist das Feld höher als der Ausschnitt,
  // zeigt der Browser oben und unten mehr (viewBox "meet"); das wird hier mitgerechnet.
  function passendeAnsicht([x, y, b, h], format) {
    const breite = format < 1 / VERHAELTNIS
      ? Math.max(b, h * format)
      : Math.max(h, b / format) / VERHAELTNIS;
    const hoehe = breite * VERHAELTNIS;
    return [x + b / 2 - breite / 2, y + h / 2 - hoehe / 2, breite, hoehe];
  }

  // Welche Namen und Marken passen zu diesem Ausschnitt?
  function stufeFuer(ansicht) {
    if (ansicht[2] >= 4500) return "welt";
    if (ansicht[2] >= 1300) return "region";
    return "nah";
  }

  // ---------- Gesten ----------

  // svg: die Karte; flaeche: das Element, das die Gesten empfängt;
  // ansicht(): der gerade sichtbare Ausschnitt; setze(a): neuen Ausschnitt zeigen;
  // beginn(): wird vor jeder Geste gerufen (etwa um eine Kamerafahrt anzuhalten).
  function richteGestenEin(svg, flaeche, { ansicht, setze, beginn }) {
    const finger = new Map();
    let start = null;          // erster Finger: Ort beim Aufsetzen
    let zieht = false;
    let klickSperre = false;

    const kartenpunkt = (x, y) => {
      const p = svg.createSVGPoint();
      p.x = x;
      p.y = y;
      const q = p.matrixTransform(svg.getScreenCTM().inverse());
      return [q.x, q.y];
    };
    const masstab = () => svg.getScreenCTM().a; // Bildpunkte je Kartenpunkt

    function mitteUndAbstand() {
      const [a, b] = [...finger.values()];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
    }

    flaeche.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".kartenknoepfe")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (finger.size === 1) { start = { x: e.clientX, y: e.clientY }; zieht = false; }
      if (finger.size === 2) { zieht = true; beginn(); }
    });

    flaeche.addEventListener("pointermove", (e) => {
      const alt = finger.get(e.pointerId);
      if (!alt) return;
      if (finger.size === 1) {
        if (!zieht && Math.hypot(e.clientX - start.x, e.clientY - start.y) < ZIEHEN_AB) return;
        if (!zieht) {
          zieht = true;
          beginn();
          // Erst jetzt festhalten: Ein bloßes Tippen auf eine Marke bleibt ein Klick.
          flaeche.setPointerCapture(e.pointerId);
        }
        const m = masstab();
        setze(begrenze(verschiebe(ansicht(), -(e.clientX - alt.x) / m, -(e.clientY - alt.y) / m)));
        finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
        return;
      }
      if (finger.size === 2) {
        const vorher = mitteUndAbstand();
        finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const jetzt = mitteUndAbstand();
        if (vorher.d < 1) return;
        const m = masstab();
        // Erst mitziehen, dann um die neue Mitte zoomen
        let a = verschiebe(ansicht(), -(jetzt.x - vorher.x) / m, -(jetzt.y - vorher.y) / m);
        setze(a);
        a = zoomeUm(a, jetzt.d / vorher.d, kartenpunkt(jetzt.x, jetzt.y));
        setze(begrenze(a));
      }
    });

    function loslassen(e) {
      if (!finger.has(e.pointerId)) return;
      finger.delete(e.pointerId);
      if (zieht) {
        klickSperre = true;
        setTimeout(() => { klickSperre = false; }, 0);
      }
      if (finger.size === 0) zieht = false;
      if (finger.size === 1) {
        // Vom Zoomen mit zwei Fingern zum Ziehen mit einem: dort weitermachen, wo der Finger ist
        const [rest] = finger.values();
        start = { x: rest.x, y: rest.y };
      }
    }
    flaeche.addEventListener("pointerup", loslassen);
    flaeche.addEventListener("pointercancel", loslassen);

    // Nach dem Ziehen keine Marke auslösen
    flaeche.addEventListener("click", (e) => {
      if (klickSperre) { e.stopPropagation(); e.preventDefault(); klickSperre = false; }
    }, true);

    flaeche.addEventListener("wheel", (e) => {
      e.preventDefault();
      beginn();
      const schritt = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
      const faktor = Math.exp(-schritt * 0.0015);
      setze(begrenze(zoomeUm(ansicht(), faktor, kartenpunkt(e.clientX, e.clientY))));
    }, { passive: false });

    // Safari soll nicht die ganze Seite vergrößern
    document.addEventListener("gesturestart", (e) => e.preventDefault());
  }

  window.MIN_BREITE = MIN_BREITE;
  window.zoomeUm = zoomeUm;
  window.verschiebe = verschiebe;
  window.begrenze = begrenze;
  window.stufeFuer = stufeFuer;
  window.passendeAnsicht = passendeAnsicht;
  window.richteGestenEin = richteGestenEin;
})();
