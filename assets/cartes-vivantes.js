/* Omegga : les cartes vivantes (07/12/2026, Louis : « je voulais que tu animes aussi les cartes. Par exemple celle que j'ai actuellement
   elle pourrait avoir les fils électriques qui bougent »). Les fonds de fonds-cartes.js refaits pour la carte graphique, avec le temps :
     fondateur  (marbre)   l'énergie court dans les veines d'or, les veines ondulent, une lumière glisse sur la pierre   [essai 1/4]
     intouchable (fluide)  la nébuleuse tourne lentement, les deux éclairs crépitent et flashent de temps en temps       [essai 2/4]
     supernova  (coquille) la coquille respire, ses couleurs tournent, une onde de choc part du cœur toutes les 7 s       [essai 3/4]
     or         (satin)    les plis de l'or glissent comme un métal liquide                                                 [essai 4/4]
   La force suit la rareté (Louis : « selon la rareté »). Une seule toile WebGL pour toute la page : chaque carte est dessinée dedans à sa
   taille puis recopiée dans sa propre toile 2D (aucune limite de nombre de cartes). Arrêt hors de l'écran, onglet caché, « réduire les
   animations », sans carte graphique ; qualité réduite toute seule si l'ordinateur peine.
   CartesVivantes.a(id) : la carte a une version vivante ; CartesVivantes.creer(id, cadrage) : sa toile (cadrage : 'couverture' par défaut,
   comme object-fit: cover centré sur le motif ; ou [x, y, w, h] en unités de la carte 1080 × 1350 ; ou une fonction (w, h) → [x, y, w, h]). */
(function (root) {
  'use strict';
  var W = 1080, H = 1350;
  var still = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NIV = { classique: .45, commune: .5, rare: .65, epique: .8, legendaire: .9, mythique: 1, unique: 1 };
  var hx = function (h) { h = String(h).replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); };

  // ---------------- les shaders ----------------
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var HEAD = [
    'precision highp float;',
    'uniform vec2 uR;uniform vec4 uC;uniform float uT;uniform float uK;uniform float uG;',
    'float h2(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*43758.5453);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h2(i),b=h2(i+vec2(1.,0.)),c=h2(i+vec2(0.,1.)),d=h2(i+vec2(1.,1.));return a+(b-a)*f.x+(c-a)*f.y+(a-b-c+d)*f.x*f.y;}',
    'float fbm2(vec2 p){float s=0.,a=.5,t=0.;for(int k=0;k<2;k++){s+=a*vn(p);t+=a;p=p*2.03+vec2(1.7,9.2);a*=.5;}return s/t;}',
    'float fbm3(vec2 p){float s=0.,a=.5,t=0.;for(int k=0;k<3;k++){s+=a*vn(p);t+=a;p=p*2.03+vec2(1.7,9.2);a*=.5;}return s/t;}',
    'float fbm4(vec2 p){float s=0.,a=.5,t=0.;for(int k=0;k<4;k++){s+=a*vn(p);t+=a;p=p*2.03+vec2(1.7,9.2);a*=.5;}return s/t;}',
    'float fbm5(vec2 p){float s=0.,a=.5,t=0.;for(int k=0;k<5;k++){s+=a*vn(p);t+=a;p=p*2.03+vec2(1.7,9.2);a*=.5;}return s/t;}',
    'float ss(float a,float b,float x){return smoothstep(a,b,x);}',
    'float gau(vec2 d,vec2 s){return exp(-(d.x*d.x)/(2.*s.x*s.x)-(d.y*d.y)/(2.*s.y*s.y));}',
    // le point de la carte (unités 1080 × 1350) sous ce pixel
    'vec2 carte(){vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);return uC.xy+px/uR*uC.zw;}',
    // le voile de fonds-cartes.js : le haut à gauche sombre, les bords assombris, un reflet de vitre
    'vec3 voile(vec3 c,vec2 P,float a){',
    '  float r=length(P-vec2(300.,380.));c*=1.-a*(1.-clamp((r-60.)/640.,0.,1.));',
    '  float r2=length(P-vec2(540.,607.5));c*=1.-.55*clamp((r2-420.)/600.,0.,1.);',
    '  vec2 g=vec2(864.,675.);float tt=dot(P,g)/dot(g,g);float al=tt<.32?mix(.035,.006,max(tt,0.)/.32):0.;return c*(1.-al)+255.*al;}',
    // un léger grain : pas de bandes dans les dégradés sombres (uG = 0 dans un GIF : le grain qui change à chaque image l'alourdirait)
    'vec3 fin(vec3 c){float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+vec2(fract(uT*7.)*64.),vec2(.06711056,.00583715))));return c/255.+(g-.5)/255.*uG;}'
  ].join('\n');

  var PROG = {};
  // ---- Marbre (Fondateur) : pierre sombre, veines d'or ----
  PROG.marbre = HEAD + [
    'uniform vec3 cTop,cDeep,cPierre,cVeine;uniform float pE,pFin,pForce,pLustre,pW,pEn;uniform vec2 pC,pS;',
    'void main(){',
    '  vec2 P=carte();float X=P.x,Y=P.y,x=X/pE,y=Y/pE,w=uT*.055;',
    '  float t=fbm5(vec2(x*1.1+2.+.2*sin(uT*.2),y*1.1+w)),t2=fbm4(vec2(x*1.9+7.,y*1.9+3.-w*.8));',
    '  float ph1=(x*.8+y*.55)*2.6+t*6.5+.38*sin(uT*.55+y*2.1)*uK;',               // les veines ondulent
    '  float v1=sin(ph1),v2=sin((x*.25-y*.9)*4.5+t2*7.5+.3*sin(uT*.45+x*1.7)*uK);',
    '  float ve=exp(-v1*v1/(pFin*pW))*(.45+.55*ss(.35,.65,t2))+.4*exp(-v2*v2/.003)*ss(.45,.65,t),halo=exp(-v1*v1/.05)*.18;',
    '  float m=gau(P-pC,pS),nuage=fbm4(vec2(x*1.4+11.,y*1.4));',
    '  vec3 c=mix(cTop,cDeep,ss(0.,.7,Y/1350.));',
    '  c+=cPierre*(.06+.22*m)*(.4+.6*ss(.3,.8,nuage));',
    '  c+=cVeine*min(1.,ve+halo)*(.05+pForce*m);',
    '  c+=vec3(255.,248.,225.)*ve*pow(m,3.)*pLustre;',
    // l'énergie : des impulsions qui avancent le long des veines (chaque veine à son rythme)
    '  float s=(x*.55-y*.8)*3.2,id=floor(ph1/6.2832);',
    '  float pu=pow(.5+.5*sin(s*2.4-uT*2.7+id*2.3),10.)+.7*pow(.5+.5*sin(s*1.3+uT*1.6+id*4.1),14.);',
    '  float en=ve*pu*(.06+.94*m)*uK*pEn;',
    '  c+=cVeine*en*1.8+vec3(255.,250.,232.)*en*.85+cVeine*halo*pu*.5*m*uK*pEn;',
    // la lumière qui glisse sur la pierre
    '  float b=(X*.8+Y*.6)/1000.-(fract(uT*.08)*2.6-.6),sw=exp(-b*b*30.);',
    '  c+=vec3(255.,244.,215.)*sw*(.05+.22*nuage*m)*uK*.7+cVeine*sw*ve*.45*uK;',
    '  float hr=length(P-vec2(860.,240.));c+=vec3(242.,201.,76.)*.1*max(0.,1.-hr/380.)*(.78+.22*sin(uT*1.4));',
    '  gl_FragColor=vec4(fin(voile(c,P,.5)),1.);}'
  ].join('\n');
  // ---- Fluide (Intouchable) : nébuleuse repliée sur elle-même ----
  PROG.fluide = HEAD + [
    'uniform vec3 cTop,cDeep,c1,c2,c3;uniform float pE;uniform vec2 pC,pS;',
    'void main(){',
    '  vec2 P=carte();float X=P.x,Y=P.y;float m=gau(P-pC,pS);vec3 b=mix(cTop,cDeep,ss(0.,.7,Y/1350.));vec3 c=b;',
    '  if(m>.01){',
    '    float x=X/pE+3.1,y=Y/pE+1.7,tt=uT*.07*uK;',
    '    float q0=fbm5(vec2(x+tt,y)),q1=fbm5(vec2(x+5.2,y+1.3-tt));',
    '    float r0=fbm5(vec2(x+3.2*q0+1.7+tt*.6,y+3.2*q1+9.2)),r1=fbm5(vec2(x+3.2*q0+8.3,y+3.2*q1+2.8-tt*.5));',
    '    float f=fbm5(vec2(x+3.4*r0,y+3.4*r1));',
    '    float gaz=m*(.18+.82*ss(.28,.78,f)),pou=1.-.85*ss(.5,.68,r1)*ss(.2,.6,1.-q1);',
    '    gaz*=.72;c+=c2*gaz*.95*pou;c+=c1*gaz*ss(.4,.85,r0)*.9*pou;c+=c3*gaz*ss(.6,.95,q1)*.3;',
    '    c+=vec3(255.,240.,250.)*pow(m,4.)*ss(.45,.9,f)*.55*pou*(.85+.15*sin(uT*1.9));}',
    '  gl_FragColor=vec4(fin(voile(c,P,.5)),1.);}'
  ].join('\n');
  // ---- Coquille (Supernova) : un anneau de matière irisée autour d'un cœur brûlant ----
  PROG.coquille = HEAD + [
    'uniform vec3 cTop,cDeep,c1,c2;uniform vec3 F[6];uniform vec2 pC;uniform float pR;',
    'vec3 pal(float t){t=fract(t)*5.;vec3 r=F[0];for(int k=0;k<5;k++){if(float(k)<=t&&t<float(k+1))r=mix(F[k],F[k+1],t-float(k));}return r;}',
    'void main(){',
    '  vec2 P=carte();float X=P.x,Y=P.y;vec3 c=mix(cTop,cDeep,ss(0.,.7,Y/1350.));vec2 d=P-pC;float r=length(d),m=gau(d,vec2(520.,440.));',
    '  if(m>.01){',
    '    float x=X/190.,y=Y/190.,tt=uT*.09*uK;',
    '    float f=fbm4(vec2(x+1.6*fbm3(vec2(x+3.+tt,y)),y+1.6*fbm3(vec2(x,y+5.-tt))));',
    '    float Rr=pR+13.*sin(uT*1.15)*uK;',                                            // la coquille respire
    '    float coq=exp(-pow((r-Rr-40.*(f-.5))/(28.+30.*f),2.));',
    '    vec3 fc=pal(atan(d.y,d.x)/6.2832+f*.7+uT*.055*uK);',                       // les couleurs tournent
    '    c+=c2*(m*.26*f*f+coq*.12);c+=mix(c1,fc,.5)*coq*(.35+.7*ss(.3,.8,f));',
    '    c+=vec3(255.,246.,236.)*(exp(-r/34.)*.95*(.88+.12*sin(uT*3.1))+exp(-r/120.)*.18);',
    // l'onde de choc, toutes les 7 s
    '    float ph=fract(uT/4.5),R2=40.+ph*560.,ring=exp(-pow((r-R2-30.*(f-.5))/(12.+34.*ph),2.))*pow(1.-ph,2.);',
    '    c+=mix(c1,fc,.6)*ring*.4*uK*m*1.6;}',
    '  gl_FragColor=vec4(fin(voile(c,P,.5)),1.);}'
  ].join('\n');
  // ---- Satin (Or) : des plis de métal, comme de l'or liquide ----
  PROG.satin = HEAD + [
    'uniform vec3 cTop,cDeep,cMetal,cClair,cSpec;uniform float pP,pDur,pAng,pWarp;uniform vec2 pC,pS;',
    'void main(){',
    '  vec2 P=carte();float X=P.x,Y=P.y,cs=cos(pAng),sn=sin(pAng),s=X*cs+Y*sn,t=-X*sn+Y*cs;',
    '  float w=fbm3(vec2(X/560.+uT*.04,Y/560.)),w2=fbm3(vec2(X/240.+4.,Y/240.+2.-uT*.065));',
    '  float ph=t/pP+pWarp*w+.8*sin(s/380.)-uT*.85*uK,ph2=t/(pP*.45)+2.*w2;',                 // les plis glissent
    '  float m=clamp(gau(P-pC,pS)*1.1+.02,0.,1.);',
    '  float corps=.5+.5*sin(ph),creux=pow(1.-corps,3.),lu=pow(max(0.,sin(ph+.85)),pDur)*(.8+.2*sin(ph2)),fib=.75+.5*(fbm2(vec2(s/90.,t/7.))-.5);',
    '  vec3 c=mix(cTop,cDeep,ss(0.,.7,Y/1350.));',
    '  c+=cMetal*m*(.03+.3*corps*corps)*(1.-.6*creux);c+=cClair*m*.75*lu*fib;c+=cSpec*m*.6*pow(lu,4.);',
    '  gl_FragColor=vec4(fin(voile(c,P,.5)),1.);}'
  ].join('\n');

  // ---- Image (les autres cartes) : l'image fixe de la carte (fonds-cartes.js), mise en mouvement par une recette ----
  // Le voile de la carte (coins assombris, reflet de vitre) est retiré avant de bouger l'image puis remis à sa place : la lumière
  // de la carte ne tourne pas avec le motif. Effets (0 = coupé ; tous multipliés par la force de la rareté) :
  //   eT tourne (cx, cy, rayon, vitesse rad/s)            eB balance (pivot x, y, angle rad, vitesse) + eB2.x rayon
  //   eO ondes (cx, cy, longueur, amplitude px)          eO2 (vitesse px/s, portée, respiration, sa vitesse)
  //   eN ondule (amplitude px, échelle, vitesse, montée px/s) + eN2.x rayon épargné autour de eM
  //   eC courant : des impulsions de lumière avancent sur les traits clairs (angle | 99 = depuis eCc | -99 = autour de eCc,
  //      longueur d'onde, vitesse, force)
  //   eL lumière (reflet qui passe, pouls autour de eM, scintillement, irisation) + eL2 (échelle du scintillement, 1 = toutes les
  //      parties claires scintillent, seuil du courant : 0 = le courant suit les traits fins (contraste local), sinon il
  //      allume tout ce qui est plus clair que ce seuil : rubans, métal, faisceaux larges)
  //   eS projecteur : une lumière qui glisse sur la matière (cx, cy, rayon, force)
  //   eF vacillement d'une flamme (force, cx, cy, rayon)
  //   eR balayage de radar (cx, cy, rayon, vitesse rad/s) : un secteur de lumière tourne et allume les cercles
  PROG.image = HEAD + [
    'uniform sampler2D T;uniform vec3 uA;uniform float uV;uniform vec2 eM,eCc;',
    'uniform vec4 eT,eB,eB2,eO,eO2,eN,eN2,eC,eL,eL2,eS,eF,eR;',
    'vec3 tx(vec2 p){return texture2D(T,clamp(p/vec2(1080.,1350.),vec2(.0005),vec2(.9995))).rgb;}',
    'float vf(vec2 P){float r=length(P-vec2(300.,380.)),r2=length(P-vec2(540.,607.5));return (1.-.5*(1.-clamp((r-60.)/640.,0.,1.)))*(1.-.55*clamp((r2-420.)/600.,0.,1.));}',
    'float va(vec2 P){vec2 g=vec2(864.,675.);float tt=dot(P,g)/dot(g,g);return tt<.32?mix(.035,.006,max(tt,0.)/.32):0.;}',
    'vec3 brut(vec2 p){vec3 c=tx(p);if(uV>0.){float a=va(p);c=(c-a)/((1.-a)*vf(p));}return c;}',
    'vec3 hue(vec3 c,float a){vec3 k=vec3(.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca);}',
    'vec2 rot(vec2 d,float a){float cs=cos(a),sn=sin(a);return vec2(cs*d.x-sn*d.y,sn*d.x+cs*d.y);}',
    'void main(){',
    '  vec2 P=carte(),Q=P;float t=uT,K=uK;',
    '  if(eB.z>0.){vec2 d=Q-eB.xy;float r=length(d),m=eB2.x>0.?1.-ss(eB2.x*.6,eB2.x,r):1.;Q=eB.xy+rot(d,eB.z*K*m*sin(t*eB.w-r*.0035));}',
    '  if(eO.w>0.||eO2.z>0.){vec2 d=Q-eO.xy;float r=length(d)+.001,env=1.-ss(eO2.y*.5,eO2.y,r);',
    '    if(eO.w>0.)Q-=d/r*eO.w*K*sin(6.2832*(r-eO2.x*t)/eO.z)*env;',
    '    if(eO2.z>0.)Q=eO.xy+(Q-eO.xy)/(1.+eO2.z*K*sin(t*eO2.w)*env);}',
    '  if(eN.x>0.){vec2 g=Q/eN.y+vec2(0.,t*eN.w/eN.y);vec2 w=vec2(fbm3(g+vec2(t*eN.z,0.)),fbm3(g+vec2(5.2,1.3-t*eN.z)))-.5;',
    '    float m=eN2.x>0.?ss(eN2.x,eN2.x*1.5,length(P-eM)):1.;Q+=w*eN.x*2.*K*m;}',
    '  vec3 c=brut(Q);',
    '  if(eT.z>0.){vec2 d=Q-eT.xy;float m=1.-ss(eT.z*.72,eT.z,length(d));if(m>0.){vec2 q=eT.xy+rot(d,eT.w*t);m*=ss(-4.,40.,min(min(q.x,1080.-q.x),min(q.y,1350.-q.y)));c=mix(c,brut(q),m);}}',
    '  float l=dot(c,vec3(.299,.587,.114));vec3 A=uA/255.;',
    '  if(eC.w>0.){float s;if(eC.x>50.)s=length(P-eCc);else if(eC.x<-50.){vec2 d=P-eCc;s=atan(d.y,d.x)*length(d);}else s=dot(P,vec2(cos(eC.x),sin(eC.x)));',
    '    float pu=pow(.5+.5*sin(6.2832*(s-eC.z*t)/eC.y+fbm2(P/240.)*6.),9.);float mk;if(eL2.z>0.)mk=ss(eL2.z,eL2.z+.25,l);else{vec3 w=vec3(.299,.587,.114);float e=7.,av=.25*(dot(brut(Q+vec2(e,0.)),w)+dot(brut(Q-vec2(e,0.)),w)+dot(brut(Q+vec2(0.,e)),w)+dot(brut(Q-vec2(0.,e)),w));mk=ss(.012,.09,l-av);}',
    '    c+=(c*2.2+A*.5)*pu*mk*eC.w*K;}',
    '  if(eS.w>0.){vec2 sp=eS.xy+vec2(sin(t*.31),cos(t*.23))*eS.z*.55;float g=exp(-dot(P-sp,P-sp)/(2.*eS.z*eS.z));c+=(c*1.3+A*.06)*g*eS.w*K*(.3+.7*ss(.05,.5,l));}',
    '  if(eL.x>0.){float b=(P.x*.8+P.y*.6)/1000.-(fract(t*.07)*2.6-.6);c+=(c*.9+A*.05)*exp(-b*b*28.)*eL.x*K*(.3+.7*ss(.05,.5,l));}',
    '  if(eL.y>0.){c*=1.+eL.y*K*(.5+.5*sin(t*1.25))*(1.-ss(60.,560.,length(P-eM)));}',
    '  if(eL.z>0.){float sc=eL2.x>0.?eL2.x:18.,e=6.;vec3 w=vec3(.299,.587,.114);float av=.25*(dot(brut(Q+vec2(e,0.)),w)+dot(brut(Q-vec2(e,0.)),w)+dot(brut(Q+vec2(0.,e)),w)+dot(brut(Q-vec2(0.,e)),w));',
    '    float pt=eL2.y>0.?ss(.12,.5,l):ss(.03,.16,l-av);float f=vn(P/sc+vec2(t*.9,-t*.7));c*=1.+eL.z*K*(f*f*2.4-.6)*pt;}',
    '  if(eL.w>0.){float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(c,max(hue(c,t*.55+P.x*.0025+P.y*.001),0.),ss(.04,.22,sa)*min(1.,eL.w*K));}',
    '  if(eR.z>0.){vec2 d=P-eR.xy;float r=length(d),df=mod(eR.w*t-atan(d.y,d.x),6.2832),fo=1.-ss(eR.z*.3,eR.z,r);',
    '    float tr=exp(-df*2.4),li=exp(-df*df*900.);c+=(c*1.6*tr+A*(tr*.22+li*.55))*fo*K;}',
    '  if(eF.x>0.){float m=1.-ss(eF.w*.3,eF.w,length(P-eF.yz));float fl=(vn(vec2(t*5.,1.))-.5)*1.6+(vn(vec2(t*12.,4.))-.5)*.9;c*=1.+eF.x*K*fl*m;}',
    '  if(uV>0.){float a=va(P);c=c*vf(P)*(1.-a)+a;}',
    '  float gr=fract(52.9829189*fract(dot(gl_FragCoord.xy+vec2(fract(uT*7.)*64.),vec2(.06711056,.00583715))));',
    '  gl_FragColor=vec4(c+(gr-.5)/255.*uG,1.);}'
  ].join('\n');

  // ---------------- les cartes ----------------
  var C3 = function (h) { return { t: '3f', v: hx(h) }; }, F1 = function (v) { return { t: '1f', v: [v] }; }, F2 = function (a, b) { return { t: '2f', v: [a, b] }; };
  // un éclat (comme eclat() de fonds-cartes.js), qui scintille
  function eclat(ctx, x, y, r, c, a) {
    if (a <= .01) return; var g, i, L, dx, dy, s = 'rgba(' + c.join(',') + ',';
    ctx.globalAlpha = a; g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.4); g.addColorStop(0, s + '.35)'); g.addColorStop(1, s + '0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
    g = ctx.createRadialGradient(x, y, 0, x, y, r * .3); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * .3, y - r * .3, r * .6, r * .6);
    var B = [[0, 1], [Math.PI / 2, 1], [Math.PI / 4, .45], [-Math.PI / 4, .45]];
    for (i = 0; i < 4; i++) {
      L = B[i][1]; dx = Math.cos(B[i][0]) * r * L; dy = Math.sin(B[i][0]) * r * L; g = ctx.createLinearGradient(x - dx, y - dy, x + dx, y + dy);
      g.addColorStop(0, s + '0)'); g.addColorStop(.5, 'rgba(255,255,255,.85)'); g.addColorStop(1, s + '0)'); ctx.strokeStyle = g; ctx.lineWidth = L < 1 ? .8 : 1.3; ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // des étoiles qui scintillent chacune à son rythme (et quelques éclats), au-dessus d'un fond calculé
  function etoilesVives(n, seed, c, ecl) {
    var s = seed % 2147483647 || 7, R = function () { return (s = (s * 16807) % 2147483647) / 2147483647; }, L = [];
    for (var i = 0; i < n; i++) L.push([R() * 1080, R() * 1350, .5 + R() * R() * 1.8, .15 + R() * .6, R() * 6.28, .8 + R() * 2.4]);
    var col = 'rgb(' + c.join(',') + ')';
    return function (ctx, t, k) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col;
      for (var i = 0; i < L.length; i++) { var e = L[i], v = .5 + .5 * Math.sin(t * e[5] + e[4]); ctx.globalAlpha = e[3] * (.35 + .65 * v * v); ctx.beginPath(); ctx.arc(e[0], e[1], e[2], 0, 6.2832); ctx.fill(); }
      ctx.restore();
      if (ecl) for (var j = 0; j < ecl.length; j++) { var q = ecl[j], w = tw(t, j * 2.1, 2.1 + j * .5); eclat(ctx, q[0], q[1], q[2] * (.85 + .25 * w), q[3], w); }
    };
  }
  var tw = function (t, ph, sp) { var v = .5 + .5 * Math.sin(t * sp + ph); return .35 + .65 * v * v; };
  function eclats(L) { return function (ctx, t) { for (var i = 0; i < L.length; i++) { var e = L[i]; eclat(ctx, e[0], e[1], e[2] * (.85 + .25 * tw(t, i * 2.1, 2.1 + i * .5)), e[3], tw(t, i * 2.1, 2.1 + i * .5)); } }; }
  // les éclairs d'Intouchable : la même foudre que fonds-cartes.js (graine 39), qui crépite (petits sauts) et flashe de temps en temps
  function foudre(c1, pale) {
    var rng = function (seed) { var s = seed % 2147483647 || 7; return function () { return (s = (s * 16807) % 2147483647) / 2147483647; }; };
    var base = [], R = rng(39);
    var bolt = function (x0, y0, x1, y1, d, w, a) {
      if (d === 0) { base.push([x0, y0, x1, y1, w, a]); return; }
      var L = Math.hypot(x1 - x0, y1 - y0), mx = (x0 + x1) / 2 + (R() - .5) * L * .32, my = (y0 + y1) / 2 + (R() - .5) * L * .2;
      bolt(x0, y0, mx, my, d - 1, w, a); bolt(mx, my, x1, y1, d - 1, w, a);
      if (d >= 3 && R() < .45) { var a2 = Math.atan2(y1 - y0, x1 - x0) + (R() < .5 ? -1 : 1) * (.5 + R() * .5), L2 = L * (.4 + R() * .3); bolt(mx, my, mx + Math.cos(a2) * L2, my + Math.sin(a2) * L2, d - 2, w * .55, a * .55); }
    };
    bolt(950, -10, 820, 290, 7, 1.5, .95); bolt(1090, 90, 935, 250, 5, 1.1, .8);
    // chaque point garde sa place de base ; le crépitement le déplace un peu, de façon continue entre deux sauts
    var pts = new Map(), cle = function (x, y) { return Math.round(x * 10) + ':' + Math.round(y * 10); };
    base.forEach(function (s) { [[s[0], s[1]], [s[2], s[3]]].forEach(function (p) { var k = cle(p[0], p[1]); if (!pts.has(k)) pts.set(k, { x: p[0], y: p[1], s: pts.size }); }); });
    var ancres = [cle(950, -10), cle(820, 290), cle(1090, 90), cle(935, 250)];
    var cs = function (a) { return 'rgba(' + c1.join(',') + ',' + a + ')'; }, cp = function (a) { return 'rgba(' + pale.join(',') + ',' + a + ')'; };
    var h1 = function (n) { var x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    return function (ctx, t, k) {
      var tic = Math.floor(t * 11), u = t * 11 - tic, flash = Math.pow(Math.max(0, Math.sin(t * 1.5) * Math.sin(t * 3.4 + 1)), 4), amp = 7 + 13 * k, pos = {};
      pts.forEach(function (p, key) {
        if (ancres.indexOf(key) >= 0) { pos[key] = [p.x, p.y]; return; }
        var a0 = h1(p.s * 7.1 + tic), a1 = h1(p.s * 7.1 + tic + 1), b0 = h1(p.s * 3.3 + tic + 50), b1 = h1(p.s * 3.3 + tic + 51), e = u * u * (3 - 2 * u);
        pos[key] = [p.x + (a0 + (a1 - a0) * e - .5) * amp, p.y + (b0 + (b1 - b0) * e - .5) * amp];
      });
      var vif = .78 + .22 * h1(tic * 1.7) + .5 * flash * k;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      [[9, .07], [5, .12], [2.6, .22]].forEach(function (g) {
        ctx.beginPath(); base.forEach(function (s) { var p0 = pos[cle(s[0], s[1])], p1 = pos[cle(s[2], s[3])]; ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); });
        ctx.strokeStyle = cs(g[1] * vif); ctx.lineWidth = 1.5 * g[0]; ctx.stroke();
      });
      base.forEach(function (s) { var p0 = pos[cle(s[0], s[1])], p1 = pos[cle(s[2], s[3])]; ctx.strokeStyle = cp(Math.min(1, s[5] * vif)); ctx.lineWidth = s[4]; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); });
      var g = ctx.createRadialGradient(820, 290, 0, 820, 290, 70 + 40 * flash); g.addColorStop(0, cs(.25 * vif)); g.addColorStop(1, cs(0)); ctx.fillStyle = g; ctx.fillRect(700, 170, 240, 240);
      g = ctx.createRadialGradient(935, 250, 0, 935, 250, 50 + 30 * flash); g.addColorStop(0, cs(.2 * vif)); g.addColorStop(1, cs(0)); ctx.fillStyle = g; ctx.fillRect(850, 165, 170, 170);
      ctx.restore();
      eclat(ctx, 820, 290, 16 * (1 + .4 * flash), [201, 182, 255], .7 + .3 * vif);
    };
  }
  var CARTES = {
    fondateur: { p: 'marbre', rar: 'unique', u: { cTop: C3('#0C0A08'), cDeep: C3('#030202'), cPierre: C3('#2A251E'), cVeine: C3('#F2C94C'), pE: F1(380), pFin: F1(.0035), pForce: F1(.62), pLustre: F1(.7), pW: F1(2.6), pEn: F1(1), pC: F2(860, 230), pS: F2(520, 470) },
      over: eclats([[905, 175, 20, [255, 230, 160]], [760, 300, 12, [242, 201, 76]], [1000, 380, 9, [255, 240, 200]]]) },
    intouchable: { p: 'fluide', rar: 'mythique', u: { cTop: C3('#0C0818'), cDeep: C3('#030208'), c1: C3('#C9B6FF'), c2: C3('#5A3FC0'), c3: C3('#7FD8FF'), pE: F1(300), pC: F2(850, 300), pS: F2(420, 300) },
      over: foudre(hx('#9F84FF'), hx('#F1EBFF')) },
    supernova: { p: 'coquille', rar: 'mythique', u: { cTop: C3('#160810'), cDeep: C3('#050204'), c1: C3('#FFD9A8'), c2: C3('#FF6A8A'), pC: F2(860, 190), pR: F1(165), F: { t: 'v3', v: ['#FFD9A8', '#FF8A5C', '#FF6A8A', '#C78CFF', '#7FD8FF', '#FFD9A8'].map(hx) } },
      over: eclats([[1000, 120, 22, [255, 217, 168]], [735, 255, 14, [255, 140, 170]], [960, 330, 10, [199, 140, 255]]]) },
    or: { p: 'satin', rar: 'epique', u: { cTop: C3('#120C04'), cDeep: C3('#060402'), cMetal: C3('#C9A227'), cClair: C3('#F2C94C'), cSpec: C3('#FFF6DA'), pP: F1(120), pDur: F1(14), pAng: F1(-.62), pWarp: F1(2.4), pC: F2(850, 250), pS: F2(470, 430) } },
    // 07/12 (Louis : « proprement, je valide » → toutes les cartes) : deux autres cartes ont la même matière que les essais
    centurion: { p: 'marbre', rar: 'rare', u: { cTop: C3('#1A140C'), cDeep: C3('#060403'), cPierre: C3('#5A4630'), cVeine: C3('#F2DDA8'), pE: F1(420), pFin: F1(.003), pForce: F1(.5), pLustre: F1(0), pW: F1(1.15), pEn: F1(.45), pC: F2(860, 230), pS: F2(520, 470) } },
    nebuleuse: { p: 'fluide', rar: 'legendaire', u: { cTop: C3('#0E0718'), cDeep: C3('#040208'), c1: C3('#F59BF0'), c2: C3('#9B6CF0'), c3: C3('#7FD8FF'), pE: F1(330), pC: F2(850, 300), pS: F2(440, 330) },
      over: etoilesVives(220, 31, [240, 230, 255], [[948, 196, 22, [245, 155, 240]]]) }
  };
  // ---- les recettes des autres cartes (programme Image) : le centre du motif m, la couleur a, les effets ----
  var F4 = function (a, b, c, d) { return { t: '4f', v: [a, b, c, d] }; };
  var EFFETS = ['eT', 'eB', 'eB2', 'eO', 'eO2', 'eN', 'eN2', 'eC', 'eL', 'eL2', 'eS', 'eF', 'eR'];
  function recette(rar, a, m, fx, voile) {
    var u = { uA: C3(a), uV: F1(voile === false ? 0 : 1), eM: F2(m[0], m[1]), eCc: F2((fx.cc || m)[0], (fx.cc || m)[1]) };
    EFFETS.forEach(function (k) { var v = fx[k] || [0, 0, 0, 0]; u[k] = F4(v[0], v[1], v[2] || 0, v[3] || 0); });
    return { p: 'image', rar: rar, u: u, image: true };
  }
  var R = {
    // ---- les classiques ----
    aurore: recette('classique', '#F4A6C8', [850, 300], { eN: [5, 260, .12, 0], eC: [-.46, 420, 170, .55], eL: [.25, 0, .6, 0] }, false),
    nuit: recette('classique', '#BFD8FF', [845, 290], { eN: [3, 240, .08, 0], eN2: [150], eL: [0, .3, .9, 0] }, false),
    relief: recette('classique', '#9C88D6', [850, 300], { eC: [99, 170, 60, .6], cc: [850, 300], eL: [.2, 0, .3, 0] }, false),
    // ---- le profit : les métaux ----
    cuivre: recette('commune', '#E8A27A', [860, 240], { eC: [0, 620, 230, .4], eL: [.55, 0, 0, 0], eL2: [0, 0, .12], eS: [860, 260, 330, .45] }),
    bronze: recette('commune', '#F0B878', [860, 200], { eC: [99, 300, 90, .4], cc: [1320, -320], eL: [.5, .15, 0, 0], eL2: [0, 0, .12], eS: [860, 220, 320, .4] }),
    acier: recette('rare', '#C5D2DE', [860, 240], { eT: [860, 240, 760, .07], eL: [.35, .25, 0, 0], eS: [860, 260, 300, .35] }),
    argent: recette('rare', '#E2E8F0', [860, 240], { eL: [.65, 0, .55, 0], eL2: [22], eS: [850, 280, 340, .55] }),
    platine: recette('epique', '#DDEBFA', [870, 210], { eO: [870, 210, 40, 7], eO2: [45, 950, 0, 0], eL: [.35, .2, 0, 0], eS: [870, 230, 320, .45] }),
    diamant: recette('legendaire', '#A8E1FF', [850, 290], { eN: [9, 90, .32, 0], eL: [.3, .2, .6, .25], eS: [850, 290, 300, .4] }),
    legende: recette('mythique', '#FFD76A', [850, 260], { eN: [4, 300, .2, 0], eC: [-1.05, 380, 260, .8], eL: [.3, 0, .3, .5], eL2: [0, 0, .2] }),
    // ---- la croissance du compte ----
    satellite: recette('commune', '#7FE3FF', [860, 230], { eC: [-99, 300, 120, .5], cc: [860, 230], eL: [0, .3, .5, 0] }),
    orbite: recette('rare', '#8DD8FF', [860, 230], { eC: [-99, 280, 150, .65], cc: [860, 230], eL: [0, .3, .6, 0] }),
    lune: recette('rare', '#D9D4F2', [860, 200], { eN: [9, 220, .13, 0], eN2: [190], eL: [0, .35, .5, 0] }),
    comete: recette('epique', '#7FF0D8', [720, 205], { eC: [.7, 250, 300, .8], eL: [0, .4, .6, 0] }),
    // ---- la précision ----
    viseur: recette('rare', '#6EF0A0', [850, 250], { eR: [850, 250, 820, 1.1], eL: [0, .3, 0, 0] }),
    cible: recette('epique', '#FFD36E', [860, 215], { eO: [860, 215, 60, 5], eO2: [40, 700, .03, 1.2], eL: [0, .4, 0, 0] }),
    sniper: recette('legendaire', '#8EC5FF', [880, 205], { eO: [880, 205, 1, 0], eO2: [0, 600, .05, 1.1], eC: [0, 500, 420, .5], eL: [0, .5, .4, 0] }),
    laser: recette('mythique', '#FF8A8A', [840, 180], { eC: [.3, 200, 500, .7], eL: [0, .4, .3, .5] }),
    // ---- l'assiduité ----
    'premiers-pas': recette('commune', '#7FE3FF', [860, 200], { eC: [.9, 260, 160, .6], eL: [0, .2, 0, 0] }),
    regulier: recette('commune', '#8DB6FF', [880, 240], { eN: [2, 200, .15, 0], eC: [0, 300, 200, .9], eL: [0, .25, 0, 0] }),
    machine: recette('epique', '#7CF0C0', [870, 230], { eC: [.785, 220, 260, .9], eL: [0, .25, .5, 0] }),
    marathon: recette('legendaire', '#FF9A6B', [860, 200], { eC: [0, 380, 420, .9], eL: [.3, 0, 0, 0] }),
    mille: recette('mythique', '#A58BFF', [850, 185], { eT: [850, 185, 520, .12], eL: [0, .3, .8, .4] }),
    // ---- les jours verts ----
    'semaine-verte': recette('commune', '#8EF0A8', [950, 420], { eB: [950, 660, .03, 1.1], eB2: [700], eL: [0, 0, .3, 0] }),
    decade: recette('rare', '#B6F08E', [860, 240], { eC: [1.5708, 300, 160, .8] }),
    'mois-vert': recette('epique', '#5EEAD4', [870, 190], { eC: [.6, 300, 150, .4], eL: [0, .2, .7, 0], eL2: [60] }),
    saison: recette('legendaire', '#C8F07A', [900, 260], { eB: [1000, 900, .025, .9], eB2: [900], eC: [-1.5708, 300, 120, .5], eL: [0, 0, .6, 0] }),
    centenaire: recette('mythique', '#5FF0A8', [850, 230], { eN: [7, 120, .3, 0], eL: [.5, 0, .7, .2] }),
    // ---- les séries ----
    triple: recette('rare', '#FFB37A', [880, 220], { eC: [2.2, 220, 350, .8], eL: [0, .3, 0, 0] }),
    quinte: recette('epique', '#FF6A2D', [850, 250], { eN: [9, 120, .5, 90], eF: [.25, 850, 250, 500], eL: [0, .2, 0, 0] }),
    'trois-jours': recette('rare', '#FFD27A', [880, 230], { eC: [0, 260, 180, .6], eL: [.4, 0, 0, 0] }),
    'semaine-parfaite': recette('legendaire', '#FFD76A', [820, 260], { eC: [1.5708, 160, 140, .7], eL: [0, .3, .4, 0], eL2: [0, 0, .25] }),
    // ---- les grandes journées ----
    'premier-gain': recette('commune', '#F4A6C8', [870, 220], { eF: [.4, 870, 220, 300], eL: [0, .4, 0, 0] }),
    'belle-journee': recette('rare', '#FF6F9F', [860, 220], { eN: [10, 200, .18, 0], eO: [860, 220, 1, 0], eO2: [0, 600, .06, .8], eL: [0, .3, .4, 0] }),
    'grosse-journee': recette('epique', '#F2C94C', [860, 190], { eC: [1.5708, 200, 260, .9], eL: [0, .2, 0, 0] }),
    'journee-record': recette('legendaire', '#FFD76A', [900, 200], { eB: [900, -140, .04, .5], eC: [99, 300, 220, .6], cc: [900, -140], eL: [0, 0, .4, 0], eL2: [0, 0, .2] }),
    'jour-de-gloire': recette('mythique', '#D9B45A', [1030, 320], { eB: [1030, 320, .05, .9], eB2: [900], eC: [99, 240, 200, .7], cc: [1030, 320], eL: [0, 0, .5, .4] }),
    // ---- les sessions ----
    asie: recette('epique', '#FF9A8A', [870, 250], { eC: [.5, 300, 120, .5], eL: [.2, .35, 0, 0] }),
    londres: recette('epique', '#FFD3A0', [860, 250], { eN: [18, 260, .14, 0], eN2: [120], eL: [0, .3, 0, 0] }),
    'new-york': recette('epique', '#FFD08A', [1000, 120], { eC: [99, 260, 160, .7], cc: [1080, 0], eL: [.35, 0, .4, 0] }),
    // ---- les spéciales ----
    'trois-marches': recette('legendaire', '#7FE8D8', [850, 300], { eN: [6, 260, .2, 0], eC: [0, 420, 300, .8], eL: [0, 0, 0, .2] })
  };
  for (var id in R) CARTES[id] = R[id];
  for (var id2 in CARTES) CARTES[id2].id = id2;

  // ---------------- le moteur (une seule toile WebGL) ----------------
  var G = null, ok = null;
  function moteur() {
    if (ok !== null) return ok;
    ok = false; if (still) return ok;
    var cv = document.createElement('canvas'), gl = null;
    try { gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (!gl) return ok;
    try { var di = gl.getExtension('WEBGL_debug_renderer_info'), rd = di ? String(gl.getParameter(di.UNMASKED_RENDERER_WEBGL)) : ''; if (/swiftshader|llvmpipe|software|basic render/i.test(rd) && !root.CV_FORCE) return ok; } catch (e) { }
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    G = { cv: cv, gl: gl, progs: {} }; ok = true; return ok;
  }
  function programme(nom) {
    var gl = G.gl, P = G.progs[nom]; if (P !== undefined) return P;
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (root.console) console.warn('cartes-vivantes', nom, gl.getShaderInfoLog(s)); return null; } return s; };
    var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, PROG[nom]); P = null;
    if (v && f) { var p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); if (gl.getProgramParameter(p, gl.LINK_STATUS)) P = { p: p, a: gl.getAttribLocation(p, 'a'), loc: {} }; }
    G.progs[nom] = P; return P;
  }
  function uni(P, nom) { if (!(nom in P.loc)) P.loc[nom] = G.gl.getUniformLocation(P.p, nom); return P.loc[nom]; }
  function poser(P, carte) {
    var gl = G.gl, u = carte.u;
    for (var k in u) {
      var x = u[k], l = uni(P, k === 'F' ? 'F[0]' : k); if (!l) continue;
      if (x.t === '3f') gl.uniform3f(l, x.v[0], x.v[1], x.v[2]); else if (x.t === '4f') gl.uniform4f(l, x.v[0], x.v[1], x.v[2], x.v[3]); else if (x.t === '1f') gl.uniform1f(l, x.v[0]); else if (x.t === '2f') gl.uniform2f(l, x.v[0], x.v[1]);
      else if (x.t === 'v3') { var a = []; x.v.forEach(function (c) { a.push(c[0], c[1], c[2]); }); gl.uniform3fv(l, new Float32Array(a)); }
    }
  }

  // l'image fixe d'une carte (programme Image) : donnée par la page (CartesVivantes.source(id, grande) : une toile ou une image
  // chargée), posée une fois dans la carte graphique. Deux tailles : petite pour les vignettes et le classement (48 gardées),
  // grande pour une carte en grand ou un GIF (8 gardées)
  var TEX = new Map(), MAXT = { p: 48, g: 8 };
  function texture(id, src, grande) {
    var gl = G.gl, t = grande ? 'g' : 'p', cle = id + ':' + t, e = TEX.get(cle);
    if (e) { TEX.delete(cle); TEX.set(cle, e); return e; }
    if (!src && root.CartesVivantes && root.CartesVivantes.source) { try { src = root.CartesVivantes.source(id, !!grande); } catch (x) { src = null; } }
    if (!src || (src.tagName === 'IMG' && !(src.complete && src.naturalWidth))) return null;
    var tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    try { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); } catch (x) { gl.deleteTexture(tex); return null; }
    e = { tex: tex, t: t }; TEX.set(cle, e);
    var n = 0; TEX.forEach(function (x) { if (x.t === t) n++; });
    if (n > MAXT[t]) { var it = TEX.keys(), k; while (!(k = it.next()).done) { if (TEX.get(k.value).t === t) { gl.deleteTexture(TEX.get(k.value).tex); TEX.delete(k.value); break; } } }
    return e;
  }
  // prépare le programme d'une carte (et son image) ; faux si elle n'est pas prête
  function preparer(carte, src, grande) {
    var gl = G.gl, P = programme(carte.p); if (!P) return null;
    var e = null; if (carte.image) { e = texture(carte.id, src, grande); if (!e) return null; }
    gl.useProgram(P.p); gl.enableVertexAttribArray(P.a); gl.vertexAttribPointer(P.a, 2, gl.FLOAT, false, 0, 0);
    if (e) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.tex); gl.uniform1i(uni(P, 'T'), 0); }
    poser(P, carte); return P;
  }

  var VIVES = new Set(), raf = 0, avant = 0, Q = { k: 1.5, n: 0, t0: 0, fin: false };
  var io = 'IntersectionObserver' in root ? new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target.__cv; if (v) { v.vu = e.isIntersecting; if (v.vu) go(); } }); }, { rootMargin: '100px' }) : null;
  function go() { if (!raf && VIVES.size && !Q.fin) raf = requestAnimationFrame(boucle); }
  document.addEventListener('visibilitychange', function () { avant = 0; if (!document.hidden) go(); });
  function cadence(now) {
    if (!avant) { avant = now; Q.t0 = now; Q.n = 0; return; } Q.n++; avant = now;
    if (now - Q.t0 < 2500) return; var fps = Q.n * 1000 / (now - Q.t0); Q.n = 0; Q.t0 = now;
    if (fps < 28 && Q.k <= .75) Q.fin = true; else if (fps < 45) Q.k = Q.k > 1 ? 1 : .75;
  }
  function cadrage(v, w, h) {
    var c = v.cadrage;
    if (typeof c === 'function') return c(w, h);
    if (Array.isArray(c)) return c;
    var s = Math.max(w / W, h / H), cw = w / s, ch = h / s; return [(W - cw) * .8, (H - ch) * .2, cw, ch];   // comme object-fit: cover ; object-position: 80% 20%
  }
  function dessiner(v, t) {
    var cv = v.cv, k = Math.min(Q.k, root.devicePixelRatio || 1), w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k);
    if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var gl = G.gl, g = G.cv; if (g.width < w || g.height < h) { g.width = Math.max(g.width, w); g.height = Math.max(g.height, h); }
    var P = preparer(v.carte, v.src, w > 420); if (!P) return;
    gl.viewport(0, 0, w, h);
    var C = cadrage(v, w, h);
    gl.uniform2f(uni(P, 'uR'), w, h); gl.uniform4f(uni(P, 'uC'), C[0], C[1], C[2], C[3]); gl.uniform1f(uni(P, 'uT'), t); gl.uniform1f(uni(P, 'uK'), NIV[v.carte.rar] || .7); gl.uniform1f(uni(P, 'uG'), 1);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    var ctx = v.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(g, 0, g.height - h, w, h, 0, 0, w, h);
    if (v.carte.over) { var s = w / C[2]; ctx.setTransform(s, 0, 0, s, -C[0] * s, -C[1] * s); v.carte.over(ctx, t, NIV[v.carte.rar] || .7); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    if (!v.pret) { v.pret = true; cv.classList.add('on'); }
  }
  function boucle(now) {
    raf = 0; if (document.hidden || Q.fin) { avant = 0; return; }
    cadence(now); var vu = false, t = now / 1000;
    VIVES.forEach(function (v) { if (!v.cv.isConnected) { VIVES.delete(v); if (io) io.unobserve(v.cv); return; } if (v.vu) { dessiner(v, t + v.ph); vu = true; } });
    if (vu) raf = requestAnimationFrame(boucle);
  }
  // src : l'image fixe de la carte (une carte du programme Image), sinon CartesVivantes.source(id)
  function creer(id, cad, src) {
    if (!CARTES[id] || !moteur()) return null;
    var cv = document.createElement('canvas'); cv.className = 'cv-carte'; cv.setAttribute('aria-hidden', 'true');
    var v = { cv: cv, ctx: cv.getContext('2d'), carte: CARTES[id], cadrage: cad || 'couverture', ph: Math.random() * 30, vu: !io, src: src || null };
    cv.__cv = v; VIVES.add(v); if (io) io.observe(cv); requestAnimationFrame(function () { go(); });
    return cv;
  }
  // pour les essais et les vidéos : arrêter la boucle et dessiner un instant précis
  function figer(t) { Q.fin = true; VIVES.forEach(function (v) { dessiner(v, t); }); }
  // la carte entière (1080 × 1350) à l'instant t, à la taille w × h, dans un contexte 2D (carte animée en GIF) ; faux sans carte graphique.
  // grain : 1 comme à l'écran ; 0 pour un GIF (plus léger, la palette du GIF trame déjà les dégradés)
  function peindre(id, t, ctx, w, h, grain, src) {
    var carte = CARTES[id]; if (!carte || !moteur()) return false;
    var gl = G.gl, g = G.cv; if (g.width < w || g.height < h) { g.width = Math.max(g.width, w); g.height = Math.max(g.height, h); }
    var P = preparer(carte, src, w > 420); if (!P) return false;
    gl.viewport(0, 0, w, h); gl.uniform2f(uni(P, 'uR'), w, h); gl.uniform4f(uni(P, 'uC'), 0, 0, W, H); gl.uniform1f(uni(P, 'uT'), t); gl.uniform1f(uni(P, 'uK'), NIV[carte.rar] || .7); gl.uniform1f(uni(P, 'uG'), grain == null ? 1 : grain);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(g, 0, g.height - h, w, h, 0, 0, w, h);
    if (carte.over) { var s = w / W; ctx.setTransform(s, 0, 0, s, 0, 0); carte.over(ctx, t, NIV[carte.rar] || .7); }
    ctx.restore(); return true;
  }
  // a(id) : la carte a une version vivante (une carte du programme Image : si la page sait donner son image, source)
  var CV = root.CartesVivantes = { a: function (id) { var c = CARTES[id]; return !!c && !still && (!c.image || !!CV.source || !!CV.avecImage); }, creer: creer, figer: figer, peindre: peindre,
    CARTES: Object.keys(CARTES), source: root.CartesVivantes && root.CartesVivantes.source || null, avecImage: false };
})(typeof window !== 'undefined' ? window : globalThis);
