// La séance : la pièce est rendue dans Blender (lampes / projecteur séparés) ;
// l'écran qui descend, le faisceau et les projets sont calculés ici, en direct.
import { Salon } from './son.js?v=5';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const img = n => `media/img/${n}.jpg`, vid = n => `media/video/${n}.mp4`;

/* ------------------------------------------------ les projets */
// une vue : une vidéo { v }, ou des images côte à côte, toujours entières. setup() ajoute un réglage : bg, right (image calée à droite sur un aplat), pages (captures découpées et rangées en grille)
const setup = (names, o) => Object.assign(names, o);
// l'ordre est celui de la séance : les projets les plus forts d'abord, en variant les métiers ; dans chaque projet, la meilleure image ouvre
const P = [
  { id: 'expo', t: "Portraits d'ici et d'ailleurs", d: 'Graphisme', m: 'Exposition, 2026', x: "Une exposition multimédia à EVE, la scène universitaire du Mans, du 29 juin au 3 juillet 2026 : les affiches, le livret, le plan de la salle et l'accrochage. Photos exposées : Isabelle\u00a0Raby.",
    n: ["Les affiches", "L'accrochage", "Le plan de la salle", "Le mur de photos", "Les portraits", "Le livret"],
    s: [['expo_affiches'], ['expo_photo'], setup(['expo_salle'], { bg: '#333232' }), ['expo_mur'], ['expo_visages'], ['expo_livret']] },
  { id: 'peach-fuzz', t: 'Peach Fuzz', d: '3D', m: 'Motion, 2023', x: "Une canette de soda modélisée et animée en 3D : un travail sur la lumière, les reflets et la simulation de fluides.",
    n: ["L'animation", "La scène dans Blender"],
    s: [{ v: 'peachfuzz_video' }, ['peachfuzz_img_2']] },
  { id: 'equinoxe', t: 'Equinoxe', d: 'Graphisme', m: 'Exposition, 2025', x: "«\u00a0Voyage vers l'inconscient\u00a0»\u00a0: une exposition sur le sommeil à l'IUT de Laval, le 25 mai 2025. Le logo en trou de serrure, deux affiches, un livret de douze doubles pages et ses trois couvertures. Projet de groupe, dont j'ai fait tout le graphisme.",
    n: ["Les affiches", "Le logo", "Les couvertures", "Le livret"],
    s: [['equinoxe_affiches'], ['equinoxe_logo', 'equinoxe_serrure'], ['equinoxe_couvertures'], ['equinoxe_livret']] },
  { id: 'frank-ocean', t: 'Frank Ocean', d: 'Web', m: 'Webdesign, 2025', x: "Un webdesign complet autour de Frank Ocean : retranscrire l'esthétique de l'artiste dans une interface immersive, du premier écran aux transitions.",
    n: ["Le site en mouvement", "Les écrans"],
    s: [{ v: 'frank_video' }, setup(['frank_pages'], { bg: '#1e1e1e', cols: 3, cell: [332, 187], pages: [[68, 216], [498, 331], [498, 89], [867, 331], [867, 89], [1235, 89], [1235, 331], [1604, 331], [1604, 89]] })] },
  { id: 'maison-des-langues', t: 'Maison des langues', d: 'Graphisme', m: 'Réseaux sociaux, 2026', x: "La refonte des réseaux sociaux de la Maison des langues de l'université du Mans : une même famille de posts pour les cours, les horaires et les événements, et des modèles prêts à remplir.",
    n: ["Sur téléphone", "Les posts", "Les modèles à remplir"],
    s: [['mdl_telephones'], ['mdl_russe', 'mdl_francophonie', 'mdl_inscriptions'], ['mdl_horaires', 'mdl_programme', 'mdl_retour']] },
  { id: 'cinematheque', t: 'Live La Cinémathèque', d: 'Vidéo', m: 'Captation en direct, 2023', x: "La captation et la réalisation en direct de l'émission La Cinémathèque, depuis la régie multicaméra.",
    n: ["Le best-of", "Le plateau", "La régie"],
    s: [{ v: 'live_video', a: 1 }, ['live_img_1'], ['live_cover']], l: [["Voir l'émission entière", 'yt:vwkQ62LNXZo?start=28']] },
  { id: 'leb', t: 'Web doc LEB', d: 'Web', m: 'Webdocumentaire, 2024', x: "Un webdocumentaire interactif tourné dans l'atelier d'un artiste : une interface qui se parcourt comme un récit, avec mes propres images.",
    n: ["Dans l'atelier", "La vidéo"],
    s: [{ v: 'leb_video_1' }, { v: 'leb_video_2', a: 1 }] },
  { id: 'coconniere', t: "Triangle d'or de la Coconnière", d: 'Graphisme', m: 'Identité, 2024', x: "L'identité visuelle et les supports de communication d'un lieu de patrimoine à Laval, avec une direction artistique d'aujourd'hui.",
    s: [['coconniere_cover']], l: [['Visiter le site', 'http://triangledor-coconniere-laval.fr/index.html'], ['Voir la vidéo', 'yt:QeHsNN7BtP4']] },
  { id: 'tyler', t: 'Tyler, The Creator', d: 'Graphisme', m: 'Affiches, 2023', x: "Une série de posters typographiques en hommage à l'univers de Tyler, The Creator : couleurs saturées, compositions déséquilibrées et texture papier.",
    n: ["Les affiches", "Quatre albums"],
    s: [['tyler_img_1', 'tyler_img_2'], ['tyler_img_3']] },
  { id: 'ux-ui', t: "Le métier d'UX/UI designer", d: 'Vidéo', m: 'Montage, 2024', x: "Le métier d'UX/UI designer, de la recherche utilisateur au prototypage, porté par un montage rythmé et des animations.",
    s: [{ v: 'videometier_video', a: 1, bg: '#e3b332' }] },
  { id: 'affiches', t: 'Affiches statistiques', d: 'Graphisme', m: 'Data design', x: "La peine de mort aux États-Unis, les difficultés de lecture chez les jeunes Français : deux affiches pour rendre une donnée complexe lisible au premier coup d'œil.",
    s: [['affiches_img_1', 'affiches_img_2']] },
  { id: 'atelier-chiron', t: 'Atelier Chiron', d: 'Graphisme', m: 'Réseaux sociaux', x: "L'Instagram de l'Atelier Chiron, de bout en bout : une identité de publication cohérente, les vignettes, la rédaction des posts et la stratégie de contenu.",
    n: ["Les 75 ans", "Les publications"],
    s: [['atelier_cover'], ['atelier_img_1', 'atelier_img_2', 'atelier_img_3']] },
  { id: 'ile', t: 'Île', d: '3D', m: 'Modélisation, 2023', x: "Une île en 3D, sa cabane, ses sapins et son lagon : un exercice sur la lumière et sur les échelles de taille.",
    n: ["Du modèle au rendu", "La scène dans Blender"],
    s: [['ile_img_3', 'ile_img_2'], { v: 'ile_video' }] },
  { id: 'nwa', t: 'N.W.A Legacy', d: 'Web', m: 'Webdocumentaire', x: "La maquette d'un webdocumentaire sur l'histoire de N.W.A : une ambiance brute, en noir et blanc, inspirée des rues de Compton.",
    n: ["Le site en mouvement", "Les écrans"],
    s: [{ v: 'nwa_video' }, setup(['nwa_pages'], { bg: '#e0e0e0', cols: 3, cell: [314, 177], pages: [[73, 304], [421, 304], [768, 304], [1115, 304], [1115, 62], [1115, 547]] })] },
];
P.forEach(p => { p.x = p.x.replace(/ :/g, '\u00a0:'); });
const FILM = [{ title: 1 }]; P.forEach(p => { p.at = FILM.length; p.s.forEach((s, i) => FILM.push({ p, s, open: !i })); });
// la séance finit devant le même cinéma, avec le contact
const FIN = { t: 'On fait le prochain ensemble\u00a0?', d: 'Contact', x: 'Disponible en freelance\u00a0: une affiche, un site, un clip ou une captation.', l: [["M'écrire", 'mailto:diegochauvet09@gmail.com'], ['LinkedIn', 'https://linkedin.com/in/diego-chauvet']] };
FILM.push({ title: 1, fin: 1 });
const kind = p => p.m ? `${p.d}, ${p.m.charAt(0).toLowerCase() + p.m.slice(1)}` : p.d;

/* ------------------------------------------------ cotes communes avec blender/seance.py (mètres) */
const SW = 2.08, SH = 1.17, SZ = 1.72, SY = -.075, EDGE = .04, ZB1 = SZ - SH / 2 - EDGE, ZB0 = 2.375;
const CAMS = {
  land: { loc: [-.42, -4.6, 1.33], tgt: [.03, 0, 1.44], ar: 16 / 9, k: [36 / 39.5, 36 / 39.5 * 9 / 16], lens: [.13, -3.2, 1.12], crop: [.7571429, 1, .0293651, .5539683], deck: [.3214286, .4598214, .1079365, .2095238] },
  port: { loc: [-.2, -5.6, 1.35], tgt: [0, 0, 1.1], ar: 1080 / 2376, k: [36 / 34 * 1080 / 2376, 36 / 34], lens: [.26, -3.2, .86], crop: [.7694444, .9685185, .2769360, .4861111], deck: [.2277778, .437963, .4057239, .4436027] },
};
const V = { sub: (a, b) => a.map((x, i) => x - b[i]), dot: (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), nor: a => { const l = Math.hypot(...a); return a.map(x => x / l); }, cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
for (const c of Object.values(CAMS)) { c.f = V.nor(V.sub(c.tgt, c.loc)); c.r = V.nor(V.cross(c.f, [0, 0, 1])); c.u = V.cross(c.r, c.f); }
const toPlate = (c, p) => { const d = V.sub(p, c.loc), z = V.dot(d, c.f); return [V.dot(d, c.r) / z / c.k[0] + .5, V.dot(d, c.u) / z / c.k[1] + .5]; };

// le contour orange ne sert qu'à qui navigue avec la touche Tab
addEventListener('keydown', e => { if (e.key === 'Tab') root.classList.add('clavier'); }, true); addEventListener('pointerdown', () => root.classList.remove('clavier'), true);

/* ------------------------------------------------ WebGL */
const cv = $('.room'), gl = /[?&]simple\b/.test(location.search) ? null : cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) { simple(); throw new Error('WebGL 2 indisponible : version simple affichée'); }
// version de secours : les mêmes projets, en page qui défile
function simple() {
  const el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
  root.classList.add('simple'); $$('.room,.ring,.near,.vues,.bar').forEach(e => e.hidden = true);
  document.body.append(el('main', {}, el('p', { className: 'intro', textContent: 'Graphisme, photo, vidéo, web et 3D' }), ...P.map(p => el('article', { id: p.id }, el('h2', { textContent: p.t }), el('p', { className: 'meta', textContent: `${p.d}, ${p.m.charAt(0).toLowerCase() + p.m.slice(1)}` }), el('p', { textContent: p.x }),
    el('p', { className: 'links' }, ...(p.l || []).map(([t, u]) => el('a', { textContent: t, href: u.startsWith('yt:') ? `https://youtu.be/${u.slice(3)}` : u, target: '_blank', rel: 'noopener' }))),
    ...p.s.flatMap(s => s.v ? [el('video', { src: vid(s.v), controls: true, preload: 'metadata', playsInline: true })] : s.map(n => el('img', { src: img(n), loading: 'lazy', alt: p.t })))))));
  ['Graphisme', 'Web', 'Vidéo', '3D'].forEach(d => $('.list').append(el('h3', { textContent: d }), ...P.filter(p => p.d === d).map(p => el('button', { type: 'button', textContent: p.t, onclick: () => { $('#projets').close(); $('#' + p.id).scrollIntoView(); } }))));
  $$('[data-open]').forEach(b => b.onclick = () => $('#' + b.dataset.open).showModal()); $$('dialog').forEach(d => $('.close', d).onclick = () => d.close()); $('[data-act=home]').onclick = () => scrollTo(0, 0);
}
const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D L0,L1,P1,MK,RL,RP,TA,TB,DL,DP,DH,HT;
uniform vec2 res,vc,vs,K;uniform vec3 cam,F,R,U,lens;uniform vec4 crop,deck;
uniform float zb,lamps,on,time,roll,shift,speed,focus,reel,calm,arm,disc,lat,burn,old;uniform vec2 flip;
out vec4 o;
const float SW=${SW},SH=${SH},SZ=${SZ},SY=${SY},EDGE=${EDGE},ZB1=${ZB1},ZB0=${ZB0};
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 enc(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 tp(vec2 q){return vec2(q.x,1.-q.y);}
vec3 dirOf(vec2 q){vec2 n=(q-.5)*K;return F+R*n.x+U*n.y;}
vec2 plate(vec3 p){vec3 d=p-cam;float z=dot(d,F);return vec2(dot(d,R),dot(d,U))/z/K+.5;}
// la pellicule : image en cours, barre noire, image suivante
// la pellicule brûle : tout vire à l'orange, une croûte noire bouillonne, puis le trou laisse passer la lampe, et l'image suivante derrière
vec3 burnt(vec2 uv,float lod){
 vec2 k=clamp(uv,0.,1.),m=mix(k,1.-k,flip);if(lod>6.)m=mix(vec2(.5),m,.22);vec4 f=textureLod(HT,m,0.);bool fine=lod<3.;float w=.004+.03*max(lod-1.5,0.),n=0.,l=0.;
 if(fine){n=n3(vec3(m*vec2(70.,40.),3.))-.5;l=n3(vec3(m*vec2(190.,107.),7.))-.5;}
 float h=burn*1.85-.36,c=h-f.r+n*.022+l*.012,o=h-.25-f.g+n*.012+l*.008;
 vec2 g=clamp(k+(f.ba-.5)*.09*smoothstep(-.3,.05,c),0.,1.);vec3 a=textureLod(TA,vec2(g.x,1.-g.y),lod).rgb,b=textureLod(TB,vec2(k.x,1.-k.y),lod).rgb;
 float am=clamp(smoothstep(0.,.3,burn)*.5+smoothstep(-.42,-.03,c)*.62,0.,1.),y=dot(a,vec3(.3,.59,.11));
 a=mix(a,(y*.78+.24)*vec3(1.16,.56,.06),am);a*=1.-.55*smoothstep(-.075,-.01,c);a+=vec3(.95,.5,.08)*.34*exp(-pow((c+.06)/.03,2.));
 float lump=smoothstep(.0,.5,n+l*.7+.12);vec3 coal=mix(vec3(.05,.021,.012),vec3(.36,.15,.045),lump*(.26+.74*smoothstep(.13,.0,c)));coal+=vec3(.8,.34,.06)*exp(-pow((c-.002)/.009,2.))*.38;
 a=mix(a,coal,smoothstep(-w,w,c));
 vec3 lamp=mix(vec3(1.,.97,.88),b,smoothstep(.0,.36,o));lamp=mix(vec3(.9,.5,.16),lamp,smoothstep(0.,.018+w,o));
 return mix(a,lamp,smoothstep(-w,w,o));}
vec3 film(vec2 uv,float lod){
 if(burn>.0005)return burnt(uv,lod);
 float gap=.07,v=(lat>.5?1.-uv.x:uv.y)-shift*(1.+gap);bool nx=v<-gap*.5;if(nx)v+=1.+gap;
 float a=smoothstep(-.004,.004,v)*smoothstep(-.004,.004,1.-v);float k=1.-clamp(v,0.,1.);vec2 q=lat>.5?vec2(k,1.-uv.y):vec2(uv.x,k);
 return (nx?textureLod(TB,q,lod):textureLod(TA,q,lod)).rgb*a;}
vec3 reelD(sampler2D T,vec2 q){
 vec2 c=(q-crop.xz)/(crop.yw-crop.xz);if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)return vec3(0);
 float i=mod(reel,10.),a=floor(i),b=mod(a+1.,10.);vec2 e=vec2(.004,.004);c=clamp(c,e,1.-e);vec2 g=vec2(c.x,1.-c.y);
 #define CELL(n) texture(T,(g+vec2(mod(n,5.),floor(n/5.)))/vec2(5.,2.)).rgb
 float w=min(min(c.x,1.-c.x),min(c.y,1.-c.y));return (mix(CELL(a),CELL(b),fract(i))-CELL(0.))*smoothstep(0.,.04,w);}
// la platine : le bras (images 1 à 9) et le disque (9 à 20) bougent chacun à leur rythme par-dessus l'image fixe
vec3 deckD(sampler2D T,vec2 q){
 vec2 c=(q-deck.xz)/(deck.yw-deck.xz);if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)return vec3(0);
 vec2 e=vec2(.004,.008),g=clamp(c,e,1.-e);g.y=1.-g.y;
 #define DK(n) texture(T,(g+vec2(mod(n,7.),floor((n)/7.+.001)))/vec2(7.,3.)).rgb
 float a=1.+arm*8.,b=min(floor(a),8.),i=mod(disc,12.),j=floor(i),w=min(min(c.x,1.-c.x),min(c.y,1.-c.y)*.5);
 return (mix(DK(b),DK(b+1.),a-b)-DK(0.)+mix(DK(9.+j),DK(9.+mod(j+1.,12.)),i-j)-DK(9.))*smoothstep(0.,.014,w);}
void main(){
 vec2 s=gl_FragCoord.xy/res,q=vc+(s-.5)*vs;vec3 d=dirOf(q);vec3 w=cam+d*((SY-cam.y)/d.y);float x=w.x,z=w.z;
 float off=zb-ZB1,down=1.-clamp(off/(ZB0-ZB1),0.,1.);
 vec3 mk=texture(MK,tp(q)).rgb;
 /* --- pièce sous les lampes, l'écran à sa hauteur du moment --- */
 vec3 a0=texture(L0,tp(q)).rgb,a1=texture(L1,tp(q)).rgb;
 const float HB=2.386;                                             // bord bas du carter : la toile, la barre et l'anneau passent derrière
 if(down>.001&&down<.999&&z<HB){                                   // la barre et l'anneau d'origine sont effacés du fond : on prend le mur juste en dessous
  float ax=abs(x),rg=(1.-smoothstep(.06,.075,ax))*smoothstep(2.185,2.2,z),br=smoothstep(2.33,2.345,z)*(1.-smoothstep(SW*.5+EDGE+.07,SW*.5+EDGE+.09,ax));
  a0=mix(a0,texture(L0,tp(plate(vec3(x,SY,z-.06)))).rgb,br);a0=mix(a0,texture(L0,tp(plate(vec3(x,SY,z-.18)))).rgb,rg);}
 float m=mix(down,smoothstep(zb-.22,zb+.1,z),smoothstep(ZB1-.36,ZB1-.2,z));   // au-dessus de ZB1-.2, le mur vient de l'image écran relevé : l'anneau d'arrivée n'y figure pas
 vec3 c=mix(a0,a1,down>.999?1.:down<.001?0.:m);
 if(down>.001&&down<.999){
  // toile déroulée
  float pz=fwidth(z);vec3 fb=a1;float top=SZ+SH*.5;if(z>top-.012&&z<top+off)fb=texture(L1,tp(plate(vec3(x,SY,top-.02)))).rgb;
  c=mix(a0,c,smoothstep(.0,.02,down));
  float inX=smoothstep(-pz,pz,SW*.5+EDGE-abs(x)),A=inX*smoothstep(-pz,pz,z-zb-EDGE)*(1.-smoothstep(-pz,pz,z-HB))*(1.-mk.r);
  // la barre, l'anneau et le bord noir glissent avec la toile (au repos le carter cache ce bord : il vient de l'image écran baissé)
  c=mix(c,a0,step(zb-.2,z)*step(z,min(zb+EDGE,HB))*step(abs(x),SW*.5+EDGE+.06)*(1.-mk.r));
  c*=1.-.35*inX*smoothstep(zb-.16,zb-.02,z)*step(z,zb)*smoothstep(0.,.12,down);
  c=mix(c,fb,A);
  float zz=z-off;if(zz<ZB1+EDGE&&zz>ZB1-.2&&abs(x)<SW*.5+EDGE+.06){vec2 q1=plate(vec3(x,SY,zz)),q0=plate(vec3(x,SY,zz+ZB0-ZB1));vec3 k=texture(MK,tp(q1)).rgb;
   c=mix(c,mix(texture(L0,tp(q0)).rgb,texture(L1,tp(q1)).rgb,max(smoothstep(0.,.5,down),step(ZB1,zz))),clamp(k.g+k.b,0.,1.)*(1.-smoothstep(-pz,pz,z-HB)));}
 }
 c+=reelD(RL,q)+mix(deckD(DH,q),deckD(DL,q),down);
 vec3 col=lin(max(c,0.))*lamps*pow(vec3(1.,.84,.66),vec3(1.-lamps));
 /* --- projecteur --- */
 if(on>.001){
  float ft=floor(time*18.);vec2 weave=calm>.5?vec2(0):(vec2(h(vec2(ft,1.)),h(vec2(ft,7.)))-.5)*vec2(.0007,.0012);
  vec2 uv=vec2(x/SW+.5,(z-SZ)/SH+.5),pw=fwidth(uv);
  vec2 rq=abs(uv-.5)*vec2(SW,SH)-vec2(SW,SH)*.5+.045;float rp=pw.x*SW,rd=length(max(rq,0.))+min(max(rq.x,rq.y),0.)-.045;   // la fenêtre du projecteur : coins arrondis, bord un peu flou
  float inside=(1.-smoothstep(-max(rp,.0035),rp,rd))*(1.-mk.r);
  vec2 far=max(-uv,uv-1.);float near=step(max(far.x*SW,far.y*SH),.02);
  // rebond : chaque coin de la pièce prend la couleur du côté de l'image le plus proche
  vec3 p=lin(max(texture(P1,tp(q)).rgb+reelD(RP,q)+deckD(DP,q),0.))/6.*4.;
  vec2 bu=clamp(uv,.16,.84);vec3 near3=film(bu,8.),avg=(film(vec2(.25,.5),9.)+film(vec2(.75,.5),9.))*.5;
  vec3 bounce=lin(mix(avg,near3,.65));bounce=mix(bounce,vec3(.5,.42,.34),mk.r*.75);
  col+=p*bounce*on*1.7*(1.-near*(1.-mk.r));
  // image sur la toile
  vec3 im=vec3(0);float ll=max(0.,log2(max(pw.x*1600.,pw.y*900.)))+focus;vec2 cc=(uv-.5);
  if(inside>.001){
   vec2 ca=cc*dot(cc,cc)*(.0016+focus*.0022);
   if(abs(speed)>.002){for(int i=0;i<7;i++){vec2 g=uv+weave+(lat>.5?vec2(-1,0):vec2(0,1))*(float(i)/6.-.5)*speed;im+=lin(film(g,ll));}im/=7.;}
   else im=vec3(lin(film(uv+weave+ca,ll)).r,lin(film(uv+weave,ll)).g,lin(film(uv+weave-ca,ll)).b);
   im+=.055*lin(film(clamp(uv,.02,.98),ll+5.));                       // halo de l'objectif
   float weft=.985+.03*n3(vec3(uv*vec2(900.,500.),1.));              // trame de la toile
   float fall=1.-.34*dot(cc*vec2(1.05,.95),cc*vec2(1.05,.95))*2.;
   // poussières et rayures, neuves à chaque image de la pellicule
   if(calm<.5){for(int i=0;i<5;i++){float fi=float(i),r=h(vec2(ft+fi*13.,fi+2.));if(r>old*.55)continue;vec2 p0=vec2(h(vec2(ft,fi+31.)),h(vec2(ft,fi+47.))),dq=(uv-p0)*vec2(16.,9.);float an=h(vec2(ft,fi+9.))*6.3;dq=mat2(cos(an),-sin(an),sin(an),cos(an))*dq;
     dq.y+=sin(dq.x*9.+an)*.05;float sz=.02+.05*h(vec2(ft,fi+71.)),dk=1.-smoothstep(sz*.6,sz,length(dq*vec2(i==0?.16:.8,1.)));im=mix(im,i==3?vec3(1.,.9,.7):im*.12,dk*.8);}
    for(int i=0;i<2;i++){float fi=float(i),sg=floor(time*(1.3+fi)),sx=h(vec2(sg,fi+5.))+sin(time*2.+fi)*.0012,on1=step(h(vec2(sg,fi+19.)),old*.8);im*=1.-on1*.34*(1.-smoothstep(.0003,.0011,abs(uv.x-sx)))*(.5+.5*h(vec2(ft,fi+90.)));}}
   im=(im*.93+.004)*fall*weft*vec3(1.,.985,.955);
  }
  col=mix(col,col*.1,inside*on);col+=im*inside*on;
  // débord de lumière autour du cadre
  float dist=length(max(far*vec2(SW,SH),0.));col+=lin(film(clamp(uv,.06,.94),7.))*exp(-dist*9.)*.028*on*(1.-inside)*(1.-mk.r);
  /* --- faisceau dans la fumée --- */
  float L=SY-lens.y,j=h(gl_FragCoord.xy+fract(time)*61.);vec3 fog=vec3(0);const int N=28;
  for(int i=0;i<N;i++){float f=(float(i)+j)/float(N);f=f*f*.97+.03;float y=lens.y+f*L;vec3 X=cam+d*((y-cam.y)/d.y);
   vec2 b=vec2((lens.x+(X.x-lens.x)/f)/SW+.5,(lens.z+(X.z-lens.z)/f-SZ)/SH+.5);
   vec2 g=smoothstep(-.015,.015,b)*smoothstep(-.015,.015,1.-b);float k=g.x*g.y;if(k<.002)continue;
   float sm=.35+1.3*n3(X*vec3(3.2,2.2,4.2)+vec3(time*.05,time*.03,-time*.07))*n3(X*vec3(9.,5.,11.)-vec3(0,time*.06,time*.04));
   fog+=lin(film(clamp(b,.02,.98),5.))*k*sm/(f*f+.035)*2.*sqrt((f-.03)/.97+.0005)/float(N);}
  // poussières qui traversent la lumière
  for(int i=0;i<4;i++){float f=.1+.17*float(i),y=lens.y+f*L;vec3 X=cam+d*((y-cam.y)/d.y);vec2 b=vec2((lens.x+(X.x-lens.x)/f)/SW+.5,(lens.z+(X.z-lens.z)/f-SZ)/SH+.5);
   if(b.x<0.||b.y<0.||b.x>1.||b.y>1.)continue;vec2 g=X.xz*(26.-float(i)*3.)+vec2(sin(time*.13+float(i)*2.),time*.10+float(i)*17.);vec2 id=floor(g);float r=h(id+float(i)*9.);
   if(r>.72){vec2 pt=vec2(h(id+3.1),h(id+7.7))*.6+.2;float dd=length(fract(g)-pt);fog+=lin(film(b,5.))*smoothstep(.06+.05*r,.0,dd)*(.5+.5*sin(time*(.8+r)+r*40.))*.5;}}
  col+=fog*on*.085*(1.-mk.r)*mix(1.,.3,inside);
  vec2 lp=(q-plate(lens))*vec2(K.x/K.y,1.);float ld=length(lp);col+=vec3(1.,.86,.66)*on*(1.-mk.r)*(.10*exp(-ld*ld*2600.)+.022*exp(-ld*34.));
 }
 col=mix(col,1.-exp(-col*1.15),.3);
 vec2 v=s-.5;col*=1.-.42*dot(v,v);
 vec3 r=enc(col);r+=(h(gl_FragCoord.xy+fract(time*1.7)*97.)-.5)*(.028-.012*dot(r,vec3(.33)));
 o=vec4(r,1);}`;
const U = {}, tex = {}; let prog;
function initGL() {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
  for (let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(prog, i); U[a.name] = gl.getUniformLocation(prog, a.name); }
  ['L0', 'L1', 'P1', 'MK', 'RL', 'RP', 'TA', 'TB', 'DL', 'DP', 'DH', 'HT'].forEach((n, i) => {
    const t = tex[n] = { t: gl.createTexture(), i, mip: n[0] === 'T' }; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, t.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(U[n], i);
  });
}
// la carte de la brûlure : où la croûte noire, puis le trou, arrivent en premier (r, g), et comment l'image gondole (b, a)
function heat() {
  const w = 480, h = 270, d = new Float32Array(w * h * 4), R = new Float32Array(4096).map((_, i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); });
  const at = (x, y) => R[(x * 57 + y * 113 & 4095)], noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  const fbm = (x, y, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s; };
  const cell = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let m = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const u = i + a + at(i + a + 200, j + b + 50) - x, v = j + b + at(i + a + 90, j + b + 300) - y; m = Math.min(m, u * u + v * v); } return Math.sqrt(m); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i / w * 16 / 9, y = j / h, k = (j * w + i) * 4, n = fbm(x * 2.2 + 3, y * 2.2, 4) - .47, r1 = Math.hypot(x - .62, (y - .56) * 1.25), r2 = Math.hypot(x - 1.28, (y - .3) * 1.2) + .2, r = Math.min(r1, r2) - .05 * Math.exp(-Math.abs(r1 - r2) * 8);
    d[k] = Math.max(0, r * .66 + n * .34 + cell(x * 15, y * 15) * .05 + cell(x * 34 + 7, y * 34) * .018 - .02);
    d[k + 1] = Math.max(0, r * .68 + n * .16 + (fbm(x * 4 + 40, y * 4, 3) - .44) * .26 + Math.abs(noise(x * 6 + 80, y * 6) - .5) * .07);
    d[k + 2] = fbm(x * 5 + 60, y * 5, 3) * 1.14; d[k + 3] = fbm(x * 5, y * 5 + 70, 3) * 1.14;
  }
  gl.activeTexture(gl.TEXTURE0 + tex.HT.i); gl.bindTexture(gl.TEXTURE_2D, tex.HT.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, d);
}
const up = (n, src) => { const t = tex[n]; gl.activeTexture(gl.TEXTURE0 + t.i); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (t.mip) gl.generateMipmap(gl.TEXTURE_2D); };
const swapT = () => { [tex.TA, tex.TB] = [tex.TB, tex.TA]; gl.uniform1i(U.TA, tex.TA.i); gl.uniform1i(U.TB, tex.TB.i); };
const cache = new Map(), fetchImg = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
// une image qui rate est redemandée une fois ; en cas d'échec elle n'est pas retenue, on réessaiera au prochain passage
const load = src => { if (!cache.has(src)) { const q = fetchImg(src).catch(() => new Promise(r => setTimeout(r, 400)).then(() => fetchImg(src))); q.catch(() => cache.delete(src)); cache.set(src, q); } return cache.get(src); };

/* ------------------------------------------------ état */
const S = { zb: ZB0, lamps: 1, on: 0, shift: 0, lat: 0, speed: 0, focus: 0, reel: 0, reelV: 0, near: 0, side: 0, more: 0, arm: 0, disc: 0, discV: 0, card: 0, burn: 0, old: .3 };
let C = CAMS.land, which = '', cur = 0, busy = false, queued = null, up_ = true, video = null, sound = true, mode = 'up';
const E = { out: t => 1 - (1 - t) ** 3, io: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, lin: t => t, in: t => t * t };
const anims = new Map();
const tween = (k, to, ms, ease = E.io) => new Promise(ok => { anims.get(k)?.ok(); const from = S[k]; if (calm) ms = Math.min(ms, 150); anims.set(k, { from, to, ms, ease, t0: performance.now(), ok }); });
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 80) : ms));

/* ------------------------------------------------ cadrage */
const view = { c: [.5, .5], s: [1, 1] }; let panel = 0, cadre = [[0, 1], [0, 1]];   // cadre : montée de la pièce (px) et rapprochement, description repliée puis dépliée
async function plates(w) {
  which = w; C = CAMS[w];
  const im = await Promise.all(['L0', 'L1', 'P1', 'MASK', 'RL', 'RP', 'TL', 'TP', 'TH'].map(k => load(`media/seance/${w}_${k}.webp`))); if (which !== w) return;
  ['L0', 'L1', 'P1', 'MK', 'RL', 'RP', 'DL', 'DP', 'DH'].forEach((n, i) => up(n, im[i]));
  gl.uniform3fv(U.cam, C.loc); gl.uniform3fv(U.F, C.f); gl.uniform3fv(U.R, C.r); gl.uniform3fv(U.U, C.u); gl.uniform2fv(U.K, C.k); gl.uniform3fv(U.lens, C.lens); gl.uniform4fv(U.crop, C.crop); gl.uniform4fv(U.deck, C.deck);
}
const full = () => Math.min(devicePixelRatio || 1, 2, 2880 / innerWidth); let scale = full(), ratio = 1;
function resize() {
  const w = innerWidth, h = innerHeight, p = w / h < 1.1 ? 'port' : 'land'; scale = full() * ratio;
  cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); gl.viewport(0, 0, cv.width, cv.height);
  if (p !== which) { const ok = plates(p); layout(); return ok; } layout();
}
const above = () => (chezMoi ? 46 : 96) + ($('.disque p').textContent ? 28 : 0);   // de près, la rangée passe au-dessus du lecteur
function frame() {
  const v = innerWidth / innerHeight, a = C.ar, wide = v > a, [lift, zoom] = [0, 1].map(i => cadre[0][i] + (cadre[1][i] - cadre[0][i]) * S.more);
  const s0 = (wide ? [1, a / v] : [v / a, 1]).map(x => x * zoom);
  const A = toPlate(C, [-SW / 2, SY, SZ - SH / 2]), B = toPlate(C, [SW / 2, SY, SZ + SH / 2]), mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], sz = [B[0] - A[0], B[1] - A[1]];
  const cl = (c, s) => Math.max(s / 2, Math.min(1 - s / 2, c));
  const c0 = [cl(C === CAMS.land ? .5 + (mid[0] - .5) * .6 : .5, s0[0]), cl(C === CAMS.land ? mid[1] - .02 : mid[1] - .04 - lift / innerHeight * s0[1], s0[1])];
  // de près : l'écran occupe presque toute la fenêtre, au-dessus des boutons
  const low = Math.min(.875, 1 - (70 + above() * S.card) / innerHeight), k = Math.max(sz[0] / s0[0] / .94, sz[1] / s0[1] / (low - .055)), s1 = [s0[0] * k, s0[1] * k], n = S.near;
  const g = k < 1 ? k ** n : 1, e = k < 1 ? (1 - g) / (1 - k) : 0; view.s = [s0[0] * g, s0[1] * g]; const aim = [mid[0], mid[1] - s1[1] * (.5 - (low + .055) / 2)]; view.c = [0, 1].map(i => c0[i] + (aim[i] - c0[i]) * e);
  // liste ouverte : la caméra se décale pour laisser l'écran entier à côté du panneau
  if (S.side > 0) view.c[0] += (mid[0] - ((innerWidth - panel) / 2 / innerWidth - .5) * view.s[0] - view.c[0]) * S.side;
}
const toPx = p => { const q = toPlate(C, p); return [((q[0] - view.c[0]) / view.s[0] + .5) * innerWidth, (.5 - (q[1] - view.c[1]) / view.s[1]) * innerHeight]; };
const ring = $('.ring'), near = $('.near'), zoom = $('.zoom'), deck = $('.platine'), card = $('.disque'), vues = $('.vues'); let zoomW = 0, zoomY = 0, ctlX = 0, pad = 0;
function place() {
  const r = toPx([0, SY, S.zb - .125]), mix = (p, q) => p + (q - p) * S.near; ring.style.transform = `translate(${r[0]}px,${r[1]}px)`;
  const a = toPx([-SW / 2, SY, SZ + SH / 2]), b = toPx([SW / 2, SY, SZ - SH / 2]); near.style.cssText = `left:${a[0]}px;top:${a[1]}px;width:${b[0] - a[0]}px;height:${b[1] - a[1]}px`;
  const [dx, dX, dy, dY] = C.deck, px = (x, y) => [((x - view.c[0]) / view.s[0] + .5) * innerWidth, (.5 - (y - view.c[1]) / view.s[1]) * innerHeight], d0 = px(dx, dY), d1 = px(dX, dy);
  deck.style.cssText = `left:${d0[0]}px;top:${Math.min(d0[1], (d0[1] + d1[1]) / 2 - 24)}px;width:${d1[0] - d0[0]}px;height:${Math.max(48, d1[1] - d0[1])}px`;
  // sous l'écran, la rangée des images du projet, puis « Voir en grand » ; de près, la rangée se pose en bas de la fenêtre. Sur téléphone, elle passe sous l'anneau et « Voir en grand » est dans la barre
  const port = C === CAMS.port, x0 = port ? 16 : mix(a[0], pad), x1 = port ? innerWidth - 16 : mix(b[0], ctlX - 28), y = port ? toPx([0, SY, ZB1 - .165])[1] : mix(Math.min(toPx([0, SY, SZ - SH / 2 - .045])[1], zoomY), zoomY - above() * S.card);
  vues.style.cssText = `transform:translate(${x0}px,${y}px);width:${x1 - x0 - (port ? 0 : zoomW + 16)}px;--demi:${(b[0] - a[0]) / 2 - 34}px`; zoom.style.transform = port ? '' : `translate(${x1 - zoomW}px,${y}px)`;
}

const disque = { on: false, api: null, i: 0, playing: false, hush: false, t: 0, late: 0 };
// le texte ne passe jamais devant l'écran : on mesure la fiche la plus longue, puis l'écran remonte (téléphone) ou la fiche se range à sa gauche (fenêtre basse) ; à défaut, la description s'efface
function layout() {
  const port = C === CAMS.port; cadre = [[0, 1], [0, 1]]; { const { near: n, side } = S; S.near = S.side = 0; frame(); S.near = n; S.side = side; root.classList.toggle('deck-low', !port && (C.deck[2] + C.deck[3]) / 2 < view.c[1] - view.s[1] / 2 + .02); }   // fenêtre basse : la platine sort du cadre, un bouton la remplace
  const lying = !port && innerHeight < 480; root.classList.toggle('no-deck', lying); if (lying && disque.on) return stopDisc();   // téléphone couché : pas la place pour le lecteur
  const bar = $('.bar'), ctl = $('.ctl').getBoundingClientRect(), probe = $('.now').cloneNode(true); probe.classList.add('probe'); probe.removeAttribute('aria-live'); probe.setAttribute('aria-hidden', 'true'); bar.append(probe);
  zoomW = zoom.offsetWidth; zoomY = ctl.bottom - zoom.offsetHeight; ctlX = ctl.left; pad = probe.offsetLeft; { const c = $('.ctl'), b = $('[data-act=sound]'); root.style.setProperty('--vide', `${c.offsetLeft + c.offsetWidth - b.offsetLeft - b.offsetWidth}px`); }   // écran levé : pas de projet suivant, le son prend sa place
  const tall = open => Math.max(...[...P, FIN].map(p => { $('h2', probe).textContent = p.t; $('.meta', probe).textContent = kind(p); describe(p, open, $('.desc', probe)); $('.links', probe).replaceChildren(...(p.l || []).map(l => l[0]).map(t => { const e = document.createElement('a'); e.textContent = t; return e; })); return probe.offsetHeight; }));
  const rest = open => { const { near: n, side } = S; S.near = S.side = 0; frame(); const a = toPx([-SW / 2, SY, SZ + SH / 2 + .13]), b = toPx([SW / 2, SY, SZ - SH / 2 - .03]); S.near = n; S.side = side; frame(); return { left: a[0], top: a[1], bottom: open ? b[1] : toPx([0, SY, port ? ZB1 - .165 : SZ - SH / 2 - .045])[1] + 44 }; };
  root.classList.remove('gutter', 'tight');
  if (port) {
    const h0 = $('.top h1').getBoundingClientRect().bottom + 10, h = h0 + (!disque.on ? 0 : chezMoi ? 36 : 92); card.style.cssText = chezMoi ? `left:16px;right:16px;top:${h0 - 8}px` : `left:16px;width:${Math.min(320, innerWidth - 32)}px;top:${h0}px`;
    const best = [false, true].map(open => {               // la caméra se rapproche un peu si la pièce ne peut plus monter ; on garde le cadrage qui laisse le plus de place
      const free = ctl.top - 10 - 14, need = tall(open); let top = 0, c = [0, 1];
      for (let z = 1; z > .85; z -= .02) { cadre = [[0, z], [0, z]]; const a = rest(open), l = Math.max(0, Math.min(a.bottom - free + need, a.top - h)); cadre = [[l, z], [l, z]]; const left = free - rest(open).bottom; if (left > top + 1) { top = left; c = [l, z]; } if (left >= need - 1) break; }
      room = open ? top : 0; return c;
    });
    cadre = best;
  } else {
    cadre = [[0, 1], [0, 1]]; const a = rest(), over = () => a.bottom + 14 - (ctl.bottom - tall(true)); let o = over();
    if (o > 0) { const g = a.left - probe.offsetLeft - 22; root.style.setProperty('--gutter', `${g}px`); if (g >= 230) { root.classList.add('gutter'); if (tall(true) < innerHeight - 100) o = 0; } }
    if (o > 0) { root.classList.remove('gutter'); root.classList.add('tight'); }
  }
  if (!port) {                                            // le lecteur se range sous la platine, entre la fiche et les boutons
    frame(); const l = Math.max(((C.deck[0] - view.c[0]) / view.s[0] + .5) * innerWidth, probe.getBoundingClientRect().right + 20), w = Math.min(chezMoi ? 430 : 300, ctl.left - 20 - l); card.style.cssText = `left:${Math.min(l, ctl.left - 20 - Math.max(w, 250))}px;width:${Math.max(w, 250)}px;bottom:${chezMoi ? innerHeight - ctl.bottom : 12}px`;
  }
  probe.remove(); frame(); place(); describe(told);
}

// la description : entière sur ordinateur, deux lignes et « Voir plus » sur téléphone
let more = false, told = null, room = 0;
function describe(p, open = more, el = $('.now .desc')) {
  const t = p ? p.x : 'Affiches, sites, vidéos et 3D. Glisse vers le haut pour passer d\'un projet à l\'autre.'; el.classList.remove('open', 'long'); el.style.maxHeight = ''; el.textContent = t; if (C !== CAMS.port || !p) return;
  const two = parseFloat(getComputedStyle(el).lineHeight) * 2.5, fits = () => el.offsetHeight <= two; if (fits()) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'more'; b.textContent = open ? 'Voir moins' : 'Voir plus'; b.setAttribute('aria-expanded', open); b.onclick = unfold;
  if (open) {
    el.classList.add('open'); el.append(' ', b); if (el.closest('.probe')) return; const line = two / 2.5, over = el.closest('.now').offsetHeight - room;
    if (over > 1) { el.classList.add('long'); el.style.maxHeight = `${Math.max(2, Math.floor((el.offsetHeight - 12 - over) / line)) * line + 12}px`; }   // très petit téléphone : la suite défile
    return;
  }
  const w = t.split(' '); let lo = 1, hi = w.length; const cut = n => el.replaceChildren(w.slice(0, n).join(' ').replace(/[\s.,;:«]+$/, '') + '… ', b);
  while (lo < hi) { const m = (lo + hi + 1) >> 1; cut(m); if (fits()) lo = m; else hi = m - 1; } cut(lo);
}
function unfold() {
  const el = $('.now .desc'), h0 = el.offsetHeight, ms = calm ? 1 : 420; more = !more; root.classList.toggle('deplie', more); describe(told); el.scrollTop = 0; $('.more', el)?.focus({ preventScroll: true }); tween('more', more ? 1 : 0, ms);
  el.animate([{ height: `${h0}px`, overflow: 'hidden' }, { height: `${el.offsetHeight}px`, overflow: 'hidden' }], { duration: ms, easing: 'cubic-bezier(.65,0,.35,1)' });
}

/* ------------------------------------------------ les vues projetées */
const W = 1600, H = 900, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const pageA = mk(), gA = pageA.getContext('2d'); const font = (w, s) => `${w} ${s}px "Schibsted Grotesk"`;
function lines(g, txt, max) { const out = []; let l = ''; for (const w of txt.split(' ')) { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > max && l) { out.push(l); l = w; } else l = t; } out.push(l); return out; }
// l'ouverture : une amorce en noir et blanc compte 3, 2, 1, la pellicule brûle, et le titre en relief apparaît derrière : ciel de jour au début, coucher de soleil à la fin (outils/titres/relief)
FILM[0].cards = [{ n: 3 }, { n: 2 }, { n: 1 }, { carton: 1, u: 'media/accueil/ciel.jpg' }]; FILM.at(-1).cards = [{ carton: 1, u: 'media/accueil/soir.jpg' }];
const COUNT = .56, flip = [0, 0]; let act = 0;
// un chiffre d'amorce : deux cercles, une croix, une aiguille qui balaie le cadran
const CHIFFRE = { 1: g => { g.moveTo(-70, -150); g.lineTo(14, -212); g.lineTo(14, 212); }, 2: g => { g.arc(0, -98, 118, Math.PI * 1.02, Math.PI * .22); g.lineTo(-124, 192); g.lineTo(130, 192); }, 3: g => { g.arc(-4, -106, 106, Math.PI * 1.08, Math.PI * .5); g.moveTo(-34, 0); g.arc(-4, 106, 112, -Math.PI * .5, Math.PI * .94); } };
function leader(g, f, t) {
  const x = W / 2, y = H / 2, k = Math.min(1, Math.floor(Math.max(0, t) / COUNT * 12) / 12), a = k * Math.PI * 2 - Math.PI / 2, r = g.createRadialGradient(x, y, 120, x, y, 960);
  r.addColorStop(0, '#f4f4f2'); r.addColorStop(.55, '#cfcfcd'); r.addColorStop(1, '#6f6f6e'); g.fillStyle = r; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = .46; g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 1100, -Math.PI / 2, a); g.fill(); g.restore();
  g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 1100, y + Math.sin(a) * 1100); g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 13; for (const q of [338, 392]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); }
  g.save(); g.translate(x, y); g.strokeStyle = '#0b0b0b'; g.lineWidth = 66; g.lineJoin = 'miter'; g.beginPath(); CHIFFRE[f.n](g); g.stroke(); g.restore();
}
const stage = f => { if (f.title) f.now = f.vu || calm ? f.cards.at(-1) : f.cards[0]; };
const douse = () => { anims.delete('burn'); if (S.burn > .5) swapT(); S.burn = 0; };
// la pellicule s'arrête devant la lampe, chauffe, brûle
async function burn(ms) {
  flip[0] = +(Math.random() > .5); flip[1] = +(Math.random() > .5); tween('reelV', 0, 160, E.out); tween('focus', 1.1, ms * .35).then(() => tween('focus', 0, ms * .4));
  await tween('burn', 1, ms, t => .16 * Math.min(1, t / .3) + .84 * Math.max(0, (t - .22) / .78) ** 1.35); tween('reelV', 1, 500); douse();
}
const rush = () => { const a = anims.get('burn'); if (!a || a.fast) return; const n = performance.now(), t = Math.min(1, (n - a.t0) / a.ms); a.fast = 1; a.ms *= .35; a.t0 = n - t * a.ms; };   // on a déjà demandé la suite : la brûlure s'accélère
async function seance(f) {
  const me = ++act, L = f.cards, last = L.at(-1); tween('old', f.now === last ? .5 : 1, 200); if (f.now === last) { f.vu = 1; return; }
  const ready = prep(last).then(() => 1, () => 0);
  for (let i = 1; i < L.length; i++) {
    await wait(COUNT * 1000); if (me !== act) return; if (L[i].n) { f.now = L[i]; born = performance.now(); drawn = -1; continue; }
    await ready; if (me !== act) return; busy = 'brule'; draw(gA, last, 0); up('TB', pageA); tween('old', .5, 1400); await burn(1700); if (me !== act) return; f.now = last; f.vu = 1; drawn = 9; busy = false; flush();
  }
}
const fit = (iw, ih, cover, pad = 0) => { const k = Math[cover ? 'max' : 'min']((W - pad) / iw, (H - pad) / ih); return [iw * k, ih * k]; };
// charge ce qu'il faut pour dessiner une vue : ses images, ou la première image de sa vidéo
const prep = async f => { if (f.title) await prep(f.cards.at(-1)).catch(() => {}); else if (!f.n && !f.im) [f.im] = await Promise.all([Promise.all((f.u ? [f.u] : f.s.v ? [`media/apercu/debut/${f.s.v}.jpg`] : f.s.map(img)).map(load)), f.open && !f.p.im && load(`media/titres/${f.p.id}.webp`).then(m => { f.p.im = m; }, () => {})]); return f; };
function board(f) {                                    // où se posent les images quand la caméra est au repos
  if (f.at) return f.at; const im = f.im, gap = 34, ar = im.map(i => i.naturalWidth / i.naturalHeight), sum = ar.reduce((a, b) => a + b);
  if (f.s.pages) { const { cols, cell: [cw, ch], pages } = f.s, rows = Math.ceil(pages.length / cols), g = 26, w = Math.min((W - g * (cols + 1)) / cols, (H - g * (rows + 1)) / rows * cw / ch), h = w * ch / cw, x0 = (W - cols * w - (cols - 1) * g) / 2, y0 = (H - rows * h - (rows - 1) * g) / 2;
    return f.at = pages.map(([x, y], i) => [x, y, cw, ch, x0 + i % cols * (w + g), y0 + Math.floor(i / cols) * (h + g), w, h]); }
  if (im.length === 1 && Math.abs(ar[0] / (16 / 9) - 1) < .08) { const [w, h] = fit(ar[0], 1, true); return f.at = [[(W - w) / 2, (H - h) / 2, w, h]]; }   // seule une image déjà au format de l'écran le remplit
  if (f.s.right) return f.at = [[W - H * ar[0], 0, H * ar[0], H]];
  const h = Math.min(H - 56, (W - 56 - gap * (im.length - 1)) / sum); let x = (W - h * sum - gap * (im.length - 1)) / 2; return f.at = ar.map(a => { const r = [x, (H - h) / 2, h * a, h]; x += h * a + gap; return r; });
}
// chaque projet s'ouvre de la même façon : son titre en relief (outils/titres/relief/titres.py) sur l'image encore sombre, puis la lumière monte
const TITLE = .65, FADE = .35, soft = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const span = f => f.intro ? TITLE + FADE + .1 : 0;
function opening(g, p, a) {
  g.globalAlpha = a; g.fillStyle = 'rgba(12,6,3,.8)'; g.fillRect(0, 0, W, H); const m = p.im;
  if (m) g.drawImage(m, (W - m.naturalWidth) / 2, (H - m.naturalHeight) / 2);
  else { g.fillStyle = '#ffdc92'; let s = 200, l; do { s -= 6; g.font = font(800, s); l = lines(g, p.t, W - 170); } while (s > 90 && (l.length > 2 || l.some(x => g.measureText(x).width > W - 170))); l.forEach((x, i) => g.fillText(x, 80, H - 96 - (l.length - 1 - i) * s * .96)); }   // si le titre ne se charge pas
  g.globalAlpha = 1;
}
const secours = g => { g.fillStyle = '#eee'; g.font = font(800, 200); g.letterSpacing = '-9px'; g.fillText('Diego Chauvet', 80, 500); g.letterSpacing = '0px'; };   // si le carton ne se charge pas
function draw(g, f, t) {
  g.textBaseline = 'alphabetic'; if (f.title) f = f.now; if (f.n) return leader(g, f, t); g.fillStyle = f.s?.bg || f.s?.right || '#000'; g.fillRect(0, 0, W, H);
  if (f.carton && !f.im) return secours(g);
  if (f.u) return g.drawImage(f.im[0], 0, 0, W, H);
  if (f.s.v) {
    const on = video && video.readyState > 1 && video.dataset.n === f.s.v, m = on ? video : f.im[0], iw = m.videoWidth || m.naturalWidth, ih = m.videoHeight || m.naturalHeight, [w, h] = fit(iw, ih, Math.abs(iw / ih / (16 / 9) - 1) < .08);
    g.drawImage(m, f.s.right ? W - w : (W - w) / 2, (H - h) / 2, w, h);
  } else board(f).forEach((r, i) => g.drawImage(f.im[f.s.pages ? 0 : i], ...r));
  const a = f.intro ? 1 - (calm ? +(t > TITLE) : soft((t - TITLE) / FADE)) : 0; if (a > 0) opening(g, f.p, a);
}
const paint = async f => { try { await prep(f); draw(gA, f, 0); } catch { gA.fillStyle = '#000'; gA.fillRect(0, 0, W, H); } };
function stopVideo() { if (video) { video.pause(); video.removeAttribute('src'); video.load(); video = null; } }
function startVideo(n) {
  const v = document.createElement('video'); v.dataset.n = n; v.src = vid(n); v.loop = v.playsInline = true; v.muted = !sound; v.preload = 'auto'; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); return v;
}
// la vue à l'écran continue de vivre : vidéo, titre qui s'efface
let lastV = 0, live = null, born = 0, lastD = 0, drawn = 0;
const settle = f => { live = f; born = performance.now(); lastV = drawn = -1; if (video && video.currentTime < 1.2) video.currentTime = 0; if (f.title) seance(f); else tween('old', .22, 600); };
function videoFrame(now) {
  const f = live?.title ? live.now : live; if (!f || busy === 'advance' || up_ || !(f.im || f.n) || S.burn > 0) return;
  const t = (performance.now() - born) / 1000, fresh = video && f.s?.v && video.readyState > 1 && !video.seeking && video.currentTime !== lastV, end = f.n ? 9 : span(f);
  if (!fresh && !(t >= 0 && drawn < end && now - lastD > (f.n ? 52 : 30))) return; drawn = t; if (fresh) lastV = video.currentTime; lastD = now; draw(gA, f, t); up('TA', pageA);
}

/* ------------------------------------------------ actions */
const icon = (b, n) => $('use', b).setAttribute('href', '#i-' + n);
const setUp = v => { up_ = v; if (v) root.classList.remove('has-zoom', 'has-vues'); root.classList.toggle('up', v); ring.setAttribute('aria-label', v ? "Tirer l'écran" : "Ranger l'écran"); $('span', ring).textContent = v ? "Tire sur l'anneau" : "Ranger l'écran"; };
const rank = f => f.p ? P.indexOf(f.p) : f.fin ? P.length : -1;
function caption(f = FILM[cur]) {                       // en bas à gauche, le projet : la fiche ne bouge pas tant qu'on y reste
  const q = f.p, p = q || (f.fin ? FIN : null), a = $('.links', $('.now')); root.classList.toggle('accueil', !p); $('.now h2').textContent = p ? p.t : ''; $('.now .meta').textContent = p ? kind(p) : ''; if (told !== p) { told = p; if (more) { more = false; root.classList.remove('deplie'); tween('more', 0, 420); } } describe(p);
  a.textContent = ''; if (f.peek) return; (p?.l || []).forEach(([t, u]) => { const e = document.createElement('a'); e.textContent = t; e.href = u.startsWith('yt:') ? `https://youtu.be/${u.slice(3)}` : u; if (!u.startsWith('mailto:')) { e.target = '_blank'; e.rel = 'noopener'; } if (u.startsWith('yt:')) e.onclick = ev => { ev.preventDefault(); openYT(u.slice(3)); }; a.append(e); });
  root.classList.toggle('has-zoom', !!f.s);
  // sous l'écran, ses images : un trait par image, et le nom de celle qu'on voit
  const n = q ? p.s.length : 0, i = q ? p.s.indexOf(f.s) : 0, traits = $('.traits'), [av, ap] = $$('.vues .cmd'), had = document.activeElement; root.classList.toggle('has-vues', n > 1);
  if (n > 1 && traits.dataset.p !== p.id) { traits.dataset.p = p.id; traits.replaceChildren(...p.n.map((t, j) => { const b = document.createElement('button'); b.type = 'button'; b.title = t; b.setAttribute('aria-label', `${t}, image ${j + 1} sur ${n}`); b.onclick = () => go(p.at + j); return b; })); }
  if (n > 1) { [...traits.children].forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); $('.vues p').textContent = p.n[i]; av.style.visibility = i ? '' : 'hidden'; ap.style.visibility = i < n - 1 ? '' : 'hidden'; if (had === av && !i) ap.focus(); if (had === ap && i === n - 1) av.focus(); }
  // en bas à droite, les projets
  const k = rank(f), nx = P[k + 1], go1 = $('[data-act=suivant]'), go0 = $('[data-act=avant]'); $('small', go1).textContent = k < 0 ? 'Premier projet' : nx ? 'Projet suivant' : f.fin ? 'Retour au début' : 'Fin de séance'; $('b', go1).textContent = nx ? nx.t : f.fin ? 'Accueil' : 'Me contacter'; icon(go1, f.fin ? 'debut' : 'bas');
  go0.style.visibility = k < 0 ? 'hidden' : ''; go0.title = k > 0 ? `Projet précédent\u00a0: ${P[k - 1].t}` : "Revenir à l'accueil"; go0.setAttribute('aria-label', go0.title);
  for (const x of [FILM[cur + 1], nx && FILM[nx.at]]) if (x) prep(x).catch(() => {});
}
async function lampOn() {
  mode = 'show'; tween('lamps', .36, 1300); await wait(420); tween('reelV', 1, 900, E.in);
  S.focus = 4.5; if (!calm) for (const [v, t] of [[.25, 60], [.05, 70], [.6, 50], [.2, 60]]) { await tween('on', v, t, E.lin); }
  await tween('on', 1, 260, E.out); tween('focus', 0, 750, E.io);
}
async function lampOff() { tween('reelV', 0, 700, E.out); await tween('on', 0, 260, E.in); tween('lamps', 1, 1000); }
async function drop(ms = 1250) {                       // l'écran se déroule, tape en bout de course, rebondit
  if (busy) return; busy = 'drop'; setUp(false);
  const D = (S.zb - ZB1) / (ZB0 - ZB1); if (!calm && D > .97) salon?.move('descend', 280 + ms * D, .7); await tween('zb', ZB1, 280 + ms * D, t => t ** 1.9 * (1 + .9 * (1 - t)));
  if (!calm) { await tween('zb', ZB1 + .035, 110, E.out); await tween('zb', ZB1, 130, E.in); await tween('zb', ZB1 + .009, 80, E.out); await tween('zb', ZB1, 90, E.in); }
  douse(); enter(FILM[cur]); stage(FILM[cur]); await paint(FILM[cur]); up('TA', pageA); caption(); await wait(120); if (FILM[cur].s?.v) video = startVideo(FILM[cur].s.v); live = FILM[cur]; born = 1e15; await lampOn(); settle(live); busy = false; flush();
}
async function rollUp(fast) {
  if (busy && busy !== 'brule') return; busy = 'roll'; act++; if (live?.title) live.vu = 0; live = null; tween('near', 0, 500); root.classList.remove('close-up'); stopVideo(); await lampOff(); douse(); mode = 'up'; setUp(true);
  if (!calm && S.zb < ZB1 + .02) salon?.move('remonte', 1250, .6); await tween('zb', ZB0, 1250, t => t * t * (2.2 - 1.2 * t)); if (!calm) { await tween('zb', ZB0 - .03, 90, E.out); await tween('zb', ZB0, 140, E.io); } busy = false; flush();
}
const flush = () => { if (queued != null) { const q = queued; queued = null; go(q); } else if (want && want !== shown) peek(want); };
// on entre dans un projet (titre, la pellicule monte) ou on y reste (l'image glisse sur le côté)
let within = null; const enter = f => { const same = !!f.p && within === f.p; within = f.p; f.intro = !!f.open && !f.peek && !same; return same; };
async function feed(f, dir, ms) {                        // la pellicule avance, puis le point se refait
  act++;
  const same = enter(f); stage(f); if (!same && !f.peek) ms *= 1.5;
  busy = 'advance'; if (live?.title) live.vu = 1; stopVideo(); let v = null; if (f.s?.v) v = startVideo(f.s.v);
  await paint(f); up('TB', pageA); caption(f); S.lat = +same; if (dir < 0) { swapT(); S.shift = 1; }
  tween('reelV', 3.2, 120); await tween('shift', dir > 0 ? 1 : 0, ms, E.io); if (dir > 0) swapT(); S.shift = 0; S.focus = 2.6; tween('reelV', 1, 600);
  video = v; settle(f); busy = false; tween('focus', 0, 480, E.io); flush();
}
function go(n) {
  n = (n + FILM.length) % FILM.length; if (busy) { queued = n; rush(); return; }
  if (up_) { cur = n; return drop(); }
  if (n === cur && !shown) return; const dir = shown || n > cur ? 1 : -1; shown = want = null; cur = n; return feed(FILM[n], dir, 400);
}
// dans la liste, le projet survolé est projeté sans quitter celui où on en était
let shown = null, want = null;
const teaser = p => p.d === 'Graphisme' ? { p, peek: 1, s: p.s[0] } : { p, peek: 1, u: `media/apercu/${p.id}.jpg` };
const ahead = p => { const f = teaser(p); return Promise.all((f.u ? [f.u] : f.s.map(img)).map(load)); };
async function peek(p) {
  want = p; if (busy || up_ || shown === p) return;
  try { await ahead(p); } catch { return; }
  if (want !== p || busy || shown === p) return; shown = p; feed(teaser(p), 1, 300);
}
const closeUp = v => { root.classList.toggle('close-up', v); near.setAttribute('aria-label', v ? "S'éloigner de l'écran" : "S'approcher de l'écran"); tween('near', v ? 1 : 0, 1100, E.io); };

/* ------------------------------------------------ entrées */
// l'écran ne descend que si on tire l'anneau, ou si on choisit un projet dans la liste ; tout autre geste rappelle seulement où tirer
let drag = null, first = 0;
const pull = ms => { cur = first; first = 0; drop(ms); };   // tirer l'écran commence toujours par l'accueil
const rolled = () => up_ || busy === 'roll';
const invite = () => $('span', ring).animate(calm ? { color: ['#ffb45e', '#ffb45e'] } : { transform: ['translate(-50%,0)', 'translate(-50%,0) scale(1.22)', 'translate(-50%,0)'] }, { duration: calm ? 900 : 520, easing: 'ease-in-out' });
ring.onpointerdown = e => { if (busy && busy !== 'brule') return; busy = false; ring.setPointerCapture(e.pointerId); drag = { y: e.clientY, zb: S.zb, moved: 0, up: up_ }; if (!up_) { act++; stopVideo(); lampOff(); } };
ring.onpointermove = e => {
  if (!drag) return; const a = toPx([0, SY, ZB0])[1], b = toPx([0, SY, ZB1])[1]; drag.moved = Math.max(drag.moved, Math.abs(e.clientY - drag.y)); if (drag.moved > 6) root.classList.add('pulling'); anims.delete('zb');
  const goal = Math.max(ZB1, Math.min(ZB0, drag.zb - (e.clientY - drag.y) / (b - a) * (ZB0 - ZB1))); S.zb += (goal - S.zb) * .6;
};
ring.onpointerup = ring.onpointercancel = () => {
  if (!drag) return; const d = drag; drag = null; root.classList.remove('pulling'); const done = (ZB0 - S.zb) / (ZB0 - ZB1);
  if (d.moved < 6) return d.up ? pull() : rollUp();
  if (d.up && done > .22) pull(700); else if (!d.up && done > .8) drop(700); else rollUp();
};
ring.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); up_ ? pull() : rollUp(); } };
near.onclick = () => { if (sw.used) return; if (C === CAMS.port && FILM[cur].s) openBig(); else closeUp(!root.classList.contains('close-up')); };  // sur téléphone, s'approcher ne suffit pas : on ouvre le projet
const leap = d => {                                      // d'un projet à l'autre
  if (rolled()) return invite(); if (busy === 'drop') return; const k = rank(FILM[queued ?? cur]), n = Math.max(-1, Math.min(P.length, k + d)); if (n !== k) go(n < 0 ? 0 : P[n]?.at ?? FILM.length - 1);
};
const step = d => { if (rolled()) return invite(); if (busy !== 'drop') go(Math.max(0, (queued ?? cur) + d)); };  // l'accueil a le temps de s'afficher
// trackpad : un glissement = une vue. L'élan que macOS envoie ensuite ne fait que ralentir ; s'il repart, c'est un nouveau geste
const wh = { t: 0, acc: 0, v: 0, low: 0, top: 0, at: 0, dir: 0, lock: false };
addEventListener('wheel', e => {
  if (e.ctrlKey || document.querySelector('dialog[open]')) return; e.preventDefault();
  const d = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode ? 18 : 1), a = Math.abs(d), now = e.timeStamp; if (!d) return;
  if (now - wh.t > 150) Object.assign(wh, { acc: 0, v: 0, lock: false }); wh.t = now; wh.v = wh.v * .6 + a * .4;
  if (wh.lock) {
    const age = now - wh.at; wh.low = age < 240 ? wh.v : Math.min(wh.low, wh.v); wh.top = Math.max(wh.top, wh.v);
    const again = age > 240 && wh.v > wh.low * 1.6 + 3, back = Math.sign(d) !== wh.dir && a > 5, notches = age > 650 && wh.v > 20 && wh.v > wh.top * .9;
    if (!again && !back && !notches) return; Object.assign(wh, { acc: 0, lock: false });
  }
  if (d * wh.acc < 0) wh.acc = 0; wh.acc += d;
  if (Math.abs(wh.acc) > 28) { Object.assign(wh, { lock: true, at: now, low: wh.v, top: wh.v, dir: Math.sign(d) }); (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? leap : step)(wh.dir); }
}, { passive: false });
addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (['ArrowDown', 'PageDown'].includes(e.key)) leap(1); else if (['ArrowUp', 'PageUp'].includes(e.key)) leap(-1); else if (e.key === 'Escape') closeUp(false); });
const sw = { x: 0, y: 0, on: false, used: false };
for (const el of [cv, near, deck]) {
  el.addEventListener('pointerdown', e => { Object.assign(sw, { x: e.clientX, y: e.clientY, on: true, used: false }); });
  el.addEventListener('pointerup', e => { if (!sw.on) return; sw.on = false; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 36) { sw.used = true; Math.abs(dx) > Math.abs(dy) ? step(dx < 0 ? 1 : -1) : leap(dy < 0 ? 1 : -1); setTimeout(() => sw.used = false, 50); } });
}
near.style.touchAction = deck.style.touchAction = 'none'; cv.addEventListener('click', () => { if (up_ && !sw.used) step(1); });
$$('[data-act]').forEach(b => b.onclick = () => ({ disc: () => turn(), next: () => step(1), prev: () => step(-1), avant: () => leap(-1), suivant: () => FILM[cur].fin ? go(0) : leap(1), home: () => { if (rolled()) return invite(); closeUp(false); go(0); }, sound: () => { setSound(!sound); keep(sound); if (!sound) stopDisc(); } })[b.dataset.act]());
// le son est allumé d'office. Les navigateurs l'interdisent avant le premier geste : il part avec le premier clic, donc dès qu'on attrape l'anneau. Qui le coupe le retrouve coupé à sa prochaine visite
const keep = v => { try { localStorage.setItem('son', v ? 'oui' : 'non'); } catch {} };
try { if (localStorage.getItem('son') === 'non') sound = false; } catch {}
const gestes = ['pointerdown', 'pointerup', 'keydown', 'click'], eveil = e => { if (e.type === 'keydown' && ['Escape', 'Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; if (!sound) return; wake(); if (video?.muted) video.muted = false; if (salon?.ctx.state === 'running') gestes.forEach(g => removeEventListener(g, eveil, true)); };
gestes.forEach(g => addEventListener(g, eveil, true)); fetch('media/son/salon.m4a').catch(() => {});   // les bruits du salon sont déjà là quand l'écran descend
function setSound(v) { const b = $('[data-act=sound]'); sound = v; if (video) video.muted = !v; if (v) wake(); $('span', b).textContent = v ? 'Couper le son' : 'Activer le son'; b.setAttribute('aria-label', $('span', b).textContent); icon(b, v ? 'son' : 'muet'); }
$$('[data-open]').forEach(b => b.onclick = () => { $('#' + b.dataset.open).showModal(); if (b.dataset.open === 'projets') listing(); });
const list = $('#projets'), beside = matchMedia('(hover:hover) and (min-aspect-ratio:13/10)');
function listing() {
  if (!beside.matches || C !== CAMS.land || rolled()) return;
  root.classList.add('listing'); panel = list.offsetWidth; closeUp(false); tween('side', 1, 800);
  P.reduce((q, p) => q.then(() => ahead(p)).catch(() => {}), wait(600));   // les aperçus suivants se chargent pendant qu'on lit
}
function unlist() { if (!root.classList.contains('listing')) return; root.classList.remove('listing'); want = null; tween('side', 0, 800); if (shown && queued == null) go(cur); }
$$('dialog').forEach(d => { $('.close', d).onclick = () => d === big ? shut() : d.close(); d.onclick = e => { if (e.target !== d) return; const r = near.getBoundingClientRect(), p = shown; d.close(); if (p && d === list && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) go(p.at); }; d.onclose = () => { if (d.id === 'video') $('.yt').textContent = ''; if (d.id === 'grand') closeBig(); if (d === list) unlist(); }; });
// le projet en grand : l'image sort de l'écran et grandit, le salon passe dans le flou ; « Réduire » la renvoie sur l'écran
const big = $('#grand'), bigIn = $('.big'), under = $('.under'); let shots = [], leaving = false; zoom.onclick = () => openBig();
const seen = () => { const m = bigIn.scrollTop + bigIn.clientHeight / 2; return shots.reduce((q, e) => Math.abs(e.offsetTop + e.offsetHeight / 2 - m) < Math.abs(q.offsetTop + q.offsetHeight / 2 - m) ? e : q, shots[0]); };
const count = () => { $('span', under).textContent = shots.length > 1 ? `${shots.indexOf(seen()) + 1}\u00a0sur\u00a0${shots.length}` : ''; };
const onScreen = e => { const a = near.getBoundingClientRect(), b = e.getBoundingClientRect(), k = Math.min(a.width / b.width, a.height / b.height); return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${k})`; };
const middle = e => { bigIn.scrollTop = e.offsetTop - Math.max(16, (bigIn.clientHeight - e.offsetHeight) / 2); };
// chaque image, première et dernière comprises, peut venir au milieu
const margins = () => { if (!shots.length) return; const m = e => `${Math.max(0, (bigIn.clientHeight - e.offsetHeight) / 2 - 12)}px`; shots[0].style.marginTop = m(shots[0]); shots.at(-1).style.marginBottom = m(shots.at(-1)); };
addEventListener('resize', () => { if (big.open && !leaving) { const e = seen(); margins(); middle(e); } });
async function openBig() {
  const f = FILM[cur], p = f.p; if (!f.s || busy || big.open) return; big.setAttribute('aria-label', p.t); $('b', under).textContent = p.t; let lead;
  if (f.s.v) {
    const v = document.createElement('video'); v.src = vid(f.s.v); v.controls = v.playsInline = v.loop = true; v.muted = !f.s.a; v.setAttribute('aria-label', p.t);
    if (video) { const at = video.currentTime; video.pause(); v.style.setProperty('--r', (video.videoWidth || 16) / (video.videoHeight || 9)); v.onloadedmetadata = () => { v.currentTime = at; }; }
    shots = [lead = v];
  } else {
    const names = p.s.filter(Array.isArray).flat(); shots = names.map((n, i) => { const e = new Image(); e.src = img(n); e.dataset.n = n; e.alt = `${p.t}, image ${i + 1} sur ${names.length}`; return e; }); lead = shots[names.indexOf(f.s[0])];
  }
  bigIn.replaceChildren(...shots); bigIn.style.opacity = 0; big.showModal(); root.classList.add('enlarged'); if (f.s.v) lead.play().catch(() => {});
  else await Promise.race([Promise.all(shots.map(e => e.decode().catch(() => {}))), wait(1500)]);
  if (!big.open || leaving) return; margins(); shots.forEach(e => {                          // entière d'abord ; un clic donne la pleine taille, s'il y a quelque chose à gagner
    if (e.tagName !== 'IMG' || Math.min(e.naturalWidth, bigIn.clientWidth - 2 * parseFloat(getComputedStyle(bigIn).paddingLeft), 1200) < e.offsetWidth * 1.15) return;
    e.classList.add('plus'); e.onclick = ev => { const b = e.getBoundingClientRect(), y = (ev.clientY - b.top) / b.height; e.classList.toggle('plein'); margins(); bigIn.scrollTop = e.classList.contains('plein') ? e.offsetTop + y * e.offsetHeight - ev.clientY : e.offsetTop - (bigIn.clientHeight - e.offsetHeight) / 2; count(); };
  }); middle(lead); count(); bigIn.style.opacity = '';
  if (calm) return; lead.animate([{ transform: onScreen(lead) }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.75,.2,1)' }); for (const e of [...shots, under]) if (e !== lead) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: e === under ? 0 : 200, fill: 'backwards' });
}
async function shut() {                                  // l'écran reprend l'image qu'on regardait
  if (leaving || !big.open) return; leaving = true; const e = seen(), at = e.dataset.n ? FILM.findIndex(f => Array.isArray(f.s) && !f.peek && f.p === FILM[cur].p && f.s.includes(e.dataset.n)) : cur, same = at === cur || at < 0; root.classList.remove('enlarged');
  if (!calm) { const o = { duration: same ? 420 : 260, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }, fade = [{ opacity: 1 }, { opacity: 0 }]; for (const x of [...shots, under]) if (x !== e || !same) x.animate(fade, { ...o, duration: 200 }); if (same) e.animate([{ transform: 'none' }, { transform: onScreen(e) }], o); await big.animate([{ backgroundColor: getComputedStyle(big).backgroundColor }, { backgroundColor: 'rgba(10,5,3,0)' }], o).finished.catch(() => {}); }
  big.close(); if (!same) go(at);
}
big.oncancel = e => { e.preventDefault(); shut(); }; bigIn.onclick = e => { if (e.target === bigIn) shut(); }; bigIn.onscroll = count;
big.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || shots.length < 2) return; e.preventDefault(); middle(shots[Math.max(0, Math.min(shots.length - 1, shots.indexOf(seen()) + d))]); };
function closeBig() { leaving = false; root.classList.remove('enlarged'); big.getAnimations({ subtree: true }).forEach(a => a.cancel()); const v = $('video', bigIn); if (v) { v.pause(); if (video) { video.currentTime = v.currentTime; video.play().catch(() => {}); } v.removeAttribute('src'); v.load(); } shots = []; bigIn.textContent = ''; }
function openYT(id) { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${id}`; f.allow = 'encrypted-media; picture-in-picture; fullscreen'; f.title = FILM[cur].p.t; $('.yt').replaceChildren(f); $('#video').showModal(); }
['Graphisme', 'Web', 'Vidéo', '3D'].forEach(d => { const h = document.createElement('h3'); h.textContent = d; $('.list').append(h); P.filter(p => p.d === d).forEach(p => { const b = document.createElement('button'); b.type = 'button'; const i = new Image(); i.loading = 'lazy'; i.alt = ''; i.src = `media/apercu/mini/${p.id}.jpg`; b.append(i, p.t); let t = 0;
  b.onclick = () => { list.close(); go(p.at); }; b.onfocus = b.onpointerenter = () => { clearTimeout(t); t = setTimeout(() => root.classList.contains('listing') && peek(p), 90); }; b.onpointerleave = () => clearTimeout(t); $('.list').append(b); }); });

/* ------------------------------------------------ la platine : un clic pose le disque */
// Sur l'ordinateur de Diego : ses MP3 (dossier musique/, titres protégés, jamais mis en ligne). Sur le site public : les mêmes titres par le lecteur officiel de Spotify, qui doit rester visible. En local, ?public montre la version publique.
const chezMoi = /^(localhost|127\.|10\.|192\.168\.)/.test(location.hostname) && !/[?&]public/.test(location.search);
// Spotify, fichier, titre, artiste, départ en secondes (Touch : 3 min 15)
const FACE = [
  ['1LNYLssSyUn3InTcvVp1dw', 'a-day-in-the-life', 'A Day In The Life', 'Wes Montgomery'],
  ['7oaEjLP2dTJLJsITbAxTOz', 'touch', 'Touch', 'Daft Punk, Paul Williams', 195],
  ['34Q67Qfdxp1KjcjyHMIssQ', 'my-reverie', 'My Reverie', 'Laurindo Almeida'],
  ['1Aklk6ylmZCol7DoZEI2FY', 'filo', 'F.I.L.O.', 'Nujabes, Shing02'],
  ['5HQEmiV2lKnSO6qa2fsR7x', 'im-not-in-love', "I'm Not In Love", '10cc'],
  ['2bfGNzdiRa1jXZRdfssSzR', 'dirty-harry', 'Dirty Harry', 'Gorillaz, Bootie Brown'],
  ['0pUVeEgZuNyFzIMKp67RbS', 'eyes-without-a-face', 'Eyes Without A Face', 'Billy Idol'],
  ['7zwwvrJAWGjfc9wFD3bVzZ', 'cupid-de-locke', 'Cupid De Locke', 'Smashing Pumpkins'],
].map(([id, file, title, by, from = 0]) => ({ uri: 'spotify:track:' + id, src: `musique/${file}.mp3`, title, by, from })), HELD = .875;   // HELD : pointe levée au-dessus du sillon
const armTo = (v, ms = 2300 * Math.abs(v - S.arm)) => { if (disque.goal === v) return; disque.goal = v; return tween('arm', v, Math.max(260, ms), E.lin); };
// le lecteur : une ligne de texte avec le titre et « Passer »
function lecteur() {
  const a = new Audio(), box = $('.lecteur'); let open = false, rest = 0; a.preload = 'auto'; a.volume = .7;
  box.innerHTML = '<i class="barres" aria-hidden="true"><i></i><i></i><i></i></i><p><b></b> <span></span></p><button type="button" aria-label="Passer au morceau suivant" title="Morceau suivant"><svg class="i" aria-hidden="true"><use href="#i-passer"/></svg><em>Passer</em></button>'; $('button', box).onclick = () => nextDisc();
  const put = () => { const f = FACE[disque.i]; a.src = f.src; a.currentTime = f.from; $('b', box).textContent = f.title; $('span', box).textContent = f.by; if (window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: f.title, artist: f.by }); box.classList.remove('calme'); clearTimeout(rest); rest = setTimeout(() => box.classList.add('calme'), 7000); };   // le titre s'annonce, puis s'efface à moitié
  const say = () => { box.classList.toggle('joue', open && !a.paused); open && heard({ isPaused: a.paused, isBuffering: a.seeking, position: a.currentTime * 1000, duration: a.duration * 1000 }); }; for (const e of ['timeupdate', 'playing', 'pause']) a.addEventListener(e, say);
  a.addEventListener('error', () => { if (disque.on) tell('Ce morceau ne se charge pas.'); });
  try { navigator.mediaSession.setActionHandler('nexttrack', () => nextDisc()); } catch {}   // la touche « piste suivante » du clavier marche aussi
  const play = () => { open = true; a.muted = false; a.play().catch(() => {}); };
  put(); a.muted = true; a.play().then(() => { if (!open) { a.pause(); a.currentTime = FACE[disque.i].from; } }).catch(() => {});   // Safari n'autorise le son que si la lecture part du clic
  return { audio: a, play, resume: play, pause: () => a.pause(), seek: t => { a.currentTime = t; }, load: put };
}
// la carte Spotify, petit format, et notre bouton pour passer ; rien n'est demandé à Spotify avant le premier clic
let spotify = null;
const api = () => spotify ??= new Promise((ok, no) => { window.onSpotifyIframeApiReady = ok; window.SpotifyIframeConfig = { locale: 'fr' }; const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.onerror = no; document.head.append(s); setTimeout(no, 12000); }).catch(e => { spotify = null; throw e; });
async function carte() {
  const box = $('.lecteur'), A = await api();
  const essai = () => new Promise(ok => { const d = document.createElement('div'); $('.pochette', box).replaceChildren(d); A.createController(d, { uri: FACE[disque.i].uri, width: '100%', height: 80, theme: 'dark' }, c => { c.addListener('ready', () => ok(c)); c.addListener('playback_update', e => c === disque.api?.ctl && heard(e.data)); }); setTimeout(ok, 8000, null); });
  const c = await essai() || disque.on && await essai(); if (!c) throw 0;   // Spotify est parfois lent : un deuxième essai avant d'abandonner
  return { ctl: c, play: () => c.play(), resume: () => c.resume(), pause: () => c.pause(), seek: t => c.seek(t), load: () => c.loadUri(FACE[disque.i].uri) };
}
if (!chezMoi) { card.classList.add('spotify'); $('.lecteur').innerHTML = '<div class="pochette"></div><button type="button" aria-label="Passer au morceau suivant" title="Morceau suivant"><svg class="i" aria-hidden="true"><use href="#i-passer"/></svg></button>'; $('.lecteur button').onclick = () => disque.api && nextDisc(); }
const tell = t => { $('p', card).textContent = t; };
// pause venue d'ailleurs (casque, touche du clavier) : la platine propose de reprendre
const halt = v => { if (disque.halt === v) return; disque.halt = v; root.classList.toggle('disc-halt', v); label(); };
const turn = () => { if (!disque.on) return startDisc(); if (!disque.halt) return stopDisc(); halt(false); disque.api.resume(); };
const label = () => { const t = disque.halt ? 'Reprendre le disque' : disque.on ? 'Arrêter le disque' : 'Mettre un disque'; $('span', deck).textContent = $('[data-act=disc] span').textContent = t; deck.setAttribute('aria-label', disque.on || chezMoi ? t : `${t}, avec le lecteur Spotify`); };
const nextDisc = () => { if (!disque.on || disque.hush) return; clearTimeout(disque.end); disque.playing = false; halt(false); disque.i = (disque.i + 1) % FACE.length; disque.sought = false; disque.late = performance.now() + 6000; disque.api.load(); disque.api.play(); armTo(HELD); };   // fin du morceau : la pointe se lève, le suivant arrive
function heard({ isPaused, isBuffering, position, duration }) {
  if (!disque.on) return; const was = disque.playing;
  const now = performance.now(); if (now < disque.late) { if (position >= duration - 3000) return; if (position > 0) disque.late = Math.min(disque.late, now + 600); }   // juste après un changement, le lecteur annonce encore la fin du morceau précédent
  clearTimeout(disque.end);
  const { from } = FACE[disque.i];
  if (from && !disque.sought && !isPaused && !isBuffering && position > 0) { disque.sought = true; if (duration > (from + 5) * 1000 && position < from * 1000) return disque.api.seek(from); }
  if (was && duration && position >= duration - 60) return nextDisc();
  if (!isPaused && !isBuffering && position > 0) { if (duration - position < 2500) disque.end = setTimeout(nextDisc, duration - position + 1500); disque.playing = true; halt(false); disque.at = position; disque.len = duration; tell(''); clearTimeout(disque.t); if (!disque.hush) armTo(1); return; }
  if (!isPaused) return;
  if (!was) { clearTimeout(disque.h); if (position > 0) disque.h = setTimeout(() => { if (disque.on && !disque.playing && !disque.hush) { clearTimeout(disque.t); tell(''); halt(true); } }, 700); return; }   // coupé dès la première seconde
  disque.playing = false;
  if (disque.at > disque.len - 1200) return nextDisc();
  armTo(HELD); if (!disque.hush) halt(true);
}
async function startDisc() {
  disque.on = true; disque.hush = false; halt(false); label(); setSound(true); root.classList.add('disc-on'); tell(''); tween('card', 1, 500); layout(); tween('discV', 1, 1100, E.io);
  try {
    const [c] = await Promise.all([disque.api ?? (disque.wait ??= Promise.resolve(chezMoi ? lecteur() : carte()).catch(e => { disque.wait = null; throw e; })), armTo(HELD)]); disque.api ??= c; if (!disque.on) return; duck(); if (disque.hush) return; disque.begun ? c.resume() : c.play(); disque.begun = true;
    disque.t = setTimeout(() => { if (disque.on && !disque.playing && !disque.hush) tell(chezMoi ? 'Le disque arrive…' : 'Appuie sur lecture pour lancer le disque.'); }, 3500);   // certains navigateurs exigent un clic dans le lecteur
  } catch { if (disque.on) tell('Spotify ne répond pas. Réessaie dans un instant.'); }
}
function stopDisc() {
  if (!disque.on) return; disque.on = disque.playing = false; halt(false); clearTimeout(disque.t); clearTimeout(disque.end); label(); disque.api?.pause(); root.classList.remove('disc-on'); tween('card', 0, 400); layout(); armTo(0); wait(1500).then(() => disque.on || tween('discV', 0, 1600, E.out));
}
// une vidéo qui parle passe avant la musique : le bras se lève, puis se repose
function duck() {
  if (!disque.on || !disque.api) return; const open = $('dialog[open]')?.id, v = open === 'grand' && $('video', bigIn), h = open === 'video' || (v ? !v.muted && !v.paused : !!(sound && video && FILM[cur].s?.a)); if (h === disque.hush) return; disque.hush = h;
  if (h) { disque.api.pause(); clearTimeout(disque.t); tell(''); armTo(HELD); } else if (!disque.halt) { disque.begun ? disque.api.resume() : disque.api.play(); disque.begun = true; }
}
deck.onclick = () => { if (!sw.used) turn(); }; label(); { const b = $('[data-act=sound]'), t = sound ? 'Couper le son' : 'Activer le son'; $('span', b).textContent = t; b.setAttribute('aria-label', t); icon(b, sound ? 'son' : 'muet'); }

/* ------------------------------------------------ le son */
let salon = null, quiet = 0;
function wake() {                                       // créé au premier clic : le navigateur l'exige, et rien n'est calculé avant
  clearTimeout(quiet); quiet = 0; if (!salon) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const ctx = new A(); ctx.resume(); salon = new Salon(ctx, ZB0, ZB1); } else salon.ctx.resume();
}
function hear(dt) {
  if (!salon) return; const open = $('dialog[open]')?.id, film = open === 'video' || (open === 'grand' && $('video', bigIn));
  salon.update(S, dt, !sound || film ? 0 : open === 'grand' ? .25 : (video && FILM[cur].s?.a) || disque.playing ? .3 : 1);   // la pièce s'efface quand une vidéo parle
  if (!sound && !quiet && salon.ctx.state === 'running') quiet = setTimeout(() => { quiet = 0; if (!sound) salon.ctx.suspend(); }, 900);
}
document.addEventListener('visibilitychange', () => { if (salon && sound) document.hidden ? salon.ctx.suspend() : salon.ctx.resume(); });

/* ------------------------------------------------ boucle */
let last = 0, slow = 0, frames = 0, before = 0, settled = false;
function tick(now) {
  requestAnimationFrame(tick); const raw = now - last; last = now; if (big.open) { duck(); return hear(0); } const dt = Math.min(raw, 60) / 1000;
  for (const [k, a] of anims) { const t = Math.min(1, (performance.now() - a.t0) / a.ms), p = S[k]; S[k] = a.from + (a.to - a.from) * a.ease(t); if (k === 'shift') S.speed = (S[k] - p) * 1.1; if (t >= 1) { anims.delete(k); S[k] = a.to; if (k === 'shift') S.speed = 0; a.ok(); } }
  S.reel = (S.reel + S.reelV * dt * 14) % 10; if (!calm) S.disc = (S.disc + S.discV * dt * 6.667) % 12; duck(); frame(); place(); videoFrame(now); hear(raw / 1000);
  // si la machine peine, on baisse la définition ; si ça n'accélère rien (écran bridé à 30 Hz, onglet en retrait), on la rétablit
  if (!settled && !document.hidden && raw < 200 && ++frames > 30) {
    slow += raw; if (frames === 120) {
      const ms = slow / 90; frames = slow = 0;
      if (before && ms > before * .85) { ratio = Math.min(1, ratio / .75); settled = true; resize(); }
      else if (ms > 27 && ratio > .5) { before = ms; ratio *= .75; resize(); } else settled = ms < 20;
    }
  }
  const t = now / 1000, fl = calm ? 1 : 1 - .018 * Math.sin(t * 113) - .012 * Math.sin(t * 37.7);
  gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2fv(U.vc, view.c); gl.uniform2fv(U.vs, view.s); gl.uniform1f(U.zb, S.zb); gl.uniform1f(U.lamps, S.lamps); gl.uniform1f(U.on, S.on * fl); gl.uniform1f(U.time, t % 1000); gl.uniform1f(U.shift, S.shift); gl.uniform1f(U.lat, S.lat); gl.uniform1f(U.burn, S.burn); gl.uniform1f(U.old, S.old); gl.uniform2fv(U.flip, flip); gl.uniform1f(U.speed, S.speed); gl.uniform1f(U.focus, S.focus); gl.uniform1f(U.reel, S.reel); gl.uniform1f(U.arm, S.arm); gl.uniform1f(U.disc, S.disc); gl.uniform1f(U.calm, calm ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
initGL(); heat(); setUp(true); addEventListener('resize', resize);
await Promise.all([resize(), ...[400, 500, 700, 800].map(w => document.fonts.load(`${w} 40px "Schibsted Grotesk"`))]); layout();
const at = P.find(p => '#' + p.id === location.hash); if (at && performance.getEntriesByType('navigation')[0]?.type !== 'reload') cur = first = at.at; if (at) history.replaceState(null, '', location.pathname + location.search);  // un lien direct vers un projet ne sert qu'une fois
requestAnimationFrame(tick); root.classList.add('ready'); prep(FILM[0]); window.__s = { S, disque, go, drop, rollUp, closeUp, CAMS, FILM, plates, get busy() { return busy; }, get cur() { return cur; }, set age(s) { born = performance.now() - s * 1000; lastV = drawn = -1; } };
