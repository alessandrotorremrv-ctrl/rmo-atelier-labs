// Penna: una penna qualunque diventa uno strumento di precisione. Punta, inclinazione e dita che si muovono sul fusto.
const PEN={on:false,modo:'scegli',ci:0,tr:null,n:0};
const PEN_COL=[['Oro','#d9a93b',1],['Argento','#dfe3ea',1],['Oro rosa','#e0a088',1],['Avorio','#f4efe6'],['Nero','#121214'],['Rubino','#a50f22'],['Smeraldo','#0d4a3c'],['Blu notte','#16203a']];
// tratto disegnato sul prodotto: resta nel progetto, nelle immagini e nella scheda
function segno3(s){if(!s.p||s.p.length<2)return null;const M=s.m?metallo(s.c):stoffa({t:'tinta',a:s.c,b:s.c,s:1,r:0,f:'raso'});const t=tubo(s.p.length>2?s.p:[s.p[0],s.p[0].map((x,i)=>(x+s.p[1][i])/2),s.p[1]],s.r||.012,M,'segno',Math.min(400,s.p.length*3));t.castShadow=false;return t}
PEN.barra=()=>{const e=$('#pebar');e.hidden=!PEN.on;$('.rpe').setAttribute('aria-pressed',PEN.on);if(!PEN.on)return;const c=PEN_COL[PEN.ci];e.innerHTML=[['scegli','Scegli'],['disegna','Disegna'],['modella','Modella'],['gira','Gira']].map(([k,l])=>`<button data-act="penmodo" data-v="${k}" aria-pressed="${PEN.modo===k}">${l}</button>`).join('')+(PEN.modo==='disegna'?`<button data-act="pencol"><i style="background:${c[1]}"></i>${c[0]}</button>${doc().spec.segni?.length?'<button data-act="penvia">Togli i segni</button>':''}`:'')+`<p>${PEN.vista?{scegli:'Punta, poi alza e riappoggia l\'indice per scegliere. Oppure premi Spazio',disegna:'Indice sulla penna: disegna. Alzalo: stacca. Oppure tieni premuto Spazio',modella:'Tocca un punto e trascina: il prodotto cambia forma',gira:'Muovi la punta per ruotare piano'}[PEN.modo]:'Tieni la penna come per scrivere, con la punta ben visibile'}</p>`};
PEN.accendi=si=>{PEN.on=si;PEN.vista=PEN.tasto=PEN.spazio=false;if(!si)PEN.chiudi();for(const m of Object.values(RA.mani))m.penna=null;PEN.barra();if(si){suono('ok');if(RA.lz!=null){RA.lz=null;RA.mostraLez()}}};
// chiamata per ogni mano a ogni lettura; true: la mano sta usando la penna e non fa altri gesti.
// La punta si ricava dalle dita, che si vedono sempre, e si corregge piano con la penna vista dalla fotocamera: così non salta e non sparisce.
PEN.mano=(m,r,sch,ora,b)=>{
  if(!PEN.on)return false;if(Object.values(RA.mani).some(q=>q!==m&&q.penna&&ora-q.t<400))return false;
  const F=m.P,mis=m.sm2=m.sm2?m.sm2+(m.pz.mis-m.sm2)*.12:m.pz.mis,dd=(i,j)=>Math.hypot(F[i][0]-F[j][0],F[i][1]-F[j][1])/mis,pr=Math.min(dd(4,8),dd(4,12)),ok=pr<(m.penna?1.05:.62)&&(m.penna||dd(4,12)<.75);
  if(!ok){m.pk=0;if(m.penna){m.pno=m.pno||ora;if(ora-m.pno>260)PEN.persa(m);else return true}return false}m.pno=0;
  if(!m.penna){m.pk=m.pk||ora;if(ora-m.pk<120)return true;if(m.giu){m.giu=false;RA.lascia(m,ora)}m.penna={f:{},t0:ora,tp:ora-40,giu:false,L:[],a:.5,o:0};PEN.vista||(PEN.vista=true,PEN.barra())}
  const p=m.penna,dt=clamp((ora-p.tp)/1000,.01,.15);p.tp=p.t=ora;
  // presa: pollice e medio restano fermi anche quando alzi l'indice; la penna poggia nell'incavo tra pollice e indice
  const G=[F[4][0]*.55+F[12][0]*.45,F[4][1]*.55+F[12][1]*.45],W=[F[2][0]*.35+F[5][0]*.65,F[2][1]*.35+F[5][1]*.65],l=Math.hypot(G[0]-W[0],G[1]-W[1])||1,x=(G[0]-W[0])/l,y=(G[1]-W[1])/l;
  if(r&&r.q>.5&&r.lu>.14){const T=sch(r.t),a=((T[0]-G[0])*x+(T[1]-G[1])*y)/mis,o=(-(T[0]-G[0])*y+(T[1]-G[1])*x)/mis;if(a>.08&&a<1.7&&Math.abs(o)<1.1){p.L.push([a,o]);if(p.L.length>21)p.L.shift()}}
  if(p.L.length>4){const md=k=>{const q=p.L.map(v=>v[k]).sort((a,b)=>a-b);return q[q.length>>1]},A=md(0),O=md(1),vic=p.L.filter(v=>Math.hypot(v[0]-A,v[1]-O)<.16).length/p.L.length;if(vic>.5){const k=(1-Math.exp(-dt/(p.vn>25?1:.12)));p.a+=(A-p.a)*k;p.o+=(O-p.o)*k;p.vista=true;p.vn=(p.vn||0)+1}}
  const tx=G[0]+(x*p.a-y*p.o)*mis,ty=G[1]+(y*p.a+x*p.o)*mis,k1=p.giu?.9:1.3;p.x=euro(p.f,'x',tx,dt,k1,.011);p.y=euro(p.f,'y',ty,dt,k1,.011);const ul=Math.hypot(p.a,p.o)||1;p.ux=euro(p.f,'ux',-(x*p.a-y*p.o)/ul,dt,1,1);p.uy=euro(p.f,'uy',-(y*p.a+x*p.o)/ul,dt,1,1);
  // punta appoggiata: indice sulla penna, oppure barra spaziatrice
  const h=p.h=euro(p.f,'h',dd(4,8),dt,3.5,1);if(p.h0==null)p.h0=h;p.h0+=(h-p.h0)*Math.min(1,dt*(h<p.h0?5:p.giu?.25:.04));let clic=false;const vuole=PEN.tasto?PEN.spazio:p.giu?h-p.h0<.2:h-p.h0<.11;
  if(p.giu&&!vuole){p.giu=false;p.ta=ora;p.xa=p.x;p.ya=p.y;PEN.stacca()}else if(!p.giu&&vuole&&ora-p.t0>(PEN.tasto?0:450)){p.giu=true;if(p.ta&&ora-p.ta<650&&Math.hypot(p.x-p.xa,p.y-p.ya)<mis*.35||PEN.tasto)clic=true}
  if(ora-p.t0<400){p.lx=p.x;p.ly=p.y;return true}
  const X=p.x+b.left,Y=p.y+b.top,dx=p.x-(p.lx??p.x),dy=p.y-(p.ly??p.y);p.lx=p.x;p.ly=p.y;const e=RA.sotto(X,Y);m.el=e;p.su=!!e;
  if(e){PEN.stacca();if(e.type==='range'){if(p.giu)RA.corsa(e,X)}else if(clic){e.click();suono('tic');RA.onda(p.x,p.y)}return true}
  if(PEN.modo==='modella'){if(p.giu){if(!p.mt){p.mt=1;p.c=MOD.inizia(X,Y,'tira')}else if(MOD.t)MOD.muovi(X,Y)}else{p.mt=0;if(MOD.t)MOD.fine()}return true}
  if(PEN.modo==='gira'){if(p.giu)RA.spingi({ry:dx*.0085,rx:dy*.0065});return true}
  if(ora-(p.tc||0)>30||clic){p.tc=ora;const c=colpo(X,Y);p.c=!!c;if(PEN.modo==='scegli'){const z=c?.object.userData.z||'';if(z!==p.zo){p.zo=z;if(!gio_()&&ZONE(doc())[z])lampeggia(z)}if(clic){RA.onda(p.x,p.y);if(c){suono('tic');tocca({clientX:X,clientY:Y})}}}
    else if(p.giu&&c&&!c.object.userData.det)PEN.traccia(c);else PEN.stacca()}
  return true};
PEN.passo=k=>{suono('tic');PEN.stacca();PEN.ci=(PEN.ci+k+PEN_COL.length)%PEN_COL.length;PEN.barra();RA.eco(PEN_COL[PEN.ci][0])};
for(const[t,v]of[['keydown',true],['keyup',false]])addEventListener(t,e=>{if(e.code!=='Space'||!RA.on||!PEN.on||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.type!=='range')return;e.preventDefault();if(v){PEN.tasto=true;PEN.spazio=true}else PEN.spazio=false},true);
PEN.traccia=c=>{const g=G3.viv?.children[0];if(!g)return;const n=c.face?c.face.normal.clone().transformDirection(c.object.matrixWorld):new THREE.Vector3(0,0,1);if(n.dot(G3.cam.position.clone().sub(c.point))<0)n.negate();const s=g.getWorldScale(new THREE.Vector3()).x||1,q=(()=>{const L=g.userData.def,o=L&&!coppia(doc().spec)&&!vuotoM(doc().spec.mod)&&origM(L,c);return o?o.addScaledVector(n.clone().transformDirection(g.matrixWorld.clone().invert()),.008):g.worldToLocal(c.point.clone().addScaledVector(n,.008*s))})(),v=[q.x,q.y,q.z].map(x=>Math.round(x*1000)/1000);
  let t=PEN.tr;if(!t||t.g!==g){const k=PEN_COL[PEN.ci];t=PEN.tr={g,s:{c:k[1],m:k[2]||0,r:.013*(G3.R||1)/1.6,p:[]}}}const P=t.s.p,u=P[P.length-1];if(u){const d=Math.hypot(...v.map((x,i)=>x-u[i]));if(d<G3.R*.012)return;if(d>G3.R*.45){PEN.stacca();return}}P.push(v);if(P.length>220)return PEN.stacca();
  if(t.o){g.remove(t.o);t.o.geometry.dispose()}t.o=segno3(t.s);if(t.o)g.add(t.o);G3.ridisegna()};
PEN.stacca=()=>{if(MOD.t&&RA.on)MOD.fine();const t=PEN.tr;if(!t)return;PEN.tr=null;if(t.s.p.length<3){if(t.o)t.g.remove(t.o);return}const s=doc().spec;(s.segni=s.segni||[]).push(t.s);if(s.segni.length>60)s.segni.shift();suono('lascia');fatto();PEN.barra()};
PEN.chiudi=()=>{PEN.stacca()};PEN.persa=m=>{PEN.stacca();m.penna=null;m.el=null;m.n=0;if(PEN.on){PEN.vista=false;clearTimeout(PEN.tb);PEN.tb=setTimeout(()=>PEN.barra(),700)}};
PEN.disegna=(g,m,ora)=>{const p=m.penna;if(!p||p.x==null)return;const a=m.vis,s=m.ms||90,c=p.giu?OLO.o:OLO.c,col=k=>`rgba(${c},${k*a})`,lu=s*(Math.hypot(p.a,p.o)+.25),qx=p.x+p.ux*lu,qy=p.y+p.uy*lu;
  g.save();g.lineCap='round';const w=g.createLinearGradient(p.x,p.y,qx,qy);w.addColorStop(0,col(.9));w.addColorStop(1,col(0));g.beginPath();g.moveTo(p.x+p.ux*9,p.y+p.uy*9);g.lineTo(qx,qy);g.strokeStyle=w;g.lineWidth=1.6;g.stroke();
  const R=p.giu?6:11;g.beginPath();g.arc(p.x,p.y,R,0,7);g.strokeStyle='rgba(2,14,20,.5)';g.lineWidth=4;g.stroke();g.strokeStyle=col(1);g.lineWidth=1.8;g.stroke();g.beginPath();g.arc(p.x,p.y,p.giu?3.2:1.6,0,7);g.fillStyle=PEN.modo==='disegna'?PEN_COL[PEN.ci][1]:col(1);g.fill();
  if(!p.giu){g.beginPath();for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(p.x+x*13,p.y+y*13);g.lineTo(p.x+x*18,p.y+y*18)}g.strokeStyle=col(.8);g.lineWidth=1.3;g.stroke()}g.restore()};
const AC_PEN={penna(){PEN.no=PEN.on;PEN.accendi(!PEN.on)},penmodo(v){PEN.stacca();PEN.modo=v;PEN.barra()},pencol(){PEN.passo(1)},penvia(){delete doc().spec.segni;fatto();PEN.barra()}};
