/* Séances 2027 : petits bonshommes animés pour les exercices de gainage (dessins maison, sans image extérieure). */
(function () {
  "use strict";
  var L = {tronc: 36, cou: 10, bras: 16, avant: 16, cuisse: 26, tibia: 26, pied: 9, tete: 7};
  var NS = "http://www.w3.org/2000/svg";

  function dir(a) { var r = a * Math.PI / 180; return [Math.cos(r), Math.sin(r)]; }
  function plus(p, a, l) { var d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; }
  /* Genou trouvé à partir de la hanche et de la cheville ; (hx, hy) dit de quel côté il plie. */
  function genou(h, a, hx, hy) {
    var dx = a[0] - h[0], dy = a[1] - h[1], d = Math.sqrt(dx * dx + dy * dy) || 0.001, l = L.cuisse;
    var ux = dx / d, uy = dy / d;
    if (d > 2 * l - 0.05) { a = [h[0] + ux * (2 * l - 0.05), h[1] + uy * (2 * l - 0.05)]; d = 2 * l - 0.05; }
    var m = [h[0] + ux * d / 2, h[1] + uy * d / 2], hh = Math.sqrt(Math.max(0, l * l - d * d / 4)), n = [-uy, ux];
    if (n[0] * hx + n[1] * hy < 0) n = [-n[0], -n[1]];
    return [[m[0] + n[0] * hh, m[1] + n[1] * hh], a];
  }
  function mix(a, b, t) {
    if (typeof a === "number") return a + (b - a) * t;
    if (Array.isArray(a)) return a.map(function (x, i) { return mix(x, b[i], t); });
    var o = {}; for (var k in a) o[k] = mix(a[k], b[k], t); return o;
  }
  function doux(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function copie(p, changes) { var o = JSON.parse(JSON.stringify(p)); for (var k in changes) o[k] = changes[k]; return o; }

  /* Une pose : h = hanche ; t = angle du tronc (hanche vers épaule) ; c = angle épaule vers tête ;
     b1, b2 = [bras, avant-bras] (angles) ; j1, j2 = [cheville x, cheville y, côté du genou x, y, angle du pied].
     Les angles sont en degrés : 0 = droite, 90 = bas, 180 = gauche, -90 = haut. 1 = côté proche (foncé), 2 = côté loin (clair). */
  var COUCHE = [8, 30, 164, 74], SOL_COUCHE = 97, DEBOUT = [38, 16, 124, 138], SOL_DEBOUT = 150;
  var F = {};

  /* Allongé sur le dos, genoux pliés, pieds au sol */
  var dos = {h: [95, 92], t: 180, c: 195, b1: [3, 3], b2: [4, 4], j1: [124, 93, 0, -1, 0], j2: [121, 93, 0, -1, 0]};
  F.bascule = {vb: COUCHE, sol: SOL_COUCHE, poses: [dos, copie(dos, {h: [95, 89], t: 184})],
    seq: [[0, 700, 700], [1, 700, 1100]]};

  /* Sur le dos, bras et jambe opposés */
  var db = {h: [100, 92], t: 180, c: 195, b1: [-90, -90], b2: [-86, -86], j1: [126, 66, -1, -1, -60], j2: [124, 64, -1, -1, -60]};
  var tendue = [151, 81, 0, -1, -80];
  F.deadbug = {vb: COUCHE, sol: SOL_COUCHE,
    poses: [db, copie(db, {b1: [190, 190], j2: tendue}), copie(db, {b2: [190, 190], j1: tendue})],
    seq: [[0, 800, 300], [1, 900, 600], [0, 900, 300], [2, 900, 600]]};

  /* À quatre pattes, bras et jambe opposés */
  var qp = {h: [70, 71], t: -10, c: -20, b1: [90, 90], b2: [90, 90], j1: [44, 96, 1, 1, 180], j2: [46, 95, 1, 1, 180]};
  var arriere = [18, 69, 0, 1, 100];
  F.birddog = {vb: COUCHE, sol: SOL_COUCHE,
    poses: [qp, copie(qp, {b1: [-3, -3], j2: arriere}), copie(qp, {b2: [-3, -3], j1: arriere})],
    seq: [[0, 800, 300], [1, 900, 900], [0, 900, 300], [2, 900, 900]]};

  /* Pont fessier */
  var bas = {h: [95, 92], t: 180, c: 195, b1: [3, 3], b2: [4, 4], j1: [122, 93, 0, -1, 0], j2: [119, 93, 0, -1, 0]};
  var haut = {h: [93, 74], t: 152, c: 195, b1: [5, 3], b2: [6, 4], j1: [122, 93, 0, -1, 0], j2: [119, 93, 0, -1, 0]};
  F.pont = {vb: COUCHE, sol: SOL_COUCHE, poses: [bas, haut], seq: [[0, 900, 500], [1, 900, 1200]]};
  /* Pont fessier sur une jambe : l'autre jambe tendue dans le prolongement */
  F.pont1 = {vb: COUCHE, sol: SOL_COUCHE,
    poses: [copie(bas, {j2: [123.6, 48.6, -1, -1, -110]}), copie(haut, {j2: [138.9, 49.7, -1, -1, -110]})],
    seq: [[0, 900, 500], [1, 900, 1200]]};

  /* Planche sur les avant-bras, sur les pieds */
  var pl = {h: [94.5, 84.7], t: -9.15, c: -9, b1: [90, 0], b2: [92, 2], j1: [43.1, 92.9, 0, 1, 153], j2: [43.4, 94.2, 0, 1, 158]};
  F.planche = {vb: COUCHE, sol: SOL_COUCHE, guide: "cheville",
    poses: [pl, copie(pl, {h: [94.5, 85.6], t: -10.5})], seq: [[0, 1400, 200], [1, 1400, 200]]};
  /* Planche sur les genoux */
  var pg = {h: [95.2, 88.3], t: -14.96, c: -15, b1: [90, 0], b2: [92, 2], j1: [44.1, 95, 0, 1, 180], j2: [44.1, 94, 0, 1, 180]};
  F.planche_genoux = {vb: COUCHE, sol: SOL_COUCHE, guide: "genou",
    poses: [pg, copie(pg, {h: [95.2, 89.2], t: -16.3})], seq: [[0, 1400, 200], [1, 1400, 200]]};
  /* Planche, une jambe levée puis l'autre */
  var leve = [42.6, 82, 0, 1, 130];
  F.planche_jambe = {vb: COUCHE, sol: SOL_COUCHE, guide: "genou",
    poses: [pl, copie(pl, {j1: leve}), copie(pl, {j2: [44.5, 82, 0, 1, 130]})],
    seq: [[0, 700, 400], [1, 700, 700], [0, 700, 400], [2, 700, 700]]};

  /* Planche latérale (vue de face) : les hanches montent, puis on tient */
  var lat = {h: [93.5, 84.7], t: 189.15, c: 189, b1: [90, 0], b2: [-75, -85], j1: [144.5, 92.5, 0, -1, 30], j2: [145.2, 90.6, 0, -1, 30]};
  F.laterale = {vb: COUCHE, sol: SOL_COUCHE, guide: "cheville",
    poses: [copie(lat, {h: [92, 91], t: 199.4, c: 199}), lat], seq: [[0, 800, 400], [1, 800, 2600]]};

  /* Montées sur pointes, sur une marche, une main au mur */
  function mollet(hx, hy, pied, unePied) {
    var p = {h: [hx, hy], t: -90, c: -90, b1: [-15, -20], b2: [95, 88],
      j1: [hx, hy + 51, 1, 0, pied], j2: [hx - 1.5, hy + 51, 1, 0, pied]};
    if (unePied) p.j2 = [hx - 27.8, hy + 30.4, 1, 1, 100];
    return p;
  }
  F.mollets = {vb: DEBOUT, sol: SOL_DEBOUT, marche: [104, 136, 28, 14], mur: 132,
    poses: [mollet(101.2, 83.1, 12), mollet(104.8, 77.6, 55)], seq: [[0, 800, 400], [1, 800, 700]]};
  F.mollets1 = {vb: DEBOUT, sol: SOL_DEBOUT, marche: [104, 136, 28, 14], mur: 132,
    poses: [mollet(101.2, 83.1, 12, true), mollet(104.8, 77.6, 55, true)], seq: [[0, 800, 400], [1, 800, 700]]};

  /* Fentes arrière : une jambe recule, le genou descend près du sol, on revient, puis l'autre */
  var debout = {h: [100, 96], t: -90, c: -90, b1: [110, 40], b2: [112, 42], j1: [100, 146, 1, 0, 0], j2: [101, 146, 1, 0, 0]};
  F.fentes = {vb: DEBOUT, sol: SOL_DEBOUT,
    poses: [debout,
      copie(debout, {h: [80, 120], j1: [46, 140, 0, 1, 60], j2: [101, 146, 1, -1, 0]}),
      copie(debout, {h: [79, 120], j1: [100, 146, 1, -1, 0], j2: [47, 140, 0, 1, 60]})],
    seq: [[0, 900, 300], [1, 900, 500], [0, 900, 300], [2, 900, 500]]};

  function poseA(f, t) {
    var seq = f.seq, total = 0, i;
    for (i = 0; i < seq.length; i++) total += seq[i][1] + seq[i][2];
    t = t % total;
    for (i = 0; i < seq.length; i++) {
      var avant = f.poses[seq[(i - 1 + seq.length) % seq.length][0]], cible = f.poses[seq[i][0]];
      if (t < seq[i][1]) return mix(avant, cible, doux(t / seq[i][1]));
      t -= seq[i][1];
      if (t < seq[i][2]) return cible;
      t -= seq[i][2];
    }
    return f.poses[seq[0][0]];
  }

  function points(liste) { return liste.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
  function dessiner(a, p) {
    var H = p.h, S = plus(H, p.t, L.tronc), C = plus(S, p.c, L.cou), P = a.parts;
    function bras(b) { var E = plus(S, b[0], L.bras); return [S, E, plus(E, b[1], L.avant)]; }
    function jambe(j) { var r = genou(H, [j[0], j[1]], j[2], j[3]); return [H, r[0], r[1], plus(r[1], j[4], L.pied)]; }
    var J1 = jambe(p.j1);
    P.b2.setAttribute("points", points(bras(p.b2)));
    P.j2.setAttribute("points", points(jambe(p.j2)));
    P.tronc.setAttribute("points", points([H, S]));
    P.j1.setAttribute("points", points(J1));
    P.b1.setAttribute("points", points(bras(p.b1)));
    P.tete.setAttribute("cx", C[0].toFixed(1)); P.tete.setAttribute("cy", C[1].toFixed(1));
    if (P.guide) {
      var o = a.f.guide === "genou" ? J1[1] : J1[2];
      P.guide.setAttribute("x1", o[0].toFixed(1)); P.guide.setAttribute("y1", o[1].toFixed(1));
      P.guide.setAttribute("x2", C[0].toFixed(1)); P.guide.setAttribute("y2", C[1].toFixed(1));
    }
  }

  function construire(f, sombre) {
    var c = sombre ? {proche: "#FFFFFF", loin: "#8A877F", sol: "#55534C", decor: "#3A3934", guide: "#F5C400"}
                   : {proche: "#1C1C19", loin: "#B5B2A8", sol: "#CFCDC4", decor: "#ECEAE3", guide: "#D9A800"};
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", f.vb.join(" "));
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "figure");
    function el(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; }
    if (f.marche) el("rect", {x: f.marche[0], y: f.marche[1], width: f.marche[2], height: f.marche[3], rx: 2, fill: c.decor});
    if (f.mur != null) el("line", {x1: f.mur, y1: f.vb[1] + 6, x2: f.mur, y2: f.sol, stroke: c.sol, "stroke-width": 3});
    el("line", {x1: f.vb[0] + 4, y1: f.sol + 2, x2: f.vb[0] + f.vb[2] - 4, y2: f.sol + 2, stroke: c.sol, "stroke-width": 3, "stroke-linecap": "round"});
    var guide = f.guide ? el("line", {stroke: c.guide, "stroke-width": 2, "stroke-dasharray": "3 4", "stroke-linecap": "round"}) : null;
    function trait(couleur, epaisseur) { return el("polyline", {fill: "none", stroke: couleur, "stroke-width": epaisseur, "stroke-linecap": "round", "stroke-linejoin": "round"}); }
    var parts = {b2: trait(c.loin, 5), j2: trait(c.loin, 5.5), tronc: trait(c.proche, 6.5), j1: trait(c.proche, 5.5), b1: trait(c.proche, 5),
      tete: el("circle", {r: L.tete, fill: c.proche}), guide: guide};
    return {svg: svg, f: f, parts: parts, debut: null};
  }

  var actifs = [], tourne = false;
  function boucle(maintenant) {
    actifs = actifs.filter(function (a) { return a.svg.isConnected || a.neuf; });
    actifs.forEach(function (a) { a.neuf = false; });
    if (!actifs.length) { tourne = false; return; }
    actifs.forEach(function (a) {
      if (!a.svg.isConnected) return;
      if (a.debut == null) a.debut = maintenant;
      dessiner(a, poseA(a.f, maintenant - a.debut));
    });
    requestAnimationFrame(boucle);
  }

  window.Figures = {
    existe: function (id) { return !!F[id]; },
    /* Dessin animé, à placer dans la page. */
    creer: function (id, sombre) {
      var f = F[id]; if (!f) return null;
      var a = construire(f, sombre);
      dessiner(a, f.poses[f.seq[0][0]]);
      a.neuf = true;
      actifs.push(a);
      if (!tourne) { tourne = true; requestAnimationFrame(boucle); }
      return a.svg;
    },
    /* Dessin fixe d'une pose (pour vérifier les dessins). */
    pose: function (id, n, sombre) {
      var f = F[id]; if (!f) return null;
      var a = construire(f, sombre);
      dessiner(a, f.poses[n]);
      return a.svg;
    },
    /* Dessin fixe à un instant du mouvement, en millisecondes (pour les aperçus). */
    instant: function (id, t, sombre) {
      var f = F[id]; if (!f) return null;
      var a = construire(f, sombre);
      dessiner(a, poseA(f, t));
      return a.svg;
    },
    duree: function (id) { var f = F[id]; return f ? f.seq.reduce(function (s, x) { return s + x[1] + x[2]; }, 0) : 0; },
    liste: function () { return Object.keys(F).map(function (k) { return {id: k, poses: F[k].poses.length}; }); }
  };
})();
