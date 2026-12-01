// pala15.js — portfolion sivun 15 liikkuva pala. Tehty skriptillä tee_ehdotus.py; piirtokoodi on kopio katselusivusta.
(function(){
'use strict';
const cv = document.getElementById('pala15'); if(!cv || !window.PALA15) return;
const D = window.PALA15, Q = {}, A = {ruudut:[Q]}; let ctx = cv.getContext('2d');
const HAKU = new URLSearchParams(location.search);
const KAYRA = +HAKU.get('kayra') || 3.5;       // kokeilua varten osoitteeseen ?kayra=5&kesto=9
// ---------- värit ----------
let VARI = {};
function hex(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))}
function sek(a,b,t){const x=hex(a),y=hex(b);return '#'+x.map((v,i)=>Math.round(y[i]*t+v*(1-t)).toString(16).padStart(2,'0')).join('')}
function asetaVarit(v){
  const [t,p,s,c25,c50,c75]=v.split(',');
  VARI={0:t,100:p,25:c25||sek(t,p,.25),50:c50||sek(t,p,.5),75:c75||sek(t,p,.75)};
  
  if(typeof TEX!=='undefined' && TEX) teeTekstuuri();
}
asetaVarit('#1c3d4c,#fae9e2,#1c3d4c,#cb5f1e,#3f231a,#895436');

// ---------- tekstuuri «pilvi ja rae» (task_1030; pääarkkitehdin valinta 29.11.2026) ----------
// Yksi saumaton harmaakuva lasketaan kerran (ja uudelleen kun paletti vaihtuu). Se piirretään jokaisen välisävykentän
// ja -viivan päälle palan koordinaateissa, joten se kulkee palan mukana. Täysmusta (100) ja valkoinen (0) jäävät ilman.
function satu(siemen){ let a=siemen>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function kohina(N, nx, ny, siemen){
  const r=satu(siemen), g=new Float32Array(nx*ny).map(()=>r()*2-1), o=new Float32Array(N*N), sm=t=>t*t*(3-2*t);
  const G=(i,j)=>g[((j%ny+ny)%ny)*nx+((i%nx+nx)%nx)];
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const fx=x/N*nx, fy=y/N*ny, x0=Math.floor(fx), y0=Math.floor(fy), tx=sm(fx-x0), ty=sm(fy-y0);
    const a=G(x0,y0)+(G(x0+1,y0)-G(x0,y0))*tx, b=G(x0,y0+1)+(G(x0+1,y0+1)-G(x0,y0+1))*tx;
    o[y*N+x]=a+(b-a)*ty; }
  return o;
}
const TN=512, TVOIMA=.20, TTOISTO=900;
const TKENTTA=(()=>{ const o=new Float32Array(TN*TN); for(const [k,nx,s] of [[.4,4,5],[.25,8,6],[.2,128,1],[.15,256,2]]){ const z=kohina(TN,nx,nx,s); for(let i=0;i<o.length;i++) o[i]+=k*z[i]; }
  let m=0; for(const v of o) m=Math.max(m,Math.abs(v)); for(let i=0;i<o.length;i++) o[i]/=m; return o; })();
var TEX=null, texPaalla=true;   // var: asetaVarit kutsutaan ennen tätä riviä
function teeTekstuuri(){
  const c=document.createElement('canvas'); c.width=c.height=TN; const x=c.getContext('2d'), im=x.createImageData(TN,TN);
  const t=hex(VARI[0]), p=hex(VARI[100]);
  for(let i=0;i<TKENTTA.length;i++){ const v=TKENTTA[i], q=v>0?t:p; im.data[4*i]=q[0]; im.data[4*i+1]=q[1]; im.data[4*i+2]=q[2]; im.data[4*i+3]=Math.round(Math.min(1,Math.abs(v)*TVOIMA*2)*255); }
  x.putImageData(im,0,0); TEX=ctx.createPattern(c,'repeat');
}
const texKoskee = s => texPaalla && TEX && s!==0 && s!==100;     // liuku (olio) saa tekstuurin
function texPaikka(q){ if(!TEX) return; if(q.tx===undefined){ const h=satu(A.ruudut.indexOf(q)*7919+13); q.tx=h()*900; q.ty=h()*900; }
  TEX.setTransform(new DOMMatrix().translate(q.tx,q.ty).scale(TTOISTO/TN)); }

// ---------- piirto ----------
function polku(p, z){ctx.beginPath(); ctx.moveTo(p[0][0],p[0][1]); for(let i=1;i<p.length;i++) ctx.lineTo(p[i][0],p[i][1]); if(z) ctx.closePath();}
function vari(s){                            // sävy 0…100 tai liuku {l:[x1,y1,x2,y2], s:[a,b]} (task_1027)
  if(typeof s==='number') return VARI[s];
  const g=ctx.createLinearGradient(s.l[0],s.l[1],s.l[2],s.l[3]), [a,b]=s.s;
  g.addColorStop(0,rampi(a)); g.addColorStop(1,rampi(b));
  for(const t of [25,50,75]) if((t-a)*(t-b)<0) g.addColorStop((t-a)/(b-a),VARI[t]);   // kulkee paletin välisävyjen kautta
  return g;
}
function rampi(v){ const T=[0,25,50,75,100]; let i=Math.min(3,Math.floor(v/25)); return sek(VARI[T[i]],VARI[T[i+1]],(v-T[i])/25); }
const samaSavy=(a,b)=> a===b || (typeof a==='object' && typeof b==='object' && JSON.stringify(a)===JSON.stringify(b));
function maalaa(v, w, pyo, s){
  if(v){ if(w<=0.05) return; ctx.lineWidth=w; ctx.lineCap=pyo?'round':'butt'; ctx.lineJoin=pyo?'round':'miter'; ctx.strokeStyle=vari(s); ctx.stroke(); if(texKoskee(s)){ ctx.strokeStyle=TEX; ctx.stroke(); } }
  else { ctx.fillStyle=vari(s); ctx.fill(); if(texKoskee(s)){ ctx.fillStyle=TEX; ctx.fill(); } }
}
function piirraLepo(m){
  for(const o of m){
    if(o.m==='c'){ const [x,y,r,w]=o.g; ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI); maalaa(o.v,w,1,o.s); }
    else { polku(o.p,o.z); maalaa(o.v,o.w,o.pyo,o.s); }
  }
}
const pehmea = (u,a,b) => { const t=Math.min(1,Math.max(0,(u-a)/(b-a))); const p=Math.pow(t,KAYRA), q=Math.pow(1-t,KAYRA); return p/(p+q); };   // sivu 15: jyrkempi s-käyrä
const AJ = {havio:[0,.4], liike:[.2,.85], synty:[.6,1]};
const SAVYAJ = [.35,.85];                    // uusi sävy kasvaa muodon sisältä liikkeen aikana
const L = (a,b,t) => a+(b-a)*t;

function geom(r, t){                         // välimuoto ajassa t (0…1 raidan omassa ikkunassa)
  if(r.m==='c') return {c:[L(r.A[0],r.B[0],t),L(r.A[1],r.B[1],t)], r:L(r.A[2],r.B[2],t), w:L(r.A[3],r.B[3],t)};
  const p = r.A.map((a,i)=>[L(a[0],r.B[i][0],t), L(a[1],r.B[i][1],t)]);
  return {p, w:L(r.wA,r.wB,t)};
}
function piirraGeom(r, g, s, kasvu){          // kasvu < 1: uusi sävy kasvaa keskeltä
  if(r.m==='c'){
    ctx.beginPath(); ctx.arc(g.c[0],g.c[1],Math.max(0,g.r*(r.v?1:kasvu)),0,2*Math.PI);
    maalaa(r.v, g.w*(r.v?kasvu:1), 1, s); return;
  }
  let p=g.p;
  if(kasvu<1 && !r.v){ let cx=0,cy=0; for(const q of p){cx+=q[0];cy+=q[1]} cx/=p.length; cy/=p.length;
    p=p.map(q=>[cx+(q[0]-cx)*kasvu, cy+(q[1]-cy)*kasvu]); }
  polku(p, r.z); maalaa(r.v, g.w*(r.v?kasvu:1), r.pyo, s);
}
function piirraMorfi(raidat, u){
  // Kaksi kerrosta samoista muodoista: vanhan palan piirtojärjestys alla, uuden palan järjestys päällä voimistuen.
  // Ennen järjestys vaihtui kerralla puolivälissä ja päällekkäiset muodot hyppäsivät (task_1028).
  const op = [];
  for(const r of raidat){
    const [a,b]=AJ[r.g], t=pehmea(u,a,b);
    if(r.g==='havio' && t>=1) continue;
    if(r.g==='synty' && t<=0) continue;
    const g=geom(r,t);
    if(samaSavy(r.sA,r.sB) || r.g!=='liike'){ op.push([r,g,r.g==='synty'?r.sB:r.sA,1]); continue; }
    const k=pehmea(u,SAVYAJ[0],SAVYAJ[1]);
    if(k<1) op.push([r,g,r.sA,1]);
    if(k>0) op.push([r,g,r.sB,k]);
  }
  const piirraJarj = avain => { op.slice().sort((x,y)=> x[0][avain]-y[0][avain]).forEach(o=>piirraGeom(...o)); };
  const w = pehmea(u, JARJAJ[0], JARJAJ[1]);
  if(w<1) piirraJarj('kA');
  if(w>0){ const a0=ctx.globalAlpha; ctx.globalAlpha=a0*w; piirraJarj('kB'); ctx.globalAlpha=a0; }
}
const JARJAJ = [.25,.75];                    // uuden järjestyksen kerros voimistuu tällä välillä


// ---------- yksi pala: lepo, muutos seuraavaksi palaksi, lepo ----------
asetaVarit('#ffffff,#000000,#ffffff'); teeTekstuuri();
const MUUTOS = +HAKU.get('kesto') || 6.5, LEPO = 1.5;
const PYSAYTA = HAKU.has('pala') ? {k:HAKU.get('pala'), u:+(HAKU.get('u')||0)} : null;          // tarkistusta varten
const RAUHA = matchMedia('(prefers-reduced-motion: reduce)').matches;
let k = D.ketju[0], alku = null, piirretty = null, nakyy = true;
function koko(){ const r = Math.min(3, (devicePixelRatio||1)*1.25), w = Math.round(cv.clientWidth*r); if(cv.width!==w){ cv.width = cv.height = w; piirretty = null; } }
function piirra(u){
  const s = cv.width/900; ctx.setTransform(s,0,0,s,0,0);
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,900,900); ctx.clip(); ctx.fillStyle = VARI[0]; ctx.fillRect(0,0,900,900); texPaikka(Q);
  if(u<=0) piirraLepo(D.palat[k]); else piirraMorfi(D.parit[k+'>'+D.seuraava[k]], u);
  ctx.restore();
}
function kehys(nyt){
  koko();
  if(PYSAYTA){ k = PYSAYTA.k; piirra(PYSAYTA.u); cv.dataset.pala = k; cv.dataset.u = PYSAYTA.u; return; }
  if(alku===null) alku = nyt + LEPO*1000;
  let u = (nyt-alku)/1000/MUUTOS;
  if(u>=1){ k = D.seuraava[k]; alku = nyt + LEPO*1000; u = 0; }
  if(nakyy && (u>0 || piirretty!==k)){ piirra(u); piirretty = u>0 ? null : k; }
  cv.dataset.pala = k; cv.dataset.u = u.toFixed(2);
  if(!RAUHA) requestAnimationFrame(kehys);
}
if('IntersectionObserver' in window) new IntersectionObserver(e=>{ nakyy = e[0].isIntersecting; }).observe(cv);
requestAnimationFrame(kehys);
})();
