// Re.Aum.: vocabolario dei gesti. Ogni posa è descritta dalle dita alzate: pollice, indice, medio, anulare, mignolo.
const dist3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function posaMano(Q){                      // Q: 21 punti [x,y,z] in pixel -> {dita:'01100',verso,mis}
  const D=(i,j)=>dist3(Q[i],Q[j]),mis=Math.max(D(0,9),D(5,17)*1.35,1);
  const piega=(a,b,c)=>{const u=[0,1,2].map(i=>Q[a][i]-Q[b][i]),v=[0,1,2].map(i=>Q[c][i]-Q[b][i]);return Math.acos(clamp(u.reduce((s,x,i)=>s+x*v[i],0)/((Math.hypot(...u)*Math.hypot(...v))||1),-1,1))*57.3};
  const dito=(m,p,t)=>D(t,0)>D(p,0)*1.08&&piega(m,p,t)>135,pol=D(4,17)>D(2,17)*1.12&&D(4,5)/mis>.5&&piega(2,3,4)>140;
  const w=[[5,8],[9,12],[13,16],[17,20]].map(([a,b])=>D(0,b)/(D(0,a)||1)),extra={max:Math.max(...w),media:w.reduce((a,b)=>a+b)/4,min:Math.min(...w),pol:D(4,5)/mis};
  const dita=[pol,dito(5,6,8),dito(9,10,12),dito(13,14,16),dito(17,18,20)].map(x=>x?1:0).join(''),v=(Q[4][1]-Q[2][1])/mis;
  // quattro dita: il pollice è piegato sul palmo; se invece sta accanto all'indice, la mano è aperta con le dita unite
  if(dita==='01111'&&D(4,17)>D(4,5)*1.15)return{dita:'11111',mis,verso:'',indice:1,...extra};
  return{dita,mis,verso:v<-.3?'su':v>.3?'giu':'',indice:D(8,5)/mis,...extra};
}

// orientamento del palmo: roll sullo schermo e direzione n verso cui guarda (x destra, y alto, z verso chi guarda)
function polsoMano(Q){const v=(a,b)=>[Q[b][0]-Q[a][0],Q[a][1]-Q[b][1],Q[a][2]-Q[b][2]],u=v(0,9),c=v(17,5),n=[u[1]*c[2]-u[2]*c[1],u[2]*c[0]-u[0]*c[2],u[0]*c[1]-u[1]*c[0]],l=Math.hypot(...n)||1;return{roll:Math.atan2(u[0],u[1]),n:n.map(x=>x/l)}}
const POSE={'11111':'palmo','01111':'quattro','01000':'indice','01100':'vi','01110':'tre','01001':'corna','10001':'cornetta','11000':'elle','11100':'trepol','00000':'pugno'};
const nomePosa=p=>p.dita==='10000'?(p.verso==='su'?'su':p.verso==='giu'?'giu':''):POSE[p.dita]||'';
const giraLista=(L,v)=>L[(L.indexOf(v)+1)%L.length],inVista=()=>{};
const cambia=(p,L)=>{const v=giraLista(L,leggi(p));scrivi(p,v);slega(p);fatto();inVista()},gio_=()=>doc().tipo==='gioiello';
// id: [posa, mani, durata in ms (0 = movimento), nome, cosa fa, azione, si ripete tenendo la posa]
const GESTI={
  carezza:['palmo',1,0,'Accarezzalo','Passaci sopra la mano: gira sotto le dita, come un mappamondo'],
  schiaffo:['palmo',1,0,'Dagli uno schiaffo','Un colpo veloce di lato: gira di scatto, più forte colpisci più gira'],
  spingi:['palmo',1,0,'Spingi e tira','Mano verso il monitor: si allontana. Mano verso di te: si avvicina'],
  pugno:['pugno',1,0,'Prendilo','Stringi le dita sul prodotto, come faresti davvero, e sollevalo'],
  polso:['pugno',1,0,'Guardalo da ogni lato','Mentre lo tieni, ruota il polso'],
  batti:['palmo',2,0,'Batti le mani','Salva la bozza'],
  manico:['',1,0,'Prendilo dal manico','Se lo afferri in alto, resta appeso e dondola'],
  posa:['palmo',1,0,'Lascialo','Apri la mano: scende e si posa'],
  ferma:['palmo',1,0,'Fermalo','Mentre gira, appoggiaci sopra la mano'],
  sulpalmo:['palmo',1,0,'Appoggialo sul palmo','Metti la mano aperta sotto, col palmo in su, e alzala'],
  abbraccio:['palmo',2,0,'Tienilo tra le mani','Una mano per lato: spostalo, inclinalo, giralo'],
  pizzico2:['',2,0,'Ingrandiscilo','Pizzica con due mani e allargale'],
  indice:['indice',1,0,'Indica','La parte indicata si illumina. Aspetta un attimo per sceglierla'],
  veloce:['',1,0,'Tocca','Pizzico veloce su una parte o su un comando'],
  doppio:['',1,0,'Tocca due volte','Ti avvicini al dettaglio, poi torni indietro'],
  porta:['',1,0,'Trascina un colore','Pizzicalo in basso e lascialo sulla parte da colorare'],
  misura:['',1,0,'Tira il bordo','In «Forma»: pizzica e tira per allungare o allargare'],
  indici:['indice',2,0,'Mostra la misura','Due indici: la distanza tra le dita cambia la misura scelta'],
  quattro:['quattro',1,0,'Quattro dita, su e giù','Ingrandisce e rimpicciolisce'],
  vi:['vi',1,650,'Due dita a V','Colore successivo',()=>{RA.tab='col';gio_()?cambia('spec.met',Object.keys(METALLI)):cambia(`spec.z.${U.zona}.a`,COLORI)},1],
  tre:['tre',1,650,'Tre dita','Materiale o pietra successiva',()=>{RA.tab='mat';if(gio_())return cambia('spec.gemma',Object.keys(GEMME));const d=doc(),f=d.spec.z[U.zona];if(!f.f)f.f=d.tipo==='accessorio'?FDEF[d.spec.t][U.zona==='b'?1:0]:finDi(f);cambia(`spec.z.${U.zona}.f`,Object.keys(FIN))},1],
  elle:['elle',1,750,'Pollice e indice a L','Parte successiva',()=>{if(gio_()){RA.tab=RA.tab==='col'?'mat':'col';RA.dock();return}U.zona=giraLista(Object.keys(ZONE(doc())),U.zona);if(RA.tab==='for')RA.tab='col';pannello();lampeggia(U.zona)},1],
  corna:['corna',1,800,'Indice e mignolo','Combinazione a sorpresa',()=>{if(gio_()){const s=doc().spec;s.met=caso(Object.keys(METALLI));s.gemma=caso(Object.keys(GEMME));fatto()}else A.proponi()},1],
  cornetta:['cornetta',1,800,'Pollice e mignolo','Avvia o ferma il giro a 360°',()=>giraDaSolo(!U.gira)],
  su:['su',1,1100,'Pollice in su','Salva il progetto',()=>salva()],
  giu:['giu',1,700,'Pollice in giù','Annulla l\'ultima modifica',()=>A.indietro(),1],
  trepol:['trepol',1,700,'Pollice, indice e medio','Ripete la modifica annullata',()=>A.avanti(),1],
  palmi:['palmo',2,900,'Due mani aperte e ferme','Rimette il prodotto al centro',()=>{giraDaSolo(false);porta({p:new THREE.Vector3(),zoom:.6,rx:0,ry:0,rz:0})}],
  vi2:['vi',2,700,'Due V','Luce successiva',()=>A.lluce(),1],
  elle2:['elle',2,800,'Due L, come una cornice','Scatta la foto dopo 3 secondi',()=>RA.conta()]
};
const SCORC=['quattro','vi','tre','elle','corna','cornetta','su','giu','trepol','palmi','vi2','elle2'],SOLO_=['porta','misura','ferma','manico','posa','sulpalmo','abbraccio'];
const GS={avanzati:false,att:null,fatto:'',pausa:0};try{GS.avanzati=localStorage.getItem('rmo.ges')==='1'}catch(e){}
RA.eco=(t,g)=>{const e=$('#raeco');e.textContent=t;e.className=g?'gr':'';e.hidden=false;clearTimeout(RA.te);RA.te=setTimeout(()=>e.hidden=true,g?900:1300)};
RA.conta=async()=>{if(RA.co)return;RA.co=true;for(const n of[3,2,1]){if(!RA.on)break;RA.eco(n,1);await new Promise(r=>setTimeout(r,1000))}RA.co=false;$('#raeco').hidden=true;if(RA.on){await RA.foto()}};
const provando=()=>!$('#raelenco').hidden;
function esegui(id){const g=GESTI[id];if(!g?.[5]&&!provando())return;if(provando()){accendi(id);return}RA.eco(g[4]);g[5]()}
function accendi(id){for(const e of $$('#raelenco [data-g]'))e.classList.toggle('ok',e.dataset.g===id);const e=$(`#raelenco [data-g="${id}"]`);if(e&&!e.dataset.visto){e.dataset.visto=1;$('#raprov').textContent=`${$$('#raelenco [data-visto]').length} di ${Object.keys(GESTI).length-SOLO_.length} provati`}e?.scrollIntoView({block:'nearest'})}
// chiamata a ogni fotogramma, dopo la lettura delle mani
RA.pose=(ora,b)=>{
  const M=Object.values(RA.mani).filter(m=>m.t===ora&&!m.penna);GS.att=null;
  for(const m of M){const n=m.giu?'':nomePosa(m.pz);
    if(n===m.pn)m.pv=ora;else if(ora-(m.pv||0)>(['','palmo','indice','pugno'].includes(n)?120:m.av&&Math.hypot(...m.av)>(m.ms||90)*1.3?1e9:260)){m.pn=n;m.pt=m.pv=ora;m.px=m.P[9][0];m.py=m.P[9][1];m.tr=[];m.reg=null;m.usato=false;m.ind=null}}
  if(!RA.libero&&!provando()&&!GS.avanzati)return;
  if(M.some(m=>m.giu)||!M.length){for(const m of M)m.pt=ora;if(!M.length)GS.fatto='';return}
  const due=M.length===2&&M[0].pn===M[1].pn&&M[0].pn?M[0].pn:'',id2=due&&Object.keys(GESTI).find(k=>GESTI[k][0]===due&&GESTI[k][1]===2&&(GESTI[k][2]||k==='indici')&&(GS.avanzati||!SCORC.includes(k)));
  if(id2){const g=GESTI[id2],t0=Math.max(...M.map(m=>m.pt));for(const m of M)m.reg=null;
    if(id2==='indici'){const[p,q]=M,d=Math.hypot(p.P[8][0]-q.P[8][0],p.P[8][1]-q.P[8][1]);if(ora-t0<250||!RA.par){GS.val=null;return}if(provando())return accendi(id2);if(!GS.val){GS.val={d,v:+leggi(RA.par)||0};if(RA.tab!=='for'){RA.tab='for';RA.dock()}RA.eco('Misura: '+(RA.parametri().find(p=>p[0]===RA.par)?.[1]||''))}RA.valore(RA.par,clamp(GS.val.v+(d-GS.val.d)/(b.width*.4),0,1));GS.cambiato=true;return}
    if(M.some(m=>Math.hypot(m.P[9][0]-m.px,m.P[9][1]-m.py)>90))for(const m of M){m.px=m.P[9][0];m.py=m.P[9][1];m.pt=ora}
    return tieni(id2,g,M,Math.max(...M.map(m=>m.pt)),ora)}
  if(GS.val){GS.val=null;if(GS.cambiato){GS.cambiato=false;clearTimeout(raT);fatto()}}
  for(const m of M){const id=Object.keys(GESTI).find(k=>GESTI[k][0]===m.pn&&GESTI[k][1]===1);if(!id||!m.pn||m.pn==='pugno'||SCORC.includes(id)&&!GS.avanzati)continue;const x=m.P[9][0],y=m.P[9][1],g=GESTI[id];
    if(m.pn==='palmo'){m.tr.push([ora,x,y]);while(ora-m.tr[0][0]>280)m.tr.shift();const[t,a,c]=m.tr[0],dx=x-a,dy=y-c,dt=ora-t,s=m.pz.mis,gira=lMoto||U.gira;if(M.length>1)continue;
      if(provando()&&dt>70&&Math.hypot(dx,dy)>s*.8)accendi('carezza');continue}
    if(m.pn==='quattro'){if(ora-m.pt<420)continue;if(provando()){accendi(id);continue}if(!m.reg){m.reg={x,y};cancelAnimationFrame(lTween);RA.eco('Zoom: alza o abbassa')}
      RA.spingi({z:(m.reg.y-y)/(b.height*.22)});m.reg.x=x;m.reg.y=y;GS.att={M:[m],p:1};continue}
    if(m.pn==='indice'){const[u,w]=m.P[8],e=RA.sotto(u+b.left,w+b.top);m.el=e;if(!e&&!provando()&&!gio_()&&ora-(m.tz||0)>170){m.tz=ora;const h=colpo(u+b.left,w+b.top),z=h?.object.userData.z||'';if(z!==m.zo){m.zo=z;if(ZONE(doc())[z])lampeggia(z)}}const ch=e?(e.dataset.act||'')+(e.dataset.set||'')+(e.dataset.v||''):'';if(m.ind?.f&&e&&m.ind.ch===ch){m.ind.e=e;m.ind.v=ora;continue}if(m.ind?.f&&ora-(m.ind.v||m.ind.t)<700)continue;if(!m.ind||m.ind.e!==e||!e&&Math.hypot(u-m.ind.x,w-m.ind.y)>28){m.ind={e,ch,x:u,y:w,t:ora};continue}
      if(m.ind.f){if(e?.type==='range'&&!provando())RA.corsa(e,u+b.left);continue}const p=(ora-m.ind.t)/900;if(p>.15)GS.att={M:[m],p,ind:true};if(p>=1){m.ind.f=true;if(provando()&&!e)accendi('indice');else if(e){if(e.type==='range')RA.corsa(e,u+b.left);else e.click()}else tocca({clientX:u+b.left,clientY:w+b.top})}continue}
    if(Math.hypot(x-m.px,y-m.py)>90){m.px=x;m.py=y;m.pt=ora}
    tieni(id,g,[m],m.pt,ora)}
};
function tieni(id,g,M,t0,ora){
  if(!g[2])return;  if(M.some(m=>m.usato)&&!g[6])return;const p=(ora-t0)/g[2];if(p>.12)GS.att={M,p:Math.min(1,p),nome:g[4]};
  if(p>=1){for(const m of M){m.usato=true;m.pt=ora+(g[6]?250:0)}esegui(id)}
}
RA.disegnaPose=g=>{
  const a=GS.att;if(!a||a.M.some(m=>!m.V))return;g.lineCap='round';
  for(const m of a.M){const[x,y]=a.ind?m.V[8]:m.V[9],r=a.ind?22:(m.ms||90)*.5,f=-1.571+a.p*6.283;g.lineWidth=1.2;g.strokeStyle='#fff6e240';g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.lineWidth=2.6;g.strokeStyle='#f3dca6';g.beginPath();g.arc(x,y,r,-1.571,f);g.stroke();bagliore(g,x+r*Math.cos(f),y+r*Math.sin(f),13)}
  if(a.nome){const x=a.M.reduce((s,q)=>s+q.V[9][0],0)/a.M.length,y=Math.min(...a.M.map(q=>Math.min(...q.V.map(p=>p[1]))))-34;g.font='500 16px Jost, sans-serif';const w=g.measureText(a.nome).width+34;g.fillStyle='#14110dcc';g.beginPath();g.moveTo(x-w/2+17,y-17);g.arcTo(x+w/2,y-17,x+w/2,y+17,17);g.arcTo(x+w/2,y+17,x-w/2,y+17,17);g.arcTo(x-w/2,y+17,x-w/2,y-17,17);g.arcTo(x-w/2,y-17,x+w/2,y-17,17);g.closePath();g.fill();g.fillStyle='#f6ead2';g.textAlign='center';g.textBaseline='middle';g.fillText(a.nome,x,y+1)}};

// ---- elenco dei gesti, con prova ----
function icona(id,nudo){
  const g=GESTI[id]||['',1,0],k=Object.keys(POSE).find(x=>POSE[x]===g[0])||(g[0]?'10000':''),fr={schiaffo:'M64 44h26M82 36l8 8-8 8M72 60h18M66 70h12',carezza:'M66 56h28M86 48l8 8-8 8M66 44h12M66 68h12',spingi:'M74 34l22 22M74 34h9M74 34v9M96 56h-9M96 56v-9',batti:'M46 12l-5-7M52 10V2M58 12l5-7',manico:'M74 30v34M66 58q8 12 16 0',posa:'M84 40v26M77 59l7 7 7-7M70 72h28',sulpalmo:'M84 70V42M77 49l7-7 7 7',abbraccio:'M40 12h24M46 7l-6 5 6 5M58 7l6 5-6 5',polso:'M78 34a18 18 0 1 1-6 30M72 30l7 4-4 7',distanza:'M74 34l22 22M74 34h9M74 34v9M96 56h-9M96 56v-9',spinta:'M66 56h28M86 48l8 8-8 8M66 44h12M66 68h12',porta:'M86 24v0M80 42q6 14 0 26',quattro:'M88 40v34M83 46l5-6 5 6M83 68l5 6 5-6',misura:'M72 56h26M78 50l-6 6 6 6M92 50l6 6-6 6',pugno:'M88 44v26M75 57h26M84 48l4-4 4 4M84 66l4 4 4-4',pizzico:'M76 70a16 9 0 1 0-2-12M72 50l2 8 8-1',indici:'M36 14h28M41 9l-5 5 5 5M59 9l5 5-5 5',pizzico2:'M36 14h28M41 9l-5 5 5 5M59 9l5 5-5 5'}[id];
  const mano=k?`<path d="M20 44h26v16q0 14-13 14T20 60z" fill="#d0aa62"/>${[...k.slice(1)].map((v,i)=>`<path d="M${23+i*6.7} 46V${v==='1'?[20,15,18,25][i]:40}" stroke="#d0aa62" stroke-width="5.6"/>`).join('')}${k[0]==='1'?'<path d="M22 60L8 44" stroke="#d0aa62" stroke-width="6"/>':'<path d="M22 58l14 0" stroke="#14110d" stroke-width="2.4"/>'}`:'<path d="M20 48h26v12q0 14-13 14T20 60z" fill="#d0aa62"/><path d="M30 50Q30 26 15 30M23 60Q8 50 12 34" stroke="#d0aa62" stroke-width="6" fill="none"/><path d="M37 50V32M43 50V37" stroke="#d0aa62" stroke-width="5.4"/>';
  const t=g[0]==='su'?'rotate(52 33 50)':g[0]==='giu'?'translate(0 98) scale(1 -1) rotate(52 33 50)':'',c=g[1]===2?`<g transform="translate(-6 4)">${mano}</g><g transform="translate(106 4) scale(-1 1)">${mano}</g>`:`<g transform="translate(${fr&&!nudo?4:17} 4)"><g transform="${t}">${mano}</g></g>`;
  return`<svg viewBox="0 0 104 84" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c}${fr&&!nudo?`<path d="${fr}" stroke="#f1e9dc" stroke-width="2.6"/>`:''}${id==='porta'?'<circle cx="84" cy="26" r="9" fill="#a50f22" stroke="#f1e9dc" stroke-width="2"/>':''}${['veloce','doppio'].includes(id)?`<circle cx="31" cy="35" r="11" stroke="#f1e9dc" stroke-width="2"/>${id==='doppio'?'<circle cx="31" cy="35" r="17" stroke="#f1e9dc" stroke-width="2"/>':''}`:''}</svg>`;
}
RA.elenco=si=>{const e=$('#raelenco');e.hidden=!si;if(!si)return;RA.lz=null;RA.mostraLez();
  e.innerHTML=`<div class="te"><h2>I gesti</h2><button class="sec" data-act="ralezione">Rivedi la guida</button><button class="sec" data-act="ratarac">Imposta destra e sinistra</button><button class="sec" data-act="raavanz" aria-pressed="${GS.avanzati}">Scorciatoie: ${GS.avanzati?'attive':'spente'}</button><button class="pri" data-act="rachiel">Torna al prodotto</button></div><p>Qui puoi provarli senza cambiare nulla: quando un gesto è riconosciuto, il suo riquadro si illumina. <span id="raprov"></span></p>${[['Come con un oggetto vero',k=>!SCORC.includes(k)],['Scorciatoie',k=>SCORC.includes(k)]].map(([t,f])=>`<h3>${t}</h3><div class="ge">${Object.entries(GESTI).filter(([k])=>f(k)).map(([k,g])=>`<div data-g="${k}">${icona(k)}<p><b>${g[3]}</b>${g[4]}${g[2]?'<small>Tieni la posa finché il cerchio si chiude</small>':SOLO_.includes(k)?'<small>Si prova sul prodotto</small>':''}</p></div>`).join('')}</div>`).join('')}`};
Object.assign(AC_LAB,{ragesti(){RA.elenco(!provando())},rachiel(){RA.elenco(false)},raavanz(){GS.avanzati=!GS.avanzati;try{localStorage.setItem('rmo.ges',GS.avanzati?'1':'0')}catch(e){}RA.elenco(true)}});
