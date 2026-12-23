/* Boutique Omegga : les aperçus. Chaque outil est vraiment calculé sur une séance d'exemple (prix inventés, pas des données de marché)
   puis dessiné : le même graphique sans l'outil et avec. Apercu.dessine(canvas, { outil, graine, marche, part }) : part = 0 à 1, la
   portion du graphique (depuis la droite) où l'outil est affiché. sobre : le marché en gris, l'outil seul en couleur, sans fond ni cadre
   (l'onglet Boutique d'Omegga) ; net : aucun texte ; haut, bas : marge en part de la hauteur ; ech : l'échelle des prix. */
(function () {
  'use strict';
  const UP = '#F4A6C8', DN = '#7F6BC4', INK = '#F2ECF5', DIM = '#A89BB4', ICE = '#7FD8FF', JAUNE = '#FFE14D', FOND = '#08070B', GRIS = ['#8B8593', '#45404D', FOND];
  const rng = g => { let a = g * 7919 + 13 | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const CACHE = new Map();
  // une séance d'exemple : n bougies, avec des jambes de tendance, des reprises et des pointes de volume
  function serie(graine, n, marche) {
    const id = graine + '|' + n + '|' + marche; if (CACHE.has(id)) return CACHE.get(id);
    const R = rng(graine), k = marche === 'ES' ? .25 : 1, out = []; let p = marche === 'ES' ? 7400 + graine % 40 : 28000 + (graine * 37) % 300, pente = (R() - .4) * 1.4, reste = 0;
    for (let i = 0; i < n; i++) {
      if (reste-- <= 0) { pente = (R() - .5) * 4.6; reste = 6 + R() * 13; }
      const o = p, ouv = Math.exp(-i / 9), ampl = (5 + 13 * ouv + (R() < .1 ? 13 * R() : 0)) * k; let c = o + (pente + (R() - .5) * 7) * k * (1 + ouv);
      const h = Math.max(o, c) + R() * ampl * .55, l = Math.min(o, c) - R() * ampl * .55, v = (420 + 900 * ouv + R() * 420 + (R() < .09 ? 1500 * R() : 0)) | 0;
      const t = v => Math.round(v * 4) / 4; out.push({ o: t(o), h: t(h), l: t(l), c: t(c), v, d: Math.round(v * Math.max(-.6, Math.min(.6, (c - o) / (h - l || 1) * .5 + (R() - .5) * .35))) }); p = c;
    }
    CACHE.set(id, out); return out;
  }
  const prix = v => { const s = v.toFixed(2).split('.'); return s[0].replace(/\B(?=(\d{3})+$)/g, ' ') + ',' + s[1]; };
  const rgba = (h, a) => 'rgba(' + parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16) + ',' + a + ')';

  function etiquette(x, g, t, X, Y, col, plein, droite) {
    if (g.net) return;
    if (g.so) { x.font = '600 ' + g.fs + 'px Inter, system-ui, sans-serif'; const w = x.measureText(t).width; if (droite) X -= w; if (X + w > g.cz || X < g.ca) return; X = Math.max(g.x0 + 4, Math.min(g.x1 - w - 10, X)); Y = Math.max(2, Y); const b = [X - 4, Y, X + w + 4, Y + g.fs * 1.5]; g.lab = g.lab || []; if (g.lab.some(l => b[0] < l[2] && b[2] > l[0] && b[1] < l[3] && b[3] > l[1])) return; g.lab.push(b); x.fillStyle = col; x.textBaseline = 'middle'; x.fillText(t, X, Y + g.fs * .875); return; }
    x.font = '600 ' + g.fs + 'px Inter, system-ui, sans-serif'; const w = x.measureText(t).width + g.fs * 1.1, h = g.fs * 1.75; if (droite) X -= w; if (X < g.ca || X > g.cz) return; X = Math.min(X, g.cz - w - 6); if (X < g.ca) return; X = Math.max(g.x0 + 2, Math.min(g.x1 - w - 2, X)); Y = Math.max(g.y0 + 2, Math.min(g.y1 - h - (g.gr ? 50 : 2), Y));
    x.fillStyle = plein ? col : 'rgba(10,8,14,.88)'; x.beginPath(); x.roundRect(X, Y, w, h, g.fs * .55); x.fill(); if (!plein) { x.strokeStyle = rgba(col, .75); x.lineWidth = 1; x.stroke(); }
    x.fillStyle = plein ? '#150D13' : col; x.textBaseline = 'middle'; x.fillText(t, X + g.fs * .55, Y + h / 2 + .5);
  }
  function ligne(x, y, a, b, col, w, tir) { x.strokeStyle = col; x.lineWidth = w || 1.5; x.setLineDash(tir || []); x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); x.setLineDash([]); }

  // ---------- les bougies ----------
  function bougies(x, g, pal) {
    const [u, d, f] = pal || [UP, DN, FOND]; if (f !== FOND) { x.fillStyle = f; x.fillRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0); }
    for (let i = 0; i < g.n; i++) { const b = g.S[i], X = g.X(i), haut = b.c >= b.o, col = haut ? u : d; x.strokeStyle = x.fillStyle = col; x.lineWidth = Math.max(1, g.bw * .14); x.beginPath(); x.moveTo(X, g.Y(b.h)); x.lineTo(X, g.Y(b.l)); x.stroke(); const y0 = g.Y(Math.max(b.o, b.c)), y1 = g.Y(Math.min(b.o, b.c)); x.fillRect(X - g.bw * .34, y0, g.bw * .68, Math.max(1, y1 - y0)); }
  }
  // ---------- les outils ----------
  const OUTILS = {
    absorption(x, g) {
      const m = g.S.map((b, i) => ({ i, s: b.v / Math.max(1, (b.h - b.l) * g.k) })).sort((a, b) => b.s - a.s).filter((e, k, L) => L.slice(0, k).every(f => Math.abs(f.i - e.i) > g.n / 9)).slice(0, 5);
      m.forEach((e, k) => { const b = g.S[e.i], bas = b.d < 0, p = bas ? b.l : b.h, Y = g.Y(p), X = g.X(e.i); let z = g.n; for (let j = e.i + 1; j < g.n; j++) if (bas ? g.S[j].c < p : g.S[j].c > p) { z = j; break; }
        const col = bas ? UP : ICE; ligne(x, Y, X, z >= g.n ? g.x1 : g.X(z), rgba(col, .8), g.gr ? 2 : 1.4); const r = Math.max(4, g.bw * (1.1 + e.s / m[0].s)); x.fillStyle = rgba(col, .22); x.beginPath(); x.arc(X, Y, r * 1.5, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(X, Y, r * .62, 0, 7); x.fill();
        if (g.gr) etiquette(x, g, 'Absorbé ' + b.v + ' contrats', X + r * 1.8, bas ? Y + 6 : Y - g.fs * 2.2, col); });
    },
    divergence(x, g) {
      let c = 0; const C = g.S.map(b => c += b.d), hp = (g.y1 - g.y0) * .24, y0 = g.y1 - hp, mi = Math.min(...C), ma = Math.max(...C), YC = v => y0 + 8 + (ma - v) / (ma - mi || 1) * (hp - 16);
      if (!g.so) { x.fillStyle = 'rgba(8,7,11,.94)'; x.fillRect(g.x0, y0, g.x1 - g.x0, hp); } ligne(x, y0, g.x0, g.x1, 'rgba(255,255,255,.12)', 1);
      const so = []; const w = Math.max(3, Math.round(g.n / 22)); for (let i = w; i < g.n - 2; i++) { let h = 1, l = 1; for (let j = i - w; j <= Math.min(g.n - 1, i + w); j++) { if (g.S[j].h > g.S[i].h) h = 0; if (g.S[j].l < g.S[i].l) l = 0; } if (h) so.push([i, 1]); if (l) so.push([i, -1]); }
      x.strokeStyle = INK; x.lineWidth = g.gr ? 1.8 : 1.3; x.beginPath(); C.forEach((v, i) => i ? x.lineTo(g.X(i), YC(v)) : x.moveTo(g.X(i), YC(v))); x.stroke(); let n = 0;
      for (const s of [1, -1]) { const L = so.filter(e => e[1] === s).map(e => e[0]); for (let k = 1; k < L.length && n < 5; k++) { const a = L[k - 1], b = L[k], pa = s > 0 ? g.S[a].h : g.S[a].l, pb = s > 0 ? g.S[b].h : g.S[b].l; if (b - a > g.n * .45 || (pb - pa) * s <= 0 || (C[b] - C[a]) * s >= 0) continue; n++; const col = s > 0 ? ICE : UP;
        x.strokeStyle = col; x.lineWidth = g.gr ? 2.4 : 1.8; x.beginPath(); x.moveTo(g.X(a), g.Y(pa) - 5 * s); x.lineTo(g.X(b), g.Y(pb) - 5 * s); x.moveTo(g.X(a), YC(C[a])); x.lineTo(g.X(b), YC(C[b])); x.stroke(); if (g.gr) etiquette(x, g, s > 0 ? 'Le delta ne suit pas la hausse' : 'Le delta ne suit pas la baisse', g.X(b), s > 0 ? g.Y(pb) - g.fs * 3 : g.Y(pb) + 12, col); } }
      if (g.gr) { x.fillStyle = DIM; x.font = '500 ' + g.fs + 'px Inter, sans-serif'; x.textBaseline = 'alphabetic'; x.fillText('CVD', g.x0 + 10, y0 + g.fs + 8); }
    },
    range(x, g, o) {
      const z = Math.round(g.n * (o.fin || .16)), a = o.debut ? Math.round(g.n * o.debut) : 0; let h = -1e9, l = 1e9; for (let i = a; i < z; i++) { h = Math.max(h, g.S[i].h); l = Math.min(l, g.S[i].l); } const col = o.col || JAUNE, X0 = g.X(a) - g.bw / 2, X1 = g.X(z - 1) + g.bw / 2;
      x.fillStyle = rgba(col, .13); x.fillRect(X0, g.Y(h), X1 - X0, g.Y(l) - g.Y(h)); x.fillStyle = rgba(col, .045); x.fillRect(X1, g.Y(h), g.x1 - X1, g.Y(l) - g.Y(h)); ligne(x, g.Y(h), X0, g.x1, col, g.gr ? 2 : 1.4); ligne(x, g.Y(l), X0, g.x1, col, g.gr ? 2 : 1.4); ligne(x, g.Y((h + l) / 2), X1, g.x1, rgba(col, .6), 1, [5, 5]);
      let c = -1, s = 0; for (let i = z; i < g.n; i++) { if (g.S[i].c > h) { c = i; s = 1; break; } if (g.S[i].c < l) { c = i; s = -1; break; } }
      if (c > 0 && o.alerte) { const X = g.X(c), Y = g.Y(s > 0 ? h : l); x.fillStyle = rgba(ICE, .25); x.beginPath(); x.arc(X, Y, g.gr ? 15 : 9, 0, 7); x.fill(); x.fillStyle = ICE; x.beginPath(); x.arc(X, Y, g.gr ? 5.5 : 3.6, 0, 7); x.fill(); etiquette(x, g, g.gr ? 'Alerte : cassure du ' + (s > 0 ? 'haut' : 'bas') + ' à ' + prix(s > 0 ? h : l) : 'Cassure', X + 14, s > 0 ? Y - g.fs * 2.8 : Y + 12, ICE, true); }
      if (g.gr && o.nom) etiquette(x, g, o.nom, X0 + 4, g.Y(h) - g.fs * 2.1, col);
    },
    iceberg(x, g) {
      const R = rng(g.graine + 5), L = []; for (let k = 0; k < 4; k++) { const i = Math.round(g.n * (.2 + k * .2 + R() * .08)); const b = g.S[Math.min(g.n - 1, i)]; L.push({ i, s: b.c > b.o ? -1 : 1, q: 180 + (R() * 620 | 0) }); }
      L.forEach((e, k) => { const b = g.S[Math.min(g.n - 1, e.i)], p = e.s > 0 ? b.l : b.h, X = g.X(e.i), Y = g.Y(p), r = (g.gr ? 7 : 4.5) + e.q / (g.gr ? 130 : 200); ligne(x, Y, X, Math.min(g.x1, X + (g.x1 - g.x0) * .15), rgba(ICE, .55), 1.4, [4, 4]); x.save(); x.translate(X, Y); x.rotate(Math.PI / 4); x.fillStyle = rgba(ICE, .2); x.fillRect(-r, -r, r * 2, r * 2); x.fillStyle = ICE; x.fillRect(-r * .5, -r * .5, r, r); x.restore();
        if (g.gr) etiquette(x, g, k === 3 ? 'Alerte : iceberg de ' + e.q + ' contrats à ' + prix(p) : e.q + ' contrats cachés', X + r + 8, e.s > 0 ? Y + 8 : Y - g.fs * 2.3, ICE, k === 3); });
    },
    bandes(x, g) {
      let pv = 0, vv = 0, p2 = 0; const M = [], D = []; for (const b of g.S) { const q = (b.h + b.l + b.c) / 3; pv += q * b.v; vv += b.v; p2 += q * q * b.v; const m = pv / vv; M.push(m); D.push(Math.sqrt(Math.max(0, p2 / vv - m * m))); }
      const tr = (f, col, w, d) => { x.strokeStyle = col; x.lineWidth = w; x.setLineDash(d || []); x.beginPath(); M.forEach((m, i) => { const y = g.Y(f(i)); i ? x.lineTo(g.X(i), y) : x.moveTo(g.X(i), y); }); x.stroke(); x.setLineDash([]); };
      x.fillStyle = rgba('#C9B8FF', .09); x.beginPath(); M.forEach((m, i) => { const y = g.Y(m + D[i]); i ? x.lineTo(g.X(i), y) : x.moveTo(g.X(i), y); }); for (let i = g.n - 1; i >= 0; i--) x.lineTo(g.X(i), g.Y(M[i] - D[i])); x.fill();
      for (const s of [1, 2]) { tr(i => M[i] + s * D[i], rgba('#C9B8FF', s === 1 ? .95 : .55), g.gr ? 1.6 : 1.2); tr(i => M[i] - s * D[i], rgba('#C9B8FF', s === 1 ? .95 : .55), g.gr ? 1.6 : 1.2); } tr(i => M[i], JAUNE, g.gr ? 2.6 : 2);
      if (g.gr) { etiquette(x, g, 'VWAP ' + prix(M[g.n - 1]), g.x1 - 6, g.Y(M[g.n - 1]) - g.fs * (g.so ? 1.9 : .9), JAUNE, true, true); etiquette(x, g, '+1σ', g.x1 - 6, g.Y(M[g.n - 1] + D[g.n - 1]) - g.fs * (g.so ? 1.9 : .9), '#C9B8FF', false, true); etiquette(x, g, '−1σ', g.x1 - 6, g.Y(M[g.n - 1] - D[g.n - 1]) - g.fs * (g.so ? 1.9 : .9), '#C9B8FF', false, true); }
    },
    profil(x, g) {
      const N = g.gr ? 46 : 26, V = new Float64Array(N), A = new Float64Array(N), pas = (g.pM - g.pm) / N; for (const b of g.S) { const a = Math.max(0, (b.l - g.pm) / pas | 0), z = Math.min(N - 1, (b.h - g.pm) / pas | 0); for (let i = a; i <= z; i++) { V[i] += b.v / (z - a + 1); A[i] += (b.v + b.d) / 2 / (z - a + 1); } }
      const M = Math.max(...V), P = V.indexOf(M), W = (g.x1 - g.x0) * .3, tot = V.reduce((a, b) => a + b, 0); let a = P, z = P, s = V[P]; while (s < tot * .7) { const u = z < N - 1 ? V[z + 1] : -1, d = a > 0 ? V[a - 1] : -1; if (u >= d) s += V[++z]; else s += V[--a]; }
      for (let i = 0; i < N; i++) { const y1 = g.Y(g.pm + i * pas), y0 = g.Y(g.pm + (i + 1) * pas), w = V[i] / M * W, wa = A[i] / M * W, k = i >= a && i <= z ? .8 : .32; x.fillStyle = rgba(UP, k); x.fillRect(g.x1 - w, y0, wa, y1 - y0 - 1); x.fillStyle = rgba(DN, k); x.fillRect(g.x1 - w + wa, y0, w - wa, y1 - y0 - 1); }
      const Lg = (i, t, c, d) => { const y = g.Y(g.pm + (i + .5) * pas); ligne(x, y, g.x0, g.x1, c, g.gr ? 1.8 : 1.3, d); if (g.gr) etiquette(x, g, t + ' ' + prix(Math.round((g.pm + (i + .5) * pas) * 4) / 4), g.so ? Math.max(g.x0 + 8, g.ca + 6) : g.x0 + 8, y - g.fs * (g.so ? 1.9 : .9), c, t === 'POC'); }; Lg(P, 'POC', JAUNE); Lg(z, 'VAH', rgbh(UP), [6, 5]); Lg(a, 'VAL', rgbh(UP), [6, 5]);
    },
    volume(x, g) {
      const hp = (g.y1 - g.y0) * .2, M = Math.max(...g.S.map(b => b.v)); g.S.forEach((b, i) => { let m = 0, q = 0; for (let j = Math.max(0, i - 14); j < i; j++) { m += g.S[j].v; q++; } m = q ? m / q : b.v; const f = b.v > m * 1.5 && i > 8, h = b.v / M * hp, X = g.X(i); x.fillStyle = f ? ICE : 'rgba(255,255,255,.17)'; x.fillRect(X - g.bw * .34, g.y1 - h, g.bw * .68, h);
        if (f) { x.fillStyle = rgba(ICE, .13); x.fillRect(X - g.bw * .5, g.y0, g.bw, g.y1 - g.y0); if (g.gr) etiquette(x, g, '× ' + (b.v / m).toFixed(1).replace('.', ','), X + g.bw, g.y1 - h - g.fs * 2.1, ICE); } });
    },
    refus(x, g) {
      const L = g.S.map((b, i) => { const h = b.h - Math.max(b.o, b.c), l = Math.min(b.o, b.c) - b.l; return { i, s: h > l ? 1 : -1, m: Math.max(h, l) }; }).sort((a, b) => b.m - a.m).filter((e, k, T) => e.i < g.n * .9 && T.slice(0, k).every(f => Math.abs(f.i - e.i) > g.n / 8)).slice(0, 5);
      for (const e of L) { const b = g.S[e.i], a = e.s > 0 ? b.h : Math.min(b.o, b.c), z = e.s > 0 ? Math.max(b.o, b.c) : b.l; let f = g.n; for (let j = e.i + 1; j < g.n; j++) if (e.s > 0 ? g.S[j].c > a : g.S[j].c < z) { f = j; break; } const X0 = g.X(e.i) - g.bw / 2, X1 = f >= g.n ? g.x1 : g.X(f), col = e.s > 0 ? '#C9B8FF' : UP;
        x.fillStyle = rgba(col, .2); x.fillRect(X0, g.Y(a), X1 - X0, g.Y(z) - g.Y(a)); ligne(x, g.Y(e.s > 0 ? a : z), X0, X1, col, g.gr ? 1.8 : 1.3); if (g.gr) etiquette(x, g, 'Refus en ' + (e.s > 0 ? 'haut' : 'bas'), X0 + 4, e.s > 0 ? g.Y(a) - g.fs * 2.1 : g.Y(z) + 5, col); }
    },
    // le 0,764 d'une impulsion : pivots, niveau, premier retour, confirmation par le delta (la même règle que l'indicateur)
    impulsion(x, g) {
      const w = g.gr ? 4 : 3, S = g.S, P = []; for (let i = w; i < g.n - w; i++) { let h = 1, l = 1; for (let j = i - w; j <= i + w; j++) { if (j === i) continue; if (j < i ? S[j].h >= S[i].h : S[j].h > S[i].h) h = 0; if (j < i ? S[j].l <= S[i].l : S[j].l < S[i].l) l = 0; } if (h) P.push([i, 1]); if (l) P.push([i, 0]); }
      const am = (Math.max(...S.map(b => b.h)) - Math.min(...S.map(b => b.l))) * .3;
      for (let k = 1; k < P.length; k++) { const [a, ua] = P[k - 1], [b, ub] = P[k]; if (ua === ub) continue; const pa = ua ? S[a].h : S[a].l, pb = ub ? S[b].h : S[b].l, mv = pb - pa; if (Math.abs(mv) < am) continue; const long = mv > 0, N = pb - mv * .764, col = long ? UP : '#C9B8FF'; let hit = -1, fin = g.n;
        for (let i = b + w + 1; i < g.n; i++) { if (long ? S[i].l < pa : S[i].h > pa) { fin = i; break; } if (long ? S[i].l <= N : S[i].h >= N) { hit = fin = i; break; } }
        x.strokeStyle = rgba('#8B8FA3', .7); x.lineWidth = 1.2; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(g.X(a), g.Y(pa)); x.lineTo(g.X(b), g.Y(pb)); x.stroke(); x.setLineDash([]);
        const X1 = fin >= g.n ? g.x1 : g.X(fin), h = g.gr ? 9 : 6; x.fillStyle = rgba(col, .24); x.fillRect(g.X(b), g.Y(N) - h / 2, X1 - g.X(b), h); ligne(x, g.Y(N), g.X(b), X1, col, g.gr ? 1.6 : 1.2); if (g.gr) etiquette(x, g, '0,764 · ' + prix(Math.round(N * 4) / 4), g.X(b) + 6, long ? g.Y(N) - g.fs * 2.4 : g.Y(N) + 9, col);
        if (hit >= 0) { const ok = long ? S[hit].d > 0 : S[hit].d < 0, X = g.X(hit), Y = long ? g.Y(S[hit].l) + (g.gr ? 13 : 8) : g.Y(S[hit].h) - (g.gr ? 13 : 8), r = g.gr ? 8 : 5; x.fillStyle = x.strokeStyle = ok ? col : '#8B8FA3'; if (ok) { const d = long ? 1 : -1; x.beginPath(); x.moveTo(X, Y - r * d); x.lineTo(X - r, Y + r * d); x.lineTo(X + r, Y + r * d); x.fill(); if (g.gr) etiquette(x, g, 'Delta ' + (S[hit].d > 0 ? '+' : '−') + Math.abs(S[hit].d), X + 14, Y - 11, col, true); } else { x.lineWidth = 2; x.beginPath(); x.moveTo(X - r, g.Y(N) - r); x.lineTo(X + r, g.Y(N) + r); x.moveTo(X + r, g.Y(N) - r); x.lineTo(X - r, g.Y(N) + r); x.stroke(); } } }
    },
    ronds(x, g) {
      const pas = [5, 10, 20, 25, 50, 100].find(v => (g.pM - g.pm) / v < 8) || 100; for (let k = Math.ceil(g.pm / pas); k * pas < g.pM; k++) { const p = k * pas, gros = k % (pas === 25 ? 4 : 5) === 0, Y = g.Y(p); ligne(x, Y, g.x0, g.x1, gros ? 'rgba(242,236,245,.85)' : 'rgba(242,236,245,.42)', gros ? (g.gr ? 2.4 : 2) : 1.2, gros ? [] : [2, 5]); if (g.gr) etiquette(x, g, prix(p).replace(',00', ''), g.x1 - 6, Y - g.fs * (g.so ? 1.9 : .9), gros ? INK : DIM, gros, true); }
    },
    ema(x, g) {
      const L = 14, M = []; let e = 0, r = 0; g.S.forEach((b, i) => { const tr = i ? Math.max(b.h - b.l, Math.abs(b.h - g.S[i - 1].c), Math.abs(b.l - g.S[i - 1].c)) : b.h - b.l; e = i ? e + (b.c - e) * 2 / (L + 1) : b.c; r = i ? (r * 9 + tr) / 10 : tr; M.push([e, r * 1.9]); });
      const tr = (f, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); M.forEach((m, i) => { const y = g.Y(f(m)); i ? x.lineTo(g.X(i), y) : x.moveTo(g.X(i), y); }); x.stroke(); };
      x.fillStyle = rgba('#C9B8FF', .08); x.beginPath(); M.forEach((m, i) => { const y = g.Y(m[0] + m[1]); i ? x.lineTo(g.X(i), y) : x.moveTo(g.X(i), y); }); for (let i = g.n - 1; i >= 0; i--) x.lineTo(g.X(i), g.Y(M[i][0] - M[i][1])); x.fill(); tr(m => m[0] + m[1], rgba('#C9B8FF', .9), g.gr ? 1.6 : 1.2); tr(m => m[0] - m[1], rgba('#C9B8FF', .9), g.gr ? 1.6 : 1.2);
      x.lineWidth = g.gr ? 3 : 2.2; for (let i = 1; i < g.n; i++) { x.strokeStyle = M[i][0] >= M[i - 1][0] ? UP : '#9C88E8'; x.beginPath(); x.moveTo(g.X(i - 1), g.Y(M[i - 1][0])); x.lineTo(g.X(i), g.Y(M[i][0])); x.stroke(); }
    },
    // les trois séances du jour : fond, haut, bas et taille de chacune
    seances(x, g) {
      const e = [0, .33, .64, 1].map(v => Math.round(g.n * v)); [['Asie', ICE], ['Londres', '#FFB066'], ['New York', '#C9B8FF']].forEach(([nom, col], k) => {
        const L = g.S.slice(e[k], e[k + 1]), h = Math.max(...L.map(b => b.h)), l = Math.min(...L.map(b => b.l)), X0 = g.X(e[k]) - g.bw / 2, X1 = k === 2 ? g.x1 : g.X(e[k + 1] - 1) + g.bw / 2;
        x.fillStyle = rgba(col, .11); x.fillRect(X0, g.Y(h), X1 - X0, g.Y(l) - g.Y(h)); ligne(x, g.Y(h), X0, X1, col, g.gr ? 2 : 1.5); ligne(x, g.Y(l), X0, X1, col, g.gr ? 2 : 1.5); if (g.gr) etiquette(x, g, nom + ' ' + Math.round(h - l) + ' pts', X0 + 4, g.Y(h) - g.fs * 2.1, col); });
    },
    // l'ouverture, le milieu du jour et celui de la veille
    milieux(x, g) {
      const z = Math.round(g.n * .3), mi = L => (Math.max(...L.map(b => b.h)) + Math.min(...L.map(b => b.l))) / 2, X0 = g.X(z) - g.bw / 2;
      [['Ouverture', g.S[z].o, JAUNE, []], ['Milieu du jour', mi(g.S.slice(z)), '#C9B8FF', [7, 5]], ['Milieu de la veille', mi(g.S.slice(0, z)), ICE, [7, 5]]].forEach(([nom, p, col, tir], k) => { ligne(x, g.Y(p), X0, g.x1, col, g.gr ? (k ? 1.8 : 2.4) : (k ? 1.4 : 1.9), tir); if (g.gr) etiquette(x, g, nom + ' ' + prix(Math.round(p * 4) / 4), g.x1 - 6, g.Y(p) - g.fs * 1.9, col, !k, true); });
    },
    theme(x, g) { bougies(x, g, ['#E9E4DA', '#5E6A86', '#0D1016']); },
    espace(x, g) {
      const w = g.x1 - g.x0, h = g.y1 - g.y0, R = rng(g.graine + 3), L = .27 * w, X = g.x1 - L, f = g.gr ? 12 : 7.5; x.fillStyle = '#0C0A10'; x.fillRect(X, g.y0, L, h); ligne(x, 0, 0, 0, '#000'); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; x.strokeRect(X + .5, g.y0 + .5, L - 1, h * .62); x.strokeRect(X + .5, g.y0 + h * .62 + .5, L - 1, h * .38 - 1);
      const t0 = g.gr ? 34 : 0, n = Math.floor((h * .62 - t0) / (f * 1.7)), lh = (h * .62 - t0) / n; for (let i = 0; i < n; i++) { const q = R(), ask = i < n / 2; x.fillStyle = rgba(ask ? DN : UP, .42); const bw = q * L * .42; x.fillRect(ask ? X + L * .62 : X + L * .38 - bw, g.y0 + t0 + i * lh + 1.5, ask ? bw * .85 : bw, lh - 3); if (g.gr) { x.fillStyle = i === Math.floor(n / 2) ? JAUNE : INK; x.font = '500 ' + f + 'px Inter, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(prix(g.S[g.n - 1].c + (Math.floor(n / 2) - i) * .25), X + L * .5, g.y0 + t0 + (i + .5) * lh); x.textAlign = 'left'; } }
      const y2 = g.y0 + h * .62, h2 = h * .38 - t0, m = Math.floor(h2 / (f * 1.7)); for (let i = 0; i < m; i++) { const a = R() > .45, q = 1 + (R() * R() * 60 | 0); x.fillStyle = rgba(a ? UP : DN, .12 + q / 110); x.fillRect(X + 2, y2 + t0 + i * (h2 / m) + 1, L - 4, h2 / m - 2); if (g.gr) { x.fillStyle = INK; x.font = '600 ' + f + 'px Inter, sans-serif'; x.textBaseline = 'middle'; x.fillText(String(q), X + 12, y2 + t0 + (i + .5) * h2 / m); } }
      const pr = { ...g, x1: X }; let pv = 0, vv = 0; x.strokeStyle = JAUNE; x.lineWidth = g.gr ? 2.2 : 1.6; x.save(); x.beginPath(); x.rect(g.x0, g.y0, X - g.x0, h); x.clip(); x.beginPath(); g.S.forEach((b, i) => { pv += (b.h + b.l + b.c) / 3 * b.v; vv += b.v; const y = g.Y(pv / vv); i ? x.lineTo(g.X(i), y) : x.moveTo(g.X(i), y); }); x.stroke(); x.restore();
      if (g.gr) { etiquette(x, g, 'Carnet', X + 8, g.y0 + 8, DIM); etiquette(x, g, 'Tape', X + 8, y2 + 8, DIM); etiquette(x, pr, 'Graphique 1 min', g.x0 + 8, g.y0 + 8, DIM); }
    }
  };
  const rgbh = c => c;

  function dessine(cv, o) {
    const r = cv.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height); if (!W || !H) return; const D = o.sobre ? 2 : Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== W * D || cv.height !== H * D) { cv.width = W * D; cv.height = H * D; }
    const x = cv.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); const gr = !!o.grand, so = !!o.sobre, n = o.n || (gr ? (W < 560 ? 52 : 96) : 44), S = serie(o.graine, n, o.marche || 'NQ'), axe = (so ? o.ech : gr) && W > 480 ? 74 : 0;
    let pm = 1e9, pM = -1e9; for (const b of S) { pm = Math.min(pm, b.l); pM = Math.max(pM, b.h); } const e = pM - pm; pm -= e * (o.outil === 'divergence' ? .42 : o.outil === 'volume' ? .3 : .13); pM += e * .16; if (o.haut) pM += e * o.haut; if (o.bas) pm -= e * o.bas;
    const g = { S, n, gr, so, net: !!o.net, graine: o.graine, k: o.marche === 'ES' ? 4 : 1, x0: 0, x1: W - axe, y0: 0, y1: H, pm, pM, fs: gr ? (W < 560 ? 11 : 13) : 9.5 }; g.bw = (g.x1 * (gr ? .93 : .97)) / n; g.X = i => (i + .5) * g.bw + (gr ? 6 : 3); g.Y = p => g.y0 + (pM - p) / (pM - pm) * (g.y1 - g.y0);
    const pt = o.part == null ? 1 : o.part; g.ca = o.gauche ? 0 : W * (1 - pt) + (pt < 1 ? 12 : 0); g.cz = o.gauche ? W * pt - (pt < 1 ? 12 : 0) : W;
    const fond = () => { if (so) x.clearRect(0, 0, W, H); else { x.fillStyle = FOND; x.fillRect(0, 0, W, H); } if (so && !o.ech) return; const pas = [.25, .5, 1, 2, 5, 10, 20, 25, 50, 100, 200].find(v => (pM - pm) / v < (gr ? 9 : 5)) || 200; for (let p = Math.ceil(pm / pas) * pas; p < pM; p += pas) { ligne(x, g.Y(p), 0, g.x1, 'rgba(255,255,255,.05)', 1); if (axe) { x.fillStyle = '#7C7188'; x.font = '500 11.5px Inter, sans-serif'; x.textBaseline = 'middle'; x.fillText(prix(p), g.x1 + 9, g.Y(p)); } } };
    fond(); bougies(x, g, so ? GRIS : null); const part = pt;
    if (part > 0) { const c0 = o.gauche ? 0 : W * (1 - part), c1 = Math.min(g.x1, o.gauche ? W * part : W); x.save(); x.beginPath(); x.rect(c0, 0, Math.max(0, c1 - c0), H); x.clip(); if (OUTILS[o.outil]) OUTILS[o.outil](x, g, o.opts || {}); x.restore(); }
    const d = S[n - 1]; if (axe) { x.fillStyle = INK; x.beginPath(); x.roundRect(g.x1 + 3, g.Y(d.c) - 11, axe - 6, 22, 6); x.fill(); x.fillStyle = '#000'; x.font = '650 11.5px Inter, sans-serif'; x.textBaseline = 'middle'; x.fillText(prix(d.c), g.x1 + 9, g.Y(d.c) + .5); }
  }
  window.Apercu = { dessine, serie };
})();
