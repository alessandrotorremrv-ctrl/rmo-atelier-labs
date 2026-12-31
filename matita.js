// Apple Pencil (e ogni penna per schermi): punta sul vetro, pressione, inclinazione. Il palmo appoggiato non conta, le dita girano il prodotto.
const MAT={giu:false,t:-1e9,id:null,pr:0,st:null,tipo:''};
const TAVOLETTA=/Android|iPhone|iPad/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform);
MAT.vale=()=>vista==='studio'&&RA.on&&!VR.on&&!RA.tar;
MAT.fermaMani=()=>PEN.dir&&(MAT.giu||performance.now()-MAT.t<1800); // mentre scrivi il dispositivo lavora solo per la matita
MAT.accendi=()=>{if(PEN.dir)return;if(PEN.on)PEN.accendi(false);if(RA.lz!=null){RA.lz=null;RA.mostraLez()}for(const k in RA.mani)RA.persa(k);PEN.dir=PEN.on=PEN.vista=true;$('#pente').hidden=true;PEN.p=null;if(!MAT.usata){MAT.usata=1;PEN.modo='disegna'}PEN.barra()};
MAT.spegni=()=>{MAT.fissa();if(!PEN.dir)return;PEN.stacca();PEN.dir=PEN.on=false;PEN.p=null;MAT.giu=false;PEN.barra()};
// più tratti di seguito diventano una sola modifica: niente attese tra una parola e l'altra
MAT.fissa=()=>{if(!MAT.tf)return;clearTimeout(MAT.tf);MAT.tf=0;fatto();PEN.barra()};
MAT.rimanda=()=>{clearTimeout(MAT.tf);MAT.tf=setTimeout(()=>MAT.giu?MAT.rimanda():MAT.fissa(),900)};
MAT.gira=(x,y,s)=>{G3.ry=s.ry+(x-s.x)*.009;G3.rx=clamp(s.rx+(y-s.y)*.007,-.6,.75);G3.ridisegna()};
MAT.inizia=(x,y)=>{const s=MAT.st={x,y,lx:x,ly:y,rx:G3.rx,ry:G3.ry,m:0,k:''};cancelAnimationFrame(lTween);cancelAnimationFrame(lSpinta);lMoto=false;giraDaSolo(false);for(const q in RA.res)RA.res[q]=0;
  if(PEN.modo==='disegna'){clearTimeout(MAT.tf);if(MAT.tf)MAT.rimanda();s.k='d';const h=colpo(x,y);if(h&&!h.object.userData.det)PEN.traccia(h);else if(!h)s.k='g';return}
  if(PEN.modo==='modella'){s.k=MOD.inizia(x,y,'tira')?'m':'g';return}
  if(PEN.modo==='scegli'){if((BOR.e()||GIO.e())&&BOR.afferra(x,y,34)){s.k='b';RA.eco(BOR.tr.q.l);return}const d=DET.sotto(x,y);if(d&&DET.prendi_(d)){s.k='t';return}}s.k='g'};
MAT.muovi=(x,y)=>{const s=MAT.st;if(!s)return;s.m=Math.max(s.m,Math.hypot(x-s.x,y-s.y));
  if(s.k==='d'){if(Math.hypot(x-s.lx,y-s.ly)<2.5)return;s.lx=x;s.ly=y;const h=colpo(x,y);h&&!h.object.userData.det?PEN.traccia(h):PEN.stacca()}
  else if(s.k==='m')MOD.muovi(x,y);else if(s.k==='b')BOR.tira(x,y);else if(s.k==='t')DET.trascina(x,y);else if(s.k==='g'&&s.m>5)MAT.gira(x,y,s)};
MAT.fine=(x,y,ann)=>{const s=MAT.st;MAT.st=null;if(!s)return;if(s.k==='d')PEN.stacca();else if(s.k==='m')MOD.fine(ann);else if(s.k==='b')BOR.molla();else if(s.k==='t')DET.posa();
  else if(!ann&&s.m<=5){const t=performance.now();if(t-(MAT.tap||0)<330){MAT.tap=0;fuoco(x,y)}else{MAT.tap=t;const b=$('#man').getBoundingClientRect();RA.onda(x-b.left,y-b.top);if(PEN.modo==='scegli')tocca({clientX:x,clientY:y})}}};
// la punta sopra il vetro (iPad con «sospensione»): si vede dove toccherà
MAT.vedi=(e,giu)=>{const b=$('#man').getBoundingClientRect(),al=e.altitudeAngle??Math.PI/2-Math.hypot(e.tiltX||0,e.tiltY||0)*Math.PI/180,az=e.azimuthAngle??Math.atan2(e.tiltY||0,e.tiltX||0),k=Math.cos(al),x=e.clientX-b.left,y=e.clientY-b.top;PEN.p={x,y,vx:x,vy:y,ux:Math.cos(az)*k,uy:Math.sin(az)*k,mis:90,giu,tv:performance.now(),fe:0,dir:1};RA.sporco=true};
{const zona=e=>e.target.closest?.('#gl,#bopti,#campo,#vid,#man'),ferma=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()};
 addEventListener('pointerdown',e=>{
   MAT.tipo=e.pointerType;
   if(e.pointerType==='touch'){if(vista==='studio'&&zona(e)&&(MAT.giu||performance.now()-MAT.t<450||performance.now()-MAT.t<8000&&Math.max(e.width||0,e.height||0)>58)){MAT.palmo=MAT.palmo||new Set();MAT.palmo.add(e.pointerId);ferma(e)}return}
   if(e.pointerType!=='pen'){if(!zona(e))MAT.fissa();return}
   MAT.pr=e.pressure||.4;if(!MAT.vale()){MAT.t=performance.now();return}if(!zona(e)){MAT.fissa();return}
   ferma(e);if(tr0?.g){G3.rx=tr0.rx;G3.ry=tr0.ry;if(tr0.bor)BOR.molla();else if(tr0.det)DET.posa();tr0=null}puntatori.clear(); // il palmo era arrivato prima della punta
   MAT.accendi();MAT.giu=true;MAT.id=e.pointerId;MAT.t=performance.now();try{$('#gl').setPointerCapture(e.pointerId)}catch(x){}PEN.p=null;MAT.inizia(e.clientX,e.clientY)},{capture:true,passive:false});
 addEventListener('pointermove',e=>{
   if(MAT.palmo?.has(e.pointerId))return ferma(e);if(e.pointerType!=='pen')return;MAT.pr=e.pressure||.4;if(!MAT.vale())return;
   if(!MAT.giu){if(zona(e)&&!e.buttons){MAT.accendi();MAT.vedi(e,false);const z=PEN.modo==='scegli'&&!gio_()&&performance.now()-(MAT.tz||0)>160?(MAT.tz=performance.now(),colpo(e.clientX,e.clientY)?.object.userData.z||''):null;if(z!=null&&z!==MAT.zo){MAT.zo=z;if(ZONE(doc())[z])lampeggia(z)}}return}
   if(e.pointerId!==MAT.id)return;ferma(e);MAT.t=performance.now();const C=MAT.st?.k==='d'&&(MAT.costo||0)<3?e.getCoalescedEvents?.()||[]:[],L=C.length?C:[e],t0=performance.now();for(const c of L){MAT.pr=c.pressure||MAT.pr;MAT.muovi(c.clientX,c.clientY)}MAT.costo=(MAT.costo||0)*.8+(performance.now()-t0)/L.length*.2},{capture:true,passive:false});
 const su=e=>{if(MAT.palmo?.delete(e.pointerId))return ferma(e);if(e.pointerType!=='pen'||!MAT.giu||e.pointerId!==MAT.id)return;ferma(e);MAT.giu=false;MAT.t=performance.now();MAT.fine(e.clientX,e.clientY,e.type!=='pointerup');PEN.barra()};
 addEventListener('pointerup',su,true);addEventListener('pointercancel',su,true);
 addEventListener('pointerout',e=>{if(e.pointerType==='pen'&&!MAT.giu&&PEN.dir&&!e.relatedTarget)PEN.p=null},true);
 // iPad: niente lente, selezione o scorrimento mentre si lavora sul prodotto
 for(const t of['touchstart','touchmove'])document.addEventListener(t,e=>{if(vista==='studio'&&e.cancelable&&e.target.closest?.('#gl,#bopti'))e.preventDefault()},{passive:false});
 for(const t of['selectstart','contextmenu'])document.addEventListener(t,e=>{if(RA.on&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName))e.preventDefault()})}
{const B=PEN.barra;PEN.barra=()=>{B();document.body.classList.toggle('matita',!!PEN.dir);document.body.classList.toggle('pscegli',PEN.on&&PEN.modo==='scegli');document.body.classList.toggle('matdis',!!PEN.dir&&PEN.modo!=='scegli');if(!PEN.on||!PEN.dir)return;const e=$('#pebar');e.querySelector('[data-act=peninsegna]')?.remove();e.querySelector('p').textContent=({disegna:'Disegna sul prodotto. Più premi, più il tratto è grosso',modella:'Appoggia la matita e tira la forma',scegli:'Tocca una parte, o trascina un punto luminoso',gira:'Trascina per girare'})[PEN.modo]+'. Con le dita lo giri e lo ingrandisci'}}
{const D=RA.dire;RA.dire=()=>PEN.dir&&!RUO.m&&(MAT.giu||performance.now()-MAT.t<4000||!Object.keys(RA.mani).length)?['Matita',MAT.giu?({d:'Sto disegnando',m:'Sto modellando',b:BOR.tr?.q?.l||'Misura',t:'Sposto il dettaglio'}[MAT.st?.k]||'Giro il prodotto'):({disegna:PEN_COL[PEN.ci][0],modella:'Modella',scegli:'Scegli',gira:'Gira'})[PEN.modo]]:PEN.dir?(()=>{PEN.on=false;try{return D()}finally{PEN.on=true}})():D()}
{const P=AC_PEN.penna;AC_PEN.penna=()=>{if(PEN.dir)return MAT.spegni();if(MAT.tipo==='pen')return MAT.accendi();P()};const V=AC_PEN.penvia;AC_PEN.penvia=()=>{clearTimeout(MAT.tf);MAT.tf=0;V()};const M=AC_PEN.penmodo;AC_PEN.penmodo=v=>{MAT.fissa();M(v)}}
{const C=RA.chiudi;RA.chiudi=()=>{MAT.spegni();C()}}
