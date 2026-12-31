// Re.Aum.: fotocamera + riconoscimento delle mani (MediaPipe Hands). Il video resta sul dispositivo: nessuna immagine viene inviata o salvata.
const RA={on:false,tab:'col',par:'',fac:'user',lume:1,mani:{},st:null,video:null,flusso:null,H:null};
const script=async v=>{const u=await intero(v);return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;if(/^https:\/\/cdn/.test(u))s.crossOrigin='anonymous';s.onload=ok;s.onerror=()=>no(new Error('file non caricato'));document.head.append(s)})};
async function spacchetta(b64){const b=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));return URL.createObjectURL(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).blob())}
async function preparaMani(){const base=new URL('.',document.baseURI).href;               // RA.manda(video) -> una sola richiesta alla volta, risposta a RA.leggi
  if(RA.manda)return;let F_=RA.file;if(!F_){F_={};
  if(!window.MANI)await script(new URL('mani-modello.js',document.baseURI).href);
  for(const k in MANI)F_[k]=await spacchetta(MANI[k]);
  try{await script(new URL('mani-modello-full.js',document.baseURI).href);F_['hand_landmark_full.tflite']=await spacchetta(MANIF);delete window.MANIF}catch(e){RA.leg=true}
  F_['hands_solution_simd_wasm_bin.wasm']=await intero(base+'mani.wasm');delete window.MANI;RA.file=F_}
  // Safari su iPad chiede la versione senza SIMD: quella con SIMD c'è già e va bene
  F_['hands_solution_wasm_bin.js']=base+'hands_solution_simd_wasm_bin.js';F_['hands_solution_wasm_bin.wasm']=F_['hands_solution_simd_wasm_bin.wasm'];
  const W_=()=>RA.leg?640:960,H_=v=>Math.round(W_()*v.videoHeight/v.videoWidth),risp=(m,l,pe,pu,im)=>{RA.occ=false;if(RA.inviato)RA.lat=(RA.lat||30)+(Math.min(400,performance.now()-RA.inviato)-(RA.lat||30))*.15;RA.pn=pe;RA.pu=pu;if(im)PEN.imparata(im);if(RA.on&&!VR.on)try{RA.leggi(m,l)}catch(e){RA.guasti=(RA.guasti||0)+1;if(RA.guasti<4)console.warn('Re.Aum.',e)}};
  const ritaglio=async v=>{try{return await createImageBitmap(v,{resizeWidth:W_(),resizeHeight:H_(v)})}catch(e){const c=RA.cc||(RA.cc=tela(W_(),H_(v)));c.getContext('2d').drawImage(v,0,0,c.width,c.height);return createImageBitmap(c)}};
  if(!RA.senzaW)try{                                       // processo separato: la pagina non si blocca mai
    const w=new Worker(base+'mani-worker.js');await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('tempo')),35000);w.onerror=e=>{clearTimeout(t);no(new Error(e.message||'worker'))};w.onmessage=e=>{clearTimeout(t);e.data.pronto?ok():no(new Error(e.data.errore))};w.postMessage({avvia:1,file:F_,base,cx:RA.leg?0:1})}).catch(e=>{w.terminate();throw e});
    RA.wk=w;w.onerror=()=>RA.rinasci();w.onmessage=e=>e.data.rotto?RA.rinasci():risp(e.data.mani,e.data.lati,e.data.penne,e.data.punta,e.data.impara);RA.punta=p=>w.postMessage({punta:p});RA.modo='separato';RA.leggero=()=>{RA.leg=true;w.postMessage({cx:0})};RA.manda=async v=>{const b=await ritaglio(v);w.postMessage({img:b,t:performance.now()},[b])};return;
  }catch(e){RA.modo='pagina'}
  if(!window.Hands)await script(base+'hands.js');
  const h=new Hands({locateFile:f=>F_[f]||base+f});h.setOptions({maxNumHands:2,modelComplexity:RA.leg?0:1,minDetectionConfidence:.6,minTrackingConfidence:.5});h.onResults(r=>risp(r.multiHandLandmarks||[],r.multiHandedness||[]));await h.initialize();
  RA.manda=async v=>{const b=await ritaglio(v),c=RA.c2||(RA.c2=tela(b.width,b.height));c.getContext('2d').drawImage(b,0,0);b.close();await h.send({image:c})};
}
// se il computer fatica, passa da solo al modello leggero: meglio fluido che lento
RA.peso=()=>{if(RA.leg||!RA.leggero)return;RA.lenta=RA.lat>80?(RA.lenta||0)+1:0;if(RA.lenta>20)RA.leggero()};
// i gesti non spostano il prodotto a scatti: lasciano un movimento residuo che ogni fotogramma consuma con dolcezza
RA.res={rx:0,ry:0,rz:0,z:0,x:0,y:0};
RA.spingi=o=>{for(const k in o)RA.res[k]+=o[k];RA.fin=performance.now()+clamp(RA.passo||34,16,55)};
// la fotocamera e la lettura arrivano sempre un attimo dopo la mano: quando si muove, la posizione viene portata avanti di quel tanto. Da ferma non cambia nulla
RA.anticipa=(m,P,pas,dt)=>{let x=0,y=0;for(const i of[0,5,9,17]){x+=P[i][0]/4;y+=P[i][1]/4}const c=m.c0;m.c0=[x,y];if(!c||pas>150){m.av=[0,0];return}const v=m.av||[0,0];v[0]+=((x-c[0])/dt-v[0])*.6;v[1]+=((y-c[1])/dt-v[1])*.6;m.av=v;const s=Math.hypot(...v),mi=Math.max(40,Math.hypot(P[0][0]-P[9][0],P[0][1]-P[9][1])),g=clamp((s-80)/240,0,1)*clamp((RA.lat||30)+8,25,75)/1000,l=Math.min(1,mi*.5/(s*g||1));for(const q of P){q[0]+=v[0]*g*l;q[1]+=v[1]*g*l}};
RA.scorri=dt=>{const r=RA.res,k=clamp(dt/Math.max(dt,(RA.fin||0)-performance.now()+dt),0,1),kz=1-Math.exp(-dt/55);if(Math.abs(r.rx)+Math.abs(r.ry)+Math.abs(r.rz)+Math.abs(r.z)<.0006&&Math.abs(r.x)+Math.abs(r.y)<.15)return;
  G3.ry+=r.ry*k;G3.rz=0;G3.rx=clamp(G3.rx+r.rx*k*.7,-.6,.75);G3.sca=clamp(G3.sca*Math.exp(r.z*kz),.35,4);if(!RA.tenutoDa()&&!RA.vola&&G3.pos)G3.pos.y=suolo();if(r.x||r.y)sposta(r.x*k,r.y*k);for(const q in r)r[q]*=1-(q==='z'?kz:k);G3.ridisegna()};
RA.msg=(t,x='')=>{const e=$('#ramsg');e.hidden=!t;e.innerHTML=t?`<p>${t}</p>${x}`:''};
RA.apriCam=async()=>{if(!RA.facS){RA.facS=1;try{RA.fac=localStorage.getItem('rmo.fac')||(TAVOLETTA?'environment':'user')}catch(e){}if(TAVOLETTA&&RA.leg==null)RA.leg=true}RA.flusso?.getTracks().forEach(t=>t.stop());const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:RA.fac,width:{ideal:1280},height:{ideal:720}}});RA.flusso=s;try{localStorage.setItem('rmo.fac',RA.fac)}catch(e){}const v=$('#vid');v.srcObject=s;const f=s.getVideoTracks()[0].getSettings?.().facingMode,tel=/Android|iPhone|iPad/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform),sv=RA.specSalvato();RA.nota=sv!=null;RA.specchia(sv!=null?!!sv:!tel||(f||RA.fac)!=='environment');await v.play().catch(()=>{});navigator.mediaDevices.enumerateDevices().then(l=>$('[data-act=racam]').hidden=l.filter(d=>d.kind==='videoinput').length<2).catch(()=>{})};
RA.avvia=async()=>{
  if(RA.on||RA.parte)return;if(!navigator.mediaDevices?.getUserMedia||!window.DecompressionStream)return RA.errore('NotFoundError');
  RA.parte=true;try{AUD=AUD||new(window.AudioContext||window.webkitAudioContext)();AUD.resume()}catch(e){}try{localStorage.setItem('rmo.v3',JSON.stringify({D,vista,sv:U.sv}));sessionStorage.setItem('rmo.raum','1')}catch(e){} // dopo il consenso la pagina si ricarica
  avviso('Accendo la fotocamera…');
  try{await RA.apriCam()}catch(e){RA.parte=false;return RA.errore(e.name)}
  try{sessionStorage.removeItem('rmo.raum')}catch(e){}
  RA.parte=false;if(vista!=='studio'){RA.spegni();return}
  RA.on=true;RA.st=null;RA.mani={};RA.visto=0;giraDaSolo(false);document.body.classList.add('raum');$('#avv').hidden=true;if(!RA.par||!RA.parametri().some(p=>p[0]===RA.par))RA.par=RA.parametri()[0]?.[0]||'';
  strumenti();RA.kd='';RA.dock();G3.perno=null;G3.pos=null;G3.sca=1;G3.osc=0;RA.osc={z:0,v:0};RA.ab=null;RA.vola=RA.guarda=false;G3.rx=G3.ry=G3.rz=0;G3.zoom=.6;requestAnimationFrame(()=>MAG.appare(2100));setTimeout(()=>RA.on&&MAG.stanza($('#vid')),900);RA.lz=null;RA.mostraLez();RA.visto=0;if(!RA.manda)RA.eco('Un attimo: preparo le mani');RA.volte=0;preparaMani().then(()=>{RA.occ=false}).catch(e=>{if(RA.on)RA.msg('Il riconoscimento delle mani non è partito. Con dita, matita o mouse puoi già lavorare.','<button class="sec" data-act="rariacc">Riprova</button><button class="sec" data-act="raum0">Va bene</button>')});let ultimo=-1,luce=0,stz=performance.now(),nes=performance.now(),prima=performance.now();RA.occ=false;for(const k in RA.res)RA.res[k]=0;const v=$('#vid'),io=RA.giro=(RA.giro||0)+1;
  const giro=t=>{if(!RA.on||RA.giro!==io)return;try{passo(t)}catch(e){RA.guasti=(RA.guasti||0)+1;if(RA.guasti<4)console.warn('Re.Aum.',e)}requestAnimationFrame(giro)},passo=t=>{if(VR.on){prima=nes=stz=t;return}const dt=Math.min(60,t-prima);prima=t;RA.guardia(t,v);if(RA.manda&&!RA.occ&&v.readyState>1&&!MAT.fermaMani()&&(v.requestVideoFrameCallback?RA.nuovo:v.currentTime!==ultimo)){RA.nuovo=false;RA.inviato=performance.now();ultimo=v.currentTime;RA.occ=true;RA.manda(v).catch(()=>{RA.occ=false})}
    const mm=Object.keys(RA.mani).length;if(mm)nes=t;document.body.classList.toggle('cerca',t-nes>2600&&t-nes<12000);document.body.classList.toggle('tiene',RA.preso());if(t-stz>9000&&!mm&&!MAG.lite){stz=t;MAG.stanza(v)}if(t-luce>2500){luce=t;RA.misuraLuce(v)}for(const k in RA.mani)if(performance.now()-RA.mani[k].t>Math.max(RA.mani[k].giu?520:320,(RA.passo||40)*3))RA.persa(k);RA.scorri(dt);RA.fisica(dt);RA.sporco=true;RA.disegnaMani(dt);RA.riga()};requestAnimationFrame(giro);if(v.requestVideoFrameCallback){RA.nuovo=true;const nf=()=>{RA.nuovo=true;RA.nf=performance.now();if(RA.on&&RA.giro===io)v.requestVideoFrameCallback(nf)};v.requestVideoFrameCallback(nf)}
};
// se il riconoscimento si blocca o cade, riparte da solo; se la fotocamera si ferma, si riaccende
RA.rinasci=async()=>{if(RA.rina||!RA.on)return;RA.rina=true;RA.volte=(RA.volte||0)+1;try{RA.wk?.terminate()}catch(e){}RA.wk=null;RA.manda=null;RA.leggero=null;if(RA.volte>2)RA.senzaW=true;for(const k in RA.mani)RA.persa(k);RA.eco('Riaccendo le mani');try{if(RA.volte<5)await preparaMani()}catch(e){}RA.rina=false;RA.occ=!RA.manda;if(!RA.manda&&RA.on)RA.msg('Il riconoscimento delle mani si è fermato. Con dita, matita o mouse puoi continuare.','<button class="sec" data-act="rariacc">Riprova</button>')};
RA.guardia=(t,v)=>{if(RA.occ&&!RA.rina&&RA.manda&&t-RA.inviato>(RA.modo==='separato'?5000:9000)){RA.inviato=performance.now();RA.modo==='separato'?RA.rinasci():RA.occ=false}if(t-(RA.gu||0)<1500)return;RA.gu=t;const k=RA.flusso?.getVideoTracks()[0];if(document.hidden||RA.riap)return;if(!k||k.readyState==='ended'||v.requestVideoFrameCallback&&v.readyState>1&&t-(RA.nf||t)>6000){RA.riap=true;RA.nf=t;RA.apriCam().catch(()=>{}).finally(()=>RA.riap=false)}else if(v.paused)v.play().catch(()=>{})};
// la stessa mano letta due volte (capita quando pizzichi) resta una sola
RA.unaSola=L=>{const ora=performance.now();if(L.length<2)return L;const W=$('#vid').videoWidth||16,H=$('#vid').videoHeight||9,c=p=>{let x=0,y=0;for(const i of[5,9,13,17]){x+=p[i].x*W/4;y+=p[i].y*H/4}return[x,y]},g=p=>Math.max(Math.hypot((p[0].x-p[9].x)*W,(p[0].y-p[9].y)*H),Math.hypot((p[5].x-p[17].x)*W,(p[5].y-p[17].y)*H)*1.35),[a,b]=L,A=c(a),B=c(b),d=Math.hypot(A[0]-B[0],A[1]-B[1]),s=Math.max(g(a),g(b));if(d>s*1.15){RA.dueT=ora;return L}if(d>s*(ora-(RA.dueT||-1e9)<450?.3:.85))return L;const M=Object.values(RA.mani).filter(m=>m.rx!=null&&ora-m.t<400);if(M.length){const v=p=>Math.min(...M.map(m=>Math.hypot((p[9].x-m.rx)*W,(p[9].y-m.ry)*H)+(m.r0?Math.hypot((p[0].x-m.r0[0])*W,(p[0].y-m.r0[1])*H):0)));if(v(b)<v(a))return[b]}return[a]};
RA.errore=n=>{const c=n==='NotAllowedError';$('#raerr').hidden=false;$('#raerr').innerHTML=`<h2>Fotocamera non disponibile</h2><p>${c?'Se hai appena dato il consenso, premi «Riprova». Se l\'hai negato, riattiva la fotocamera dai permessi di questa pagina e del browser.':n==='NotReadableError'?'La fotocamera è occupata da un altro programma. Chiudilo e riprova.':'Non trovo una fotocamera su questo dispositivo.'}</p><p>Re.Aum. funziona da claude.ai aperto in un browser come Chrome, Edge o Safari. Nell'app Claude per telefono la fotocamera non è concessa alle pagine.</p><div class="ri"><button class="pri" data-act="raripr">Riprova</button><button class="sec" data-act="vrda">VR senza fotocamera</button><button class="sec" data-act="raerr0">Chiudi</button></div>`};
RA.spegni=()=>{RA.flusso?.getTracks().forEach(t=>t.stop());RA.flusso=null;$('#vid').srcObject=null};
RA.chiudi=()=>{if(!RA.on)return RA.spegni();RA.on=false;RA.tar=null;document.body.classList.remove('tara');$('#ratara').hidden=$('#rariga').hidden=true;RA.st=null;RA.mani={};RA.lume=1;RA.spegni();RA.msg('');RA.lz=null;RA.mostraLez();MAG.env=null;RA.ab=null;RA.vola=false;G3.osc=0;$('#manb').getContext('2d').clearRect(0,0,9999,9999);$('#raelenco').hidden=$('#raeco').hidden=$('#ragoccia').hidden=true;document.body.classList.remove('raum','tiene','cerca','lez','carica');$('#man').getContext('2d').clearRect(0,0,9999,9999);if(vista==='studio'){strumenti();pannello();requestAnimationFrame(()=>{G3.ridisegna();centra()})}};
RA.volta=async()=>{RA.fac=RA.fac==='user'?'environment':'user';RA.mani={};RA.st=null;try{await RA.apriCam()}catch(e){RA.fac=RA.fac==='user'?'environment':'user';avviso('C\'è una sola fotocamera disponibile');try{await RA.apriCam()}catch(x){RA.chiudi();RA.errore(x.name)}}};
let tLuce;RA.misuraLuce=v=>{const c=tLuce||(tLuce=tela(16,9)),g=c.getContext('2d',{willReadFrequently:true});try{g.drawImage(v,0,0,16,9);const d=g.getImageData(0,0,16,9).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;const m=clamp(.62+s/144/255*.95,.7,1.3);if(Math.abs(m-RA.lume)>.03){RA.lume+=(m-RA.lume)*.5;G3.ridisegna()}}catch(e){}};
RA.foto=async()=>{suono('foto');$('#raflash').classList.remove('v');void $('#raflash').offsetWidth;$('#raflash').classList.add('v');const v=$('#vid'),b=$('#gl').getBoundingClientRect(),k=Math.min(2,1920/b.width),c=tela(Math.round(b.width*k),Math.round(b.height*k)),g=c.getContext('2d'),s=Math.max(c.width/v.videoWidth,c.height/v.videoHeight),w=v.videoWidth*s,h=v.videoHeight*s;g.save();if(RA.spec){g.translate(c.width,0);g.scale(-1,1)}g.drawImage(v,(c.width-w)/2,(c.height-h)/2,w,h);g.restore();g.drawImage(G3.r.domElement,0,0,c.width,c.height);
  if(!downloads)return avviso('Il download non è disponibile qui');await scaricaFile(nomeFile(' Re.Aum.jpg'.replace('Re.Aum','ReAum')),await new Promise(r=>c.toBlob(r,'image/jpeg',.92)))};

// ---- lettura dei gesti ----
const angolo=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
RA.preso=()=>!!RA.ab||Object.values(RA.mani).some(m=>m.palma)||Object.values(RA.mani).some(m=>m.giu&&['scena','due'].includes(m.modo));
// in «Forma» si tira direttamente il prodotto: in orizzontale si allarga, in verticale si allunga
RA.assi=()=>{const P=RA.parametri(),c=r=>P.find(p=>r.test(p[1]))?.[0];return{o:c(/^(largh|ampi)/i)||c(/tesa|quadrante|volume|grandezza|gamba|spessore/i)||RA.par,v:c(/^(lungh|altez)/i)||c(/gambale|calotta|grandezza/i)||RA.par}};
RA.scegliAsse=p=>{RA.par=p;RA.dock();return+leggi(p)||0};
RA.leggi=(L,T)=>{
  L=RA.unaSola(L);if(RA.tar)return RA.taraLeggi(L,performance.now());const v=$('#vid'),b=$('#man').getBoundingClientRect(),pas=performance.now()-(RA.ul||0);RA.ul=performance.now();RA.passo=(RA.passo||40)+(Math.min(400,pas)-(RA.passo||40))*.15;const s=Math.max(b.width/v.videoWidth,b.height/v.videoHeight)||1,w=v.videoWidth*s,h=v.videoHeight*s,ox=(b.width-w)/2,oy=(b.height-h)/2,ora=performance.now(),dt=clamp(pas/1000,.008,.15);RA.peso();
  if(PEN.on&&!PEN.dir)PEN.occhio(q=>[ox+(RA.spec?1-q[0]:q[0])*w,oy+q[1]*h],ora);const Ch=RA.abbina(L,v.videoWidth,v.videoHeight);L.slice(0,2).forEach((p,i)=>{const k=Ch[i];if(k==null)return;const P0=p.map(q=>[ox+(RA.spec?1-q.x:q.x)*w,oy+q.y*h]),m=RA.mani[k]||(RA.mani[k]={P:P0,n:0,giu:false,f_:{}});m.rx=p[9].x;m.ry=p[9].y;m.r0=[p[0].x,p[0].y];
    const F=m.f_=m.f_||{},P=m.P=P0.map((q,j)=>[euro(F,'x'+j,q[0],dt,2.2,.03),euro(F,'y'+j,q[1],dt,2.2,.03)]);RA.anticipa(m,P,pas,dt);m.t=ora;
    const D_=(i,j)=>Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]),mis=Math.max(D_(0,9),D_(5,17)*1.35,1);m.r=D_(4,8)/mis;const Q=p.map((q,j)=>[P[j][0],P[j][1],(q.z||0)*w]);m.pz=posaMano(Q);const po=polsoMano(Q);if(m.pol){const f=m.pol.n[0]*po.n[0]+m.pol.n[1]*po.n[1]+m.pol.n[2]*po.n[2]<0?-1:1;m.pol={roll:m.pol.roll+angolo(po.roll-m.pol.roll)*.5,n:m.pol.n.map((x,j)=>x+(f*po.n[j]-x)*.35)}}else m.pol=po.n[2]<0?{roll:po.roll,n:po.n.map(x=>-x)}:po;m.ms=m.ms?m.ms+(m.pz.mis-m.ms)*.3:m.pz.mis;
    if(PEN.mano(m,RA.pn?.[i],q=>[ox+(RA.spec?1-q[0]:q[0])*w,oy+q[1]*h],ora,b))return;
    if(!m.giu)m.mn=null;const LB=RA.libero||provando(),bt=ora<RA.bat.fino||ora<RA.schF||m.vs>6||RA.bat.vel>2.6&&ora-(RA.bat.h[RA.bat.h.length-1]?.[0]||0)<200,chiu=LB&&!bt&&RA.chiude(m),presa=!LB?false:m.giu&&m.tipo==='presa'?RA.tieneChiusa(m):chiu||!bt&&m.pz.max<1.2&&m.pz.pol<.62,pizz=m.giu?m.r<(m.av&&Math.hypot(...m.av)>220?.85:.6):!bt&&m.r<.28&&(LB?m.pz.indice>.45&&m.pz.dita!=='00100':m.pz.indice>.18);
    if(LB&&m.giu&&m.tipo==='pizzico'&&presa&&ora-m.t0<380&&(m.modo==='scena'||m.modo==='prova')){m.tipo='presa';if(m.modo==='prova')accendi('pugno');m.rs=1} // la mano si sta chiudendo del tutto
    const vuole=m.giu?(m.tipo==='presa'?presa:pizz):presa||pizz,tipo=m.giu?m.tipo:presa?'presa':'pizzico';if(tipo==='presa'){m.x=m.P[9][0];m.y=m.P[9][1]}else{m.x=(m.P[4][0]+m.P[8][0])/2;m.y=(m.P[4][1]+m.P[8][1])/2}if(m.giu&&(m.modo==='scena'||m.modo==='due')&&m.av){const s=Math.hypot(...m.av),k=clamp((s-80)/240,0,1)*clamp((RA.passo||34)*.8,14,40)/1000;m.x+=m.av[0]*k;m.y+=m.av[1]*k}if(m.rs){m.rs=0;m.cx=null;m.lx=m.x;m.ly=m.y;m.b=null;if(m.modo==='scena'&&!m.tiene)RA.afferra(m,b)}
    m.n=vuole===m.giu?0:m.n+1;if(tipo==='pizzico'&&!vuole?m.n>2||m.n>1&&m.r>.95:m.n>1||m.n&&(pas>45||tipo==='pizzico'&&m.r<.2)){m.n=0;m.giu=vuole;m.tipo=tipo;m.lampo=vuole?ora:0;vuole?RA.stringe(m,b,ora):RA.lascia(m,ora)}else if(m.giu)RA.muove(m,b,ora);else m.el=RA.sotto(m.x+b.left,m.y+b.top)});
  if(PEN.on&&!PEN.dir)PEN.fine(ora,b);const Mv=Object.values(RA.mani).filter(m=>m.t===ora&&!m.penna);RA.contatti(Mv,b,ora);RA.pose(ora,b);
};
RA.sotto=(x,y)=>{let e=document.elementFromPoint(x,y)?.closest('button,input[type=range]');if(e&&$('#tav').contains(e))return e.disabled?null:e;let m=30,r=null;for(const q of document.querySelectorAll('#dock button,#dock input,#ratop button')){const c=q.getBoundingClientRect(),d=Math.hypot(Math.max(c.left-x,0,x-c.right),Math.max(c.top-y,0,y-c.bottom));if(d<m&&c.width){m=d;r=q}}return r};
RA.stringe=(m,b,t)=>{
  const x=m.x+b.left,y=m.y+b.top,pr=m.tipo==='presa',U_=RA.uf,rip=U_&&t-U_.t<420&&Math.hypot(m.x-U_.x,m.y-U_.y)<200,e=pr||rip?null:RA.sotto(x,y),z=!pr&&!rip&&document.elementFromPoint(x,y)?.closest('#dock');cancelAnimationFrame(lTween);cancelAnimationFrame(lSpinta);lMoto=false;RA.guarda=G3.zoom>1.5;
  Object.assign(m,{x0:m.x,y0:m.y,cx:null,lx:m.x,ly:m.y,t0:t,mv:0,el:e,b:null,asse:'',h:[],sc:$('#dockr')?.scrollLeft||0});cancelAnimationFrame(RA.rv);
  if(!e&&!rip&&RA.tab==='for'&&!provando()&&(BOR.e()||GIO.e())&&BOR.afferra(x,y,46)){m.modo='punto';RA.eco(BOR.tr.q.l);return}
  if(provando()&&!e){m.modo='prova';const n=Object.values(RA.mani).filter(q=>q.giu).length;accendi(n>1?'pizzico2':pr?'pugno':'pizzico');return}
  m.modo=e?(e.type==='range'?'corsa':'tasto'):z?'dock':'scena';if(m.modo==='corsa')RA.corsa(e,x);m.tiene=false;if(m.modo==='scena'){m.car=null;m.palma=false;const dt_=!pr&&DET.sotto(x,y);if(dt_&&DET.prendi_(dt_)){m.modo='det';suono('prendi');return}if(RA.libero&&!(RA.tab==='for'&&RA.par&&!pr))RA.afferra(m,b);if(m.tiene){suono('prendi');MAG.scoppio(posV().clone(),12,.3)}}
  if(e?.classList.contains('rs'))m.sw={set:e.dataset.set,v:e.dataset.v,h:e.querySelector('i').outerHTML};else m.sw=null;
  const S=Object.values(RA.mani).filter(q=>q.giu&&(q.modo==='scena'||q.modo==='due'));if(m.modo==='scena'&&S.length===2){for(const q of S)q.modo='due';RA.st=RA.coppia(...S);RA.impugna(new THREE.Vector3());RA.vola=false}
};
RA.coppia=(p,q)=>({dx:Math.abs(p.x-q.x),dy:Math.abs(p.y-q.y),d:Math.max(20,Math.hypot(p.x-q.x,p.y-q.y)),x:(p.x+q.x)/2,y:(p.y+q.y)/2,a:p.x<q.x?Math.atan2(q.y-p.y,q.x-p.x):Math.atan2(p.y-q.y,p.x-q.x)});
RA.resta=()=>{RA.st=null;for(const q of Object.values(RA.mani))if(q.modo==='due')Object.assign(q,{modo:'scena',cx:null,lx:q.x,ly:q.y,b:null,mv:99,t0:0,h:[],asse:'no',tiene:true,leva:0})}; // l'altra mano continua a tenere il prodotto
RA.corsa=(e,x)=>{const c=e.getBoundingClientRect(),mi=+e.min,ma=+e.max,v=mi+clamp((x-c.left-12)/(c.width-24),0,1)*(ma-mi);e.value=v;RA.valore(e.dataset.rp,+e.value)};
let raT=0,raU=0;RA.valore=(p,v)=>{scrivi(p,Math.round(v*1000)/1000);const e=$('#dock [data-rp]');if(e&&e.dataset.rp===p)e.value=v;clearTimeout(raT);const f=()=>{raU=performance.now();U.rapido=true;disegna()};const n=Math.max(90,(G3.costo||0)*2.2);performance.now()-raU>n?f():raT=setTimeout(f,n)};
RA.muove=(m,b,t)=>{
  let dx=m.x-m.lx,dy=m.y-m.ly;m.lx=m.x;m.ly=m.y;
  // per girarlo conta il palmo, che è fermo, non i polpastrelli che tremano; sotto un paio di pixel non si muove niente
  if(m.modo==='scena'){let x=0,y=0;for(const i of[0,5,9,17]){x+=m.P[i][0]/4;y+=m.P[i][1]/4}if(m.av){const s=Math.hypot(...m.av),k=clamp((s-80)/240,0,1)*clamp((RA.passo||34)*.8,14,40)/1000;x+=m.av[0]*k;y+=m.av[1]*k}if(m.cx==null){m.cx=x;m.cy=y}dx=x-m.cx;dy=y-m.cy;const l=Math.hypot(dx,dy),f=l<1.6?0:l<4&&Math.hypot(...(m.av||[0,0]))<70?(l-1.6)/l:1;dx*=f;dy*=f;m.cx+=dx;m.cy+=dy}m.mv=Math.max(m.mv,Math.hypot(m.x-m.x0,m.y-m.y0));m.h.push([t,m.x,m.y]);while(t-m.h[0][0]>130)m.h.shift();
  if(m.modo==='prova'){if(m.tipo==='presa'){m.b=m.b||{r:m.pol.roll,s:m.ms};if(Math.abs(angolo(m.pol.roll-m.b.r))>.4)accendi('polso');}return}
  if(m.modo==='punto')return BOR.tira(m.x+b.left,m.y+b.top);if(m.modo==='corsa')return RA.corsa(m.el,m.x+b.left);
  if(m.modo==='tasto'&&m.sw&&m.y0-m.y>42&&m.y0-m.y>Math.abs(m.x-m.x0)){m.modo='porta';m.el=null;m.zo='';$('#ragoccia').innerHTML=m.sw.h;$('#ragoccia').hidden=false}
  if(m.modo==='porta'){if(t-(m.tz||0)>150){m.tz=t;const z=RA.zonaSotto(m.x+b.left,m.y+b.top);if(z!==m.zo){m.zo=z;$('#ragoccia').classList.toggle('su',!!z);if(z&&z!=='si')lampeggia(z)}}return}
  if(m.modo==='tasto'||m.modo==='dock'){if(m.mv>16)RA.trascina(m,m.x);return}
  const forma=RA.tab==='for'&&RA.par;
  if(m.modo==='due'){
    const S=Object.values(RA.mani).filter(q=>q.giu&&q.modo==='due');if(S.length<2||!RA.st)return;const n=RA.coppia(...S),s=RA.st;
    if(forma&&S.every(q=>q.tipo==='pizzico')){if(!s.asse){const o=Math.abs(n.dx-s.dx),v=Math.abs(n.dy-s.dy);if(Math.max(o,v)<18)return;const A_=RA.assi();s.asse=o>=v?'dx':'dy';s.p=o>=v?A_.o:A_.v;s.v0=RA.scegliAsse(s.p)}RA.valore(s.p,clamp(s.v0+(n[s.asse]-s[s.asse])/(b.height*.5),0,1));return}
    RA.zz=(RA.zz||0)+Math.abs(Math.log(n.d/s.d));if(RA.zz>.25)RA.passo_('due');if(RA.libero)RA.spingi({z:Math.log(n.d/s.d),x:n.x-s.x,y:n.y-s.y,rz:-angolo(n.a-s.a)});else{s.zt=(s.zt||0)+Math.log(n.d/s.d);n.zt=s.zt;n.via=s.via||Math.abs(s.zt)>.05;s.mx=(s.mx||0)+n.x-s.x;s.my=(s.my||0)+n.y-s.y;n.mx=s.mx;n.my=s.my;n.sp=s.sp||Math.hypot(s.mx,s.my)>26;RA.spingi({z:n.via?Math.log(n.d/s.d):0,x:n.sp?n.x-s.x:0,y:n.sp?n.y-s.y:0})}RA.st=n;return}
  if(m.modo==='det'){DET.trascina(m.x+b.left,m.y+b.top);return}
  if(m.modo!=='scena')return;
  if(m.tiene&&!(forma&&m.tipo==='pizzico')){ // il prodotto è in mano: segue posizione e polso (la distanza è in RA.profondita)
    if(m.mv>55)RA.passo_('presa');const o=m.pol,n=o.n,yaw=Math.atan2(n[0],n[2]),pit=Math.atan2(-n[1],Math.hypot(n[0],n[2]));
    if(m.b){const l=x=>clamp(Math.abs(x)<.006?0:x,-.22,.22),app=1-(m.leva||0)*.75;RA.spingi({x:dx,y:dy,rz:-l(angolo(o.roll-m.b.r))*app,ry:l(angolo(yaw-m.b.y))*1.25,rx:l(pit-m.b.p)*app})}
    m.b={r:o.roll,y:yaw,p:pit,s:m.ms};return}
  if(m.mv<(RA.uf&&m.t0-RA.uf.t<420?0:14))return;
  if(forma&&m.asse!=='no'){if(!m.asse){const o=Math.abs(m.x-m.x0)>Math.abs(m.y-m.y0),A_=RA.assi();m.asse=o?'o':'v';m.par=o?A_.o:A_.v;m.seg=o?(m.x0>=b.width/2?1:-1):(m.y0>=b.height*.36?1:-1);m.v0=RA.scegliAsse(m.par)}
    RA.valore(m.par,clamp(m.v0+m.seg*(m.asse==='o'?m.x-m.x0:m.y-m.y0)/(b.height*.42),0,1));return}
  if(!m.gv){m.gv=1;return}RA.gr=(RA.gr||0)+Math.abs(dx);if(RA.gr>120){RA.gr=0;RA.passo_('gira')}RA.spingi(RA.libero?{ry:dx*.011,rx:dy*.009}:{ry:dx*.0095,rx:dy*.0075})};
RA.zonaSotto=(x,y)=>{const h=colpo(x,y);if(!h)return'';if(gio_())return'si';const z=h.object.userData.z;return ZONE(doc())[z]?z:U.zona};
RA.lascia=(m,t)=>{
  m.gv=0;if(m.modo==='scena'&&m.mv>14)RA.uf={t,x:m.x,y:m.y};if(m.modo==='punto'){m.modo='';BOR.molla();return}if(m.modo==='det'){m.modo='';DET.posa();return}m.pt=t;const breve=t-m.t0<650&&m.mv<22,o=m.modo,b=$('#man').getBoundingClientRect();m.modo='';
  if(o==='prova'){if(breve&&m.tipo==='pizzico'&&!Object.values(RA.mani).some(q=>q.giu)){accendi(t-(RA.tap||0)<700?'doppio':'veloce');RA.tap=t}return}
  if(o==='due'){const f=RA.st?.asse;RA.resta();if(f){clearTimeout(raT);fatto()}return}
  if(o==='scena')suono('lascia');if((o==='tasto'||o==='dock')&&m.mv>16){RA.molla(m,t);return}
  if(o==='porta'){$('#ragoccia').hidden=true;if(m.sw.set==='det'){DET.nuovo({t:m.sw.v},m.x+b.left,m.y+b.top);return}MAG.pross=colpo(m.x+b.left,m.y+b.top)?.point;const z=RA.zonaSotto(m.x+b.left,m.y+b.top);if(!z)return RA.eco('Rilascialo sopra il prodotto');if(z!=='si')U.zona=z;const p=m.sw.set.replace(/^spec\.z\.\w+\./,`spec.z.${U.zona}.`);scrivi(p,m.sw.v);slega(p);fatto();return}
  if(o==='corsa'||o==='scena'&&m.asse&&m.asse!=='no'){clearTimeout(raT);fatto();return}
  if(o==='tasto'&&m.mv<27&&m.el?.isConnected){m.el.click();return}
  if(o!=='scena')return;if(m.tiene&&!(breve&&m.tipo==='pizzico')){RA.libera(m);return}if(m.tiene)RA.libera();
  if(breve){const e={clientX:m.x0+b.left,clientY:m.y0+b.top};RA.onda(m.x0,m.y0);if(t-(RA.tap||0)<700){RA.tap=0;fuoco(e.clientX,e.clientY)}else{RA.tap=t;tocca(e)}return}
  if(!RA.libero)return;const h=m.h[0],dt=t-h[0];if(dt>30)lancia(clamp((m.x-h[1])/dt,-2,2)*.6,clamp((m.y-h[2])/dt,-2,2)*.3,520)}; // lasciato in corsa, continua a girare
RA.persa=k=>{const m=RA.mani[k];if(m.giu&&m.modo==='scena'&&m.mv>14)RA.uf={t:performance.now(),x:m.x,y:m.y};delete RA.mani[k];if(m.penna){m.penna=null;PEN.pm=null}if(m.car)RA.stacca(m);if(m.palma){m.palma=false;m.h=m.hp;RA.libera(m)}if(m.modo==='punto'){m.modo='';BOR.molla()}if(m.modo==='det'){m.modo='';DET.posa();return}if(m.V){m.via=performance.now();RA.addio.push(m)}if(!m.giu)return;if(m.modo==='due'){const f=RA.st?.asse;RA.resta();if(f)fatto()}else if(['porta','tasto','dock'].includes(m.modo)&&m.mv>16)RA.lascia(m,performance.now());else if(m.modo==='scena'&&m.tiene)RA.libera(m);else if(m.modo==='corsa'||m.modo==='scena'&&m.asse&&m.asse!=='no')fatto()};
// ---- la mano di luce: contorno sottile che sfuma verso il polso, polpastrelli luminosi, filo tra pollice e indice ----
const DITA=[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]],LARG=[[.27,.25,.21],[.21,.19,.165],[.215,.195,.17],[.205,.185,.16],[.18,.16,.14]];
function guantoLuce(g,V,s,m){g.lineCap=g.lineJoin='round';g.beginPath();[0,1,5,9,13,17].forEach((i,j)=>g[j?'lineTo':'moveTo'](...V[i]));g.closePath();g.lineWidth=Math.max(1,s*.23-m);g.stroke();g.fill();DITA.forEach((d,k)=>{for(let i=0;i<3;i++){g.lineWidth=Math.max(1,s*LARG[k][i]-m);g.beginPath();g.moveTo(...V[d[i]]);g.lineTo(...V[d[i+1]]);g.stroke()}})}
let bagl;const bagliore=(g,x,y,r,a=1)=>{if(!bagl){bagl=tela(64,64);const q=bagl.getContext('2d'),w=q.createRadialGradient(32,32,0,32,32,32);w.addColorStop(0,'#fff8e8');w.addColorStop(.18,'#f3dca6cc');w.addColorStop(.5,'#d0aa6244');w.addColorStop(1,'#d0aa6200');q.fillStyle=w;q.fillRect(0,0,64,64)}g.globalAlpha=a;g.drawImage(bagl,x-r,y-r,r*2,r*2);g.globalAlpha=1};
RA.onde=[];RA.addio=[];RA.onda=(x,y)=>RA.onde.push([x,y,performance.now()]);
RA.disegnaMani=(dt=16)=>{
  const ora=performance.now();RA.addio=RA.addio.filter(m=>ora-m.via<260);const M=[...Object.values(RA.mani),...RA.addio];if(!M.length&&!RA.onde.length&&!RA.sporco)return;RA.sporco=M.length>0;
  for(const m of M){const kv=1-Math.exp(-dt/9);m.V=m.V?m.V.map((q,i)=>[q[0]+(m.P[i][0]-q[0])*kv,q[1]+(m.P[i][1]-q[1])*kv]):m.P.map(q=>[...q]);m.vis=m.via?Math.min(m.vis||0,1-(ora-m.via)/260):Math.min(1,(m.vis||0)+dt/260);m.luce=(m.luce||0)+((m.giu?1:0)-(m.luce||0))*(1-Math.exp(-dt/70))}
  const c=$('#man'),b=c.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1),g=c.getContext('2d'),W=Math.round(b.width*d),H=Math.round(b.height*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  const o=RA.cv||(RA.cv=tela(8,8)),q=o.getContext('2d');if(o.width!==W||o.height!==H){o.width=W;o.height=H}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,b.width,b.height);
  const mir=new Set(M.map(m=>m.el?.isConnected&&!/scena|due/.test(m.modo||'')&&m.el).filter(Boolean));if(mir.size||RA.mir){for(const e of $$('#tav .mira'))if(!mir.has(e))e.classList.remove('mira');for(const e of mir)e.classList.add('mira');RA.mir=mir.size}
  const bu=document.body.classList.contains('buio'),cb=$('#manb');if(bu||RA.eraBu){if(cb.width!==W||cb.height!==H){cb.width=W;cb.height=H}const gb=cb.getContext('2d');gb.setTransform(1,0,0,1,0,0);gb.clearRect(0,0,W,H);if(bu)for(const m of M)RA.pelle(q,gb,m,d,W,H,'tutta',m.vis);RA.eraBu=bu}
  for(const m of M){const ve=Math.hypot(m.P[9][0]-m.V[9][0],m.P[9][1]-m.V[9][1]),at=m.vis*clamp(1.5-ve/22,0,1),su=m.modo==='scena'&&m.tiene;m.lui=RA.libero&&(su||m.palma||m.sopra||RA.ab||m.modo==='due');if(m.lui||bu&&!m.via)RA.pelle(q,g,m,d,W,H,m.palma?'niente':RA.ab?'pollice':su||m.modo==='due'?m.tipo==='presa'?'punte':'pinza':'tutta',at)}
  OLO.scena(g,b.width,b.height,ora,dt,M);
  for(const m of M){if(OLO.on){OLO.mano(g,m,ora,dt);if(m.modo==='porta')$('#ragoccia').style.transform=`translate(${(m.V[4][0]+m.V[8][0])/2}px,${(m.V[4][1]+m.V[8][1])/2-46}px)`;continue}
    const V=m.V,s=m.ms||90,a=m.vis,L=m.luce,cx=(V[4][0]+V[8][0])/2,cy=(V[4][1]+V[8][1])/2,u=[(V[9][0]-V[0][0]),(V[9][1]-V[0][1])],sf=(A,B,k)=>{const w=q.createLinearGradient(V[0][0]-u[0]*.1,V[0][1]-u[1]*.1,V[0][0]+u[0]*k,V[0][1]+u[1]*k);w.addColorStop(0,A);w.addColorStop(1,B);return w};
    const X=V.map(p=>p[0]),Y=V.map(p=>p[1]),bx=Math.max(0,Math.floor((Math.min(...X)-s*.35)*d)),by=Math.max(0,Math.floor((Math.min(...Y)-s*.35)*d)),bw=Math.min(W,Math.ceil((Math.max(...X)+s*.35)*d))-bx,bh=Math.min(H,Math.ceil((Math.max(...Y)+s*.35)*d))-by; // si lavora solo attorno alla mano
    if(bw>1&&bh>1)for(const[riemp,mi]of[[1,0],[0,2.4]]){     // prima il velo interno, poi il solo contorno
      q.setTransform(d,0,0,d,0,0);q.globalCompositeOperation='source-over';q.clearRect(bx/d,by/d,bw/d,bh/d);q.strokeStyle=q.fillStyle='#fff';guantoLuce(q,V,s,0);if(mi){q.globalCompositeOperation='destination-out';guantoLuce(q,V,s,mi+L)}
      q.fillStyle=riemp?sf('#d0aa6200',`rgba(236,208,150,${m.lui?.015:.09+.12*L})`,1.5):sf('#e8cf9a00',`rgba(255,246,226,${m.lui?.38:.8+.2*L})`,1.1);q.save();q.beginPath();q.rect(bx/d,by/d,bw/d,bh/d);q.clip();q.globalCompositeOperation='source-in';q.fillRect(bx/d,by/d,bw/d,bh/d);q.restore();
      g.globalAlpha=a;g.setTransform(1,0,0,1,0,0);g.drawImage(o,bx,by,bw,bh,bx,by,bw,bh);g.setTransform(d,0,0,d,0,0);g.globalAlpha=1}
    if(m.pn==='palmo'&&!m.giu){m.sc_=m.sc_||[];m.sc_.push([ora,V[8],V[12],V[16]].map((x,i)=>i?[...x]:x));while(ora-m.sc_[0][0]>240)m.sc_.shift();g.lineCap='round';for(let i=1;i<m.sc_.length;i++){const p=m.sc_[i-1],n=m.sc_[i],f=1-(ora-n[0])/240;g.strokeStyle=`rgba(240,215,160,${f*.5*a})`;g.lineWidth=1+f*3;for(const k of[1,2,3])if(Math.hypot(n[k][0]-p[k][0],n[k][1]-p[k][1])>3){g.beginPath();g.moveTo(...p[k]);g.lineTo(...n[k]);g.stroke()}}}else m.sc_=null;
    for(const i of[4,8,12,16,20])bagliore(g,V[i][0],V[i][1],s*(i<9?.13:.09),a*(i<9?.95:.55));
    if(m.tipo==='presa'&&L>.05)bagliore(g,V[9][0],V[9][1],s*(.5+.3*L),L*.16);
    else if(m.giu)bagliore(g,cx,cy,s*(.3+.16*L),a);
    else if(m.pn==='indice')bagliore(g,V[8][0],V[8][1],s*.34,a);
    else if(m.r<.95&&m.pz.indice>.45){const f=clamp((.95-m.r)/.65,0,1),nx=cy-V[4][1],ny=V[4][0]-cx,k=.35*(1-f);g.strokeStyle=`rgba(255,240,208,${f*.85*a})`;g.lineWidth=1+f*1.6;g.beginPath();g.moveTo(...V[4]);g.quadraticCurveTo(cx+nx*k,cy+ny*k,...V[8]);g.stroke()}
    if(m.lampo&&ora-m.lampo<420){const f=(ora-m.lampo)/420,x=m.tipo==='presa'?V[9][0]:cx,y=m.tipo==='presa'?V[9][1]:cy;g.strokeStyle=`rgba(243,220,166,${(1-f)*.8})`;g.lineWidth=2*(1-f)+.4;g.beginPath();g.arc(x,y,s*(.12+.55*(1-(1-f)**3)),0,7);g.stroke()}
    if(m.modo==='porta')$('#ragoccia').style.transform=`translate(${cx}px,${cy-46}px)`}
  RA.onde=RA.onde.filter(w=>ora-w[2]<560);for(const[x,y,t]of RA.onde)for(const r of[0,.22]){const f=(ora-t)/560-r;if(f<0)continue;g.strokeStyle=`rgba(243,220,166,${(1-f)*.75})`;g.lineWidth=1.6;g.beginPath();g.arc(x,y,8+74*(1-(1-f)**3),0,7);g.stroke()}
  RA.disegnaPose(g)};

// ---- comandi grandi, usabili con le dita in aria, col mouse e col tocco ----
RA.parametri=()=>{const d=doc(),s=d.spec;if(d.tipo==='accessorio')return ACC[s.t].f.map((l,i)=>['spec.f.'+i,l,0,1]);
  if(d.tipo==='capo')return s.base==='libera'?[]:[...SCHEMA_CAPO[s.base].forma,...SCHEMA_CAPO[s.base].dett].filter(x=>!x.o).map(x=>['spec.p.'+x.k,x.l,0,1]);
  return[...(['spilla'].includes(s.t)?[]:[['spec.spess','Spessore',0,1]]),['spec.dim','Pietra',0,1],...(s.t==='anello'?[]:[['spec.grande','Grandezza',0,1]]),...(['collana','orecchini'].includes(s.t)?[['spec.lung','Lunghezza',0,1]]:[])]};
Object.assign(AC_LAB,{rariacc(){RA.msg('');RA.volte=0;RA.rinasci()},raum0(){RA.msg('')},raerr0(){$('#raerr').hidden=true},raripr(){$('#raerr').hidden=true;RA.avvia()}});
document.addEventListener('input',e=>{if(e.target.dataset.rp)RA.valore(e.target.dataset.rp,+e.target.value)});
document.addEventListener('change',e=>{if(e.target.dataset.rp){clearTimeout(raT);fatto()}});
addEventListener('pagehide',()=>RA.spegni());addEventListener('keydown',e=>{if(e.key==='Escape'&&RA.on&&!VR.on)provando()?RA.elenco(false):RA.chiudi()});
