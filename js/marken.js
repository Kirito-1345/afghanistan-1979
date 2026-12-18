// Marken über der Karte: Nummern für die Stationen, Rauten für die Akteure.
// Sie liegen als Knöpfe über der Karte und behalten beim Zoomen ihre Größe.
(function () {
  "use strict";

  const LUFT = 6;          // Bildpunkte zwischen zwei Marken
  const LEINE_AB = 6;      // ab dieser Verschiebung zeigt eine Linie den eigentlichen Ort

  // Richtung, in die eine Marke ausweicht, wenn mehrere am selben Ort liegen (Grad, 0 = rechts, 90 = unten)
  // Paare am selben Ort (Moskau: 5 und 6, Termez: 7 und 9) stehen so in der richtigen Reihenfolge nebeneinander.
  const RICHTUNG = {
    lage: 200, saur: 20, herat: 180, kreml: 180, warum: 0, einmarsch: 180, krieg: 100, abzug: 0, folgen: 140,
    usa: 0, pakistan: 60, saudi: 160, iran: 220, brd: 200, ddr: 340
  };

  // Schiebt Marken auseinander, bis sich keine mehr überdecken.
  // liste: [{x, y, b, h, winkel?, fest?}] (Mitte, Breite, Höhe in Bildpunkten); rahmen: {x, y, b, h}
  // fest: ein Name auf der Karte; er bleibt stehen, die Marken weichen ihm aus.
  function ordneMarken(liste, rahmen, luft) {
    const p = liste.map((m) => {
      const w = m.winkel === undefined || m.fest ? null : (m.winkel * Math.PI) / 180;
      // Ein winziger Anstoß in die eigene Richtung entscheidet, wer bei gleichem Ort wohin ausweicht.
      return { x: m.x + (w === null ? 0 : Math.cos(w) * 0.5), y: m.y + (w === null ? 0 : Math.sin(w) * 0.5), b: m.b, h: m.h, fest: !!m.fest };
    });
    const halte = (q) => {
      if (q.fest) return;
      q.x = Math.min(Math.max(q.x, rahmen.x + q.b / 2), rahmen.x + rahmen.b - q.b / 2);
      q.y = Math.min(Math.max(q.y, rahmen.y + q.h / 2), rahmen.y + rahmen.h - q.h / 2);
    };
    p.forEach(halte);
    for (let runde = 0; runde < 300; runde++) {
      let bewegt = false;
      for (let i = 0; i < p.length; i++) {
        for (let j = i + 1; j < p.length; j++) {
          const a = p[i];
          const c = p[j];
          if (a.fest && c.fest) continue;
          const dx = c.x - a.x;
          const dy = c.y - a.y;
          const ox = (a.b + c.b) / 2 + luft - Math.abs(dx);
          const oy = (a.h + c.h) / 2 + luft - Math.abs(dy);
          if (ox <= 0 || oy <= 0) continue;
          // In der Richtung auseinander, in der weniger fehlt; beide gehen je zur Hälfte,
          // neben einem festen Namen geht die Marke den ganzen Weg.
          const anteilA = a.fest ? 0 : c.fest ? 1 : 0.5;
          const anteilC = 1 - anteilA;
          if (ox < oy || (ox === oy && Math.abs(dx) >= Math.abs(dy))) {
            const s = (dx < 0 ? -1 : 1) * (ox + 0.1);
            a.x -= s * anteilA;
            c.x += s * anteilC;
          } else {
            const s = (dy < 0 ? -1 : 1) * (oy + 0.1);
            a.y -= s * anteilA;
            c.y += s * anteilC;
          }
          halte(a);
          halte(c);
          bewegt = true;
        }
      }
      if (!bewegt) break;
    }
    return p.map((q) => ({ x: q.x, y: q.y }));
  }

  // Welche Marken zu einer Zoomstufe gehören. Auf der Weltkarte fasst ein Knopf alles um Afghanistan zusammen.
  function markenFuer(stufe) {
    const akteure = window.AKTEURE.map((a) => ({ art: "akteur", id: a.id, ort: a.ort, text: a.name }));
    if (stufe === "welt") {
      const u = window.ANSICHTEN.uebersicht;
      const fern = akteure.filter((m) => {
        const [x, y] = window.projiziere(...m.ort);
        return x < u[0] || x > u[0] + u[2] || y < u[1] || y > u[1] + u[3];
      });
      return [{ art: "gruppe", id: "afghanistan", ort: [66, 33.5], text: "Afghanistan" }].concat(fern);
    }
    const stationen = window.STATIONEN
      .map((s, index) => ({ art: "station", id: s.id, index, ort: s.ort, text: String(index + 1) }))
      .filter((m) => m.ort);
    return stationen.concat(akteure);
  }

  // ---------- Knöpfe über der Karte ----------

  let stufe = null;
  let knoepfe = [];

  function beschriftung(m) {
    if (m.art === "station") return "Station " + m.text + ": " + window.STATIONEN[m.index].titel;
    if (m.art === "akteur") return "Akteur: " + m.text;
    return "Hineinzoomen: alle Stationen in Afghanistan";
  }

  function baue(feld, waehle) {
    feld.querySelectorAll(".marke").forEach((k) => k.remove());
    knoepfe = markenFuer(stufe).map((m) => {
      const knopf = document.createElement("button");
      knopf.type = "button";
      knopf.className = "marke marke-" + m.art;
      knopf.dataset.id = m.id;
      knopf.setAttribute("aria-label", beschriftung(m));
      if (m.art === "akteur") {
        const raute = document.createElement("span");
        raute.className = "raute";
        raute.setAttribute("aria-hidden", "true");
        knopf.append(raute, document.createTextNode(m.text));
      } else if (m.art === "gruppe") {
        knopf.textContent = m.text + " ";
        const pfeil = document.createElement("span");
        pfeil.className = "lupe";
        pfeil.setAttribute("aria-hidden", "true");
        pfeil.textContent = "+";
        knopf.append(pfeil);
      } else {
        knopf.textContent = m.text;
      }
      knopf.addEventListener("click", () => waehle(m));
      feld.append(knopf);
      return { knopf, marke: m, b: knopf.offsetWidth, h: knopf.offsetHeight };
    });
  }

  // Stellt die Marken für den aktuellen Ausschnitt hin.
  function stelleMarken(svg, feld, neueStufe, besucht, waehle) {
    if (neueStufe !== stufe || knoepfe.length === 0) {
      stufe = neueStufe;
      baue(feld, waehle);
    }
    const leinen = feld.querySelector(".leinen");
    const hier = feld.getBoundingClientRect();
    const kartenRahmen = svg.getBoundingClientRect();
    const ctm = svg.getScreenCTM();
    const rahmen = { x: kartenRahmen.left - hier.left, y: kartenRahmen.top - hier.top, b: kartenRahmen.width, h: kartenRahmen.height };

    const sichtbar = [];
    for (const k of knoepfe) {
      const [px, py] = window.projiziere(...k.marke.ort);
      const x = ctm.a * px + ctm.e - hier.left;
      const y = ctm.d * py + ctm.f - hier.top;
      const drin = x >= rahmen.x && x <= rahmen.x + rahmen.b && y >= rahmen.y && y <= rahmen.y + rahmen.h;
      k.knopf.hidden = !drin;
      k.knopf.classList.toggle("besucht", k.marke.art === "station" && besucht.has(k.marke.index));
      if (drin) {
        if (!k.b) { k.b = k.knopf.offsetWidth; k.h = k.knopf.offsetHeight; }
        sichtbar.push({ k, x, y, b: k.b, h: k.h, winkel: RICHTUNG[k.marke.id] });
      }
    }
    // Namen auf der Karte und die Zoomknöpfe bleiben frei: Die Marken weichen ihnen aus.
    const fest = (r) => ({ x: r.left - hier.left + r.width / 2, y: r.top - hier.top + r.height / 2, b: r.width, h: r.height, fest: true });
    const hindernisse = [...svg.querySelectorAll(".ue-name")]
      .map((t) => t.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)
      .map(fest);
    const zoomKnoepfe = feld.querySelector(".kartenknoepfe");
    if (zoomKnoepfe) hindernisse.push(fest(zoomKnoepfe.getBoundingClientRect()));
    const orte = ordneMarken(sichtbar.concat(hindernisse), rahmen, LUFT);
    const linien = [];
    sichtbar.forEach((s, i) => {
      const o = orte[i];
      s.k.knopf.style.transform = "translate(" + (o.x - s.b / 2).toFixed(1) + "px, " + (o.y - s.h / 2).toFixed(1) + "px)";
      if (Math.hypot(o.x - s.x, o.y - s.y) > LEINE_AB) {
        linien.push('<line x1="' + s.x.toFixed(1) + '" y1="' + s.y.toFixed(1) + '" x2="' + o.x.toFixed(1) + '" y2="' + o.y.toFixed(1) + '"/>' +
          '<circle cx="' + s.x.toFixed(1) + '" cy="' + s.y.toFixed(1) + '" r="4"/>');
      }
    });
    leinen.innerHTML = linien.join("");
  }

  window.ordneMarken = ordneMarken;
  window.markenFuer = markenFuer;
  window.stelleMarken = stelleMarken;
})();
