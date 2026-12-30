// RMO Atelier: laboratorio di gioielli in 3D (three.js r128, caricato da cdnjs)
const METALLI={oro:['Oro giallo','#f0b84a',.16],rosa:['Oro rosa','#eda287',.16],bianco:['Oro bianco','#eceae4',.14],argento:['Argento','#e3e8ee',.2],nero:['Rodio nero','#4b4d57',.2],bronzo:['Bronzo','#b5793f',.32],rame:['Rame','#d9774a',.24]};
const GEMME={diamante:['Diamante','#f4fbff'],rubino:['Rubino','#d3062f'],zaffiro:['Zaffiro','#1238c9'],smeraldo:['Smeraldo','#04894c'],ametista:['Ametista','#8b3cd0'],topazio:['Topazio','#f59a1c'],acquamarina:['Acquamarina','#5fd0e6'],morganite:['Morganite','#f79bb2'],peridoto:['Peridoto','#9ccb2c'],onice:['Onice','#15151b'],turchese:['Turchese','#22b5b5'],corallo:['Corallo','#f0563f'],opale:['Opale','#e8e4f7'],perla:['Perla','#f6efe6']};
const OPACHE=['onice','turchese','corallo','opale','perla'];
const TAGLI={tondo:'Tondo',ovale:'Ovale',goccia:'Goccia',smeraldo:'Rettangolare',cuscino:'Cuscino',principessa:'Quadrato',navetta:'Navetta',cuore:'Cuore',trillion:'Triangolo',cabochon:'Cabochon'};
const FASCE={liscia:'Liscia',piatta:'Piatta',ritorta:'Ritorta',treccia:'Treccia',martellata:'Martellata',catena:'A maglie'};
const DISPO={solitario:'Solitario',trilogy:'Trilogy',halo:'Halo',fiore:'Fiore',grappolo:'Grappolo',nessuna:'Senza pietre'};
const CIONDOLI={pietra:'Solo pietre',cuore:'Cuore',stella:'Stella',luna:'Luna',goccia:'Goccia',cerchio:'Cerchio',medaglia:'Medaglia',farfalla:'Farfalla',infinito:'Infinito',foglia:'Foglia',caleido:'Caleidoscopio',nessuno:'Nessuno'};
const TIPI={anello:'Anello',collana:'Collana',bracciale:'Bracciale',orecchini:'Orecchini',ciondolo:'Ciondolo',spilla:'Spilla',tiara:'Tiara'};
const CHIUSO={lobo:'A lobo',pendente:'Pendente',cerchio:'A cerchio'};
const GRANI={sfera:'Sfera',sfac:'Sfaccettata',cubo:'Cubo',disco:'Disco',oliva:'Oliva',stella:'Stella'};
const BASE_G={t:'anello',met:'oro',fascia:'liscia',spess:.35,gemma:'diamante',gemma2:'diamante',taglio:'tondo',dim:.5,disp:'solitario',n:10,pave:false,ciondolo:'pietra',grande:.5,testo:'',chius:'pendente',lung:.5,fila:[],petali:8,spec:true,tratti:[],gocce:[],sfondo:0};
const GIOIE=[
 ['Solitario Aurora',{t:'anello',met:'oro',fascia:'ritorta',gemma:'zaffiro',taglio:'ovale',dim:.65,disp:'halo',n:16}],
 ['Trilogy Rosa',{t:'anello',met:'rosa',fascia:'liscia',gemma:'morganite',taglio:'cuscino',disp:'trilogy',dim:.55,pave:true}],
 ['Collana Cuore',{t:'collana',met:'oro',fascia:'catena',gemma:'rubino',taglio:'cuore',dim:.4,disp:'solitario',ciondolo:'cuore',grande:.6}],
 ['Filo di Perle',{t:'collana',met:'bianco',fila:[{f:'sfera',m:'perla'}],ciondolo:'pietra',gemma:'smeraldo',taglio:'goccia',disp:'halo',dim:.5}],
 ['Bracciale Riviera',{t:'bracciale',met:'oro',fila:[{f:'sfac',m:'turchese'},{f:'disco',m:'metallo'},{f:'sfac',m:'corallo'},{f:'disco',m:'metallo'}],ciondolo:'stella',disp:'nessuna',grande:.3}],
 ['Orecchini Goccia',{t:'orecchini',met:'argento',chius:'pendente',gemma:'ametista',taglio:'goccia',disp:'halo',ciondolo:'pietra',dim:.6}],
 ['Cerchi Treccia',{t:'orecchini',met:'oro',chius:'cerchio',fascia:'treccia',ciondolo:'nessuno',disp:'nessuna'}],
 ['Medaglia Incisa',{t:'ciondolo',met:'oro',ciondolo:'medaglia',testo:'RMO',disp:'nessuna',grande:.7,gemma:'topazio'}],
 ['Mandala',{t:'ciondolo',met:'rosa',ciondolo:'caleido',gemma:'acquamarina',gemma2:'morganite',taglio:'tondo',disp:'solitario',dim:.35,petali:8,tratti:[[[0,.2],[.12,.4],[.02,.62],[0,.86]],[[.1,.92],[.2,.72],[.3,.6]]],gocce:[[0,.6]]}],
 ['Spilla Farfalla',{t:'spilla',met:'nero',ciondolo:'farfalla',gemma:'opale',taglio:'navetta',disp:'solitario',dim:.45,grande:.7}],
 ['Tiara Reale',{t:'tiara',met:'bianco',gemma:'diamante',gemma2:'zaffiro',taglio:'goccia',dim:.5,n:9,pave:true}],
 ['Eternity',{t:'anello',met:'bianco',fascia:'piatta',spess:.3,disp:'nessuna',pave:true}],
 ['Chevalier',{t:'anello',met:'oro',fascia:'piatta',spess:.75,gemma:'onice',taglio:'cuscino',dim:.5},'Uomo'],
 ['Fede Intreccio',{t:'anello',met:'rosa',fascia:'treccia',spess:.55,disp:'nessuna'},'Unisex'],
 ['Smeraldo Reale',{t:'anello',met:'oro',gemma:'smeraldo',taglio:'smeraldo',disp:'trilogy',dim:.55}],
 ['Fiore di Rubini',{t:'anello',met:'rosa',gemma:'rubino',disp:'fiore',n:6,dim:.5}],
 ['Nido d\'Oro',{t:'anello',met:'oro',fascia:'martellata',spess:.5,gemma:'perla',gemma2:'diamante',disp:'grappolo',n:7,dim:.45}],
 ['Collana Mediterraneo',{t:'collana',met:'oro',fila:[{f:'sfera',m:'turchese'},{f:'sfera',m:'turchese'},{f:'disco',m:'metallo'}],ciondolo:'cerchio',fascia:'martellata',disp:'solitario',gemma:'turchese',taglio:'cabochon',dim:.4,grande:.4}],
 ['Collana Luna',{t:'collana',met:'argento',fascia:'catena',spess:.2,ciondolo:'luna',gemma:'acquamarina',dim:.4,grande:.4}],
 ['Collana Infinito',{t:'collana',met:'rosa',fascia:'catena',spess:.18,ciondolo:'infinito',dim:.3,grande:.45,lung:.35}],
 ['Goccia Opale',{t:'collana',met:'oro',fascia:'ritorta',spess:.2,ciondolo:'pietra',gemma:'opale',taglio:'cabochon',disp:'halo',dim:.55}],
 ['Onice Urbano',{t:'collana',met:'nero',fila:[{f:'sfera',m:'onice'},{f:'sfera',m:'onice'},{f:'sfera',m:'onice'},{f:'cubo',m:'metallo'}],ciondolo:'medaglia',disp:'nessuna',grande:.35,testo:'R',lung:.7},'Uomo'],
 ['Tennis',{t:'bracciale',met:'bianco',fila:[{f:'sfac',m:'diamante'}],spess:.2,ciondolo:'nessuno',disp:'nessuna'}],
 ['Maglia Forte',{t:'bracciale',met:'argento',fascia:'catena',spess:.8,ciondolo:'nessuno',disp:'nessuna'},'Uomo'],
 ['Perle e Oro',{t:'bracciale',met:'oro',fila:[{f:'sfera',m:'perla'},{f:'sfera',m:'perla'},{f:'sfac',m:'metallo'}],ciondolo:'cuore',disp:'nessuna',grande:.25}],
 ['Rigido Zaffiro',{t:'bracciale',met:'bianco',fascia:'ritorta',spess:.45,gemma:'zaffiro',taglio:'ovale',disp:'halo',dim:.5,ciondolo:'nessuno'}],
 ['Punto Luce',{t:'orecchini',met:'bianco',chius:'lobo',ciondolo:'pietra',gemma:'diamante',dim:.35},'Unisex'],
 ['Perla Classica',{t:'orecchini',met:'oro',chius:'lobo',ciondolo:'pietra',gemma:'perla',dim:.45}],
 ['Foglie di Peridoto',{t:'orecchini',met:'oro',chius:'pendente',lung:.25,ciondolo:'foglia',gemma:'peridoto',gemma2:'peridoto',taglio:'navetta',dim:.35,grande:.5}],
 ['Cerchio Stella',{t:'orecchini',met:'rosa',chius:'cerchio',lung:.35,spess:.2,ciondolo:'stella',disp:'nessuna',grande:.3}],
 ['Foglia d\'Autunno',{t:'ciondolo',met:'bronzo',ciondolo:'foglia',gemma:'topazio',taglio:'goccia',dim:.4},'Unisex'],
 ['Cuore Pavé',{t:'ciondolo',met:'bianco',ciondolo:'cuore',pave:true,gemma:'rubino',gemma2:'diamante',taglio:'cuore',dim:.4}],
 ['Rosone',{t:'ciondolo',met:'oro',ciondolo:'caleido',gemma:'rubino',gemma2:'zaffiro',disp:'solitario',dim:.4,petali:12,tratti:[[[0,.25],[.1,.5],[0,.8]],[[.05,.95],[.13,.8],[.2,.92]]],gocce:[[0,.52]]}],
 ['Stella Polare',{t:'spilla',met:'bianco',ciondolo:'stella',gemma:'zaffiro',gemma2:'diamante',pave:true,dim:.4}],
 ['Perla di Luna',{t:'tiara',met:'rosa',gemma:'perla',gemma2:'morganite',n:7,dim:.55,grande:.4}]
];
function nuovoGio(i=0){return{tipo:'gioiello',nome:GIOIE[i][0],id:null,spec:{...copia(BASE_G),...copia(GIOIE[i][1])}}}

const G3={pronto:false};
// motore grafico: se la scheda video si resetta, il sito lo ricostruisce da solo e rimette il prodotto al suo posto
G3.motore=()=>{
  let r;try{r=new THREE.WebGLRenderer({antialias:!G3.lieve,alpha:true,preserveDrawingBuffer:true})}catch(e){return false}
  if(r.getContext().isContextLost())return false;G3.r=r;r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.22;r.debug.checkShaderErrors=false;
  r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=THREE.PCFSoftShadowMap;
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(G3.r!==r)return;G3.morto=true;G3.persi=(G3.persi||0)+1;G3.lieve=true;setTimeout(()=>G3.rinasci(0),300)});return true;
};
G3.ambiente=()=>{const t=new THREE.CanvasTexture(G3.envC);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;G3.pm=new THREE.PMREMGenerator(G3.r);G3.env=G3.pm.fromEquirectangular(t).texture;G3.sc.environment=G3.env;t.dispose()};
G3.rinasci=n=>{
  const v=G3.r,p=v.domElement.parentNode,css=v.domElement.style.cssText;if(!G3.motore()){if(n<8)setTimeout(()=>G3.rinasci(n+1),700+n*500);else avviso('La grafica 3D si è fermata. Ricarica la pagina per continuare.');return}
  if(p)p.replaceChild(G3.r.domElement,v.domElement);G3.r.domElement.style.cssText=css;try{v.dispose()}catch(e){}
  const ls=[G3.luce,typeof VR!=='undefined'&&VR.lu].filter(Boolean);for(const l of ls){l.shadow.map=null;l.shadow.mapPass=null;l.shadow.mapSize.set(1024,1024)}
  G3.r.clippingPlanes=[MAG.piano,MAG.taglio];MAG.env=null;MAG.envT=null;MAG.lite=true;G3.ambiente();if(typeof VR!=='undefined'&&VR.sc)VR.sc.environment=G3.env;
  G3.dm='';G3.omb=0;G3.morto=false;QD.in_=0;QD.pr=Math.min(1,QD.pr||1);G3.ridisegna();lavora();
};
G3.avvia=()=>{
  if(G3.pronto)return true;if(!window.THREE)return false;
  if(!G3.motore())return false;const r=G3.r;
  G3.sc=new THREE.Scene();G3.cam=new THREE.PerspectiveCamera(26,1,.1,60);
  // studio fotografico: riflessi da softbox disegnati su tela
  const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#fff');g.addColorStop(.32,'#a9a4b0');g.addColorStop(.52,'#54495a');g.addColorStop(1,'#1b141f');x.fillStyle=g;x.fillRect(0,0,1024,512);
  const box=(a,b,w,h,k='#fff')=>{x.shadowColor=k;x.shadowBlur=18;x.fillStyle=k;x.fillRect(a,b,w,h);x.fillRect(a,b,w,h)};
  box(90,60,120,190);box(330,30,220,70);box(640,90,70,240);box(840,50,130,120,'#ffe2ea');box(250,330,90,24);box(520,360,170,20,'#ffd9b0');x.fillStyle='#0c080e';x.fillRect(470,140,60,150);x.fillRect(20,200,40,200);const q=x.createRadialGradient(835,240,20,835,240,210);q.addColorStop(0,'#fff');q.addColorStop(.35,'#d8d0d6');q.addColorStop(1,'rgba(120,105,125,0)');x.shadowBlur=0;x.fillStyle=q;x.fillRect(620,30,404,430);
  G3.envC=c;G3.ambiente();const l=G3.luce=new THREE.DirectionalLight(0xfff4e6,1.12);l.position.set(-3.2,5.2,5.5);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0024;l.shadow.normalBias=.012;l.shadow.radius=5;const l2=new THREE.DirectionalLight(0xdfe6ff,1.05);l2.position.set(5,2.5,-4);G3.luce2=l2;G3.sc.add(l,l.target,l2);
  G3.mond=new THREE.Group();G3.sc.add(G3.mond);G3.rx=0;G3.ry=0;G3.zoom=1;
  MAG.u.uOC.value=new THREE.Vector3();MAG.u.uTg.value=new THREE.Vector4();MAG.piano=new THREE.Plane(new THREE.Vector3(0,-1,0),1e4);MAG.taglio=new THREE.Plane(new THREE.Vector3(0,0,-1),1e4);r.clippingPlanes=[MAG.piano,MAG.taglio];return G3.pronto=true;
};
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
const Mat={};
const matMet=k=>Mat['m'+k]||(Mat['m'+k]=incanta(new THREE.MeshStandardMaterial({color:new THREE.Color((METALLI[k]||METALLI.oro)[1]).convertSRGBToLinear(),metalness:1,roughness:(METALLI[k]||METALLI.oro)[2],envMapIntensity:1.25,side:2})));
function matGem(k,dentro){
  const id='g'+k+dentro;if(Mat[id])return Mat[id];
  const c=new THREE.Color((GEMME[k]||GEMME.diamante)[1]).convertSRGBToLinear();
  if(k==='perla'||k==='opale')return Mat[id]=new THREE.MeshPhysicalMaterial({color:c,metalness:.12,roughness:.28,clearcoat:.8,clearcoatRoughness:.2,envMapIntensity:.85,...(k==='opale'?{sheen:new THREE.Color('#9fd8ff')}:{})});
  if(OPACHE.includes(k))return Mat[id]=new THREE.MeshPhysicalMaterial({color:c,metalness:0,roughness:.18,clearcoat:1,envMapIntensity:.9,flatShading:true});
  return Mat[id]=dentro?new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:.04,envMapIntensity:2.1,flatShading:true,side:THREE.BackSide})
    :new THREE.MeshPhysicalMaterial({color:c,metalness:.1,roughness:.02,transparent:true,opacity:.5,envMapIntensity:2.2,flatShading:true,reflectivity:1});
}
const M=(g,m)=>new THREE.Mesh(g,m);
function contorno(t,N=16){          // profilo della pietra vista dall'alto, raggio circa 1
  const o=[];
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);let x=c,y=s;
    if(t==='ovale'){x*=.76;y*=1.05}
    if(t==='goccia'){const k=s>0?Math.pow(1-s,.62)*.98+.0:1;x=(c<0?-1:1)*Math.min(Math.abs(c),1)*(s>0?mix(1,.62,s):1)*.8;y=s>0?s*1.35-.15:s*.8-.15}
    if(t==='navetta'){x=c*.52*(1-.28*s*s);y=s*1.3}
    if(t==='cuscino'||t==='principessa'){const p=t==='cuscino'?.55:.2;x=Math.sign(c)*Math.pow(Math.abs(c),p)*.86;y=Math.sign(s)*Math.pow(Math.abs(s),p)*.86}
    if(t==='smeraldo'){const p=.3;x=Math.sign(c)*Math.pow(Math.abs(c),p)*.7;y=Math.sign(s)*Math.pow(Math.abs(s),p)*1}
    if(t==='trillion'){const r=.92/(1+.0)*(1+.22*Math.cos(3*(a-Math.PI/2)));x=c*r;y=s*r}
    o.push([x,y])}
  if(t==='cuore'){o.length=0;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,s=Math.sin(a);o.push([-s*s*s*1.02,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16*1.02+.08])}}
  return o;
}
const cacheGem={};
function geoGem(t){
  if(cacheGem[t])return cacheGem[t];
  if(t==='cabochon'){const g=new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2);g.rotateX(Math.PI/2);g.scale(.85,1,.7);return cacheGem[t]=g}
  const N=t==='cuore'?24:16,o=contorno(t,N),livelli=[[.56,.36,0],[.83,.2,.5],[1,.03,0],[1,-.04,0],[.6,-.4,.5]],P=[],q=(l,i)=>{const[k,z,f]=livelli[l],a=o[i%N],b=o[(i+1)%N];return[mix(a[0],b[0],f)*k,mix(a[1],b[1],f)*k,z]};
  const tri=(...v)=>v.forEach(a=>P.push(...a)),T=[0,0,.36],K=[0,0,-.78];
  for(let i=0;i<N;i++){tri(T,q(0,i),q(0,i+1));
    for(let l=0;l<4;l++){const a=q(l,i),b=q(l,i+1),c=q(l+1,i),d=q(l+1,i+1);if(livelli[l+1][2]>livelli[l][2])tri(a,c,b),tri(b,c,d);else tri(a,c,d),tri(a,d,b)}
    tri(q(4,i),K,q(4,i+1))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return cacheGem[t]=g;
}
function pietra(k,t,r){
  const g=new THREE.Group();
  if(k==='perla'){const m=M(new THREE.SphereGeometry(r*.92,36,28),matGem(k));m.position.z=r*.25;g.add(m);return g}
  const op=OPACHE.includes(k),geo=geoGem(t);
  if(!op)g.add(M(geo,matGem(k,true)));
  const f=M(geo,matGem(k,false));f.renderOrder=2;g.add(f);g.scale.setScalar(r);return g;
}
// pietra con castone e griffe; guarda verso +Z
function castone(sp,k,t,r,griffe=true){
  const g=new THREE.Group(),m=matMet(sp.met),o=contorno(t==='cabochon'?'tondo':t,t==='cuore'?24:16);g.add(pietra(k,t,r));
  const pts=o.map(([x,y])=>V(x*r*(k==='perla'?.7:.82),y*r*(k==='perla'?.7:.82),-r*(k==='perla'?.3:.26)));
  g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),48,r*.075,8,true),m));
  if(griffe&&k!=='perla'){const n=t==='cuore'?[1,6,12,18,23]:t==='trillion'?[4,9,15]:t==='goccia'||t==='navetta'?[0,4,8,12]:[2,6,10,14];
    for(const i of n){const[x,y]=o[i%o.length],c=new THREE.CatmullRomCurve3([V(x*r*.72,y*r*.72,-r*.42),V(x*r*1.05,y*r*1.05,-r*.05),V(x*r*1.03,y*r*1.03,r*.1),V(x*r*.88,y*r*.88,r*.2)]);g.add(M(new THREE.TubeGeometry(c,10,r*.07,6),m));const s=M(new THREE.SphereGeometry(r*.078,8,8),m);s.position.set(x*r*.88,y*r*.88,r*.2);g.add(s)}}
  g.userData.cas=[k,t,r];return g;
}
function dispone(sp,r){
  const g=new THREE.Group();g.name='disG';const k=sp.gemma,k2=sp.gemma2,t=sp.taglio,add=(o,x,y,z=0,rz=0)=>{o.position.set(x,y,z);o.rotation.z=rz;g.add(o);return o};
  if(sp.disp==='nessuna')return g;
  if(sp.disp==='fiore'){const n=clamp(Math.round(sp.n),4,12);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,R=r*1.02;add(castone(sp,k,t==='tondo'?'goccia':t,r*Math.min(.62,2.6/n),false),-Math.sin(a)*R,Math.cos(a)*R,0,a+Math.PI*(t==='tondo'?1:0))}add(castone(sp,k2,'tondo',r*.42),0,0,r*.12);return g}
  if(sp.disp==='grappolo'){const n=clamp(Math.round(sp.n),4,18);for(let i=0;i<n;i++){const a=i*2.4,R=r*.42*Math.sqrt(i);add(castone(sp,i%3===1?k2:k,i%2?'tondo':t,r*(.42-.1*(i%3)/2),false),Math.cos(a)*R,Math.sin(a)*R,-i*r*.02)}return g}
  add(castone(sp,k,t,r),0,0);
  if(sp.disp==='trilogy')for(const s of[-1,1])add(castone(sp,k2,t==='goccia'||t==='cuore'?'tondo':t,r*.62),s*r*1.55,0,-r*.12);
  if(sp.disp==='halo'){const c=new THREE.CatmullRomCurve3(contorno(t==='cabochon'?'tondo':t,24).map(([x,y])=>V(x*r*1.3,y*r*1.3)),true),L=c.getLength(),n=Math.max(8,Math.round(L/(r*.36)));c.getSpacedPoints(n).slice(0,-1).forEach(p=>add(castone(sp,k2,'tondo',r*.165,false),p.x,p.y,-r*.04));
    g.add(M(new THREE.TubeGeometry(c,90,r*.13,8,true),matMet(sp.met)).translateZ(-r*.16))}
  return g;
}
// un filo di metallo lungo una curva, in tutti gli stili
function filo(curva,stile,r,met,chiusa){
  const g=new THREE.Group(),m=matMet(met),L=curva.getLength(),F=(n)=>curva.computeFrenetFrames(n,chiusa);
  if(stile==='catena'){const n=Math.round(L/(r*3.5)/2)*2,fr=F(n),geo=new THREE.TorusGeometry(r*1.35,r*.42,8,20);geo.scale(1.5,1,1);const im=new THREE.InstancedMesh(geo,m,n);const o=new THREE.Object3D();
    for(let i=0;i<n;i++){const p=curva.getPointAt((i+.5)/n),t=curva.getTangentAt((i+.5)/n);const x=t,z0=Math.abs(t.z)>.9?V(1,0):V(0,0,1),y=z0.clone().cross(x).normalize(),z=x.clone().cross(y);o.matrix.makeBasis(x,y,z);o.matrix.multiply(new THREE.Matrix4().makeRotationX(i%2?Math.PI/2+.25:.25));o.matrix.setPosition(p);im.setMatrixAt(i,o.matrix)}const gu=M(new THREE.TubeGeometry(curva,40,r*2,6,chiusa),m);gu.visible=false;g.add(im,gu);return g}
  if(stile==='ritorta'||stile==='treccia'){const k=stile==='ritorta'?2:3,n=Math.max(160,Math.round(L/r*3)),fr=F(n),giri=Math.round(L/(r*(k===2?9:11)));
    for(let s=0;s<k;s++){const P=[];for(let i=0;i<=n;i++){const u=i/n,a=u*giri*Math.PI*2+s*Math.PI*2/k,p=curva.getPointAt(u),A=k===2?[Math.cos(a)*r*.62,Math.sin(a)*r*.62]:[Math.sin(a)*r*1.05,Math.sin(2*a)*r*.5];P.push(p.clone().addScaledVector(fr.normals[i],A[k===2?0:1]).addScaledVector(fr.binormals[i],A[k===2?1:0]))}
      if(chiusa)P.pop();g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,chiusa),n*1.5|0,r*(k===2?.66:.52),9,chiusa),m))}return g}
  const geo=new THREE.TubeGeometry(curva,160,r,18,chiusa);
  if(stile==='piatta'||stile==='martellata'){const p=geo.attributes.position,fr=F(160),R=19;for(let i=0;i<p.count;i++){const j=Math.floor(i/R),c=curva.getPointAt(Math.min(1,j/160)),d=V(p.getX(i),p.getY(i),p.getZ(i)).sub(c);
      if(stile==='piatta'){const bz=d.z;d.multiplyScalar(.55);d.z=bz*1.7}
      else{const a=(i%R)/18*Math.PI*2,jj=j%160;d.multiplyScalar(1+.13*Math.sin(jj*.9+Math.sin(a*2)*2)*Math.cos(a*3+jj*.4));d.z*=1.35}
      p.setXYZ(i,c.x+d.x,c.y+d.y,c.z+d.z)}geo.computeVertexNormals()}
  g.add(M(geo,m));return g;
}
const cerchio=(R)=>new THREE.CatmullRomCurve3([...Array(32)].map((_,i)=>V(Math.sin(i/32*6.28319)*R,-Math.cos(i/32*6.28319)*R)),true);
function sagoma(t){
  const s=new THREE.Shape();
  if(t==='cuore'){for(let i=0;i<=60;i++){const a=i/60*6.28319,q=Math.sin(a);s[i?'lineTo':'moveTo'](q*q*q,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16)}}
  else if(t==='stella'){for(let i=0;i<=10;i++){const a=i/10*6.28319,r=i%2?.46:1.05;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}}
  else if(t==='luna'){s.absarc(0,0,1,.75,5.53,false);s.absarc(.42,0,.76,5.23,1.05,true)}
  else if(t==='goccia'){s.moveTo(0,1.25);s.bezierCurveTo(.25,.6,.8,.2,.8,-.3);s.bezierCurveTo(.8,-1.2,-.8,-1.2,-.8,-.3);s.bezierCurveTo(-.8,.2,-.25,.6,0,1.25)}
  else if(t==='foglia'){s.moveTo(0,1.2);s.bezierCurveTo(.95,.5,.7,-.7,0,-1.15);s.bezierCurveTo(-.7,-.7,-.95,.5,0,1.2)}
  else if(t==='farfalla'){s.moveTo(0,.35);s.bezierCurveTo(.3,1.25,1.4,1.2,1.25,.45);s.bezierCurveTo(1.2,.1,.8,-.02,.55,-.05);s.bezierCurveTo(1.05,-.25,1,-1,.5,-.95);s.bezierCurveTo(.25,-.9,.1,-.5,0,-.3);s.bezierCurveTo(-.1,-.5,-.25,-.9,-.5,-.95);s.bezierCurveTo(-1,-1,-1.05,-.25,-.55,-.05);s.bezierCurveTo(-.8,-.02,-1.2,.1,-1.25,.45);s.bezierCurveTo(-1.4,1.2,-.3,1.25,0,.35)}
  else for(let i=0;i<72;i++)s[i?'lineTo':'moveTo'](Math.cos(i/72*Math.PI*2),Math.sin(i/72*Math.PI*2));
  return s;
}
function anellino(sp,y,r=.11){const a=M(new THREE.TorusGeometry(r,r*.3,10,24),matMet(sp.met));a.position.y=y;a.rotation.y=Math.PI/2.6;return a}
// ciondolo: appeso in alto a y=0, si sviluppa verso il basso; ritorna {g,h}
function ciondolo(sp,sc,appeso=true){
  const g=new THREE.Group();g.name='cioG';const m=matMet(sp.met),t=sp.ciondolo,dentro=new THREE.Group();let top=1;
  const r=.22+sp.dim*.34;
  if(t==='nessuno')return g;
  if(t==='pietra'){const d=dispone({...sp,disp:sp.disp==='nessuna'?'solitario':sp.disp},r*1.5);dentro.add(d);const b=new THREE.Box3().setFromObject(d);top=b.max.y+.02}
  else if(t==='infinito'){const c=new THREE.CatmullRomCurve3([...Array(40)].map((_,i)=>{const a=i/40*6.28319,k=1.25/(1+Math.sin(a)**2);return V(Math.cos(a)*k,Math.sin(a)*Math.cos(a)*k*1.15,Math.sin(a)*.08)}),true);dentro.add(filo(c,sp.fascia==='catena'?'liscia':sp.fascia,.09+sp.spess*.08,sp.met,true));top=.45;dentro.add(dispone(sp,r*.6))}
  else if(t==='cerchio'){dentro.add(filo(cerchio(1),sp.fascia==='catena'?'ritorta':sp.fascia,.07+sp.spess*.12,sp.met,true));top=1.1;dentro.add(dispone(sp,r))}
  else if(t==='caleido'){
    const N=clamp(Math.round(sp.petali),3,16),w=.035+sp.spess*.06;
    dentro.add(filo(cerchio(1),'liscia',w*1.3,sp.met,true));top=1.04;
    const base=[];for(const s of sp.tratti){const P=s.map(([x,y])=>V(x,y));if(P.length<2)continue;const L=P.reduce((a,p,i)=>i?a+p.distanceTo(P[i-1]):0,0);if(L<.02)continue;base.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),Math.max(12,P.length*4),w,8));for(const p of[P[0],P[P.length-1]]){const q=new THREE.SphereGeometry(w*1.25,10,8);q.translate(p.x,p.y,0);base.push(q)}}
    for(let i=0;i<N;i++)for(const f of sp.spec?[1,-1]:[1]){const q=new THREE.Group();base.forEach(b=>q.add(M(b,m)));q.scale.x=f;q.rotation.z=i/N*6.28319;dentro.add(q);
      for(const[x,y]of sp.gocce){if(f<0&&Math.abs(x)<.03)continue;const c=castone(sp,sp.gemma2,'tondo',.085+sp.dim*.05,false),a=i/N*6.28319,X=x*f;c.position.set(X*Math.cos(a)-y*Math.sin(a),X*Math.sin(a)+y*Math.cos(a),.05);dentro.add(c)}}
    dentro.add(dispone(sp,r*.62));
  }else{
    const med=t==='medaglia',geo=new THREE.ExtrudeGeometry(sagoma(t),{depth:.1+sp.spess*.12,bevelEnabled:true,bevelThickness:.07,bevelSize:.06,bevelSegments:5,curveSegments:40});geo.translate(0,0,-.1);
    dentro.add(M(geo,m));const zf=.08+sp.spess*.12;top=t==='cuore'?.62:t==='goccia'||t==='foglia'?1.28:t==='farfalla'?.4:t==='luna'?1.03:1.08;
    if(med){const a=M(new THREE.TorusGeometry(.93,.05,10,60),m);a.position.z=zf;dentro.add(a)}
    if(t==='foglia')for(let i=-3;i<4;i++)for(const s of[-1,1])dentro.add(M(new THREE.TubeGeometry(new THREE.LineCurve3(V(0,i*.25-.12,zf),V(s*.42*(1-Math.abs(i)*.16),i*.25+.12,zf)),2,.018,6),m));
    const d=dispone(sp,r*(t==='stella'?.6:t==='luna'?.5:.78));d.position.set(t==='luna'?-.62:0,t==='goccia'?-.32:t==='cuore'?.0:0,zf+r*.3);dentro.add(d);
    if(sp.pave&&!med){sagoma(t).getSpacedPoints(26).slice(0,-1).forEach(p=>{const c=castone(sp,sp.gemma2,'tondo',.075,false);c.position.set(p.x*.86,p.y*.86,zf+.03);dentro.add(c)})}
    if(sp.testo){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';let z=200;const T=String(sp.testo).slice(0,14);do{z-=6;x.font=`${z}px Italiana, serif`}while(x.measureText(T).width>400&&z>40);x.fillStyle='#fff';x.fillText(T,257,259);x.fillStyle='#241405';x.fillText(T,254,255);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;const q=M(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.82,depthWrite:false}));q.position.set(0,t==='cuore'?-.02:t==='goccia'?-.35:0,zf+.012);if(sp.disp!=='nessuna')q.position.y-=.55,q.scale.setScalar(.6);dentro.add(q)}
  }
  dentro.scale.setScalar(sc);
  if(appeso){dentro.position.y=-top*sc-.1;g.add(dentro,anellino(sp,-.05,.1))}else g.add(dentro);
  return g;
}
function grano(sp,b,r){
  const mt=b.m==='metallo'?matMet(sp.met):null;let g;
  if(b.f==='sfac'&&!mt&&!OPACHE.includes(b.m)){const geo=new THREE.IcosahedronGeometry(r,1),o=new THREE.Group();o.add(M(geo,matGem(b.m,true)),M(geo,matGem(b.m,false)));return[o,r*2]}
  const mm=mt||(OPACHE.includes(b.m)?matGem(b.m,false):matLiscia(b.m));
  if(b.f==='cubo')return[M(new THREE.BoxGeometry(r*1.5,r*1.5,r*1.5),mm),r*1.6];
  if(b.f==='disco'){g=new THREE.TorusGeometry(r*.62,r*.3,12,28);g.rotateY(Math.PI/2);return[M(g,mm),r*.66]}
  if(b.f==='oliva'){g=new THREE.SphereGeometry(r*.8,26,18);g.scale(1.7,1,1);return[M(g,mm),r*2.75]}
  if(b.f==='stella'){g=new THREE.ExtrudeGeometry(sagoma('stella'),{depth:.35,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:3});g.translate(0,0,-.17);g.scale(r,r,r);return[M(g,mm),r*2]}
  return[M(b.f==='sfac'?new THREE.IcosahedronGeometry(r,1):new THREE.SphereGeometry(r,30,22),mm),r*2];
}
const matLiscia=k=>Mat['l'+k]||(Mat['l'+k]=new THREE.MeshPhysicalMaterial({color:new THREE.Color((GEMME[k]||GEMME.diamante)[1]).convertSRGBToLinear(),metalness:.15,roughness:.06,clearcoat:1,envMapIntensity:1.6,transparent:true,opacity:.9}));
function infila(sp,curva,r,g){           // ripete la fila scelta lungo la curva
  const L=curva.getLength();let s=0,i=0;const W=sp.fila.map(b=>grano(sp,b,r)[1]),giro=W.reduce((a,b)=>a+b,0);if(!giro)return;
  const tot=Math.max(1,Math.round(L/giro))*W.length,k=L/(tot/W.length*giro);
  while(i<tot&&i<400){const b=sp.fila[i%W.length],w=W[i%W.length]*k,[o]=grano(sp,b,r*Math.min(k,1.1)),u=clamp((s+w/2)/L,0,1);o.position.copy(curva.getPointAt(u));const t=curva.getTangentAt(u);o.rotation.z=Math.atan2(t.y,t.x);if(b.f==='stella')o.rotation.z=0;g.add(o);s+=w;i++}
}
function creaGioiello(sp0){return ORO.monta(creaGio_(sp0),{...copia(BASE_G),...sp0})}
function creaGio_(sp0){
  const sp={...copia(BASE_G),...sp0},g=new THREE.Group(),r=.045+sp.spess*.1;g.userData.vista=[.12,-.35];
  if(sp.t==='anello'){
    const R=1;g.add(filo(cerchio(R),sp.fascia,r*(sp.fascia==='catena'?.75:1),sp.met,true));
    const q=.2+sp.dim*.36,d=dispone(sp,q);d.rotation.x=-Math.PI/2;if(['goccia','navetta','ovale','smeraldo'].includes(sp.taglio)&&sp.disp==='solitario')d.rotation.z=0;d.position.y=R+r+q*.62;g.add(d);
    if(sp.pave){const eb=sp.disp==='nessuna',n=eb?23:9;for(const s of[-1,1])for(let i=0;i<n;i++){const a=eb?s*(i+.5)*Math.PI/n:s*(.34+q*.55+i*.135),c=castone(sp,sp.gemma2,'tondo',Math.min(.062,r*.9),false);const e=new THREE.Group();c.rotation.x=-Math.PI/2;c.position.y=R+r*(sp.fascia==='piatta'?.55:1)+.012;e.add(c);e.rotation.z=a;g.add(e)}}
    if(sp.inc){const c=tela(1024,96),x=c.getContext('2d');x.font='54px Italiana, Didot, serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1a0f06';x.globalAlpha=.85;x.fillText(sp.inc,512,50);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const Ri=R-r*(sp.fascia==='piatta'?.5:1)*1.0-.004,w=Math.max(.075,r*.62),q=griglia((u,v)=>{const a=(u-.5)*2.5,k=(v-.5)*2;return[Math.sin(a)*(Ri+.12*w*k*k),-Math.cos(a)*(Ri+.12*w*k*k),-k*w]},60,6),A=q.attributes.uv;for(let j=0;j<=6;j++)for(let i=0;i<=60;i++)A.setXY(j*61+i,i/60,j/6);const o=new THREE.Mesh(q,new THREE.MeshBasicMaterial({map:t,transparent:true,side:2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));o.renderOrder=2;g.add(o)}
    g.userData.vista=[.55,-.5];
  }else if(sp.t==='collana'){
    const k=1.05+sp.lung*.75,P=[];for(let i=0;i<=40;i++){const a=-Math.PI/2+(i/40-.5)*5.1;P.push(V(Math.cos(a)*1.45,Math.sin(a)*1.45*k,-.25*Math.max(0,Math.sin(a))))}
    const c=new THREE.CatmullRomCurve3(P);
    if(sp.fila.length){g.add(filo(c,'liscia',.018,sp.met,false));infila(sp,c,.075+sp.spess*.1,g)}else g.add(filo(c,sp.fascia,r*.62,sp.met,false));
    const d=ciondolo(sp,.32+sp.grande*.45);d.position.set(0,-1.45*k-(sp.fila.length?.06+sp.spess*.08:0),.02);g.add(d);g.userData.vista=[.02,-.2];
  }else if(sp.t==='bracciale'){
    const c=cerchio(1.3),b=new THREE.Group();
    if(sp.fila.length){b.add(filo(c,'liscia',.02,sp.met,true));infila(sp,c,.1+sp.spess*.12,b)}else{b.add(filo(c,sp.fascia,r*1.15,sp.met,true));if(sp.disp!=='nessuna'){const q=.2+sp.dim*.26,d=dispone(sp,q),e=new THREE.Group();d.rotation.x=Math.PI/2;d.position.y=-1.3-r-q*.45;e.add(d);b.add(e)}}
    b.rotation.x=-1.12;g.add(b);
    if(sp.ciondolo!=='nessuno'&&(sp.fila.length||sp.disp==='nessuna')){const d=ciondolo(sp,.22+sp.grande*.36);d.position.set(0,-1.3*Math.cos(1.12)-.14,1.3*Math.sin(1.12));g.add(d)}g.userData.vista=[0,-.3];
  }else if(sp.t==='orecchini'){
    for(const s of[-1,1]){const e=new THREE.Group(),perno=()=>{const p=M(new THREE.CylinderGeometry(.022,.022,.5,8),matMet(sp.met));p.rotation.x=Math.PI/2;p.position.z=-.28;p.position.x=sp.ciondolo==='luna'?-.62*(.4+sp.grande*.5):0;return p};
      if(sp.chius==='cerchio'){const R=.45+sp.lung*.6,h=filo(cerchio(R),sp.fascia,r*.85,sp.met,true);h.position.y=-R;h.rotation.y=.5*s;e.add(h);if(sp.ciondolo!=='nessuno'){const d=ciondolo(sp,.22+sp.grande*.4);d.position.y=-2*R-r;e.add(d)}}
      else if(sp.chius==='lobo'){const d=sp.ciondolo==='pietra'||sp.ciondolo==='nessuno'?dispone({...sp,disp:sp.disp==='nessuna'?'solitario':sp.disp},.3+sp.dim*.4):ciondolo(sp,.4+sp.grande*.5,false);e.add(d,perno())}
      else{const q=castone(sp,sp.gemma2,'tondo',.17);e.add(q,perno());const L=.12+sp.lung*1.1,c=new THREE.LineCurve3(V(0,-.17),V(0,-.17-L));e.add(filo(c,L>.3?'catena':'liscia',.03,sp.met,false));const d=ciondolo(sp,.36+sp.grande*.45);d.position.y=-.15-L;e.add(d)}
      e.position.x=s*(.62+sp.grande*.45+(sp.disp==='trilogy'?.35:0));g.add(e)}g.userData.vista=[.05,-.28];
  }else if(sp.t==='tiara'){
    const n=clamp(Math.round(sp.n),3,15)|1,A=1.18,R=1.7,pt=(a,h)=>V(Math.sin(a)*R,h,Math.cos(a)*R-R),P=[];for(let i=0;i<=30;i++)P.push(pt((i/30-.5)*2*A*1.12,0));
    const st=sp.fascia==='catena'?'ritorta':sp.fascia;g.add(filo(new THREE.CatmullRomCurve3(P),st,r*.62,sp.met,false));
    for(let i=0;i<n;i++){const f=i/(n-1)*2-1,a=f*A,h=(.42+sp.grande*.95)*(1-.62*f*f),w=A/(n-1)*.98;
      for(const s of[-1,1])g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pt(a+s*w,.02),pt(a+s*w*.72,h*.5),pt(a+s*w*.1,h*.82),pt(a,h)]),20,.026+sp.spess*.02,8),matMet(sp.met)));
      const q=(.1+sp.dim*.15)*(1-.3*f*f),c=castone(sp,sp.gemma,sp.taglio,q);c.position.copy(pt(a,h+q*.6));c.position.z+=.03;c.rotation.y=a;g.add(c);
      const e=castone(sp,sp.gemma2,'tondo',q*.55,false);e.position.copy(pt(a,h*.42));e.rotation.y=a;g.add(e);
      if(sp.pave)for(let j=0;j<3;j++){const aa=a+(j-1)*w*.66;if(Math.abs(aa)>A*1.1)continue;const u=castone(sp,sp.gemma2,'tondo',.05,false);u.position.copy(pt(aa,0));u.position.z+=r*.62+.01;u.rotation.y=aa;g.add(u)}}
    g.userData.vista=[.12,-.25];
  }else{const spi=sp.t==='spilla';g.add(ciondolo(sp,1,!spi));if(spi){const a=M(new THREE.CylinderGeometry(.03,.012,2.5,8),matMet(sp.met));a.rotation.z=Math.PI/2-.35;a.position.z=-.22;g.add(a)}g.userData.vista=[.05,-.3]}
  return g;
}
const crea3=(sp,man=true)=>{if(sp.solo)return DET.solo(sp);CUCI.sp=null;CUCI.U=cmU(sp);const r=crea3_(sp,man);FINO_.vesti(r,sp);EST.vesti(r,sp);return sp.det?.length&&!sp.pezzi?DET.monta(r,sp):r},crea3_=(sp,man)=>{const g=sp.pezzi?creaLook(sp):sp.base?creaCapo(sp,man):sp.z?creaAccessorio(sp):creaGioiello(sp);const se_=new THREE.Group();se_.name='segni';if(sp.segni?.length)sp.segni.forEach((s,i)=>{const t=s.t?finitura3(s):segno3(s);if(!t)return;t.userData.sg=i;if(s.t&&coppia(sp))unitaM(g,sp).forEach((u,k)=>{const q=new THREE.Group();q.name='segni';q.add(k?t.clone():t);u.add(q)});else se_.add(t)});if(se_.children.length){g.add(se_);if(sp.base&&g.userData.campo)deforma(se_,sp,g.userData.campo)}return sp.pezzi||sp.base?g:deforma(g,sp)};
G3.libera=()=>{const c=G3.mond.children[0];if(c){G3.mond.remove(c);c.traverse(o=>{if(o.geometry&&!Object.values(cacheGem).includes(o.geometry))o.geometry.dispose();if(o.material&&o.material.map){o.material.map.dispose();o.material.dispose()}})}};
G3.monta=(sp,man=true)=>{G3.libera();const ap=U.aperto&&G3.mv,g=crea3(sp,man&&!ap);if(ap)aggiungiInterno(g,sp);const b=g.userData.box||new THREE.Box3().setFromObject(g),c=b.getCenter(V(0,0));const di=b.getSize(V(0,0));G3.R=di.length()/2;G3.H=di.y/2;G3.L=di.x/2;G3.bx=new THREE.Box3(di.clone().multiplyScalar(-.5),di.clone().multiplyScalar(.5));g.position.sub(c);G3.vista=g.userData.vista;const w=new THREE.Group();w.add(g);G3.mond.add(w)};
G3.disegna=(w,h,pr=1,rx=G3.rx,ry=G3.ry,z=G3.zoom)=>{const dm=[w,h,pr].join(),fi=!!G3.fin;if(!fi&&G3.dm!==dm){G3.dm=dm;G3.r.setPixelRatio(pr);G3.r.setSize(w,h,false)}if(!G3.off2){G3.r.shadowMap.needsUpdate=true;G3.omb=(G3.omb||0)+1}G3.cam.aspect=w/h;const f=Math.tan(13*Math.PI/180)*Math.min(1,w/h);const L=G3.luce,q=G3.R*Math.min(1.25,2/z)*(G3.mond.children[0]===G3.viv?Math.max(1,G3.sca):1),v=G3.mond.children[0],pe=v&&v===G3.viv&&G3.perno,zd=Math.min(z,2);const vv=v&&v===G3.viv,sc=vv?G3.sca:1;G3.mond.rotation.set(G3.vista[0]+rx,G3.vista[1]+ry,0);if(vv&&(G3.rz||G3.osc))G3.mond.quaternion.premultiply((G3.qz||(G3.qz=new THREE.Quaternion())).setFromAxisAngle(new THREE.Vector3(0,0,1),(G3.rz||0)+(G3.osc||0)));G3.mond.scale.setScalar(sc);if(vv&&G3.pos)G3.mond.position.copy(G3.pos);else G3.mond.position.set(0,0,0);if(vv)pe?v.position.copy(pe).negate():v.position.set(0,0,0);L.target.position.set(0,0,0);if(pe&&z<1.6)L.target.position.copy(pe).negate().multiplyScalar(sc).applyQuaternion(G3.mond.quaternion);if(vv&&G3.pos&&z<1.6)L.target.position.add(G3.pos);L.position.set(-3.2,5.2,5.5).normalize().multiplyScalar(G3.R*3.75).add(L.target.position);const c=L.shadow.camera;c.left=c.bottom=-q;c.right=c.top=q;c.near=G3.R*.4;c.far=G3.R*(8+3*(sc-1>0?sc-1:0));c.updateProjectionMatrix();G3.cam.position.set(0,0,G3.R*1.02/f/zd+.2);G3.cam.zoom=z/zd;if(!G3.off&&G3.cam.view)G3.cam.clearViewOffset();G3.cam.updateProjectionMatrix();G3.taglia(vv);L.shadow.bias=vv&&G3.tag?-.6:-.0024;G3.r.render(G3.sc,G3.cam)};
// miniature: disegnate in un angolo della tela già pronta, senza ridimensionarla ogni volta (era il lavoro più pesante per la scheda video)
let fotoC;G3.scatta=(w,h,rx,ry,q)=>{
  const r=G3.r,e=r.domElement,W=e.width,H=e.height,ok=W>=w&&H>=h;if(G3.morto)return'';if(ok){const p=r.getPixelRatio();G3.fin=true;r.setViewport(0,0,w/p,h/p);r.setScissor(0,0,w/p,h/p);r.setScissorTest(true)}
  try{G3.disegna(w,h,1,rx,ry,1)}finally{G3.fin=false;if(ok){const p=r.getPixelRatio();r.setScissorTest(false);r.setViewport(0,0,W/p,H/p);r.setScissor(0,0,W/p,H/p)}}
  if(r.getContext().isContextLost())return'';const c=fotoC||(fotoC=document.createElement('canvas'));c.width=w;c.height=h;c.getContext('2d').drawImage(e,0,ok?H-h:0,w,h,0,0,w,h);return c.toDataURL('image/webp',q)};
const cachePng=new Map();
function gioPng(sp,px=420,rx=0,ry=0,man=true){       // immagine di qualunque oggetto 3D; rx, ry: rotazione rispetto alla vista principale
  const k=[px,rx,ry,man]+JSON.stringify(sp);if(cachePng.has(k))return cachePng.get(k);
  if(!G3.avvia())return'';
  const vivo=G3.mond.children[0],st=[G3.R,G3.vista,G3.rx,G3.ry];if(vivo)G3.mond.remove(vivo);
  G3.monta(sp,man);const u=G3.scatta(px,px,rx,ry,.92);G3.libera();
  if(cachePng.size>160)cachePng.delete(cachePng.keys().next().value);if(u)cachePng.set(k,u);
  if(vivo){G3.mond.add(vivo);[G3.R,G3.vista]=st;G3.subito&&G3.subito()}
  return u;
}
// file STL per stampa 3D (1 unità = 9 mm circa, cioè la misura di un anello)
function stl(sp){
  const g=creaGioiello(sp),T=[],a=V(0,0),I=new THREE.Matrix4(),W=new THREE.Matrix4();g.updateMatrixWorld(true);
  g.traverse(o=>{if(!o.isMesh||o.visible===false||o.material.map)return;const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count;
    for(let c=0;c<(o.isInstancedMesh?o.count:1);c++){W.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(c,I);W.multiply(I)}for(let i=0;i<n;i++){a.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(W);T.push(a.x*9,-a.z*9,a.y*9)}}});
  const n=T.length/9,b=new ArrayBuffer(84+n*50),d=new DataView(b);d.setUint32(80,n,true);
  for(let i=0;i<n;i++)for(let j=0;j<9;j++)d.setFloat32(84+i*50+12+j*4,T[i*9+j],true);
  return new Blob([b]);
}
