// Laboratorio: ambiente a schermo intero, rotazione 360°, zoom sui dettagli, luci
const ZMAX=14,ferma_=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
G3.perno=null;G3.viv=null;                 // perno: punto del prodotto attorno a cui si gira
const LUCI={studio:['Luce studio',1.28,0xfff4e6,1.12,1,'#4a3f34,#2a241e,#14110e'],giorno:['Luce giorno',1.5,0xffffff,1.5,1.05,'#d9d6cf,#b4afa6,#77716a'],sera:['Luce sera',.95,0xffc58a,1.35,.3,'#3a2415,#1d120b,#0a0705'],vetrina:['Luce vetrina',1.15,0xffffff,2.1,1.5,'#23262b,#121316,#050506']};
let lTween=0,lGiro=0,lSpinta=0;
function conLuce(f){ // la luce scelta vale solo per la scena viva, mai per miniature e documenti
  const o=typeof RA!=='undefined'&&RA.on,c=LUCI[U.luce||'studio'],L=G3.luce,s=[G3.r.toneMappingExposure,L.color.getHex(),L.intensity,G3.luce2.intensity];
  if(vista==='studio'){G3.r.toneMappingExposure=c[1]*(o?RA.lume:1);L.color.setHex(c[2]);L.intensity=c[3];G3.luce2.intensity=c[4]}
  if(o){const b=G3.dove,w=b.clientWidth,h=b.clientHeight;G3.cam.setViewOffset(w,h,0,h*(ALATO()?-.03:.115),w,h);G3.off=true} // in Re.Aum. il prodotto sta sopra i comandi
  MAG.prima();try{f()}finally{MAG.dopo();G3.off=false;G3.r.toneMappingExposure=s[0];L.color.setHex(s[1]);L.intensity=s[2];G3.luce2.intensity=s[3]}
}
const pernoV=()=>G3.perno||(G3.perno=new THREE.Vector3());
function sposta(dx,dy){if(RA.on){const k=1/ppm();posV().x+=dx*k;G3.pos.y-=dy*k;return}                    // trascina il prodotto nel piano dello schermo
  const h=G3.dove.clientHeight,k=2*G3.cam.position.z*Math.tan(13*Math.PI/180)/G3.cam.zoom/h,v=new THREE.Vector3(-dx*k,dy*k,0).applyQuaternion(G3.cam.quaternion).applyQuaternion(G3.mond.quaternion.clone().invert());
  pernoV().add(v).clampLength(0,G3.R*(typeof RA!=='undefined'&&RA.on?2.4:1.1));
}
function porta(o,ms=520){                  // movimento morbido verso una vista
  cancelAnimationFrame(lTween);cancelAnimationFrame(lSpinta);if(RA.on||G3.pos){o.pos=o.pos||new THREE.Vector3();if(o.sca==null)o.sca=1;posV()}RA.vola=false;const a={sca:G3.sca,pos:G3.pos?.clone(),rx:G3.rx,ry:G3.ry,rz:G3.rz||0,zoom:G3.zoom,p:pernoV().clone()},t0=performance.now();
  if(o.ry!=null){const g=Math.PI*2;o.ry=a.ry+((o.ry-a.ry+Math.PI)%g+g)%g-Math.PI}
  const f=t=>{const k=ferma_()?1:Math.min(1,(t-t0)/ms),e=1-(1-k)**3;for(const x of['rx','ry','rz','zoom','sca'])if(o[x]!=null)G3[x]=a[x]+(o[x]-a[x])*e;if(o.p)pernoV().lerpVectors(a.p,o.p,e);if(o.pos&&G3.pos)G3.pos.lerpVectors(a.pos,o.pos,e);RA.guarda=k<1||G3.zoom>1.5;G3.ridisegna();if(k<1)lTween=requestAnimationFrame(f)};f(t0+(ferma_()?ms:0));
}
function colpo(x,y){const b=G3.r.domElement.getBoundingClientRect(),r=new THREE.Raycaster();r.setFromCamera({x:(x-b.left)/b.width*2-1,y:1-(y-b.top)/b.height*2},G3.cam);return r.intersectObjects(G3.mond.children,true).find(i=>i.object.visible!==false&&!(G3.tag&&MAG.taglio.distanceToPoint(i.point)<-.02))}
function fuoco(x,y){                       // avvicina il dettaglio toccato; di nuovo: torna indietro
  if(G3.zoom>2.4)return centra();const h=colpo(x,y);if(!h)return centra();
  const p=G3.viv.worldToLocal(h.point.clone());porta({p,zoom:3});
}
const centra=()=>typeof RA!=='undefined'&&RA.on&&RA.quadra?RA.quadra(520):porta({p:new THREE.Vector3(),rz:0,zoom:typeof RA!=='undefined'&&RA.on?.6:.84});
function lampeggia(z){
  const M=[];G3.viv?.traverse(o=>{if(o.isMesh&&o.userData.z===z&&o.material.emissive){const v=o.material;if(v.userData.estU)return;const n=v.clone();n.emissive=new THREE.Color('#d0aa62');n.emissiveIntensity=.32;o.material=n;o.userData.vero=v;M.push([o,v,n])}});if(!M.length)return;
  G3.ridisegna();setTimeout(()=>{for(const[o,v,n]of M){if(o.material===n){o.material=v;delete o.userData.vero}n.dispose()}G3.ridisegna()},420);
}
function giraDaSolo(si){cancelAnimationFrame(lGiro);U.gira=si;if(!si)return;let t=performance.now();const f=x=>{if(!U.gira||vista!=='studio')return;const dt=Math.min(60,x-t);t=x;if(!tr0&&!document.hidden&&!(RA.on&&RA.preso())){G3.ry+=dt*.0005;G3.ridisegna()}lGiro=requestAnimationFrame(f)};lGiro=requestAnimationFrame(f)}
let lMoto=false;function lancia(vx,vy,tau=260){                    // inerzia dopo il trascinamento
  cancelAnimationFrame(lSpinta);lMoto=false;if(ferma_()||Math.hypot(vx,vy)<.02)return;lMoto=true;let t=performance.now();const f=x=>{const dt=Math.min(40,x-t);t=x;const k=Math.exp(-dt/tau);vx*=k;vy*=k;G3.ry+=vx*dt*.01;G3.rx=clamp(G3.rx+vy*dt*.008,-1.75,1.75);G3.ridisegna();if(Math.hypot(vx,vy)>.01&&!tr0)lSpinta=requestAnimationFrame(f);else lMoto=false};lSpinta=requestAnimationFrame(f);
}
function strumenti(){
  const I={gira:'M20 12a8 4 0 1 1-4-3.5M17 5l-1 3.5 3.5 1',luce:'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',interno:'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9M7 13.5l2 1',video:'M4 6h11v12H4zM15 10l5-3v10l-5-3M8 9.5v5l4-2.500z',matita:'M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3',centra:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M12 10v4M10 12h4'},b=(a,k,l,p)=>`<button data-act="${a}" ${p!=null?`aria-pressed="${p}"`:''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg><span>${l}</span></button>`;
  $('#lat').innerHTML=`<button id="braum" data-act="raum"><b>Re.Aum.</b><span>Realtà aumentata</span></button><button id="bban" data-act="banco" >${doc().spec.z||doc().tipo!=='gioiello'?'<b>Tavolo</b><span>Taglia e cuci</span>':'<b>Banco</b><span>Lavora da orafo</span>'}</button>${b('lgira','gira','Giro 360°',!!U.gira)}${b('lluce','luce',LUCI[U.luce||'studio'][0])}${haInterno(doc())?b('linterno','interno','Interno',U.zona==='fodera'):''}${b('lcentra','centra','Centra')}${b('schizzo','matita','Disegna')}${b('spot','video','Video')}`;
  $('#tav').style.setProperty('--luce',`radial-gradient(ellipse at 50% 42%,${LUCI[U.luce||'studio'][5].split(',').map((c,i)=>c+[' 0',' 42%',' 100%'][i]).join()})`);
}
const AC_LAB={
  lgira(){giraDaSolo(!U.gira);strumenti()},lcentra(){centra()},
  lluce(){const k=Object.keys(LUCI);U.luce=k[(k.indexOf(U.luce||'studio')+1)%k.length];strumenti();G3.ridisegna()},
  raum(){RA.avvia()},rachiudi(){RA.chiudi()},rafoto(){RA.foto()},racam(){RA.volta()},ratab(v){RA.tab=v;RA.dock();if(v==='cio')DET.icone()},rapar(v){RA.par=v;RA.dock()}
};
