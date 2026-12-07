/* Omegga : les cadres et les bannières animés sur le site (07/12, Louis : « les belles animations des cartes et des cadres, le plus fluide possible et clean »).
   Cadres : le vrai code d'Omegga (assets/cadres.js), 60 images/s, seulement les grands avatars (podium, profil).
   Bannières : l'image de la bannière reste dessous ; par-dessus, une toile WebGL la fait vivre : la matière ondule à peine, la lumière passe en
   diagonale, le motif respire, quelques éclats scintillent, à la couleur de la bannière et plus fort selon sa rareté.
   Tout s'arrête quand la carte sort de l'écran ou que l'onglet est caché ; rien ne bouge avec « réduire les animations ». */
(function () {
  'use strict';
  var PAL = {"c":{"simple":["classique","#F4A6C8","#9C88D6"],"cuivre":["commune","#E8A27A","#B87333"],"chaine":["rare","#FFD27A","#D9922E"],"orbite":["rare","#8DD8FF","#4F8BF0"],"griffes":["rare","#FFB37A","#FF5A3D"],"viseur":["epique","#FFD36E","#E0503C"],"laurier":["epique","#F2C94C","#C9A227"],"engrenage":["epique","#7CF0C0","#3FBF8F"],"lierre":["epique","#5EEAD4","#14B8A6"],"flammes":["epique","#FFC27A","#FF6A2D"],"sakura":["epique","#FF9A8A","#E2366F"],"bigben":["epique","#FFD3A0","#9FB3CC"],"artdeco":["epique","#FFD08A","#7F8CFF"],"diamant":["legendaire","#A8E1FF","#B9A8FF"],"etoiles":["legendaire","#FFD76A","#D9A93A"],"trois":["legendaire","#7FE8D8","#9C88D6"],"couronne":["mythique","#FFD76A","#E0603A"],"supernova":["mythique","#FFD9A8","#FF6A8A"],"laser":["mythique","#FF8A8A","#F0506E"],"mille":["mythique","#E9E4FF","#A58BFF"],"emeraude":["mythique","#5FF0A8","#0FA968"],"foudre":["mythique","#C9B6FF","#7F5CFF"],"ailes":["mythique","#F4EFFF","#D9B45A"],"fondateur":["unique","#F2C94C","#C9A227"]},"b":{"aurore":["classique","#F4A6C8","#9C88D6"],"nuit":["classique","#9DB4FF","#7C8CE0"],"relief":["classique","#F4A6C8","#C59AD8"],"cuivre":["commune","#E8A27A","#B87333"],"bronze":["commune","#F0B878","#CD7F32"],"acier":["rare","#C5D2DE","#7F8EA0"],"argent":["rare","#E2E8F0","#AEB8C6"],"or":["epique","#F2C94C","#C9A227"],"platine":["epique","#DDEBFA","#A7BCD4"],"diamant":["legendaire","#A8E1FF","#B9A8FF"],"legende":["mythique","#FFD76A","#E0603A"],"satellite":["commune","#7FE3FF","#5AA9E6"],"orbite":["rare","#8DD8FF","#4F8BF0"],"lune":["rare","#D9D4F2","#A99FE0"],"comete":["epique","#7FF0D8","#43B6C8"],"nebuleuse":["legendaire","#F59BF0","#9B6CF0"],"supernova":["mythique","#FFD9A8","#FF6A8A"],"viseur":["rare","#6EF0A0","#2FBF71"],"cible":["epique","#FFD36E","#E0503C"],"sniper":["legendaire","#8EC5FF","#4F8BF0"],"laser":["mythique","#FF8A8A","#F0506E"],"premiers-pas":["commune","#7FE3FF","#6C7CF0"],"regulier":["commune","#8DB6FF","#9B6CF0"],"centurion":["rare","#E8C77A","#B8962E"],"machine":["epique","#7CF0C0","#3FBF8F"],"marathon":["legendaire","#FF9A6B","#E0453A"],"mille":["mythique","#E9E4FF","#A58BFF"],"semaine-verte":["commune","#8EF0A8","#3FBF6A"],"decade":["rare","#B6F08E","#5FA83F"],"mois-vert":["epique","#5EEAD4","#14B8A6"],"saison":["legendaire","#C8F07A","#6FBF3F"],"centenaire":["mythique","#5FF0A8","#0FA968"],"triple":["rare","#FFB37A","#FF5A3D"],"quinte":["epique","#FFC27A","#FF6A2D"],"intouchable":["mythique","#C9B6FF","#7F5CFF"],"trois-jours":["rare","#FFD27A","#D9922E"],"semaine-parfaite":["legendaire","#FFD76A","#F0A030"],"premier-gain":["commune","#F4A6C8","#9C88D6"],"belle-journee":["rare","#FFB38A","#FF6F9F"],"grosse-journee":["epique","#F2C94C","#E0709A"],"journee-record":["legendaire","#FFD76A","#D9A93A"],"jour-de-gloire":["mythique","#F4EFFF","#D9B45A"],"asie":["epique","#FF9A8A","#E2366F"],"londres":["epique","#FFD3A0","#9FB3CC"],"new-york":["epique","#FFD08A","#7F8CFF"],"trois-marches":["legendaire","#7FE8D8","#9C88D6"],"fondateur":["unique","#F2C94C","#C9A227"]}};
  var NIV = { classique: .45, commune: .5, rare: .65, epique: .8, legendaire: .9, mythique: 1, unique: 1 };
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function rgb(hx) { hx = String(hx).replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(hx.slice(i, i + 2), 16) / 255; }); }

  // ---------- le cadre d'un avatar (px : taille de l'avatar) ----------
  function cadre(id, px) {
    var p = PAL.c[id] ? id : 'simple', side = Math.round(px * 2.2);
    if (!still && px >= 36 && window.AZ && AZ.cadresAvatar) {
      try {
        var q = PAL.c[p], cv = AZ.cadresAvatar.creer(p, q[0], q[1], q[2], Math.round(side * Math.min(2, Math.max(1.5, window.devicePixelRatio || 1))));
        cv.className = 'av-fr'; cv.setAttribute('aria-hidden', 'true'); return cv;
      } catch (e) { }
    }
    var im = document.createElement('img'); im.className = 'av-fr'; im.alt = ''; im.loading = 'lazy'; im.src = 'assets/deco/c-' + p + '.webp'; return im;
  }

  // ---------- la bannière vivante ----------
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision mediump float;',
    'uniform sampler2D T;uniform vec2 R;uniform vec4 M;uniform float t;uniform vec3 A;uniform float N;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
    'float fb(vec2 p){float s=0.,a=.5;for(int k=0;k<3;k++){s+=a*n(p);p=p*2.03+1.7;a*=.5;}return s;}',
    'void main(){',
    '  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);',
    '  vec2 m=M.xy+M.zw*vec2(.79,.22);',
    '  float z=1.+.03*(.5+.5*sin(t*.13));',
    '  vec2 q=(px-m)/z+m+vec2(sin(t*.07),cos(t*.05))*R.y*.008;',
    '  vec2 uv=(q-M.xy)/M.zw;',
    '  vec2 fl=vec2(fb(uv*3.+vec2(t*.045,0.)),fb(uv*3.+vec2(5.2,-t*.04)))-.5;',
    '  uv=clamp(uv+fl*.011,0.,1.);',
    '  vec3 c=texture2D(T,uv).rgb;',
    '  float l=dot(c,vec3(.299,.587,.114));',
    '  float s=fract(t*.055);float d=(uv.x*.8+uv.y*.6)-(s*2.6-.8);',
    '  c+=A*exp(-d*d*26.)*(.08+.92*l)*.6*N;',
    '  float r=length((uv-vec2(.79,.22))*vec2(1.,1.25));',
    '  c+=A*(.5+.5*sin(t*.9))*smoothstep(.45,0.,r)*.09*N;',
    '  vec2 g=uv*vec2(70.,88.);vec2 gi=floor(g);float w=h(gi);vec2 f=fract(g)-.5;',
    '  float sp=step(.982,w)*pow(max(0.,sin(t*(.8+w*1.6)+w*40.)),10.)*smoothstep(.38,0.,length(f))*smoothstep(.08,.4,l+.1);',
    '  c+=mix(vec3(1.),A,.35)*sp*.7*N;',
    '  gl_FragColor=vec4(c,1.);',
    '}'].join('\n');
  var VIVES = new Set(), raf = 0, io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target.__bn; if (v) { v.vu = e.isIntersecting; if (v.vu) go(); } }); }, { rootMargin: '80px' }) : null;
  function go() { if (!raf && VIVES.size) raf = requestAnimationFrame(boucle); }
  // la cadence réelle : si elle tombe sous 45 images/s pendant 2 s, la toile passe en définition 1 ; sous 30, les bannières s'arrêtent
  var Q = { k: 1.5, n: 0, t0: 0, fin: false }, avant = 0;
  function cadence(now) {
    if (!avant) { avant = now; Q.t0 = now; return; } Q.n++; avant = now;
    if (now - Q.t0 < 2000) return; var fps = Q.n * 1000 / (now - Q.t0); Q.n = 0; Q.t0 = now;
    if (fps < 30 && Q.k <= 1) Q.fin = true; else if (fps < 45 && Q.k > 1) Q.k = 1;
  }
  function boucle(now) {
    raf = 0; if (document.hidden || Q.fin) { avant = 0; return; }
    cadence(now);
    var vu = false;
    VIVES.forEach(function (v) { if (!v.cv.isConnected) { VIVES.delete(v); if (io) io.unobserve(v.cv); try { v.gl.getExtension('WEBGL_lose_context').loseContext(); } catch (e) { } return; } if (v.vu) { dessiner(v, now / 1000); vu = true; } });
    if (vu) raf = requestAnimationFrame(boucle);
  }
  document.addEventListener('visibilitychange', function () { avant = 0; if (!document.hidden) go(); });
  function dessiner(v, t) {
    var cv = v.cv, gl = v.gl, k = Math.min(Q.k, window.devicePixelRatio || 1), W = Math.round(cv.clientWidth * k), H = Math.round(cv.clientHeight * k);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
    var s = Math.max(W / v.iw, H / v.ih), dw = v.iw * s, dh = v.ih * s;
    gl.uniform2f(v.u.R, W, H); gl.uniform4f(v.u.M, (W - dw) * .8, (H - dh) * .2, dw, dh); gl.uniform1f(v.u.t, t + v.ph);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (!v.pret) { v.pret = true; cv.classList.add('on'); }
  }
  function sh(gl, type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
  // img : l'image de la bannière déjà dans la carte ; id : la bannière
  // toutes les cartes ont maintenant leur version vivante : celles refaites à partir de leur image prennent celle de la page
  if (window.CartesVivantes) window.CartesVivantes.avecImage = true;
  function animer(img, id) {
    if (still || !img || !id) return;
    // 07/12 : une carte refaite en version vivante (assets/cartes-vivantes.js) remplace la lumière commune
    if (window.CartesVivantes && CartesVivantes.a(id)) {
      // (les cartes refaites à partir de leur image : c'est l'image déjà chargée de la page qui sert)
      var vive = function () { if (!img.isConnected) return; var cv = CartesVivantes.creer(id, undefined, img); if (!cv) { lance(); return; } cv.classList.add('bn-bg'); img.insertAdjacentElement('afterend', cv); };
      if (img.complete) setTimeout(vive, 0); else img.addEventListener('load', vive, { once: true });
    }
    var lance = function () {
      if (!img.isConnected || !img.naturalWidth) return;
      var cv = document.createElement('canvas'); cv.className = 'bn-bg bn-gl'; cv.setAttribute('aria-hidden', 'true');
      var gl = null; try { gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
      if (!gl) return;
      try { var di = gl.getExtension('WEBGL_debug_renderer_info'), rd = di ? String(gl.getParameter(di.UNMASKED_RENDERER_WEBGL)) : ''; if (/swiftshader|llvmpipe|software|basic render/i.test(rd)) return; } catch (e) { }
      var vs = sh(gl, gl.VERTEX_SHADER, VS), fs = sh(gl, gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return;
      var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (e) { return; }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var u = {}; ['T', 'R', 'M', 't', 'A', 'N'].forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); });
      var p = PAL.b[id] || ['rare', '#F4A6C8'], c = rgb(p[1]); gl.uniform1i(u.T, 0); gl.uniform3f(u.A, c[0], c[1], c[2]); gl.uniform1f(u.N, NIV[p[0]] || .6);
      img.insertAdjacentElement('afterend', cv);
      var v = { cv: cv, gl: gl, u: u, iw: img.naturalWidth, ih: img.naturalHeight, ph: Math.random() * 20, vu: !io };
      cv.__bn = v; VIVES.add(v); if (io) io.observe(cv); go();
    };
    if (window.CartesVivantes && CartesVivantes.a(id)) return;
    if (img.complete && img.naturalWidth) setTimeout(lance, 0); else img.addEventListener('load', lance, { once: true });
  }
  window.OmDeco = { cadre: cadre, animer: animer };
})();
