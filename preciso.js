// Re.Aum. preciso: il prodotto sta fermo finché non lo pizzichi. La mano si vede appena, e una riga dice sempre che cosa stai facendo.
RA.libero=false;try{if(!localStorage.getItem('rmo.lib2')){localStorage.removeItem('rmo.lib');localStorage.setItem('rmo.lib2','1')}RA.libero=localStorage.getItem('rmo.lib')==='1'}catch(e){} // si riparte dal modo preciso
// ---- filtro: fermo quando la mano è ferma, pronto quando si muove (One Euro) ----
const euro=(f,k,v,dt,mc,be)=>{const q=f[k];if(!q){f[k]={x:v,d:0};return v}const d=(v-q.x)/dt;q.d+=(d-q.d)*(1-Math.exp(-6.283*4*dt));q.x+=(v-q.x)*(1-Math.exp(-6.283*(mc+be*Math.abs(q.d))*dt));return q.x};
RA.abbina=(L,W,H_)=>{                       // ogni mano resta la stessa da un fotogramma all'altro: conta dove si trova, non se è destra o sinistra
  const K=Object.keys(RA.mani),o=[],us=new Set(),c=[];L.forEach((p,i)=>{for(const k of K){const m=RA.mani[k];if(m.rx!=null)c.push([Math.hypot((p[9].x-m.rx)*W,(p[9].y-m.ry)*H_),i,k])}});c.sort((a,b)=>a[0]-b[0]);
  for(const[d,i,k]of c)if(o[i]==null&&!us.has(k)&&d<W*.3){o[i]=k;us.add(k)}L.forEach((p,i)=>{if(o[i]==null){let n=0;while(us.has('m'+n)||RA.mani['m'+n])n++;o[i]='m'+n;us.add(o[i])}});
  // la stessa mano letta due volte: si tiene la prima
  if(L.length===2){const a=L[0],b=L[1],s=Math.hypot(a[0].x-a[9].x,a[0].y-a[9].y);if([0,5,9,17].every(j=>Math.hypot(a[j].x-b[j].x,a[j].y-b[j].y)<s*.35))o[1]=null}return o};
// ---- specchio: come davanti a uno specchio vero, imparato una volta per ogni fotocamera ----
RA.idCam=()=>RA.flusso?.getVideoTracks()[0]?.getSettings?.().deviceId||RA.flusso?.getVideoTracks()[0]?.label||'x';
RA.specchia=(v,salva_)=>{RA.spec=v;$('#vid').classList.toggle('spec',v);for(const m of Object.values(RA.mani)){m.f_=null;m.P=null;m.giu=false;m.modo=''}RA.mani={};if(salva_)try{const o=JSON.parse(localStorage.getItem('rmo.specchio')||'{}');o[RA.idCam()]=v?1:0;localStorage.setItem('rmo.specchio',JSON.stringify(o))}catch(e){}$('[data-act=raspec]')?.setAttribute('aria-pressed',v)};
RA.specSalvato=()=>{try{return JSON.parse(localStorage.getItem('rmo.specchio')||'{}')[RA.idCam()]}catch(e){}};
RA.tara=()=>{RA.tar={t:0,x:0};document.body.classList.add('tara');$('#ralez').hidden=true;$('#ratara').hidden=false;$('#ratara').innerHTML=`<h2>Alza la mano destra</h2><p>Tienila ferma di fianco al viso, dal suo lato. Così la fotocamera segue il verso giusto.</p><i class="tb"><b></b></i><button data-act="ratara0">Salta</button>`};
RA.taraFine=v=>{RA.tar=null;$('#ratara').hidden=true;document.body.classList.remove('tara');if(v!=null){RA.specchia(v,true);suono('ok');RA.eco('Verso impostato')}else RA.specchia(RA.spec,true);if(RA.dopoTara){const f=RA.dopoTara;RA.dopoTara=null;setTimeout(f,700)}};
RA.taraLeggi=(L,ora)=>{const t=RA.tar;if(L.length!==1){t.t=0;t.n=null}else{const x=L[0][9].x;if(Math.abs(x-.5)<.07||t.n!=null&&Math.abs(x-t.n)>.12){t.t=0;t.n=null}else{if(t.n==null){t.n=x;t.t=ora}if(ora-t.t>900)return RA.taraFine(x<.5)}}const b=$('#ratara b');if(b)b.style.width=(t.t?clamp((ora-t.t)/900,0,1)*100:0)+'%'};
// ---- la riga che dice che cosa sta succedendo ----
RA.dire=()=>{const M=Object.values(RA.mani);if(!M.length)return['','Mostra una mano'];const col=()=>$('#rnome')?.textContent||'';
  const pe=M.find(m=>m.penna);if(PEN.on){if(!pe)return['Penna','Impugnala come per scrivere'];const p=pe.penna,s=p.giu;return['Penna',p.su?'Comando':PEN.modo==='disegna'?(s?p.c?'Sto disegnando, '+PEN_COL[PEN.ci][0].toLowerCase():'Porta la punta sul prodotto':'Punta staccata'):PEN.modo==='modella'?(s?'Sto modellando':'Punta staccata'):PEN.modo==='gira'?(s?'Sto girando':'Punta staccata'):p.zo&&ZONE(doc())[p.zo]?ZONE(doc())[p.zo]:'Punta una parte']}
  if(RA.ab)return['Due mani','Lo tieni tra le mani'];const due=M.filter(m=>m.modo==='due');if(due.length)return RA.st?.asse?['Due mani','Misura: '+(RA.parametri().find(p=>p[0]===RA.par)?.[1]||'')]:['Due mani','Zoom '+Math.round(G3.sca*100)+'%'];
  const m=M.find(m=>m.giu)||M.find(m=>m.palma)||M[0];if(m.palma)return['Palmo','Lo sostieni'];
  if(m.giu)switch(m.modo){case'tasto':case'dock':return['Pizzico',RA.tab==='for'?'Comando':'Scorri: '+col()];case'corsa':return['Pizzico','Misura: '+(RA.parametri().find(p=>p[0]===RA.par)?.[1]||'')];case'porta':return['Pizzico',m.sw?.set==='det'?'Metti il ciondolo':'Porta il colore'];case'det':return['Pizzico','Sposto il dettaglio'];case'prova':return['Prova',''];default:return m.tiene?['Presa','Lo tieni in mano']:m.asse&&m.asse!=='no'?['Pizzico','Misura: '+(RA.parametri().find(p=>p[0]===m.par)?.[1]||'')]:m.mv>14?['Pizzico','Lo stai girando']:['Pizzico','Muovi per girare']}
  if(m.el)return['Mano','Pizzica per scegliere'];if(m.sopra&&RA.libero)return['Mano','Lo accarezzi'];return['Mano',RA.libero?'Prendilo, giralo, spingilo':'Pizzica per girare il prodotto']};
RA.riga=()=>{const e=$('#rariga');if(!e)return;const no=!RA.on||VR.on||RA.tar||provando()||RA.lz!=null&&RA.lz<3;if(e.hidden!==no)e.hidden=no;if(no)return;const[a,b]=RA.dire(),k=a+'|'+b;if(k!==RA.rk){RA.rk=k;e.innerHTML=a?`<b>${a}</b>${b?`<span>${esc(b)}</span>`:''}`:`<span>${b}</span>`;e.classList.toggle('viva',Object.values(RA.mani).some(m=>m.giu))}};
// ---- la mano: un filo di luce e un mirino, il resto dell'inquadratura resta libero ----
OLO.mano=(g,m,ora,dt)=>{
  const V=m.V,s=m.ms||90,a=m.vis,L=m.luce||0;if(m.modo==='porta')$('#ragoccia').style.transform=`translate(${(V[4][0]+V[8][0])/2}px,${(V[4][1]+V[8][1])/2-46}px)`;
  if(m.penna){PEN.disegna(g,m,ora);return}
  const col=k=>`rgba(${L>.5?OLO.o:OLO.c},${k*a})`,cx=(V[4][0]+V[8][0])/2,cy=(V[4][1]+V[8][1])/2;g.save();g.lineCap=g.lineJoin='round';
  g.beginPath();for(const d of DITA){g.moveTo(...V[d[1]]);g.lineTo(...V[d[2]]);g.lineTo(...V[d[3]])}g.strokeStyle=col(.26);g.lineWidth=1.2;g.stroke();for(const i of[12,16,20]){g.beginPath();g.arc(...V[i],1.8,0,7);g.fillStyle=col(.5);g.fill()}
  const pr=m.tipo==='presa'&&m.giu,X=pr?V[9][0]:cx,Y=pr?V[9][1]:cy,ch=m.giu?1:clamp((1-m.r)/.7,0,1);
  if(!pr&&m.r<1.15){g.beginPath();g.moveTo(...V[4]);g.lineTo(...V[8]);g.strokeStyle=col(.25+.55*ch);g.lineWidth=1+ch;g.stroke()}for(const i of[4,8]){g.beginPath();g.arc(...V[i],3,0,7);g.fillStyle=col(.95);g.fill()}
  // mirino: si stringe man mano che chiudi le dita; pieno quando hai preso
  const R=m.giu?9:22-10*ch;if(!m.giu&&m.r>1.15){g.restore();return}g.beginPath();g.arc(X,Y,R,0,7);g.strokeStyle='rgba(2,14,20,.45)';g.lineWidth=4;g.stroke();g.strokeStyle=col(m.giu?1:.3);g.lineWidth=1.6;g.stroke();g.beginPath();g.arc(X,Y,R,-1.571,-1.571+6.283*ch);g.strokeStyle=col(1);g.lineWidth=2.2;g.stroke();g.beginPath();g.arc(X,Y,m.giu?4:1.8,0,7);g.fillStyle=col(1);g.fill();
  if(m.lampo&&ora-m.lampo<300){const f=(ora-m.lampo)/300;g.beginPath();g.arc(X,Y,9+22*f,0,7);g.strokeStyle=`rgba(${OLO.o},${.8*(1-f)})`;g.lineWidth=1.6;g.stroke()}g.restore()};
OLO.scena=()=>{};
// ---- lezioni del modo preciso ----
const LEZP=[['gira','pizzico','Giralo','Unisci pollice e indice e sposta la mano'],['due','pizzico2','Ingrandiscilo','Pizzica con due mani e allargale'],['ruota','pizzico','Cambia colore','Pizzica le sfere in basso e scorri']],LEZL=[...LEZ];
RA.lezioni=()=>{LEZ.splice(0,LEZ.length,...(RA.libero?LEZL:LEZP))};RA.lezioni();
Object.assign(AC_LAB,{raspec(){RA.specchia(!RA.spec,true);RA.eco(RA.spec?'Specchio acceso':'Specchio spento')},ratara0(){RA.taraFine(null)},ratarac(){RA.elenco(false);RA.tara()},
  ralibero(){RA.libero=!RA.libero;try{localStorage.setItem('rmo.lib',RA.libero?'1':'0')}catch(e){}RA.lezioni();RA.lz=null;RA.mostraLez();for(const q in RA.res)RA.res[q]=0;$('[data-act=ralibero]').setAttribute('aria-pressed',RA.libero);RA.eco(RA.libero?'Gesti liberi: lo prendi e lo spingi':'Modo preciso: si muove solo se pizzichi');if(!RA.libero)porta({p:new THREE.Vector3(),zoom:.6,rx:0,rz:0})}});
