// Re.Aum., disposizione per lavorare a mani libere: comandi ai lati, all'altezza delle mani; niente si sceglie da solo; il tocco delle dita sulla penna vale come premere.
const ALATO=()=>innerWidth>760;
// ---- colonne laterali: le scelte sono una griglia, si toccano una per una ----
{const A=RA.arco,S=RA.scorre,P=RA.posa,M=RA.metti,V=RA.vaiA,T=RA.trascina,L=RA.molla;
 RA.arco=()=>{if(!ALATO())return A();for(const b of $('#dockr')?.children||[]){b.firstElementChild.style.transform='';b.style.opacity=''}};
 RA.scorre=()=>{if(!ALATO())S()};RA.posa=()=>{if(!ALATO())P()};
 const vista_=(r,b)=>{if(!b)return;const y=b.offsetTop-r.offsetTop,h=r.clientHeight;if(y<r.scrollTop||y+b.offsetHeight>r.scrollTop+h)r.scrollTop=y-h/2+b.offsetHeight/2};
 RA.metti=l=>{if(!ALATO())return M(l);const r=$('#dockr'),v=RA.attuale(),i=[...r.children].findIndex(b=>b.dataset.v===v);for(const x of r.children)x.setAttribute('aria-pressed',false);RA.ic=i;if(i>=0){RA.nomina(i);vista_(r,r.children[i])}else $('#rnome').textContent=({cio:'Scegli un ciondolo',pez:'Scegli un pezzo',gem:'Scegli una pietra'})[RA.tab]||'Colore su misura'};
 RA.vaiA=(i,...a)=>{if(!ALATO())return V(i,...a);const r=$('#dockr');if(r)vista_(r,r.children[i])};
 RA.trascina=(m,x)=>{if(!ALATO())return T(m,x);const r=$('#dockr');if(!r)return;if(m.scK!==m.t0){m.scK=m.t0;m.scT=r.scrollTop}r.scrollTop=m.scT-(m.y-m.y0)*1.2};
 RA.molla=(m,t)=>{if(!ALATO())L(m,t)}}
RA.sottoUi=p=>[...document.querySelectorAll('.raum .rcat,.raum #rcorpo')].some(e=>{const c=e.getBoundingClientRect();return p[0]>c.left-10&&p[0]<c.right+10&&p[1]>c.top-10&&p[1]<c.bottom+10});
// ---- colpo di mano aperta: di lato lo fa girare, in alto o in basso lo inclina ----
{const P0=RA.pose;RA.pose=(ora,b)=>{P0(ora,b);if(RA.libero||!GS.avanzati||PEN.on||provando()||RUO.m)return;const M=Object.values(RA.mani).filter(m=>m.t===ora);if(M.length!==1)return;const m=M[0];
  if(m.giu||m.modo||!m.av||m.pz.media<1.45||ora-(m.nT||ora)<350){m.sw_=0;return}const s=m.ms||90,vx=m.av[0]/s,vy=m.av[1]/s,ax=Math.abs(vx),ay=Math.abs(vy);if(Math.max(ax,ay)<5){m.sw_=0;return}m.sw_=(m.sw_||0)+1;if(m.sw_<2||ora-(RA.colT||0)<800||m.P[9][1]>b.height*.95)return;
  if(ax>ay*1.5){RA.colT=ora;m.pt=ora;m.usato=true;cancelAnimationFrame(lSpinta);giraDaSolo(false);lancia(Math.sign(vx)*clamp(ax/11,.5,1.2),0,900);suono('schiaffo');RA.eco('Giro')}
  else if(ay>ax*1.5){RA.colT=ora;m.pt=ora;m.usato=true;RA.spingi({rx:Math.sign(vy)*.75});suono('tic');RA.eco(vy<0?'Da sotto':'Dall\'alto')}}}
// ---- la penna: un colpetto delle dita sul fusto vale come premere ----
PEN.colpetto=(m,ora)=>{const F=m.P,q=[8,12].map(i=>Math.hypot(F[i][0]-F[4][0],F[i][1]-F[4][1])/(m.sm2||m.ms||90)),c=m.cp||(m.cp={b:[...q],su:[0,0],t:ora});const dt=Math.min(200,ora-c.t);c.t=ora;let col=false,al=false;q.forEach((v,i)=>{const d=v-c.b[i];if(!c.su[i]){if(d>.085){c.su[i]=ora;c.mx=d}else c.b[i]+=(v-c.b[i])*(1-Math.exp(-dt/(d<0?120:420)))}else{const da=ora-c.su[i];if(d<.045){if(da>50&&da<480)col=true;c.su[i]=0}else if(da>620){c.su[i]=0;c.b[i]=v}}if(c.su[i])al=true});PEN.alza=al;if(col&&ora-(c.u||0)>260){c.u=ora;PEN.colpo=true}};
{const M0=PEN.mano;PEN.mano=(m,...a)=>{const r=M0(m,...a);if(r&&PEN.pm===m)PEN.colpetto(m,a[2]);return r};
 const A0=PEN.agisci;PEN.agisci=(p,ora,b)=>{ // mentre il dito si alza il puntatore resta dov'era: si colpisce il punto mirato
   const st=p.st_||(p.st_=[]);if(PEN.alza&&p.fx!=null){p.x=p.fx;p.y=p.fy}else{st.push([ora,p.x,p.y]);while(st.length>2&&ora-st[0][0]>110)st.shift();p.fx=st[0][1];p.fy=st[0][2]}A0(p,ora,b)}}
PEN.imparata=r=>{const e=$('#pente');if(!PEN.on||e.hidden)return;PEN.sa=r.ok;e.hidden=true;if(r.ok){suono('ok');RA.eco('Punta riconosciuta')}else RA.eco('Seguo le dita');PEN.barra()};
{const B=PEN.barra;PEN.barra=()=>{B();if(!PEN.on||PEN.dir)return;const p=$('#pebar p');if(p)p.textContent=!PEN.vista?'Impugna la penna come per scrivere':PEN.p?.giu?'Sto premendo. Un altro colpetto per staccare':'Un colpetto con un dito sulla penna vale come premere'}}
// ---- suggerimenti: solo quelli utili adesso ----
{const S0=RA.sugg;RA.sugg=()=>{if(RA.libero)return S0();const e=$('#rasug');if(!e)return;const no=!RA.on||VR.on||RA.tar||provando()||RA.lz!=null||PEN.on||RUO.m;if(e.hidden!==!!no)e.hidden=!!no;if(no)return;const M=Object.values(RA.mani),g=M.find(m=>m.giu),L=!M.length?[['palmo_','Alza una mano']]:g?.modo==='due'?[['pizzico2','Allarga o avvicina']]:g?.tiene?[['polso','Ruota il polso'],['posa','Apri: resta lì']]:g?[['pizzico','Muovi: gira']]:GS.avanzati?[['pizzico','Pizzica: gira'],['pugno','Pugno: sposta'],['pizzico2','Due mani: ingrandisci'],['schiaffo','Colpo di lato: giro'],['indice','Indica: scegli'],['vi','Due dita: comandi']]:M.some(m=>m.el)?[['pizzico','Pizzica: scegli']]:[['pizzico','Pizzica e muovi: gira'],['pizzico2','Pizzica con due mani: ingrandisci'],['vi','Due dita ferme: comandi']],k='p'+L.map(x=>x[0]).join();if(k===RA.sk)return;RA.sk=k;e.innerHTML=L.map(([g,t])=>`<div>${icona(g==='palmo_'?'carezza':g,g==='palmo_')}<span>${t}</span></div>`).join('')}}
// ---- la mano di luce: tratti sottili che nascono sul dorso e si accendono verso le punte ----
const LUM={c:[176,226,255],o:[255,214,140]};
LUM.col=(k,a)=>{const m=LUM.c.map((x,i)=>Math.round(x+(LUM.o[i]-x)*k));return`rgba(${m},${a})`};
LUM.macchia=(()=>{const T={};return(g,x,y,r,a,k)=>{const n=Math.round(clamp(k,0,1)*4);let c=T[n];if(!c){c=T[n]=tela(96,96);const q=c.getContext('2d'),w=q.createRadialGradient(48,48,0,48,48,48);w.addColorStop(0,'rgba(255,255,255,.95)');w.addColorStop(.1,LUM.col(n/4,.8));w.addColorStop(.32,LUM.col(n/4,.24));w.addColorStop(1,LUM.col(n/4,0));q.fillStyle=w;q.fillRect(0,0,96,96)}g.globalAlpha=clamp(a,0,1);g.drawImage(c,x-r,y-r,r*2,r*2);g.globalAlpha=1}})();
LUM.dita=[[1,2,3,4],[0,5,6,7,8],[0,9,10,11,12],[0,13,14,15,16],[0,17,18,19,20]];
OLO.mano=(g,m,ora,dt)=>{
  const V=m.V,s=m.ms||90,L=m.luce||0,t=ora/1000;m.ent=Math.min(1,(m.ent||0)+dt/480);const en=1-(1-m.ent)**3,a=m.vis*en,col=q=>LUM.col(L,q*a);if(m.modo==='porta')$('#ragoccia').style.transform=`translate(${(V[4][0]+V[8][0])/2}px,${(V[4][1]+V[8][1])/2-46}px)`;if(m.penna)return;
  const C=[0,5,9,13,17].reduce((q,i)=>[q[0]+V[i][0]/5,q[1]+V[i][1]/5],[0,0]),P=[(V[4][0]+V[8][0])/2,(V[4][1]+V[8][1])/2],pr=m.giu&&m.tipo==='presa',ch=m.giu?1:clamp((1.05-m.r)/.78,0,1);
  g.save();g.lineCap=g.lineJoin='round';g.globalCompositeOperation='lighter';
  // dita: una curva morbida per dito, trasparente alla base e viva in punta
  LUM.dita.forEach((d,k)=>{const Q=d.map(i=>V[i]);if(k)Q[0]=[mix(V[0][0],V[d[1]][0],.55),mix(V[0][1],V[d[1]][1],.55)];const z=Q[Q.length-1],viva=k<2?1:.55;const w=g.createLinearGradient(Q[0][0],Q[0][1],z[0],z[1]);w.addColorStop(0,col(0));w.addColorStop(.45,col(.28*viva));w.addColorStop(1,col(.95*viva));
    g.beginPath();g.moveTo(...Q[0]);for(let i=1;i<Q.length-1;i++){const e=i===Q.length-2?z:[(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2];g.quadraticCurveTo(...Q[i],...e)}g.strokeStyle=w;g.globalAlpha=.16;g.lineWidth=s*.12;g.stroke();g.globalAlpha=.35;g.lineWidth=s*.045;g.stroke();g.globalAlpha=1;g.lineWidth=1.5;g.stroke();
    LUM.macchia(g,z[0],z[1],s*(k<2?.17:.11),a*(k<2?.95:.6),L)});
  // nocche: un arco leggero che unisce le dita
  g.beginPath();g.moveTo(...V[5]);g.quadraticCurveTo(...V[9],(V[9][0]+V[13][0])/2,(V[9][1]+V[13][1])/2);g.quadraticCurveTo(...V[13],...V[17]);g.strokeStyle=col(.32);g.lineWidth=1.1;g.stroke();
  // gioiello di luce al centro del palmo: tre archi che si stringono quando prendi
  const R=s*(.3-.07*L)*en;g.save();g.translate(...C);g.rotate((m.pol?.roll||0)+t*.35);for(let i=0;i<3;i++){g.beginPath();g.arc(0,0,R,i*2.094,i*2.094+1.15+.75*L);g.strokeStyle=col(.5+.3*L);g.lineWidth=1.5;g.stroke()}g.rotate(-t*.9);g.beginPath();g.arc(0,0,R*.66,0,1.9);g.moveTo(-R*.66,0);g.arc(0,0,R*.66,3.1416,5.05);g.strokeStyle=col(.28);g.lineWidth=1;g.stroke();g.restore();LUM.macchia(g,C[0],C[1],R*(1+.6*L),a*(.1+.22*L),L);
  // scia di seta dietro il punto che lavora
  const X=pr?C:P;m.scia=m.scia||[];if(m.giu){m.scia.push([ora,...X])}while(m.scia.length&&ora-m.scia[0][0]>340)m.scia.shift();for(let i=1;i<m.scia.length;i++){const p=m.scia[i-1],q=m.scia[i],f=1-(ora-q[0])/340;g.beginPath();g.moveTo(p[1],p[2]);g.lineTo(q[1],q[2]);g.strokeStyle=LUM.col(1,f*f*.5*a);g.lineWidth=1+f*s*.07;g.stroke()}
  // tra pollice e indice: il filo si tende, il cerchio si chiude, poi si accende
  if(!pr&&(ch>.05||m.giu)){const dx=V[8][0]-V[4][0],dy=V[8][1]-V[4][1],pi=.22*(1-ch);g.beginPath();g.moveTo(...V[4]);g.quadraticCurveTo(P[0]-dy*pi,P[1]+dx*pi,...V[8]);g.strokeStyle=col(.2+.6*ch);g.lineWidth=.8+1.2*ch;g.stroke();
    const r=mix(s*.3,s*.12,ch);g.beginPath();g.arc(P[0],P[1],r,0,7);g.strokeStyle=col(.16);g.lineWidth=1.2;g.stroke();g.beginPath();g.arc(P[0],P[1],r,-1.571,-1.571+6.2832*ch);g.strokeStyle=col(.95);g.lineWidth=2;g.stroke();if(m.giu)LUM.macchia(g,P[0],P[1],s*(.3+.03*Math.sin(t*5)),a,1)}
  if(pr)LUM.macchia(g,C[0],C[1],s*.62,a*.5,1);
  if(m.lampo&&ora-m.lampo<560){const f=(ora-m.lampo)/560,e=1-(1-f)**3;for(const[k,q]of[[.9,.8],[.6,.45]]){g.beginPath();g.arc(X[0],X[1],s*(.12+k*e),0,7);g.strokeStyle=LUM.col(1,q*(1-f)*a);g.lineWidth=.6+2*(1-f);g.stroke()}for(let i=0;i<8;i++){const u=i*.785+.4,d=s*(.2+.75*e);LUM.macchia(g,X[0]+Math.cos(u)*d,X[1]+Math.sin(u)*d,s*.05*(1-f)+1,(1-f)*a,1)}}
  g.restore()};
// un tocco su filo, pezzo, pietra o ciondolo: si prende il filo, il resto va al centro del prodotto (oppure si trascina dove si vuole)
document.addEventListener('click',e=>{const b=e.target.closest?.('.raum #dockr .rs');if(!b)return;const k=b.dataset.set,v=b.dataset.v;if(!['filo','pezzo','gemma','det'].includes(k))return;e.stopImmediatePropagation();if(k==='filo'){BRA.ric=v;BRA.prendiFilo();RA.metti();return}const g=$('#man').getBoundingClientRect(),[x,y]=RA.sullo();if(k==='det')DET.nuovo({t:v},x+g.left,y+g.top);else BRA.applica(k,v,x+g.left,y+g.top)},true);
