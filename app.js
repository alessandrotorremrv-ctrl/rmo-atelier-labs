// RMO Atelier: stato, catalogo, studio 3D, look, salvataggio
const VISTE={catalogo:'Catalogo',look:'Look',creazioni:'Progetti',panoramica:'Azienda',produzione:'Produzione',magazzino:'Magazzino',distribuzione:'Distribuzione',materiali:'Materiali',dati:'Dati aziendali',collezioni:'Collezioni',studio:'Laboratorio',foto:'Foto'};
const ICO={studio:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',catalogo:'M6 8h12l1.5 13h-15zM9 8V6a3 3 0 0 1 6 0v2',look:'M12 7a2.2 2.2 0 1 1 1.6-2.1c0 1.6-1.6 1.6-1.6 3.1M12 8L3 17h18zM7 17v4h10v-4',creazioni:'M3 5h7l2 3h9v12H3zM3 12h18',collezioni:'M4 4h7v16H4zM11 6l6-2 4 15-6 2zM7 8h1',panoramica:'M3 21V10l6 4v-4l6 4V4h6v17zM8 18h2M14 18h2'};
const stretto_=()=>matchMedia('(max-width:1180px)').matches;
const menu=a=>{if(!a&&stretto_()&&U.mc){U.mc=false;disegnaMenu()}for(const e of['#nav','#velo'])$(e).classList.toggle('ap',a);$('#bmenu').setAttribute('aria-expanded',a)};
$('#bmenu').onclick=()=>{menu(!$('#nav').classList.contains('ap'));$('#nav .v1')?.focus()};$('#velo').onclick=()=>menu(false);$('#nav').onclick=e=>{if(e.target.closest('a'))menu(false)};addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const MENU=['catalogo','studio','look','creazioni','collezioni','panoramica'],TABS={studio:1,look:1,foto:1};
const TIPO={capo:['studio','Abbigliamento'],accessorio:['studio','Accessorio'],gioiello:['studio','Prezioso'],foto:['foto','Foto'],look:['look','Look']};
const D={studio:nuovoAcc(0),foto:{tipo:'foto',nome:'Foto di lavoro',id:null,spec:{img:'',w:600,h:760,items:[],es:true}},look:{tipo:'look',nome:'Nuovo look',id:null,spec:{pezzi:[]}}};
const H={},TAB={studio:'mat',foto:'img',look:'agg'},U={zona:'a',rep:'',gru:'',mc:false,mr:'',cerca:'',sel:null,grano:{f:'sfera',m:'perla'},pad:'linea',dfab:F_('tela','tinta','#7d1423'),del:null,idea:'',lato:'fronte',sv:'studio',q:'',st:'',ero:0};
let vista='catalogo',CREA=[],db=null,assets=null,downloads=null,sample=null;
const chi=()=>vista==='scheda'?U.sv:TABS[vista]?vista:'studio',doc=()=>D[chi()],leggi=p=>p.split('.').reduce((o,k)=>o?.[k],doc()),scrivi=(p,v)=>{const a=p.split('.'),k=a.pop();a.reduce((o,q)=>o[q],doc())[k]=v};
const foto_=()=>vista==='foto',avviso=t=>{const a=$('#avv');a.textContent=t;a.hidden=false;clearTimeout(avviso.t);avviso.t=setTimeout(()=>a.hidden=true,3800)};
const ZONE=d=>d.tipo==='capo'?{corpo:'Tessuto',...(['sopra','tuta'].includes(d.spec.base)&&d.spec.p.manica!=='no'?{maniche:'Maniche'}:{}),dettagli:'Dettagli',fodera:'Interno'}:{a:'Principale',b:'Dettagli',...(haInterno(d)?{fodera:'Interno'}:{})};

const stoffe=sp=>sp.pezzi?sp.pezzi.flatMap(p=>stoffe(p.d.spec)):[...Object.values(sp.z||{}),...DET.stoffe(sp)];

// ---- catalogo unico: accessori, gioielli, abiti ----
const REPARTI={
  Abbigliamento:['Giacche e cappotti','Abiti','Camicie e bluse','Maglie, felpe e top','Gonne','Pantaloni','Tute','Crea da zero'],
  Accessori:['Borse','Scarpe','Cappelli','Occhiali','Orologi','Cinture','Guanti','Sciarpe e foulard','Cravatte e papillon','Ombrelli','Piccola pelletteria'],
  Preziosi:['Anelli','Collane','Bracciali','Orecchini','Ciondoli','Spille','Tiare']};
const GR_ACC={tote:0,tracolla:0,pochette:0,zaino:0,tacco:1,stivale:1,sneaker:1,cappello:2,baseball:2,berretto:2,occhiali:3,orologio:4,cintura:5,guanti:6,sciarpa:7,foulard:7,cravatta:8,papillon:8,ombrello:9,secchiello:0,bauletto:0,ballerina:1,mocassino:1,sandalo:1,pescatore:2,portafoglio:10,borsone:0,cartella:0,marsupio:0,ciabatta:1,cerchietto:2,portachiavi:10};
const grAcc=s=>s.t==='schizzo'?({borsa:0,cappello:2}[s.v]??10):GR_ACC[s.t];
const GR_GIO={anello:0,collana:1,bracciale:2,orecchini:3,ciondolo:4,spilla:5,tiara:6};
const grCapo=m=>{const p=m[2];return{gonna:4,pantaloni:5,tuta:6,libera:7}[m[1]]??(p.collo==='revers'?0:p.lung>.45?1:['camicia','fiocco','coreana'].includes(p.collo)?2:3)};
// r = reparto, g = categoria del catalogo; c = famiglia usata per vestire il look
const LA={tote:'Donna',tracolla:'Donna',pochette:'Donna',tacco:'Donna',cravatta:'Uomo',papillon:'Uomo',foulard:'Donna',secchiello:'Donna',bauletto:'Donna',ballerina:'Donna',sandalo:'Donna',cerchietto:'Donna',cartella:'Uomo'};
const TUTTO=[...CATALOGO.map((c,i)=>({n:c[0],s:ACC[c[1]].n,c:ACC[c[1]].cat,r:'Accessori',l:LA[c[1]]||'Unisex',g:REPARTI.Accessori[GR_ACC[c[1]]],f:()=>nuovoAcc(i)})),...GIOIE.map((g,i)=>({n:g[0],s:TIPI[g[1].t],c:'Preziosi',r:'Preziosi',l:g[2]||'Donna',g:REPARTI.Preziosi[GR_GIO[g[1].t]],f:()=>nuovoGio(i)})),...MODELLI.map((m,i)=>{const g=REPARTI.Abbigliamento[grCapo(m)];return{n:m[0],s:m[1]==='libera'?'Disegni tu la linea':g,c:'Abbigliamento',r:'Abbigliamento',l:LINEE[m[6]||'donna'],g,f:()=>nuovoCapo(i)}})];
// i progetti approvati entrano nel catalogo accanto ai modelli base
const miei=()=>CREA.filter(c=>c.spec.sch?.stato==='Approvato'&&['capo','accessorio','gioiello'].includes(c.tipo)).map(c=>{const s=c.spec,r=c.tipo==='capo'?'Abbigliamento':c.tipo==='accessorio'?'Accessori':'Preziosi',g=REPARTI[r][c.tipo==='capo'?grCapo([0,s.base,s.p]):c.tipo==='accessorio'?grAcc(s):GR_GIO[s.t]];return{n:c.nome,s:g,r,g,l:c.tipo==='capo'?LINEE[s.linea||'donna']:LA[s.t]||'Unisex',c:r,mio:c.id,f:()=>c}});
const quanti=(r,g)=>[...miei(),...TUTTO].filter(t=>(!r||t.r===r)&&(!g||t.g===g)).length;
const EROI=['Notte','Milano','Solitario Aurora','Rossa','Contessa','Aviatore','Amazzone','Abito Scala'].map(n=>TUTTO.findIndex(t=>t.n===n));
function catalogo(){
  const V=U.rep?[['','Tutto'],...REPARTI[U.rep].map(g=>[g,g])]:Object.keys(REPARTI).map(k=>[k,k]);
  $('#ero').hidden=!!U.rep;$('#tit').hidden=!U.rep;$('#tit').textContent=U.gru||U.rep;
  $('#fc').innerHTML=V.map(([v,l])=>`<button data-act="${U.rep?'gruppo':'reparto'}" data-v="${v}" ${U.rep?`aria-pressed="${U.gru===v}"`:''}>${l}</button>`).join('')+`<input id="cerca" type="search" placeholder="Cerca nel catalogo" aria-label="Cerca nel catalogo" value="${esc(U.cerca)}">`;griglia_();
  $('#ide').innerHTML=`<div class="dis_"><svg viewBox="0 0 120 90" aria-hidden="true"><path d="M22 38c14-3 60 2 76-2 3 14 7 30 8 45-30 4-66 0-92 2 1-14 4-32 8-45z"/><path d="M40 38C40 8 80 6 81 37"/><path d="M20 55c26 6 60 5 84-1"/></svg><div><h2>Disegnalo tu</h2><p>Bastano due tratti, anche storti: borsa, vestito, cappello o gioiello. Il sito lo rende un prodotto vero, da rifinire al centimetro.</p><button class="pri" data-act="schizzo">Apri il foglio</button></div></div>`+(sample?`<div><h2>Descrivi la tua idea</h2><textarea class="fi" id="idea" aria-label="Descrivi la tua idea" placeholder="Una borsa a mano in cocco verde scuro con un charm a cuore, oppure un anello in oro rosa con smeraldo a goccia">${esc(U.idea)}</textarea><button class="pri" data-act="idea" ${U.pensa?'disabled':''}>${U.pensa?'Sto creando…':'Crea'}</button></div>`:'')+`<div><h2>Parti da una foto</h2><p style="margin:12px 0">Carica l'immagine di un abito o di un accessorio: togli lo sfondo, cambia colore e tessuto, modifica la linea.</p><label class="car sec">Carica una foto<input type="file" id="ffoto" accept="image/*"></label></div>`;
}
function griglia_(){if(!$('#lin'))return;$('#lin').innerHTML=[['','Tutte le linee'],['Donna','Donna'],['Uomo','Uomo'],['Unisex','Unisex']].map(([v,l])=>`<button data-act="linea" data-v="${v}" aria-pressed="${(U.lin||'')===v}">${l}</button>`).join('')+`<select id="fcap" aria-label="Capsule"><option value="">Tutte le capsule</option>${CAPSULE.map(c=>`<option ${U.cap===c[0]?'selected':''}>${c[0]}</option>`).join('')}</select>`;const q=U.cerca.toLowerCase(),L=[...miei().map(t=>[t,0]),...TUTTO.map((t,i)=>[t,i])].filter(([t])=>(!U.lin||t.l===U.lin||t.l==='Unisex')&&(!U.rep||t.r===U.rep)&&(!U.gru||t.g===U.gru)&&(!U.cap||CAPS_DI.get(t.n)===U.cap)&&(!q||(t.n+' '+t.s+' '+t.r+' '+t.g).toLowerCase().includes(q)));
  const kf=[U.lin,U.rep,U.gru,U.cap,q].join();if(U.kf!==kf){U.kf=kf;U.lim=60}const L0=L;$('#gc').innerHTML=L.slice(0,U.lim).map(([t,i])=>`<button data-act="${t.mio?'scegliMio':'scegli'}" data-v="${t.mio?esc(t.mio):i}"><span class="im">${mini(t.f())}</span><b>${esc(t.n)}</b><small>${t.mio?'<em>Collezione RMO</em>, ':''}${esc(t.s)}${t.l==='Uomo'?', uomo':''}</small></button>`).join('')||'<p style="padding:30px 0">Nessun articolo trovato. Prova con un\'altra parola.</p>';$('#gpiu').innerHTML=`<span>${Math.min(U.lim,L0.length)} di ${L0.length} articoli</span>${L0.length>U.lim?'<button class="sec" data-act="altri">Mostra altri</button>':''}`}
function eroe(){if(U.rep)return;const t=TUTTO[EROI[U.ero]],d=t.f();$('#enome').textContent=t.n;$('#edesc').textContent=t.s;vivo3(d.spec,$('#tlero'),true)}

// ---- miniature 3D, una alla volta quando sono visibili ----
const mk={},coda=[];let gira_=false;
const chiaveM=(d,man)=>'m'+[...JSON.stringify([d.spec.t,d.spec.v,d.spec.f,d.spec.z,d.spec.p,d.spec.base,d.spec.pt,d.spec.pezzi,d.spec.items,d.spec.mod,d.spec.segni,d.spec.det,d.spec.aree,d.spec.solo,d.spec.trac,d.spec.cuc,d.spec.gu,d.spec.pz,d.tipo==='gioiello'?{...d.spec,sch:0}:0,d.spec.m,man])].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7);
function mini(d,man=true,px=440){const k=chiaveM(d,man);if(d.tipo==='foto'){const u=immagine(d.spec.img);return`<img alt="" ${u?`src="${u}"`:''}>`}if(!mk[k])mk[k]={d:copia(d),man,px};return`<img alt="" data-m="${k}" ${mk[k].u?`src="${mk[k].u}"`:''}>`}
const occhio=new IntersectionObserver(L=>{for(const e of L)if(e.isIntersecting){occhio.unobserve(e.target);const k=e.target.dataset.m;if(mk[k]&&!mk[k].u&&!coda.includes(k))coda.push(k)}lavora()},{rootMargin:'300px'});
new MutationObserver(()=>$$('img[data-m]:not([src]):not([data-o])').forEach(i=>{i.dataset.o=1;occhio.observe(i)})).observe(document.body,{childList:true,subtree:true});
async function lavora(){if(gira_)return;gira_=true;while(coda.length){if(G3.morto){gira_=false;return}if(SPOT.on){await new Promise(r=>setTimeout(r,600));continue}const k=coda.shift(),m=mk[k];if(!m||m.u)continue;try{m.u=await foto3(m.d,m.px,0,0,m.man)}catch(e){m.u=''}if(!m.u&&(m.prove=(m.prove||0)+1)<4)coda.push(k);if(m.u)$$(`img[data-m="${k}"]`).forEach(i=>i.src=m.u);await new Promise(r=>setTimeout(r,tr0||RA.on||VR.on&&VR.modo==='vivo'?160:16))}gira_=false}
async function stampe(sp,w=600,h=800){    // tele con grafica e testi, per il 3D
  const o={},L=sp.items||[];if(!L.length)return null;for(const lato of['fronte','retro']){const I=L.filter(i=>(i.lato||'fronte')===lato);if(!I.length)continue;const c=tela(sp.t?800:1200,sp.t?800:1600);await suItems(c.getContext('2d'),I,c.width/w);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;o[lato]=t}return o}
const misT=sp=>sp.t?[400,400]:[600,800];
async function foto3(d,px=900,rx=0,ry=0,man=true){await prepara(stoffe(d.spec));const s=d.spec.items?.length&&d.tipo!=='foto'?await stampe(d.spec,...misT(d.spec)):null,v=G3.stampe;G3.stampe=s;try{return gioPng(d.spec,px,rx,ry,man)}finally{G3.stampe=v}}
function dentroItem(it){const c=col(it.c,'#d0aa62'),c2=col(it.c2,'#ffffff');if(it.k==='motivo')return(MOTIVI[it.m]||MOTIVI.cuore)[1](c,c2);if(it.k==='testo')return`<text text-anchor="middle" dominant-baseline="central" font-size="64" font-family="'${FONT[it.f]?it.f:'Italiana'}', serif" fill="${c}">${esc(it.t)}</text>`;const q=clamp(+it.q||1,.1,10);return`<image href="${immagine(it.img)}" x="-100" y="${-100*q}" width="200" height="${200*q}"/>`}
const tr=it=>`translate(${n1(+it.x||0)} ${n1(+it.y||0)}) rotate(${n1(+it.r||0)}) scale(${(it.fl?-1:1)*(+it.s||1)} ${+it.s||1})`;
const items=L=>L.map(it=>`<g data-it="${esc(it.id)}" transform="${tr(it)}">${dentroItem(it)}</g>`).join('');
const avvolgi=(w,h,W,H_,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H_}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
async function suItems(g,L,k){for(const it of L){g.save();g.scale(k,k);g.translate(it.x,it.y);g.rotate(it.r*Math.PI/180);g.scale((it.fl?-1:1)*it.s,it.s);
  if(it.k==='testo'){await document.fonts.load(`64px "${it.f}"`).catch(()=>{});g.font=`64px "${it.f}", serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col(it.c);g.fillText(it.t,0,0)}
  else if(it.k==='img'){const u=immagine(it.img);if(u)g.drawImage(await carica(u),-100,-100*it.q,200,200*it.q)}
  else if(it.k==='motivo'){const z=Math.max(60,Math.round(120*it.s*k));g.drawImage(await carica(avvolgi(120,120,z,z,`<g transform="translate(60 60)">${dentroItem(it)}</g>`)),-60,-60,120,120)}g.restore()}}
// disegno tecnico 2D (capi) e foto, per schede e PDF
const base=(d,man,o)=>con(o,()=>{const r=capo(d.spec);return{defs:r.b.defs.join(''),o:r.o,clip:r.clip,h:r.h,mis:r.mis,q:o?.quote?quote(r.mis,d):''}});
function svgDi(d,man,o){if(d.tipo!=='capo')return mini(d,man);const b=base(d,false,o);return`<svg viewBox="0 0 600 800" aria-hidden="true"><defs>${b.defs}</defs>${b.o}${items((d.spec.items||[]).filter(i=>(i.lato||'fronte')===(o?.lato||'fronte')))}${b.q}</svg>`}
async function suTela(d,larg,man,o={}){
  if(d.tipo==='capo'&&o.tec){const k=larg/600,c=tela(larg,Math.round(800*k)),g=c.getContext('2d'),b=base(d,false,o);g.drawImage(await carica(avvolgi(600,800,c.width,c.height,`<defs>${b.defs}</defs>${b.o}`)),0,0);await suItems(g,(d.spec.items||[]).filter(i=>(i.lato||'fronte')===(o.lato||'fronte')),k);if(b.q)g.drawImage(await carica(avvolgi(600,800,c.width,c.height,b.q)),0,0);return c}
  if(d.tipo==='foto'&&d!==D.foto){const u=await imgPronta(d.spec.img),i=u&&await carica(u),c=tela(i?.width||600,i?.height||600),g=c.getContext('2d');if(i)g.drawImage(i,0,0);await suItems(g,d.spec.items||[],1);return c}
  if(d.tipo==='foto'){const c=tela(F.base.width,F.base.height),g=c.getContext('2d');g.drawImage(F.base,0,0);await suItems(g,d.spec.items||[],1);return c}
  const u=await foto3(d,larg,0,0,man),i=await carica(u),c=tela(larg,larg);c.getContext('2d').drawImage(i,0,0);return c;
}

// ---- cronologia ----
function segna(){const h=H[chi()]||(H[chi()]={s:[],i:-1}),j=JSON.stringify(doc());if(h.s[h.i]===j)return;h.s.length=h.i+1;h.s.push(j);if(h.s.length>80)h.s.shift();h.i=h.s.length-1;stato();bozza()}
function vai(n){const h=H[chi()];if(!h||!h.s[h.i+n])return;h.i+=n;D[chi()]=JSON.parse(h.s[h.i]);U.sel=null;tutto();bozza()}
function stato(){if(!TABS[vista])return;const h=H[vista]||{s:[],i:0};$('[data-act=indietro]').disabled=!(h.i>0||foto_()&&F.su.length);$('[data-act=avanti]').disabled=!(h.i<h.s.length-1||foto_()&&F.giu.length)}
let tb;function bozza(){clearTimeout(tb);tb=setTimeout(()=>{try{localStorage.setItem('rmo.v3',JSON.stringify({D,vista,sv:U.sv}))}catch(e){}},400)}
function bozzaFoto(){try{if(F.base)localStorage.setItem('rmo.foto3',F.base.toDataURL('image/webp',.85))}catch(e){}}

// ---- palco 3D ----
let tr0=null,giraA=0,attesa=0,ultimo='';
// se cambiano solo i colori non ricostruisce il modello: cambia la stoffa alle parti già montate
const senzaZ=s=>JSON.stringify({...s,z:0,sch:0});
function rivesti(sp){
  if(conEstro(sp)||G3.ult&&conEstro(JSON.parse(G3.ult)))return false;
  if(!G3.ult||!sp.z||U.rapido||!G3.viv||G3.viv!==G3.mond.children[0]||sp.items?.length)return false;const v=JSON.parse(G3.ult);if(!v.z||senzaZ(v)!==senzaZ(sp))return false;
  const camb=Object.keys(sp.z).filter(k=>JSON.stringify(v.z[k])!==JSON.stringify(sp.z[k]));if(!camb.length||camb.some(k=>[sp,v].some(s=>s.z[k].t==='pizzo'||s.z[k].t==='foto')||v.z[k].f!==sp.z[k].f||v.z[k].t!==sp.z[k].t))return false; // il materiale cambia anche le pieghe: lì si ricostruisce
  const S=[],V={};for(const k of camb)V[k]=[{},{due:true},{due:false}].map(o=>[stoffa(v.z[k],o),stoffa(sp.z[k],o)]);let ok=true;
  G3.viv.traverse(o=>{if(!o.material||!ok)return;const z=o.userData.z,m=o.userData.vero||o.material;for(const k of camb){const p=V[k].find(p=>p[0]===m);if(!p)continue;if(z===k)S.push([o,p[1]]);else if(!z||v.z[z]===undefined)ok=false}});
  if(!ok||!S.length)return false;const cop=new Map(),usati=new Set();G3.viv.traverse(o=>{if(o.material&&!S.some(x=>x[0]===o))usati.add(o.material)});for(const[o,m]of S){const w=o.userData.vero||o.material;if(!w.map&&!m.map&&!usati.has(m))cop.set(m,w.color.clone())}
  if(!RA.viva)MAG.onda(MAG.pross,[...cop]);for(const[o,m]of S){o.material=m;delete o.userData.vero}G3.ult=JSON.stringify(sp);return true;
}
async function vivo3(sp,dove,ruota,tieni){
  if(!G3.avvia()){dove.innerHTML='<p style="padding:20% 8%;text-align:center">Il 3D non è disponibile in questo browser. Prova con Chrome, Edge o Safari aggiornati.</p>';return}
  if(!tieni)G3.daZero=true;const n=++attesa;await prepara(stoffe(sp));const st=sp.items?.length?await stampe(sp,...misT(sp)):null;if(n!==attesa)return;if(G3.daZero){tieni=false;G3.daZero=false}
  G3.stampe=st;if(!dove.contains(G3.r.domElement)){dove.innerHTML='';dove.append(G3.r.domElement);G3.r.domElement.style.cssText='width:100%;height:100%;display:block;cursor:grab;touch-action:none'}
  if(!tieni){if(!U.aperto)G3.rx=G3.ry=G3.rz=0;G3.zoom=RA.on?.6:vista==='studio'&&!stretto2()?.84:1;G3.perno=null;G3.pos=null;G3.sca=1;G3.osc=0;RA.vola=false}G3.dove=dove;if(tieni&&rivesti(sp)){G3.ridisegna();return}const tm=performance.now();G3.q=U.rapido?.5:1;G3.mv=true;try{G3.monta(sp)}finally{G3.q=1;G3.mv=false}G3.ult=U.rapido?null:JSON.stringify(sp);G3.costo=performance.now()-tm;G3.viv=G3.mond.children[0];G3.spv={t:sp.t,base:sp.base,v:sp.v};if(BAN.on)BAN.rinnova();if(MOD.attivo()){MOD.anello();$('#mgiro')?MOD.leggi():pannello()}if(vista==='studio'){if(!tieni)MAG.appare();else if(!U.rapido&&G3.ult&&sp.z&&JSON.stringify(sp.z)!==JSON.stringify(JSON.parse(G3.ult).z))MAG.onda(MAG.pross)}G3.ridisegna();cancelAnimationFrame(giraA);if(ruota&&!matchMedia('(prefers-reduced-motion:reduce)').matches){let t=performance.now();const f=x=>{if(vista!=='catalogo')return;const dt=Math.min(60,x-t);if(dt>30){t=x;if(!tr0&&!document.hidden&&$('#cat').scrollTop<500){G3.ry+=dt*.00035;G3.ridisegna()}}giraA=requestAnimationFrame(f)};giraA=requestAnimationFrame(f)}
}
// un solo disegno per fotogramma; se il computer fatica, la risoluzione scende da sola, e a fermo torna piena
const QD={pr:0,t:0,m:16,n:0,o:0,fin:0,in_:0};
const prMax=()=>Math.min(typeof RA!=='undefined'&&RA.on?1.25:2,devicePixelRatio||1);
function dipingi(fermo){
  QD.in_=0;if(VR.on||SPOT.on||G3.morto)return;const b=G3.dove;if(!b||!b.clientWidth||!b.contains(G3.r.domElement))return;const t=performance.now(),dt=t-QD.t,mx=prMax();QD.t=t;
  if(!QD.pr||QD.pr>mx)QD.pr=mx;if(!fermo&&dt<600){QD.m+=(dt-QD.m)*.12;if(++QD.n>14){if(QD.m>25&&QD.pr>.6){QD.pr=Math.max(.6,QD.pr*.8);QD.n=0;QD.m=18}else if(QD.m<15&&QD.pr<mx&&QD.n>90){QD.pr=Math.min(mx,QD.pr*1.15);QD.n=0}}}
  const ks=[G3.rx,G3.ry,G3.rz,G3.zoom,G3.perno?.x,G3.perno?.y,G3.perno?.z,G3.pos?.x,G3.pos?.y,G3.sca,G3.osc,G3.viv?.uuid].join();G3.off2=!fermo&&G3.omb===QD.omb&&(ks===QD.ks||dt<140&&t-QD.o<95); // l'ombra resta valida solo se nessun'altra anteprima l'ha ridisegnata
  if(!G3.off2){QD.o=t;QD.ks=ks}const ra=typeof RA!=='undefined'&&RA.on;
  try{conLuce(()=>G3.disegna(b.clientWidth,b.clientHeight,fermo&&!ra?mx:QD.pr))}finally{G3.off2=false;QD.omb=G3.omb}
  clearTimeout(QD.fin);if(QD.pr<=.62&&QD.m>30)MAG.lite=true;if(MAG.attivo||RA.on&&!document.hidden)return G3.ridisegna();if(!fermo)QD.fin=setTimeout(()=>dipingi(true),160);
}
let qmic=0;G3.subito=()=>{if(!qmic){qmic=1;queueMicrotask(()=>{qmic=0;dipingi(false)})}}; // dopo una miniatura: rimette la scena prima che lo schermo si aggiorni
G3.ridisegna=()=>{if(!QD.in_)QD.in_=requestAnimationFrame(()=>dipingi(false))};
const stretto2=()=>matchMedia('(max-width:760px)').matches;
const osserva=new ResizeObserver(()=>{if(G3.pronto)G3.ridisegna()});for(const e of['#campo','#tlero'])osserva.observe($(e));
let rq=0;const ridisegna=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;disegna()})};
function disegna(){
  if(vista==='scheda')return totali();if(!TABS[vista])return;const f=foto_();$('#gl').hidden=f;$('#foglio').hidden=!f;
  if(f){const d=doc();$('#foglio').style.setProperty('--r',d.spec.w/d.spec.h);disSvg();telaFoto();return}
  if($('#bban')){const z=doc().spec.z,q=$('#bban');q.hidden=!!doc().spec.pezzi||!z&&doc().tipo!=='gioiello';q.innerHTML=z?'<b>Tavolo</b><span>Taglia e cuci</span>':'<b>Banco</b><span>Lavora da orafo</span>'}vivo3(doc().spec,BAN.on?$('#ban3'):$('#gl'),false,ultimo===vista+(doc().spec.t||doc().spec.base));ultimo=vista+(doc().spec.t||doc().spec.base);disSvg();
}
const puntatori=new Map();
const zmx=()=>vista==='studio'?ZMAX:5,gmx=()=>vista==='studio'?1.75:1.3;
function presa(el){
  el.addEventListener('pointerdown',e=>{if(!G3.pronto)return;puntatori.set(e.pointerId,[e.clientX,e.clientY]);el.setPointerCapture(e.pointerId);cancelAnimationFrame(lTween);cancelAnimationFrame(lSpinta);tr0={g:1,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,lt:e.timeStamp,vx:0,vy:0,rx:G3.rx,ry:G3.ry,m:0,z:G3.zoom,d:0,pan:vista==='studio'&&(e.button===2||e.shiftKey)};if(MOD.t){MOD.fine(true)}else if(EST.attivo()&&!tr0.pan&&puntatori.size===1&&EST.prendi(e.clientX,e.clientY))tr0.est=1;else if(DET.attivo()&&!tr0.pan&&puntatori.size===1&&DET.prendi(e.clientX,e.clientY))tr0.det=1;else if(MOD.attivo()&&MOD.at!=='gira'&&!tr0.pan&&puntatori.size===1&&MOD.inizia(e.clientX,e.clientY))tr0.mod=1});
  el.addEventListener('pointermove',e=>{if(!tr0?.g||!puntatori.has(e.pointerId))return;puntatori.set(e.pointerId,[e.clientX,e.clientY]);if(tr0.est){EST.passa(e.clientX,e.clientY);return}if(tr0.det){DET.trascina(e.clientX,e.clientY);return}if(tr0.mod&&MOD.t){MOD.muovi(e.clientX,e.clientY);return}if(puntatori.size===2){const[a,b]=[...puntatori.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(!tr0.d){tr0.d=d;tr0.px=mx;tr0.py=my}G3.zoom=clamp(tr0.z*d/tr0.d,.5,zmx());if(vista==='studio'){sposta(mx-tr0.px,my-tr0.py);tr0.px=mx;tr0.py=my}tr0.m=9}else if(tr0.d)return;else if(tr0.pan){sposta(e.clientX-tr0.lx,e.clientY-tr0.ly);tr0.lx=e.clientX;tr0.ly=e.clientY;tr0.m=9}else{const dt=Math.max(1,e.timeStamp-tr0.lt);tr0.vx=.6*tr0.vx+.4*(e.clientX-tr0.lx)/dt;tr0.vy=.6*tr0.vy+.4*(e.clientY-tr0.ly)/dt;tr0.lx=e.clientX;tr0.ly=e.clientY;tr0.lt=e.timeStamp;tr0.m=Math.max(tr0.m,Math.hypot(e.clientX-tr0.x,e.clientY-tr0.y));G3.ry=tr0.ry+(e.clientX-tr0.x)*.01;G3.rx=clamp(tr0.rx+(e.clientY-tr0.y)*.008,-gmx(),gmx())}G3.ridisegna()});
  const su=e=>{puntatori.delete(e.pointerId);if(!tr0?.g)return;const t=tr0;if(puntatori.size)return;tr0=null;if(t.est){EST.posa();return}if(t.det){DET.posa();return}if(t.mod){MOD.fine(e.type!=='pointerup');return}if(e.type==='pointerup'&&vista==='studio'){if(t.m<5){if(e.timeStamp-(U.tap||0)<330){U.tap=0;fuoco(e.clientX,e.clientY)}else{U.tap=e.timeStamp;tocca(e)}}else if(!t.d&&!t.pan&&e.timeStamp-t.lt<60)lancia(t.vx,t.vy)}};el.addEventListener('pointerup',su);el.addEventListener('pointercancel',su);
}
presa($('#gl'));presa($('#tlero'));presa($('#ban3'));$('#gl').addEventListener('wheel',e=>{e.preventDefault();G3.zoom=clamp(G3.zoom*Math.exp(-e.deltaY*.0012),.5,zmx());G3.ridisegna()},{passive:false});$('#gl').addEventListener('contextmenu',e=>e.preventDefault());
function tocca(e){            // tocco su una parte: apre i suoi materiali
  const h=colpo(e.clientX,e.clientY),z=h?.object.userData.z;if(h?.object.userData.det){DET.sel=h.object.userData.det;TAB.studio='agg';pannello();return}if(DET.attivo()||TAB.studio==='est')return;
  if(h&&doc().tipo==='gioiello'){const m=[].concat(h.object.material)[0].metalness===1;TAB.studio=m?'mat':'pie';if(RA.on)RA.tab=m?'col':'mat';pannello();return}
  if(z&&ZONE(doc())[z]&&doc().tipo!=='gioiello'){U.zona=z;TAB.studio='mat';if(RA.on&&RA.tab==='for')RA.tab='col';pannello();lampeggia(z)}}

// ---- disegno interattivo nel pannello (capi e grafica) e sopra la foto ----
const scelto=()=>U.sel&&(doc().spec.items||[]).find(i=>i.id===U.sel);
function disSvg(){
  const f=foto_(),s=f?$('#svg'):$('#dis');if(!s)return;const d=doc();let o='',w=600,h=800;U.h=[];
  if(f){w=d.spec.w;h=d.spec.h;o='<rect width="100%" height="100%" fill="transparent"/>';if(F.crop){const[a,q,c,e]=F.crop;o+=`<path fill-rule="evenodd" d="M0 0H${w}V${h}H0ZM${a} ${q}H${c}V${e}H${a}Z" fill="#000" opacity=".6"/><rect x="${Math.min(a,c)}" y="${Math.min(q,e)}" width="${Math.abs(a-c)}" height="${Math.abs(q-e)}" fill="none" stroke="#d0aa62" stroke-width="3"/>`}}
  else if(d.tipo==='capo'){const gra=TAB.studio==='gra',b=base(d,false,{lato:gra?U.lato:'fronte',tec:!gra});o=`<defs>${b.defs}</defs>${b.o}`;if(!gra){U.h=b.h;o+=b.h.map((m,i)=>`<g data-h="${i}" class="man"><circle cx="${n1(m.x)}" cy="${n1(m.y)}" r="30" fill="transparent" stroke="none"/><circle cx="${n1(m.x)}" cy="${n1(m.y)}" r="12"/></g>`).join('')}}
  else{w=h=400;o='<rect width="400" height="400" fill="#1f1b17"/>'}
  if(f||TAB.studio==='gra')o+=items((d.spec.items||[]).filter(i=>f||(i.lato||'fronte')===U.lato));s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.innerHTML=o;
  const it=scelto(),g=it&&s.querySelector(`[data-it="${it.id}"]`);if(g){const q=g.getBBox(),k=1/it.s*(f?w/600:1),e=document.createElementNS('http://www.w3.org/2000/svg','g');e.setAttribute('transform',tr(it));e.innerHTML=`<rect x="${q.x-6*k}" y="${q.y-6*k}" width="${q.width+12*k}" height="${q.height+12*k}" fill="none" stroke="#d0aa62" stroke-width="${3*k}" stroke-dasharray="${8*k} ${5*k}" pointer-events="none"/><circle data-ang="1" cx="${q.x+q.width+6*k}" cy="${q.y+q.height+6*k}" r="${17*k}" fill="#d0aa62" stroke="#14110d" stroke-width="${2.5*k}" style="cursor:nwse-resize"/>`;s.append(e)}
}
let tT=0;const tresto=()=>{clearTimeout(tT);tT=setTimeout(()=>{U.rapido=true;disegna()},60)};
function telaFoto(){if(!F.base)return;const c=$('#cfoto'),w=F.base.width,h=F.base.height;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(F.base,0,0);const s=$('#sel');s.width=w;s.height=h;if(F.piena()){const q=s.getContext('2d'),I=q.createImageData(w,h),m=F.mask;for(let i=0;i<m.length;i++)if(m[i]){const b=((i%w+(i/w|0))>>3)%2;I.data.set(b?[208,170,98,255]:[20,17,13,255],i*4)}q.putImageData(I,0,0)}}
document.addEventListener('pointerdown',e=>{
  const s=e.target.closest('#dis,#svg');if(!s)return;const m=s.getScreenCTM().inverse(),pt=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[p.x,p.y]},[x,y]=pt(e),t=e.target,h=t.closest('[data-h]'),a=t.closest('[data-ang]'),i=t.closest('[data-it]');s.setPointerCapture(e.pointerId);let r=null;
  if(a){const it=scelto();r={a:it,d:Math.hypot(x-it.x,y-it.y),s:it.s,r:it.r,w:Math.atan2(y-it.y,x-it.x)}}else if(h)r={h:+h.dataset.h};
  else if(i){U.sel=i.dataset.it;const it=scelto();r={i:it,dx:it.x-x,dy:it.y-y};if(foto_())TAB.foto='dec';pannello();if(!foto_())disSvg()}
  else{if(U.sel){U.sel=null;pannello();disSvg();if(!foto_())return}
    if(foto_()&&F.base){const T=F.T,X=clamp(Math.round(x),0,F.base.width-1),Y=clamp(Math.round(y),0,F.base.height-1);if(TAB.foto==='img'&&T.taglia){F.crop=[X,Y,X,Y];r={cr:1}}else if(TAB.foto==='col'){if(T.att==='bacchetta'){F.allagata(X,Y,T.agg||e.shiftKey);telaFoto();pannello()}else{F.pennella(X,Y,T.att==='pennello'?1:0);r={pe:1};telaFoto()}}else if(TAB.foto==='mod'){F.segna();F.src=null;r={mo:1,x:X,y:Y}}}}
  tr0=r&&{...r,pt,svg:foto_()?'#svg':'#dis'};
});
document.addEventListener('pointermove',e=>{if(!tr0||tr0.g)return;const[x,y]=tr0.pt(e);
  if(tr0.i){tr0.i.x=x+tr0.dx;tr0.i.y=y+tr0.dy;disSvg()}else if(tr0.a){tr0.a.s=clamp(tr0.s*Math.hypot(x-tr0.a.x,y-tr0.a.y)/tr0.d,.03,6);let r=tr0.r+(Math.atan2(y-tr0.a.y,x-tr0.a.x)-tr0.w)*57.2958;r=((r+540)%360)-180;tr0.a.r=Math.abs(r)<4?0:r;disSvg()}
  else if(tr0.h!=null){const m=U.h[tr0.h],d=doc();if(!m)return;if(m.pt!=null){const N=d.spec.pt.length;d.spec.pt[m.pt]=[clamp(x-300,4,285),clamp(y,40,770)]}else Object.assign(d.spec.p,m.s(x,y));disSvg();tresto()}
  else if(tr0.cr){F.crop[2]=clamp(x,0,F.base.width);F.crop[3]=clamp(y,0,F.base.height);disSvg()}else if(tr0.pe){F.pennella(x,y,F.T.att==='pennello'?1:0);telaFoto()}else if(tr0.mo){const dx=x-tr0.x,dy=y-tr0.y;if(Math.hypot(dx,dy)>2){F.spingi(tr0.x,tr0.y,dx,dy);tr0.x=x;tr0.y=y;telaFoto()}}});
const fine=()=>{if(!tr0||tr0.g)return;const t=tr0;tr0=null;if(t.mo){bozzaFoto();stato()}else if(t.pe||t.cr)pannello();else{clearTimeout(tT);U.rapido=false;segna();disegna();pannello()}};document.addEventListener('pointerup',fine);document.addEventListener('pointercancel',fine);

// ---- pannello ----
const slid=(p,l,mi=0,ma=1,st=.01)=>`<label class="sl" for="s-${p}"><span>${l}</span><input type="range" id="s-${p}" data-p="${p}" min="${mi}" max="${ma}" step="${st}" value="${leggi(p)??0}"></label>`;
const chips=(p,o)=>`<div class="ch">${Object.entries(o).map(([k,l])=>`<button data-set="${p}" data-v="${esc(k)}" aria-pressed="${String(leggi(p))===k}">${Array.isArray(l)?l[0]:l}</button>`).join('')}</div>`;
const uchips=(k,o)=>`<div class="ch">${Object.entries(o).map(([v,l])=>`<button data-u="${k}" data-v="${esc(v)}" aria-pressed="${U[k]===v}">${l}</button>`).join('')}</div>`;
const colori=(p,l,v=leggi(p),pre='set')=>`<h3>${l}</h3><div class="co">${COLORI.map(c=>`<button data-${pre}="${p}" data-v="${c}" style="background:${c}" aria-label="Colore ${c}" aria-pressed="${v===c}"></button>`).join('')}<input type="color" id="c-${p}" ${pre==='set'?'data-p':'data-up'}="${p}" value="${col(v)}" aria-label="${l}: colore libero"><input class="hex" id="h-${p}" data-hex="${pre==='set'?'p':'u'}" data-k="${p}" value="${esc(col(v))}" maxlength="7" aria-label="${l}: codice HEX"></div>`;
const campione=f=>{const b=Banco(),p=b.stoffa(f);return`<svg viewBox="0 0 70 58" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${b.defs.slice(1).join('')}</defs><rect width="70" height="58" fill="${p}"/></svg>`};
const cFin={};function campFin(k,c){const id=k+c;if(cFin[id])return cFin[id];if(!G3.avvia())return'';const v=G3.vista,R=G3.R,viv=G3.mond.children[0],z=[G3.rx,G3.ry,G3.zoom];if(viv)G3.mond.remove(viv);const m=mesh(new THREE.PlaneGeometry(1.1,.9,1,1),stoffa({t:'tinta',a:c,b:c,f:k,s:1,r:0})),s=mesh(griglia((u,v)=>{const x=(u-.5)*2.2,y=(.5-v)*1.8;return[x,y,.16*Math.sin(x*2.4+y*.9)+.06*Math.sin(x*5-y*2)]},50,40),m.material),w=new THREE.Group();w.add(s);G3.mond.add(w);G3.R=.62;G3.vista=[0,0];const im=G3.scatta(150,118,0,0,.85);if(im)cFin[id]=im;G3.mond.remove(w);s.geometry.dispose();if(viv)G3.mond.add(viv);G3.vista=v;G3.R=R;G3.subito();return cFin[id]||im}
const carBtn=(id,l,c='sec')=>`<label class="car ${c}">${l}<input type="file" id="${id}" accept="image/*"></label>`;
function pfab(p,f,fin=true){const s=p.startsWith('spec')?'set':'u2',a=s==='set'?'data-p':'data-up',F0=f.f||(doc().tipo==='accessorio'?FDEF[doc().spec.t][p.endsWith('.b')?1:0]:finDi(f));
  const LB=fin?AZ.materiali.filter(m=>['Tessuto','Pelle'].includes(m.cat)&&m.a):[];
  return`${LB.length?`<h3>Dalla libreria</h3><div class="gr">${LB.map(m=>`<button data-act="daLib" data-v="${esc(m.id)}" aria-pressed="${f.lib===m.id}"><span class="sw"><img alt="" src="${campFin(m.f,col(m.a))}"></span>${esc(m.nome)}</button>`).join('')}</div>`:''}${fin?`<h3>Materiale</h3><div class="gr">${Object.entries(FIN).map(([k,l])=>`<button data-${s}="${p}.f" data-v="${k}" aria-pressed="${F0===k}"><span class="sw"><img alt="" src="${campFin(k,col(f.a))}"></span>${l}</button>`).join('')}</div>`:''}${colori(p+'.a','Colore',f.a,s)}
  <h3>Fantasia</h3><div class="gr">${Object.entries(TESSUTI).map(([k,l])=>`<button data-${s}="${p}.t" data-v="${k}" aria-pressed="${f.t===k}"><span class="sw">${campione({...f,t:k,s:k==='foto'?.4:.7,b:col(f.b)===col(f.a)?'#f4efe6':f.b})}</span>${l}</button>`).join('')}</div>${f.t==='foto'?`<div class="ri">${carBtn('fst-'+p,'Carica la tua stampa','pri')}</div>`:''}
  ${f.t!=='tinta'&&f.t!=='foto'?colori(p+'.b','Colore della fantasia',f.b,s):''}${f.t!=='tinta'?`<label class="sl"><span>Grandezza</span><input type="range" id="s-${p}.s" ${a}="${p}.s" min=".3" max="3" step=".05" value="${f.s||1}"></label><label class="sl"><span>Inclinazione</span><input type="range" id="s-${p}.r" ${a}="${p}.r" min="0" max="180" step="5" value="${f.r||0}"></label>`:''}`}
function pdec(){
  const it=scelto(),c=doc().tipo==='capo';let o=foto_()?'':`${c?`<h3>Lato</h3>${uchips('lato',{fronte:'Fronte',retro:'Retro'})}`:''}<svg id="dis" style="margin-top:14px"></svg><p class="nota" style="margin-top:8px">Trascina gli elementi qui: li vedi subito sul modello.</p>`;
  if(it){const p='spec.items.'+doc().spec.items.indexOf(it);o+=`<div class="car2">${it.k==='testo'?`<h3>Testo</h3><input class="fi" id="t-it" data-p="${p}.t" value="${esc(it.t)}" maxlength="40" aria-label="Testo"><h3>Carattere</h3>${chips(p+'.f',FONT)}`:''}<label class="sl"><span>Grandezza</span><input type="range" id="s-is" data-p="${p}.s" min=".05" max="4" step=".01" value="${it.s}"></label><label class="sl"><span>Rotazione</span><input type="range" id="s-ir" data-p="${p}.r" min="-180" max="180" step="1" value="${it.r}"></label>${it.k!=='img'?colori(p+'.c','Colore'):''}${it.k==='motivo'?colori(p+'.c2','Secondo colore'):''}<div class="ri"><button class="sec" data-act="duplica">Duplica</button><button class="sec" data-act="togli">Elimina</button></div></div>`}
  return o+`<div class="ri"><button class="sec" data-act="testo">Aggiungi testo</button>${carBtn('fimg','Aggiungi logo o immagine')}</div><h3>Motivi</h3><div class="gr">${Object.entries(MOTIVI).map(([k,[l,f]])=>`<button data-act="motivo" data-v="${k}"><span class="sw"><svg viewBox="-70 -60 140 120" aria-hidden="true">${f('#d0aa62','#7d1423')}</svg></span>${l}</button>`).join('')}</div>`;
}
const schema=l=>l.map(x=>x.o?`<h3>${x.l}</h3>${chips('spec.p.'+x.k,x.o)}`:slid('spec.p.'+x.k,x.l)).join('');
function schede(){const d=doc();if(vista==='foto')return{img:'Immagine',col:'Ricolora',mod:'Modella',luce:'Luce',dec:'Grafica'};if(vista==='look')return{agg:'Componi'};
  if(d.tipo==='gioiello')return{est:'Crea',mat:'Metallo',pie:'Pietre',forma:'Forma',...(['collana','bracciale'].includes(d.spec.t)?{fila:'Perle'}:{}),cal:'Simmetria',agg:'Ciondoli',mis:'Modella'};if(d.tipo==='capo')return{est:'Crea',mat:'Materiali',forma:'Forma',dett:'Dettagli',agg:'Ciondoli',mis:'Modella',...(d.spec.base!=='pantaloni'?{gra:'Grafica'}:{})};return{est:'Crea',mat:'Materiali',forma:'Forma',agg:'Ciondoli',mis:'Modella',...(ACC[d.spec.t].dec?{gra:'Grafica'}:{})}}
const pietre=(p,l)=>`<h3>${l}</h3><div class="ch">${Object.entries(GEMME).map(([k,[n,c]])=>`<button data-set="${p}" data-v="${k}" aria-pressed="${leggi(p)===k}"><span style="display:inline-block;width:13px;height:13px;border-radius:50%;background:${c};margin-right:8px;vertical-align:-1px"></span>${n}</button>`).join('')}</div>`;
const btnTrac=s=>s.trac?`<div class="ri" style="margin-top:18px"><button class="sec" data-act="schrip">Modifica il disegno</button></div>`:'';
const PS={
 mat:()=>{const d=doc();if(d.tipo==='gioiello')return`<h3>Metallo</h3>${chips('spec.met',METALLI)}${!['spilla','ciondolo'].includes(d.spec.t)||['cerchio','infinito'].includes(d.spec.ciondolo)?`<h3>Lavorazione</h3>${chips('spec.fascia',FASCE)}`:''}${slid('spec.spess','Spessore')}`;
  const Z=ZONE(d);if(!Z[U.zona])U.zona=Object.keys(Z)[0];return`<h3>Parte</h3>${uchips('zona',Z)}${U.zona==='fodera'?pannInterno():''}${pfab('spec.z.'+U.zona,d.spec.z[U.zona])}${d.tipo==='accessorio'?`<h3>Metallo</h3><div class="ch">${[['#d9a93b','Oro'],['#dfe2e6','Argento'],['#e0957c','Oro rosa'],['#4a4b52','Rutenio']].map(([c,l])=>`<button data-set="spec.m" data-v="${c}" aria-pressed="${d.spec.m===c}">${l}</button>`).join('')}</div>`:''}<div class="ri" style="margin-top:22px"><button class="sec" data-act="ovunque">Usa ovunque</button><button class="sec" data-act="proponi">Proponi colori</button></div>`},
 forma:()=>{const d=doc(),s=d.spec;if(d.tipo==='accessorio'){const A_=ACC[s.t];return btnTrac(s)+`<h3>Versione</h3>${chips('spec.v',A_.v)}<h3>Proporzioni</h3>${A_.f.map((l,i)=>slid('spec.f.'+i,l)).join('')}`}
  if(d.tipo==='capo')return btnTrac(s)+`<h3>Linea</h3><div class="ch">${Object.entries(LINEE).map(([k,l])=>`<button data-set="spec.linea" data-v="${k}" aria-pressed="${(s.linea||'donna')===k}">${l}</button>`).join('')}</div><svg id="dis" style="margin-top:18px"></svg><p class="nota" style="margin-top:8px">Trascina i punti dorati per cambiare la linea.</p>${s.base==='libera'?`<div class="ri"><button class="sec" data-act="ptpiu">Aggiungi un punto</button><button class="sec" data-act="ptmeno" ${s.pt.length<5?'disabled':''}>Togli un punto</button><button class="sec" data-act="ptzero">Ricomincia</button></div>`:schema(SCHEMA_CAPO[s.base].forma)}<div class="ri"><button class="sec" data-act="man">${s.man===false?'Mostra':'Nascondi'} manichino</button></div>`;
  return`<h3>Tipo</h3>${chips('spec.t',TIPI)}${s.t==='orecchini'?`<h3>Attacco</h3>${chips('spec.chius',CHIUSO)}`:''}${['collana','orecchini'].includes(s.t)?slid('spec.lung','Lunghezza'):''}${['anello','tiara'].includes(s.t)?'':`<h3>Ciondolo</h3>${chips('spec.ciondolo',CIONDOLI)}`}${s.t==='anello'?`<h3>Incisione interna</h3><input class="fi" id="incint" data-p="spec.inc" maxlength="22" value="${esc(s.inc||'')}" placeholder="Nome, data o dedica" aria-label="Incisione interna"><div class="ri"><button class="sec" data-act="linciso">Guarda dentro</button></div>`:slid('spec.grande',s.t==='tiara'?'Altezza':'Grandezza')}${!['anello','tiara'].includes(s.t)&&!['pietra','nessuno','infinito','cerchio','caleido'].includes(s.ciondolo)?`<h3>Incisione</h3><input class="fi" id="inc" data-p="spec.testo" maxlength="14" value="${esc(s.testo)}" placeholder="Nome, data o iniziali" aria-label="Testo inciso">`:''}`},
 dett:()=>schema(SCHEMA_CAPO[doc().spec.base].dett),gra:pdec,agg:()=>PDET(),est:()=>PEST(),mis:()=>PMOD(),
 pie:()=>{const s=doc().spec;return`${s.t==='tiara'?'':`<h3>Composizione</h3>${chips('spec.disp',DISPO)}`}<h3>Taglio</h3>${chips('spec.taglio',TAGLI)}${slid('spec.dim','Grandezza')}${['fiore','grappolo'].includes(s.disp)||s.t==='tiara'?slid('spec.n','Numero',3,18,1):''}${pietre('spec.gemma','Pietra principale')}${pietre('spec.gemma2','Pietre di contorno')}<div class="ri"><button class="sec" data-act="pave">${s.pave?'Togli il pavé':'Aggiungi il pavé'}</button></div>`},
 fila:()=>{const s=doc().spec;return`<h3>Sequenza</h3><div class="ch">${s.fila.map((b,i)=>`<button data-act="grmeno" data-v="${i}" aria-label="Togli ${GRANI[b.f]}">${campGr(b)}</button>`).join('')||'<span class="nota">Vuota: ora c\'è la catena di metallo.</span>'}</div>${s.fila.length?'<div class="ri"><small>Tocca un elemento per toglierlo.</small></div>':''}<h3>Forma</h3><div class="ch">${Object.entries(GRANI).map(([k,l])=>`<button data-gr="f" data-v="${k}" aria-pressed="${U.grano.f===k}">${l}</button>`).join('')}</div><h3>Materiale</h3><div class="ch">${[['metallo',['Metallo']],...Object.entries(GEMME)].map(([k,l])=>`<button data-gr="m" data-v="${k}" aria-pressed="${U.grano.m===k}">${l[0]}</button>`).join('')}</div><div class="ri"><button class="pri" data-act="grpiu" ${s.fila.length>15?'disabled':''}>Aggiungi ${campGr(U.grano)}</button></div>`},
 cal:()=>{const s=doc().spec;return s.ciondolo==='caleido'&&!['anello','tiara'].includes(s.t)?`<p style="margin-top:18px">Traccia un segno nel cerchio: si ripete da solo e diventa metallo.</p>${uchips('pad',{linea:'Metallo',gemma:'Pietre'})}<canvas id="pad" width="640" height="640" aria-label="Foglio per tracciare"></canvas><div class="ri"><button class="sec" data-act="calmeno">Togli l'ultimo</button><button class="sec" data-act="calzero">Pulisci</button></div>${slid('spec.petali','Ripetizioni',3,16,1)}`:`<p style="margin-top:18px">Crea un ciondolo da un segno a mano libera, senza saper disegnare: tu tracci una linea, l'atelier la ripete in cerchio.</p><button class="pri" data-act="calsi">Inizia</button>`}
};
const PF={
  img:()=>`${doc().spec.es?'<p style="margin-top:18px">Questa è una foto di esempio. Carica la tua per modificarla.</p>':''}<div class="ri">${carBtn('ffoto','Carica una foto','pri')}</div><h3>Sfondo</h3><label class="sl"><span>Sensibilità</span><input type="range" id="tol2" data-t="tol" min="0" max="1" step=".01" value="${F.T.tol}"></label><div class="ri"><button class="sec" data-act="fsfondo">Togli lo sfondo</button></div><p class="nota">Funziona meglio con uno sfondo uniforme. Per i residui usa la bacchetta in «Ricolora», poi «Elimina l'area».</p>
   <h3>Inquadratura</h3><div class="ri"><button class="sec" data-act="ftaglia" aria-pressed="${!!F.T.taglia}">${F.T.taglia?'Annulla ritaglio':'Ritaglia'}</button>${F.T.taglia?`<button class="pri" data-act="ftagliaok" ${F.crop?'':'disabled'}>Conferma ritaglio</button>`:''}<button class="sec" data-act="fgira">Ruota</button><button class="sec" data-act="fspecchia">Rifletti</button></div>${F.T.taglia?'<p class="nota">Disegna un rettangolo sulla foto trascinando.</p>':''}<h3>Usa altrove</h3><div class="ri"><button class="sec" data-act="fstoffa">Usa come stampa su un capo</button><button class="sec" data-act="forig">Torna all'originale</button></div>`,
  col:()=>`<p>Scegli l'area da cambiare, poi dai un nuovo colore o tessuto. Luci e pieghe restano.</p><h3>Strumento</h3><div class="ch">${[['bacchetta','Bacchetta'],['pennello','Pennello'],['gomma','Gomma area']].map(([k,l])=>`<button data-tv="att" data-v="${k}" aria-pressed="${F.T.att===k}">${l}</button>`).join('')}</div>
   ${F.T.att==='bacchetta'?`<label class="sl"><span>Sensibilità</span><input type="range" id="tol" data-t="tol" min="0" max="1" step=".01" value="${F.T.tol}"></label><div class="ri"><button class="sec" data-act="tagg" aria-pressed="${!!F.T.agg}">${F.T.agg?'Aggiunge all\'area':'Sostituisce l\'area'}</button><button class="sec" data-act="tvic">${F.T.vicini?'Solo zona toccata':'Tutta la foto'}</button></div>`:`<label class="sl"><span>Dimensione</span><input type="range" id="dim" data-t="dim" min="0" max="1" step=".01" value="${F.T.dim}"></label>`}
   <div class="ri"><button class="sec" data-act="finv">Inverti area</button><button class="sec" data-act="fdes" ${F.piena()?'':'disabled'}>Deseleziona</button><button class="sec" data-act="fcanc" ${F.piena()?'':'disabled'}>Elimina l'area</button></div>
   <div class="ri"><button class="pri" data-act="fcol" ${F.piena()?'':'disabled'}>Applica all'area</button>${F.piena()?'':'<span class="nota">Tocca prima il capo nella foto.</span>'}</div><h3>Nuovo tessuto</h3>${pfab('dfab',U.dfab,false)}`,
  mod:()=>`<p>Trascina sul capo per allungare una manica, stringere la vita o allargare una gonna.</p><label class="sl"><span>Dimensione</span><input type="range" id="dim" data-t="dim" min="0" max="1" step=".01" value="${F.T.dim}"></label><label class="sl"><span>Forza</span><input type="range" id="forza" data-t="forza" min="0" max="1" step=".01" value="${F.T.forza}"></label><p class="nota">Pennello grande per cambiare la linea, piccolo per i dettagli.</p>`,
  luce:()=>[['lum','Luminosità'],['con','Contrasto'],['sat','Saturazione'],['cal','Calore']].map(([k,l])=>`<label class="sl"><span>${l}</span><input type="range" id="l-${k}" data-l="${k}" min="-1" max="1" step=".02" value="${F.L[k]}"></label>`).join(''),
  dec:pdec};
const PL={agg:()=>{const s=doc().spec,m=(t,i)=>`<button data-act="ladd" data-v="${i}"><span class="sw">${mini(t.f(),t.c!=='Abbigliamento')}</span>${esc(t.n)}</button>`,C=U.lcat||'Abbigliamento',mie=CREA.filter(c=>['capo','accessorio','gioiello'].includes(c.tipo));
  return`<h3>Indossa</h3>${s.pezzi.map((p,i)=>`<div class="pez">${mini(p.d,p.d.tipo!=='capo')}<span>${esc(p.d.nome)}</span><button class="ic" data-act="lvia" data-v="${i}" aria-label="Togli ${esc(p.d.nome)}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`).join('')||'<p class="nota">Il manichino è vuoto: aggiungi il primo capo.</p>'}<h3>Aggiungi</h3><div class="ch">${[...(mie.length?['I miei']:[]),'Abbigliamento','Borse','Scarpe','Preziosi','Cappelli','Altro'].map(c=>`<button data-u="lcat" data-v="${c}" aria-pressed="${C===c}">${c}</button>`).join('')}</div><div class="gr me" style="margin-top:14px">${C==='I miei'?mie.map(c=>`<button data-act="lmia" data-v="${esc(c.id)}"><span class="sw">${mini(c,c.tipo!=='capo')}</span>${esc(c.nome)}</button>`).join(''):TUTTO.map((t,i)=>[t,i]).filter(([t])=>(C==='Altro'?!['Abbigliamento','Borse','Scarpe','Preziosi','Cappelli'].includes(t.c):t.c===C)&&!/Anello|Guanti/.test(t.s)).slice(0,U.llim||60).map(([t,i])=>m(t,i)).join('')}</div>${C==='I miei'?'':'<div class="ri"><button class="sec" data-act="laltri">Mostra altri</button></div>'}`}};
const campGr=b=>{const c=b.m==='metallo'?METALLI[(doc().spec.met||'oro')][1]:(GEMME[b.m]||GEMME.perla)[1],k=`fill="${c}" stroke="#0007"`;return`<svg width="26" height="26" viewBox="-13 -13 26 26" style="vertical-align:middle" aria-hidden="true">${{sfera:`<circle r="10" ${k}/>`,sfac:`<path d="M0-11L9-5V6L0 11L-9 6V-5Z" ${k}/><path d="M-9-5L0 0L9-5M0 0V11" stroke="#0005" fill="none"/>`,cubo:`<rect x="-9" y="-9" width="18" height="18" ${k}/>`,disco:`<rect x="-4" y="-11" width="8" height="22" rx="4" ${k}/>`,oliva:`<ellipse rx="12" ry="7" ${k}/>`,stella:`<path d="M0-11L3-3H11L5 2L7 10L0 5L-7 10L-5 2L-11-3H-3Z" ${k}/>`}[b.f]}</svg>`};
function pannello(tieni=true){
  if(!TABS[vista])return;seguiInterno();if(G3.viv){const a=MOD.on_;MOD.on_=MOD.attivo();if(a||MOD.on_){MOD.anello();G3.ridisegna()}}if(RA.on){RA.dock();return}const T=schede();if(!T[TAB[vista]])TAB[vista]=Object.keys(T)[0];const t=TAB[vista],c=$('#cor'),y=c.scrollTop;
  $('#tabs').hidden=Object.keys(T).length<2;$('#tabs').innerHTML=Object.entries(T).map(([k,l])=>`<button role="tab" data-tab="${k}" aria-selected="${k===t}">${l}</button>`).join('');
  const f=document.activeElement?.id;c.innerHTML=(vista==='foto'?PF:vista==='look'?PL:PS)[t]();c.scrollTop=tieni?y:0;if(f&&c.querySelector('#'+CSS.escape(f)))$('#'+CSS.escape(f)).focus({preventScroll:true});
  if($('#pad'))pad();if(!foto_())disSvg();
  $('#viste').innerHTML=foto_()?`<span class="nota">${{img:F.T.taglia?'Trascina per disegnare il ritaglio':doc().spec.es?'Foto di esempio':'',col:'Tocca l\'area da cambiare',mod:'Trascina sul capo per deformarlo',luce:'',dec:'Trascina gli elementi'}[t]}</span>`:[['0','Tre quarti'],['1','Fronte'],['2','Lato'],['3','Retro'],...(vista==='look'?[]:[['4','Alto']])].map(([v,l])=>`<button data-act="vista3" data-v="${v}">${l}</button>`).join('')+'<button data-act="zmeno" aria-label="Riduci">−</button><button data-act="zpiu" aria-label="Ingrandisci">+</button>';
}
function tutto(){if(GEST[vista]){gestione();return}if(vista==='catalogo'){catalogo();eroe();return}if(vista==='creazioni'){lista();return}if(vista==='collezioni'){collezioni();return}if(vista==='scheda'){paginaScheda();return}
  $('#nome').value=doc().nome;$('#bsch').hidden=vista==='look';$('#bsca').hidden=!downloads;pannello();disegna();stato()}
let attuale='catalogo';
function disegnaMenu(att=attuale){
  attuale=att;const fuoco=document.activeElement?.closest('#nav')&&document.activeElement.dataset.f,ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>`,fr='<svg class="fre" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>',in_=att==='catalogo'&&vista==='catalogo';
  const voce=(r,g,l)=>`<button class="v3" data-act="mvai" data-v="${r}|${g}" data-f="${r}${g}" ${in_&&U.rep===r&&U.gru===g?'aria-current="true"':''}><span>${l}</span><small>${quanti(r,g)}</small></button>`;
  const cat=`<button class="v1" data-act="mcat" data-f="cat" aria-expanded="${U.mc}" ${att==='catalogo'?'aria-current="page"':''}>${ic('catalogo')}<span>Catalogo</span>${fr}</button>${U.mc?`<div class="tend">${Object.entries(REPARTI).map(([r,G])=>`<button class="v2" data-act="mrep" data-v="${r}" data-f="r${r}" aria-expanded="${U.mr===r}" ${in_&&U.rep===r?'aria-current="true"':''}><span>${r}</span>${fr}</button>${U.mr===r?`<div class="tend3">${voce(r,'','Vedi tutto')}${G.map(g=>voce(r,g,g)).join('')}</div>`:''}`).join('')}<button class="v2" data-act="mvai" data-v="|" data-f="tutto"><span>Tutto il catalogo</span></button></div>`:''}`;
  $('#nav').innerHTML=MENU.filter(k=>k==='panoramica'?permessa('panoramica')||permessa('produzione'):permessa(k)).map(k=>k==='catalogo'?cat:`<a class="v1" href="#${k==='panoramica'&&!permessa(k)?'produzione':k}" ${k===att?'aria-current="page"':''}>${ic(k)}<span>${VISTE[k]}</span></a>`).join('');
  $('#nav').classList.toggle('esp',U.mc);$('#velo').classList.toggle('esp',U.mc);if(fuoco)$(`#nav [data-f="${fuoco}"]`)?.focus();
}
function filtra(r,g){U.lin='';U.cap='';U.rep=r;U.gru=g;U.mr=r;U.cerca='';if(vista!=='catalogo')vaiA('catalogo');else tutto();disegnaMenu();$('#cat').scrollTop=0;scrollTo(0,0)}
function apriVista(v){
  if(!VISTE[v]&&v!=='scheda')v='catalogo';if(!permessa(v)||lab()&&v==='scheda'&&!U.schLab)v=PERMESSI[R.ruolo][0];
  if(v!=='studio'){RA.chiudi();giraDaSolo(false)}if(v!=='studio')chiudiSubito();vista=v;document.body.classList.toggle('lab',v==='studio');if(v==='studio')strumenti();U.sel=null;F.crop=null;F.T.taglia=false;ultimo='';if(!GEST[v]||U.ed&&!U.tieni)U.ed=null;U.tieni=false;U.del=null;cancelAnimationFrame(giraA);
  $('#cat').hidden=v!=='catalogo';$('#stu').hidden=!TABS[v];$('#cre').hidden=v!=='creazioni';$('#sch').hidden=v!=='scheda';$('#col').hidden=v!=='collezioni';if(v!=='collezioni')U.coll=null;$('#ges').hidden=!GEST[v];
  const att=GEST[v]?'panoramica':v==='foto'?'catalogo':v==='scheda'?'creazioni':v;disegnaMenu(att);
  if((TABS[v]||v==='scheda')&&!H[chi()])segna();tutto();$('#cor').scrollTop=0;bozza();
}
addEventListener('hashchange',()=>{apriVista(location.hash.slice(1)||'catalogo');scrollTo(0,0)});
const vaiA=v=>{if(location.hash==='#'+v)apriVista(v);else location.hash=v};
function pad(){
  const c=$('#pad'),g=c.getContext('2d'),s=doc().spec,R=300;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,640,640);
  const giri=f=>{for(let i=0;i<s.petali;i++)for(const q of s.spec?[1,-1]:[1]){g.setTransform(1,0,0,1,320,320);g.rotate(-i/s.petali*Math.PI*2);g.scale(q*R,-R);f(i===0&&q===1)}};
  g.setTransform(1,0,0,1,320,320);g.strokeStyle='#ffffff30';g.lineWidth=2;for(let i=0;i<s.petali;i++){g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(i/s.petali*6.283)*R,-Math.cos(i/s.petali*6.283)*R);g.stroke()}
  g.lineCap=g.lineJoin='round';const met=METALLI[s.met][1];
  giri(p=>{g.strokeStyle=met;g.globalAlpha=p?1:.6;g.lineWidth=.03;for(const t of s.tratti){g.beginPath();t.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}g.fillStyle=GEMME[s.gemma2][1];for(const[x,y]of s.gocce){g.beginPath();g.arc(x,y,.045,0,7);g.fill()}});g.globalAlpha=1;
  let t=null;const p=e=>{const b=c.getBoundingClientRect();let x=(e.clientX-b.left)/b.width*640,y=(e.clientY-b.top)/b.height*640;x=(x-320)/R;y=(320-y)/R;const l=Math.hypot(x,y);if(l>.95){x*=.95/l;y*=.95/l}return[Math.round(x*1000)/1000,Math.round(y*1000)/1000]};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);if(U.pad==='gemma'){if(s.gocce.length<8){s.gocce.push(p(e));segna();disegna();pad()}else avviso('Massimo 8 pietre per spicchio');return}if(s.tratti.length>=14)return avviso('Massimo 14 segni: togline uno');t=[p(e)]};
  c.onpointermove=e=>{if(!t)return;const q=p(e),l=t[t.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])<.045||t.length>60)return;t.push(q);giri(()=>{g.strokeStyle='#fff';g.lineWidth=.02;g.beginPath();g.moveTo(...l);g.lineTo(...q);g.stroke()})};
  c.onpointerup=c.onpointercancel=()=>{if(!t)return;if(t.length>1){s.tratti.push(t);t=null;segna();disegna();pad()}t=null};
}


// ---- immagini ----
async function daFile(f){if(!f||!f.type.startsWith('image/'))throw new Error('Scegli un file immagine (JPG, PNG o WebP).');const u=URL.createObjectURL(f);try{return await carica(u)}catch(e){throw new Error('Questo formato non si apre qui: salva la foto come JPG e riprova.')}finally{setTimeout(()=>URL.revokeObjectURL(u),4000)}}
async function archivia(c){             // tela -> id immagine
  const url=c.toDataURL('image/webp',.9);if(!assets){const id='loc-'+uid();IMG[id]=url;try{const l=JSON.parse(localStorage.getItem('rmo.img')||'{}');l[id]=url;localStorage.setItem('rmo.img',JSON.stringify(l))}catch(e){}return id}
  const b=await new Promise(r=>c.toBlob(r,'image/webp',.9)),r=await assets.upload(b);IMG[r.id]=url;return r.id;
}
const ridotta=(i,m)=>{const w=i.naturalWidth||i.width,h=i.naturalHeight||i.height,k=Math.min(1,m/Math.max(w,h)),c=tela(Math.round(w*k),Math.round(h*k));c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c};

const imgPronta=async id=>{if(!id)return'';immagine(id);for(let n=0;n<60&&!IMG[id];n++)await new Promise(r=>setTimeout(r,100));return IMG[id]||''};
function fotoPronta(){Object.assign(D.foto.spec,{w:F.base.width,h:F.base.height})}
async function esempio(){const d=nuovoCapo(0),z=(a,t='tinta')=>({t,a,b:'#fff',s:1,r:0});d.spec.z={corpo:z('#2f7a78'),maniche:z('#2f7a78'),dettagli:z('#16203a')};const b=capo(d.spec);F.apri(await carica(avvolgi(600,760,600,760,`<defs>${b.b.defs.join('')}</defs><rect width="600" height="760" fill="#e6ded4"/><path d="M300 60q0-34 24-34t20 24q-4 16-44 30M300 78L200 150M300 78L400 150" stroke="#8d6b4a" stroke-width="9" fill="none" stroke-linecap="round"/><g transform="translate(-120 -50) scale(1.4)">${b.o}</g>`)),600,760);D.foto.spec.es=true;fotoPronta()}
async function fotoDa(id){const u=IMG[id]||await new Promise(ok=>{immagine(id);let n=0;const t=setInterval(()=>{if(IMG[id]||n++>60){clearInterval(t);ok(IMG[id])}},100)});if(!u)throw new Error('Immagine non trovata');const i=await carica(u);F.apri(i,i.width,i.height);fotoPronta()}


// ---- idee in parole ----
const ENUM=o=>Object.keys(o).join('|');
function richiesta(){
  const T=`T={"t","a","b","s","r","f"}: t fantasia ${ENUM(TESSUTI).replace('|foto','')}; a colore principale e b colore della fantasia, esadecimali; s 0.4-2.5; r 0-180; f materiale ${ENUM(FIN)}`;
  return`Trasforma l'idea in un progetto di moda. Scegli il genere adatto e rispondi solo con JSON, in uno di questi tre formati.
ACCESSORIO: {"genere":"accessorio","nome":breve in italiano,"t":tipo,"v":versione,"f":[n,n,n],"z":{"a":T,"b":T},"m":colore del metallo}. f sono numeri 0-1. Tipi: ${Object.entries(ACC).filter(([k])=>k!=='schizzo').map(([k,a])=>`${k} (${a.n}; v ${ENUM(a.v)}; f ${a.f.join(', ')})`).join('; ')}.
CAPO: {"genere":"capo","nome","linea":"donna|uomo|unisex","base":"sopra|gonna|pantaloni|tuta","p":{...},"z":{"corpo":T,"maniche":T,"dettagli":T}}. "sopra" copre t-shirt, camicie, giacche, cappotti e abiti. In p numeri 0-1: lung (sopra .1 corto, .3 fianchi, .55 ginocchio, 1 a terra; pantaloni 0 corti, 1 lunghi), ampio, vita (1 stretta), svasa, spalle, prof, aperto, manL, pieghe, balze, spacco, bordo, alta, gamba, gambaL, piega. Scelte: scollo ${ENUM(SCOLLI)}; manica ${ENUM(MANICHE)}; collo ${ENUM(COLLETTI)}; chiusura ${ENUM(CHIUSURE)}; tasche ${ENUM(TASCHE)}; orlo ${ENUM(ORLI)}; cintura ${ENUM(CINTURE)}.
GIOIELLO: {"genere":"gioiello","nome","spec":{...}} con t ${ENUM(TIPI)}; met ${ENUM(METALLI)}; fascia ${ENUM(FASCE)}; gemma e gemma2 ${ENUM(GEMME)}; taglio ${ENUM(TAGLI)}; disp ${ENUM(DISPO)}; ciondolo ${ENUM(CIONDOLI)}; chius ${ENUM(CHIUSO)}; numeri 0-1 spess, dim, grande, lung; n 3-18; pave true|false; testo max 14 caratteri; fila elenco max 10 di {"f":"${ENUM(GRANI)}","m":"metallo|${ENUM(GEMME)}"} solo per perle o grani.
${T}. Colori eleganti, coerenti con l'idea. Se chiede qualcosa che non esiste, usa la forma più vicina.`;
}
const num=(v,d,a=0,b=1)=>Number.isFinite(+v)&&v!==null&&v!==''?clamp(+v,a,b):d,inn=(v,o,d)=>Object.hasOwn(o,v)?v:d;
const pf=(f,d)=>({t:f?.t!=='foto'?inn(f?.t,TESSUTI,d.t):d.t,a:col(f?.a,d.a),b:col(f?.b,d.b),s:num(f?.s,1,.3,3),r:num(f?.r,0,0,180),f:inn(f?.f,FIN,d.f)});
function interpreta(j){
  const nome=String(j.nome||'Nuova idea').slice(0,60),gen=j.genere||(j.base?'capo':j.spec?'gioiello':'accessorio');
  if(gen==='capo'){const b=inn(j.base,{sopra:1,gonna:1,pantaloni:1,tuta:1},'sopra'),d=nuovoCapo(0),p={...BASE_CAPO},E={scollo:SCOLLI,manica:MANICHE,collo:COLLETTI,chiusura:CHIUSURE,tasche:TASCHE,orlo:ORLI,cintura:CINTURE};for(const k in p)p[k]=E[k]?inn(j.p?.[k],E[k],p[k]):num(j.p?.[k],p[k]);const c=pf(j.z?.corpo,F_('tela','tinta','#7d1423'));return{...d,nome,spec:{...d.spec,linea:inn(j.linea,LINEE,'donna'),base:b,p,z:{corpo:c,maniche:pf(j.z?.maniche,c),dettagli:pf(j.z?.dettagli,c)}}}}
  if(gen==='accessorio'){const t=inn(j.t,ACC,'tote'),d=nuovoAcc(0);return{...d,nome,spec:{...d.spec,t,v:inn(j.v,ACC[t].v,Object.keys(ACC[t].v)[0]),f:[0,1,2].map(i=>num(j.f?.[i],.5)),z:{a:pf(j.z?.a,d.spec.z.a),b:pf(j.z?.b,d.spec.z.b)},m:col(j.m,'#d9a93b')}}}
  const s=j.spec||j,o=copia(BASE_G),E={t:TIPI,met:METALLI,fascia:FASCE,gemma:GEMME,gemma2:GEMME,taglio:TAGLI,disp:DISPO,ciondolo:CIONDOLI,chius:CHIUSO};for(const k in E)o[k]=inn(s[k],E[k],o[k]);for(const k of['spess','dim','grande','lung'])o[k]=num(s[k],o[k]);o.n=Math.round(num(s.n,10,3,18));o.petali=Math.round(num(s.petali,8,3,16));o.pave=s.pave===true;o.testo=String(s.testo||'').slice(0,14);
  const pt=q=>Array.isArray(q)&&q.length>1?[num(q[0],0,-.95,.95),num(q[1],0,-.95,.95)]:null;o.fila=(Array.isArray(s.fila)?s.fila:[]).slice(0,16).filter(b=>b&&GRANI[b.f]&&(b.m==='metallo'||GEMME[b.m])).map(b=>({f:b.f,m:b.m}));o.tratti=(Array.isArray(s.tratti)?s.tratti:[]).slice(0,10).map(t=>(Array.isArray(t)?t:[]).slice(0,30).map(pt).filter(Boolean)).filter(t=>t.length>1);o.gocce=(Array.isArray(s.gocce)?s.gocce:[]).slice(0,8).map(pt).filter(Boolean);
  if(o.ciondolo==='caleido'&&!o.tratti.length)o.tratti=copia(GIOIE[8][1].tratti);
  return{tipo:'gioiello',nome,id:null,spec:o};
}

// ---- salvataggio e progetti ----
const locali=()=>{try{localStorage.setItem('rmo.creazioni3',JSON.stringify(CREA))}catch(e){}};
async function salva(){
  if(lab()||!TABS[vista]&&vista!=='scheda')return;const d=doc(),B=$$('[data-act=salva]'),v=vista;B.forEach(b=>{b.disabled=true;b.textContent='Salvo…'});
  try{d.nome=d.nome.trim()||'Senza nome';if(d.tipo==='foto'){d.spec.img=await archivia(F.base);d.spec.es=false}if(!d.id)d.id=uid();await scriviCrea(d);const ri=d.riap;delete d.riap;if(vista===v){segna();if(ri&&v==='scheda')paginaScheda()}avviso(ri?`«${d.nome}» salvato: era approvato e torna in revisione`:db?`«${d.nome}» salvato nei tuoi progetti`:`«${d.nome}» salvato in questo browser`)}
  catch(e){avviso('Salvataggio non riuscito: '+(e.message||'riprova tra poco'))}B.forEach(b=>{b.disabled=false;b.textContent='Salva'});
}
function lista(){
  COPIA.barra();
  const L=CREA.filter(c=>!lab()||c.spec.sch?.stato==='Approvato'||AZ.ordini.some(o=>o.pid===c.id)).filter(c=>{const h=c.spec.sch||{};return(!U.st||(h.stato||'Bozza')===U.st)&&(!U.q||[c.nome,h.cod,h.coll].join(' ').toLowerCase().includes(U.q.toLowerCase()))});
  $('#lis').innerHTML=L.map(c=>`<article><button data-act="${lab()?'apriSch':'apri'}" data-v="${esc(c.id)}"><span class="im">${mini(c)}</span><b>${esc(c.nome)}</b><small>${esc([TIPO[c.tipo][1],c.spec.sch?.cod].filter(Boolean).join(', '))}</small></button>${c.tipo==='look'?'':`<div class="st"><b class="${{'Approvato':'ok','In revisione':'rev'}[c.spec.sch?.stato]||''}">${esc(c.spec.sch?.stato||'Bozza')}</b></div>`}<div class="az">${lab()?`<button data-act="apriSch" data-v="${esc(c.id)}">Scheda tecnica</button>`:`${c.tipo==='look'?'':`${c.spec.sch?.stato==='Approvato'&&downloads?`<button class="oro" data-act="pdflab" data-v="${esc(c.id)}">PDF laboratorio</button>${tit()?`<button class="oro" data-act="pdfinv" data-v="${esc(c.id)}">PDF investitori</button>`:''}`:''}<button data-act="apriSch" data-v="${esc(c.id)}">Scheda</button>`}<button data-act="copiaC" data-v="${esc(c.id)}">Duplica</button><button data-act="elimC" data-v="${esc(c.id)}">${U.del===c.id?'Conferma?':'Elimina'}</button>`}</div></article>`).join('')||`<div class="vu" style="grid-column:1/-1"><p>${CREA.length?'Nessun progetto corrisponde alla ricerca.':'Non hai ancora progetti. Scegli un articolo dal catalogo, personalizzalo e salvalo: lo ritrovi qui.'}</p>${CREA.length||lab()?'':'<button class="pri" data-act="via" data-v="catalogo">Vai al catalogo</button>'}</div>`;
}
const pulito=n=>String(n).normalize('NFD').replace(/[^\w -]/g,'').trim()||'RMO Atelier Labs',nomeFile=x=>pulito(doc().nome)+x;
async function scaricaFile(filename,data){try{await downloads.save({filename,data})}catch(e){if(e.code!=='declined')avviso('Download non riuscito: '+(e.message||e.code))}}
// ---- azioni ----
const nuovo=d=>{completa(d);chiudiSubito();D.studio=d;U.sel=null;TAB.studio='est';EST.idee=[];EST.sel=EST.as_=-1;H.studio=null;if(vista==='studio'){segna();ultimo='';tutto()}else{vaiA('studio')}};
const fatto=()=>{U.rapido=false;segna();pannello();disegna()},ffatto=()=>{fotoPronta();disegna();pannello();stato();bozzaFoto();bozza()};
const aggiungi=o=>{const s=doc().spec,f=foto_(),[w,h]=f?[s.w,s.h]:misT(s),it={id:uid(),x:w/2,y:f||s.t?h/2:s.base==='gonna'?460:235,s:f?w/600:s.t?1.4:.8,r:0,lato:doc().tipo==='capo'?U.lato:'fronte',...o};s.items=s.items||[];s.items.push(it);U.sel=it.id;fatto()};
const TAV=[['#121214','#d9a93b'],['#16203a','#c8b094'],['#7d1423','#121214'],['#0d4a3c','#c8b094'],['#b48a63','#3f2414'],['#f4efe6','#a8713f'],['#3c1a5b','#121214'],['#6b3f22','#e3d2ba'],['#8a8d94','#121214'],['#e9c3c6','#7d1423'],['#5d6b3a','#3f2414'],['#2f7a78','#f4efe6']];
const A={
 linea(v){U.lin=v;griglia_()},altri(){U.lim+=60;griglia_()},laltri(){U.llim=(U.llim||60)+60;pannello()},scegliMio(v){const c=CREA.find(x=>x.id===v);if(!c)return;const d=copia({tipo:c.tipo,nome:c.nome+' variante',id:null,spec:c.spec});delete d.spec.sch;nuovo(d)},
 reparto(v){filtra(v,'')},gruppo(v){filtra(U.rep,v)},
 mcat(){U.mc=!U.mc;if(U.mc&&!U.mr)U.mr=U.rep;disegnaMenu()},mrep(v){U.mr=U.mr===v?'':v;disegnaMenu()},mvai(v){const[a,b]=v.split('|');menu(false);filtra(a,b||'')},
scegli(v){nuovo(TUTTO[+v].f())},epers(){nuovo(TUTTO[EROI[U.ero]].f())},eprec(){U.ero=(U.ero+EROI.length-1)%EROI.length;eroe()},esucc(){U.ero=(U.ero+1)%EROI.length;eroe()},torna(){vaiA(vista==='look'?'creazioni':'catalogo')},via:vaiA,
 indietro(){if(foto_()&&F.su.length&&F.torna(F.su,F.giu))return ffatto();vai(-1)},avanti(){if(foto_()&&F.giu.length&&F.torna(F.giu,F.su))return ffatto();vai(1)},salva,
 vista3(v){const q=G3.vista;const[rx,ry]=[[0,0],[-q[0],-q[1]],[-q[0],-q[1]-1.5708],[-q[0],-q[1]+3.1416],[1.35-q[0],-q[1]]][+v];porta({rx,ry,rz:0})},zpiu(){G3.zoom=clamp(G3.zoom*1.25,.5,zmx());G3.ridisegna()},zmeno(){G3.zoom=clamp(G3.zoom*.8,.5,zmx());G3.ridisegna()},
 async scarica(){avviso('Preparo l\'immagine…');try{let c;if(foto_())c=await suTela(D.foto,0);else{const u=await carica(await foto3(doc(),1800,G3.rx,G3.ry));c=tela(1800,1800);const g=c.getContext('2d'),r=g.createRadialGradient(900,800,100,900,900,1250);r.addColorStop(0,'#4a3f34');r.addColorStop(.45,'#2a241e');r.addColorStop(1,'#14110e');g.fillStyle=r;g.fillRect(0,0,1800,1800);g.drawImage(u,0,0)}await scaricaFile(nomeFile('.png'),await new Promise(r=>c.toBlob(r,'image/png')))}catch(e){avviso('Immagine non creata: '+e.message)}},
 stl(){scaricaFile(nomeFile('.stl'),stl(doc().spec))},
 daLib(v){const m=AZ.materiali.find(x=>x.id===v);if(!m)return;doc().spec.z[U.zona]={t:m.t||'tinta',a:col(m.a),b:col(m.b,'#f4efe6'),s:+m.s||1,r:0,f:m.f,lib:m.id};fatto()},
 ovunque(){const z=doc().spec.z,f=z[U.zona];for(const k in z)if(k!=='fodera')z[k]=copia(f);fatto()},proponi(){const z=doc().spec.z,k=Object.keys(z).filter(x=>x!=='fodera'),[a,b]=caso(TAV);k.forEach((x,i)=>{const c=i===k.length-1?b:a;z[x].a=c;z[x].b=i===k.length-1?a:b;if(z[x].t==='foto')z[x].t='tinta'});if(z.fodera)z.fodera=foderaBase(doc().spec);fatto()},
 man(){doc().spec.man=doc().spec.man===false;fatto()},ptpiu(){const p=doc().spec.pt;let m=0,b=0;for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i][0]-p[i+1][0],p[i][1]-p[i+1][1]);if(l>m)m=l,b=i}p.splice(b+1,0,[(p[b][0]+p[b+1][0])/2,(p[b][1]+p[b+1][1])/2]);fatto()},ptmeno(){const p=doc().spec.pt;p.splice(p.length>>1,1);fatto()},ptzero(){doc().spec.pt=copia(PUNTI0);fatto()},
 motivo(v){aggiungi({k:'motivo',m:v,c:'#d0aa62',c2:'#7d1423'})},testo(){aggiungi({k:'testo',t:'RMO',f:'Italiana',c:'#d0aa62'})},togli(){const l=doc().spec.items;l.splice(l.indexOf(scelto()),1);U.sel=null;fatto()},duplica(){const i={...copia(scelto()),id:uid()};i.x+=24;i.y+=24;doc().spec.items.push(i);U.sel=i.id;fatto()},
 fsfondo(){F.sfondo();ffatto()},ftaglia(){F.T.taglia=!F.T.taglia;F.crop=null;disegna();pannello()},ftagliaok(){const o=F.ritaglia();if(!o)return avviso('Disegna un rettangolo più grande');for(const i of doc().spec.items){i.x-=o[0];i.y-=o[1]}F.T.taglia=false;ffatto()},fgira(){F.gira();ffatto()},fspecchia(){F.specchia();ffatto()},forig(){F.segna();F.base=clona(F.orig);F.azzera();ffatto()},
 async fstoffa(){try{const id=await archivia(ridotta(await suTela(D.foto,0),700)),d=nuovoCapo(8),f={t:'foto',img:id,a:'#ffffff',b:'#ffffff',s:1,r:0,f:'tela'};d.nome='Capo con stampa';d.spec.z={corpo:f,maniche:copia(f),dettagli:F_('tela','tinta','#f4efe6')};nuovo(d)}catch(e){avviso(e.message)}},
 tagg(){F.T.agg=!F.T.agg;pannello()},tvic(){F.T.vicini=!F.T.vicini;pannello()},finv(){F.inverti();telaFoto();pannello()},fdes(){F.mask.fill(0);telaFoto();pannello()},fcanc(){F.cancella();ffatto()},async fcol(){await F.ricolora(U.dfab);F.mask.fill(0);ffatto()},
 pave(){doc().spec.pave=!doc().spec.pave;fatto()},grpiu(){doc().spec.fila.push({...U.grano});fatto()},grmeno(v){doc().spec.fila.splice(+v,1);fatto()},
 calsi(){const s=doc().spec;if(['anello','tiara','orecchini'].includes(s.t))s.t='ciondolo';s.ciondolo='caleido';s.disp='solitario';s.dim=.35;if(!doc().id)$('#nome').value=doc().nome='Ciondolo radiale';if(!s.tratti.length)s.tratti=copia(GIOIE[8][1].tratti);fatto()},calmeno(){const s=doc().spec;(U.pad==='gemma'&&s.gocce.length||!s.tratti.length?s.gocce:s.tratti).pop();fatto()},calzero(){doc().spec.tratti=[];doc().spec.gocce=[];fatto()},
 ladd(v){indossa(TUTTO[+v].f())},lmia(v){const c=CREA.find(c=>c.id===v);if(c)indossa(c)},lvia(v){doc().spec.pezzi.splice(+v,1);fatto()},
 apri(v){const c=CREA.find(c=>c.id===v);if(c)apri(copia(c))},
 async copiaC(v){const c=CREA.find(c=>c.id===v),n={...copia(c),id:uid(),nome:(c.nome+' copia').slice(0,60)};if(n.spec.sch){n.spec.sch.stato='Bozza';n.spec.sch.cod=codNuovo(n.tipo)}try{await scriviCrea(n);lista()}catch(e){avviso('Copia non riuscita: '+e.message)}},
 async elimC(v){if(U.del!==v){U.del=v;lista();return}U.del=null;try{await togliCrea(v);for(const k in D)if(D[k].id===v)D[k].id=null}catch(e){avviso('Non eliminato: '+e.message)}lista()},
 scheda(){U.sv=vista;schedaDi(doc());segna();vaiA('scheda')},chiudiSch(){vaiA(lab()?U.torna||'creazioni':U.sv)},
 async apriSch(v){const c=CREA.find(x=>x.id===v);if(!c)return avviso('Scheda non disponibile');const k=TIPO[c.tipo][0];if(k==='look')return;D[k]=copia({tipo:c.tipo,nome:c.nome,id:c.id,spec:c.spec});H[k]=null;if(k==='foto')try{await fotoDa(c.spec.img)}catch(e){return avviso(e.message)}U.sv=k;U.torna=vista;U.schLab=true;schedaDi(D[k]);vaiA('scheda')},
 async salvaLab(){const o=AZ.ordini.find(x=>x.id===U.ed.o.id);if(!o)return;try{await scriviFase(o,Math.min(5,+U.ed.o.fase),U.ed.o.msg);U.ed=null;gestione();avviso('Avanzamento inviato')}catch(e){avviso('Non inviato: '+(e.message||'riprova'))}},
 async pdflab(v){avviso('Preparo la scheda ufficiale…');try{const d=v?CREA.find(c=>c.id===v):doc();await scaricaFile(pulito(d.nome)+' scheda tecnica.pdf',(await schedaPdf(d)).output('blob'))}catch(e){avviso('PDF non creato: '+e.message)}},
 async pdfinv(v){avviso('Preparo la presentazione…');try{const d=v?CREA.find(c=>c.id===v):doc();await scaricaFile(pulito(d.nome)+' presentazione.pdf',await pagineInPdf(await pagineInvestitori(d)))}catch(e){avviso('PDF non creato: '+e.message)}},
 async approva(){const d=doc();d.spec.sch.stato='Approvato';await salva();if(vista==='scheda')paginaScheda()},
 cura(v){const h=doc().spec.sch;h.cura=h.cura||[];const i=h.cura.indexOf(v);i<0?h.cura.push(v):h.cura.splice(i,1);segna();paginaScheda()},
 async matbase(){try{for(const[k,v]of Object.entries(METALLI))await scriviAz('materiali',{nome:v[0],cat:'Metallo',met:k,um:'g',p:''});for(const[k,v]of Object.entries(GEMME))await scriviAz('materiali',{nome:v[0],cat:'Pietra',gem:k,um:'ct',p:''});gestione();avviso('Metalli e pietre inseriti: ora aggiungi fornitori e prezzi')}catch(e){avviso('Non inseriti: '+e.message)}},nologo(){delete U.ed.o.logo;gestione()},
 ...AC_COLL,...AC_LAB,...AC_VR,...AC_PEN,...AC_MOD,...AC_DET,...AC_EST,...AC_BAN,...AC_ORO,...AC_FINO,...AC_SCH,...AC_COPIA,...AC_SPOT,
 matpiu(){doc().spec.sch.mat.push({k:uid(),n:'',m:'',comp:'',forn:'',q:'',um:'m',c:''});segna();paginaScheda()},matmeno(v){doc().spec.sch.mat.splice(+v,1);segna();paginaScheda()},matnuovi(){const m=doc().spec.sch.mat;for(const r of materiali(doc())){const q=m.find(x=>x.n===r.n);if(!q){m.push(r);continue}q.m=r.m;for(const k of['comp','forn'])if(r[k])q[k]=r[k];if(r.lib){q.lib=r.lib;q.um=r.um;if(r.c!=='')q.c=r.c}else delete q.lib;if(q.q===''||q.q==null)q.q=r.q}segna();paginaScheda();avviso('Distinta aggiornata')},mxpiu(){const n=$('#mxn').value.trim();if(!n)return avviso('Scrivi il nome della misura');doc().spec.sch.mx.push({n,v:''});segna();paginaScheda()},
 nuovoAz(v,c){const w={materiali:'materiali',ordini:'produzione',spedizioni:'distribuzione',clienti:'distribuzione',rettifiche:'magazzino'}[c];nuovoAz(c);if(vista!==w){U.tieni=true;vaiA(w)}else gestione();$('#ges').scrollTop=0},edit(v,c){const o=copia(AZ[c].find(x=>x.id===v));if(c==='materiali')o.p=prezzoM(o);if(o.righe)o.righe.forEach(r=>r.k=r.pid+'|'+r.tg);U.ed={c,o};gestione();$('#ges').scrollTop=0},chiudiEd(){U.ed=null;gestione()},
 async delAz(v,c){if(U.del!==v){U.del=v;gestione();return}U.del=null;try{await togliAz(c,v);gestione()}catch(e){avviso('Non eliminato: '+e.message)}},
 async avanza(v){const o=copia(AZ.ordini.find(x=>x.id===v));if(o.fase>(tit()?5:4))return;o.fase++;try{await scriviFase(o,o.fase);gestione();avviso(o.fase===6?`${o.n} completato: ${pezzi(o)} pezzi caricati a magazzino`:`${o.n}: ${fasi(o.tipo)[o.fase]}`)}catch(e){avviso('Non aggiornato: '+e.message)}},
 async avSped(v){const s=copia(AZ.spedizioni.find(x=>x.id===v));if(s.stato>1)return;s.stato++;try{await scriviAz('spedizioni',s);gestione()}catch(e){avviso('Non aggiornata: '+e.message)}},
 rigaPiu(){U.ed.o.righe.push({k:'',q:'',pr:''});gestione()},rigaMeno(v){U.ed.o.righe.splice(+v,1);gestione()},
 pdfOrd(){try{scaricaFile(U.ed.o.n+'.pdf',pdfOrdine(U.ed.o))}catch(e){avviso(e.message)}},pdfSped(){try{scaricaFile(U.ed.o.n+'.pdf',pdfSpedizione(U.ed.o))}catch(e){avviso(e.message)}},
 csv(){const q=s=>'"'+String(s??'').replace(/^[=+@-](?=\D)/,"'$&").replace(/"/g,'""')+'"';scaricaFile('Magazzino RMO Atelier Labs.csv','\ufeff'+[['Codice','Articolo','Taglia','Giacenza','Impegnati','Disponibili','In arrivo'],...giacenze().map(g=>[g.cod,g.nome,g.tg,g.q,g.imp,g.disp,g.arr])].map(r=>r.map(q).join(';')).join('\r\n'))},
 async produci(){await salva();const d=doc();if(!d.id||!prog(d.id))return;nuovoAz('ordini',d.id);U.tieni=true;vaiA('produzione')},
 async idea(){const t=$('#idea').value.trim();if(!t)return avviso('Scrivi due parole sulla tua idea');if(U.pensa)return;U.pensa=true;catalogo();
  try{const j=await sample.json(richiesta()+`\nIdea della persona: """${t.slice(0,800)}"""`),d=interpreta(j);U.pensa=false;nuovo(d);if(vista==='catalogo')catalogo();return}
  catch(e){if(e.code!=='annullato')avviso(e.code==='rate_limited'?'Troppe richieste: riprova tra qualche minuto':e.code==='not_granted'?'Per creare dalle parole serve il tuo consenso a usare Claude':'Non sono riuscito a interpretarla: prova con altre parole');if(e.code==='not_granted')sample=null}U.pensa=false;if(vista==='catalogo')catalogo()}
};
function indossa(d){const s=doc().spec,g=x=>x.d.tipo==='capo'?({pantaloni:'sotto',gonna:'sotto',tuta:'tuta',libera:'tuta'}[x.d.spec.base]||'sopra'):tipoV(x.d.spec),n={d:copia({tipo:d.tipo,nome:d.nome,spec:d.spec})};delete n.d.spec.sch;const k=g(n),sc=DALTO,te=['cappello','baseball','berretto','pescatore','tiara','cerchietto'];
  s.pezzi=s.pezzi.filter(x=>{const q=g(x);return k==='sopra'?true:q!==k&&!(sc.includes(k)&&sc.includes(q))&&!(te.includes(k)&&te.includes(q))});s.pezzi.push(n);while(s.pezzi.filter(x=>g(x)==='sopra').length>3)s.pezzi.splice(s.pezzi.findIndex(x=>g(x)==='sopra'),1);fatto()}
async function apri(c){completa(c);chiudiSubito();const v=TIPO[c.tipo][0];D[v]={tipo:c.tipo,nome:c.nome,id:c.id||null,spec:c.spec};H[v]=null;if(v==='foto')try{await fotoDa(c.spec.img)}catch(e){return avviso(e.message)}TAB[v]=v==='studio'?'mat':v==='foto'?'img':'agg';vaiA(v)}
const slega=p=>{const m=/^spec\.z\.(\w+)\.[abtf]$/.exec(p);if(m)delete doc().spec.z[m[1]].lib};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.ruolo)return imposta(d.ruolo);
  if(d.act){if(!['elimC','delAz'].includes(d.act))U.del=null;A[d.act]?.(d.v,d.c);return}
  if(d.tab){TAB[vista]=d.tab;U.sel=null;if(foto_()){F.src=null;F.L={lum:0,con:0,sat:0,cal:0};F.crop=null;F.T.taglia=false;disegna()}pannello(false);return}
  if(d.u){U[d.u]=d.v;if(GEST[vista]){U.ed=null;gestione();return}U.sel=null;pannello();return}
  if(d.u2){U.dfab[d.u2.split('.')[1]]=d.v;pannello();return}if(d.gr){U.grano[d.gr]=d.v;pannello();return}if(d.tv){F.T[d.tv]=d.v;pannello();return}
  if(d.set==='det'){DET.nuovo({t:d.v});return}if(d.set){scrivi(d.set,d.v);const s=doc().spec;slega(d.set);if(d.set==='spec.ciondolo'&&d.v==='caleido'&&!s.tratti.length)s.tratti=copia(GIOIE[8][1].tratti);if(d.set==='spec.p.collo'&&d.v==='revers')s.p.scollo='v';if(d.set.endsWith('.t')&&d.set.startsWith('spec.z')){const f=leggi(d.set.slice(0,-2));if(col(f.a)===col(f.b))f.b=col(f.a)==='#f4efe6'?'#121214':'#f4efe6'}fatto()}
});
document.addEventListener('input',e=>{
  const t=e.target,d=t.dataset,v=t.type==='range'?+t.value:t.value;if(d.e){if(t.tagName!=='SELECT')cambiaE(d.e,v);return}if(t.id==='qmag'){U.qm=v;gestione();return}
  if(t.id==='qmat'){U.qmt=v;gestione();return}if(d.k2){cambiaColl(d.k2,v);return}
  if(d.p){scrivi(d.p,v);slega(d.p);if(d.p==='nome')$('#nome').value=v;if(vista==='scheda')totali();else if(foto_())disSvg();else{disSvg();tresto()}}else if(d.ov){doc().spec.sch.ov[d.ov]=v;totali()}else if(d.up)U.dfab[d.up.split('.')[1]]=v;else if(d.t)F.T[d.t]=v;else if(d.l){F.L[d.l]=v;F.luce();telaFoto()}
  else if(t.id==='cerca'){U.cerca=v;griglia_()}else if(t.id==='idea')U.idea=v;else if(t.id==='nome')doc().nome=v;else if(t.id==='qarc'){U.q=v;lista()}else if(t.id==='starc'){U.st=v;lista()}else if(t.id==='fcap'){U.cap=v;griglia_()}
});
document.addEventListener('change',async e=>{
  const t=e.target,d=t.dataset;if(t.id==='sruolo')return imposta(t.value);if(d.k2){if(t.tagName==='SELECT'||t.type==='checkbox')cambiaColl(d.k2,t.type==='checkbox'?t.checked:t.value);salvaColl();return}if(d.e){if(t.tagName==='SELECT')cambiaE(d.e,t.value);return}
  if(d.hex){let v=t.value.trim();if(!v.startsWith('#'))v='#'+v;if(!/^#[0-9a-f]{6}$/i.test(v))return avviso('Codice colore non valido: usa il formato #A1B2C3');v=v.toLowerCase();if(d.hex==='p'){scrivi(d.k,v);slega(d.k);fatto()}else{U.dfab[d.k.split('.')[1]]=v;pannello()}return}
  if(d.ov){segna();return paginaScheda()}if(d.p){clearTimeout(tT);U.rapido=false;segna();if(vista!=='scheda'&&t.type!=='range'&&t.type!=='text')pannello();if(vista!=='scheda')disegna();return}if(d.up)return pannello();if(d.l){bozzaFoto();return stato()}if(t.id==='nome')return segna();
  if(t.type==='file'&&t.files[0]){const f=t.files[0],id=t.id;try{const i=await daFile(f);
    if(id==='flogo'){U.ed.o.logo=await archivia(ridotta(i,700));gestione();t.value='';return}
    if(id==='ffoto'){F.apri(i,i.naturalWidth,i.naturalHeight);D.foto={tipo:'foto',nome:f.name.replace(/\.\w+$/,'').slice(0,60)||'Foto',id:null,spec:{img:'',items:[],es:false}};fotoPronta();H.foto=null;TAB.foto='img';bozzaFoto();vaiA('foto')}
    else if(id==='fimg'){const c=ridotta(i,900);aggiungi({k:'img',img:await archivia(c),q:c.height/c.width})}
    else{const img=await archivia(ridotta(i,700));if(id==='fst-dfab')U.dfab.img=img;else scrivi(id.slice(4)+'.img',img);if(id!=='fst-dfab')fatto();else pannello()}
  }catch(x){avviso(x.message||'Immagine non caricata')}t.value=''}
});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='fmod')salvaEd()});
document.addEventListener('keydown',e=>{if(BAN.on&&BAN.tasto(e))return;const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();if(c&&k==='s'){e.preventDefault();salva();return}if(!TABS[vista]||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.type!=='range')return;
  if(c&&k==='z'){e.preventDefault();e.shiftKey?A.avanti():A.indietro()}if(e.target.type==='range')return;const it=scelto(),m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(it&&m){e.preventDefault();it.x+=m[0]*3;it.y+=m[1]*3;segna();disegna()}else if(it&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();A.togli()}else if(m&&!foto_()&&e.target===document.body){e.preventDefault();G3.ry+=m[0]*.15;G3.rx+=m[1]*.1;G3.ridisegna()}});
// ---- avvio ----
async function avvia(dati){
  try{Object.assign(IMG,JSON.parse(localStorage.getItem('rmo.img')||'{}'))}catch(e){}let b=dati&&dati.D?dati:null;if(!b)try{b=JSON.parse(localStorage.getItem('rmo.v3'))}catch(e){}
  if(b?.D)for(const k in D)if(b.D[k]?.spec)D[k]=b.D[k];completa(D.studio);if(b?.sv&&D[b.sv])U.sv=b.sv;
  if(!b)for(const n of['Top Gala','Gonna Plissé','Portofino','Rossa','Notte'])D.look.spec.pezzi.push({d:TUTTO.find(t=>t.n===n).f()});
  onImg=()=>{if(vista==='creazioni')lista();else if(TABS[vista]){pannello();disegna()}};let f=null;try{f=localStorage.getItem('rmo.foto3')}catch(e){}
  try{if(f&&!D.foto.spec.es){const i=await carica(f);F.apri(i,i.width,i.height);fotoPronta()}else if(D.foto.spec.img)await fotoDa(D.foto.spec.img);else await esempio()}catch(e){await esempio()}
  const h=location.hash.slice(1);if(b?.vista==='scheda'||h==='scheda')schedaDi(D[U.sv]);let ra=null;try{ra=sessionStorage.getItem('rmo.raum');sessionStorage.removeItem('rmo.raum')}catch(e){}apriVista(ra?'studio':h||(dati?b?.vista:'catalogo'));if(ra&&vista==='studio')avviso('Se hai dato il consenso alla fotocamera, premi di nuovo Re.Aum. per iniziare');
  document.fonts?.load('64px Italiana').then(()=>{cachePng.clear()}).catch(()=>{});const C=window.claude;try{C?.hot?.snapshot?.(()=>({D,vista,sv:U.sv}))}catch(e){}
  const loc=()=>{try{CREA=JSON.parse(localStorage.getItem('rmo.creazioni3')||'[]')}catch(e){}try{Object.assign(AZ,JSON.parse(localStorage.getItem('rmo.az')||'{}'))}catch(e){}};
  if(!C?.use){loc();R.vero='titolare';imposta('titolare');return}const usa=n=>C.use(n).catch(()=>null);
  usa('assets').then(a=>assets=a);usa('downloads').then(a=>{downloads=a;$('#bsca').hidden=!a;if(vista==='scheda')paginaScheda();if(GEST[vista]&&!U.ed)gestione()});usa('sample').then(a=>{sample=a;if(a&&vista==='catalogo')catalogo()});
  Promise.all([usa('user'),usa('db')]).then(async([u,a])=>{db=a;if(!a)loc();await riconosci(u);if(a)ascolta()});
}
window.claude?.hot?.ready?window.claude.hot.ready(avvia):avvia(window.claude?.hot?.data);
