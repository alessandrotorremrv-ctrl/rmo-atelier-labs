// RMO Atelier: motore 3D comune (materiali realistici, superfici, cuciture)
const FIN={liscia:'Pelle liscia',martellata:'Pelle martellata',cocco:'Effetto cocco',vernice:'Vernice',camoscio:'Camoscio',tela:'Cotone e tela',raso:'Seta e raso',lana:'Lana',maglia:'Maglia',denim:'Denim',velluto:'Velluto',paglia:'Paglia',lame:'Laminato'};
const FP={ // rugosità, forza rilievo, lato della trama in unità, lucido
  liscia:[.42,.18,.5,.25],martellata:[.5,.75,.42,.12],cocco:[.26,1.1,.95,.6],vernice:[.08,.03,.5,1],camoscio:[.95,.35,.3,0],tela:[.82,.5,.16,0],raso:[.32,.1,.2,0],lana:[.95,.6,.22,0],maglia:[.9,1.1,.34,0],denim:[.85,.55,.14,0],velluto:[.75,.2,.2,0],paglia:[.7,1.1,.2,0],lame:[.28,.25,.2,.2]};
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
const rnd=(()=>{let s=7;const f=()=>(s=(s*16807)%2147483647)/2147483647;f.seme=n=>s=n;return f})();
const Rilievi={};
function altezze(k,N=256){             // mappa di altezza che si ripete
  const h=new Float32Array(N*N);rnd.seme(11);
  const celle=(n,f,jit=.8)=>{const P=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)P.push([(i+.5+(rnd()-.5)*jit)/n,(j+.5+(rnd()-.5)*jit)/n]);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,ci=Math.floor(u*n),cj=Math.floor(v*n);let a=9,b=9;for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){const p=P[((cj+dj+n)%n)*n+(ci+di+n)%n];let dx=Math.abs(p[0]-u),dy=Math.abs(p[1]-v);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);const d=Math.hypot(dx,dy)*n;if(d<a){b=a;a=d}else if(d<b)b=d}h[y*N+x]+=f(b-a,a)}};
  const T=6.28319,per=f=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)h[y*N+x]=f(x/N,y/N)};
  if(k==='martellata')celle(13,d=>Math.min(1,d*2.6));
  else if(k==='liscia'||k==='vernice')celle(30,d=>Math.min(1,d*2));
  else if(k==='cocco')celle(5,d=>1.3*Math.sqrt(Math.min(1,d*1.9)),.55);
  else if(k==='camoscio'||k==='velluto'||k==='lame')per(()=>rnd());
  else if(k==='maglia')per((u,v)=>{const c=u*4%1,s=Math.abs(c-.5)*2,r=(v*6+s*.75)%1;return Math.pow(Math.abs(Math.sin(r*Math.PI)),.6)*(.35+.65*Math.sin(s*Math.PI))});
  else if(k==='denim')per((u,v)=>.5+.5*Math.sin(T*(u*8+v*8))*.8+rnd()*.35);
  else if(k==='paglia')per((u,v)=>{const a=(Math.floor(u*8)+Math.floor(v*8))%2;return a?Math.abs(Math.sin(u*8*Math.PI))*(.6+.4*Math.sin(T*v*24)):Math.abs(Math.sin(v*8*Math.PI))*(.6+.4*Math.sin(T*u*24))});
  else if(k==='lana'){celle(22,d=>d*.7);for(let i=0;i<h.length;i++)h[i]+=rnd()*.8}
  else per((u,v)=>Math.abs(Math.sin(u*10*Math.PI))*((Math.floor(u*10)+Math.floor(v*10))%2?1:.45)+Math.abs(Math.sin(v*10*Math.PI))*((Math.floor(u*10)+Math.floor(v*10))%2?.45:1)+rnd()*.25);
  return h;
}
function rilievo(k,n){                 // normal map con n ripetizioni
  const id=k+n;if(Rilievi[id])return Rilievi[id];
  const N=256,b=Rilievi['_'+k]||(Rilievi['_'+k]=(()=>{const h=altezze(k),c=tela(N,N),g=c.getContext('2d'),I=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=(a,e)=>h[((y+e+N)%N)*N+(x+a+N)%N],dx=(q(-1,0)-q(1,0))*1.6,dy=(q(0,-1)-q(0,1))*-1.6,l=Math.hypot(dx,dy,1),i=(y*N+x)*4;I.data[i]=(dx/l*.5+.5)*255;I.data[i+1]=(dy/l*.5+.5)*255;I.data[i+2]=(1/l*.5+.5)*255;I.data[i+3]=255}g.putImageData(I,0,0);return c})());
  const S=Math.min(2048,Math.max(256,Math.ceil(n/2)*256)),c=tela(S,S),g=c.getContext('2d');for(let i=0;i<n;i++)for(let j=0;j<n;j++)g.drawImage(b,i*S/n,j*S/n,S/n,S/n);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return Rilievi[id]=t;
}
const Trame={};                        // tessere dei motivi, preparate in anticipo
const chiaveT=f=>f.t==='foto'?'foto'+f.img:[f.t,f.a,f.b].join();
async function prepara(L){
  await Promise.all(L.filter(f=>f&&f.t!=='tinta').map(async f=>{if(f.t==='det')return DET.carica(f.img);const k=chiaveT(f);if(Trame[k])return;
    if(f.t==='foto'){const u=immagine(f.img);if(!u)return;const i=await carica(u),c=tela(512,512),r=Math.max(512/i.width,512/i.height);c.getContext('2d').drawImage(i,(512-i.width*r)/2,(512-i.height*r)/2,i.width*r,i.height*r);Trame[k]=c;return}
    const T=TRAMA[f.t];if(!T)return;const z=T[0],P=512,c=tela(P,P),i=await carica(`<svg xmlns="http://www.w3.org/2000/svg" width="${P}" height="${P}" viewBox="0 0 ${z} ${z}"><rect width="${z}" height="${z}" fill="${col(f.a)}" ${f.t==='pizzo'?'opacity="0"':''}/>${T[1](col(f.a),col(f.b,'#ffffff'))}</svg>`);c.getContext('2d').drawImage(i,0,0);Trame[k]=c}));
}
const finDi=f=>FIN[f.f]?f.f:({denim:'denim',maglia:'maglia',paillettes:'lame',spigato:'lana',piedipoule:'lana',tartan:'lana',gessato:'lana'}[f.t]||'tela');
const Mst={};
function stoffa(f,o={}){               // f = {t,a,b,s,r,f:finitura}
  const fi=finDi(f),k=[chiaveT(f),f.a,f.s,f.r,fi,o.due?1:0,!!Trame[chiaveT(f)]].join();if(Mst[k])return Mst[k];
  const[ro,no,gr,lu]=FP[fi],tr=f.t==='tinta'?null:Trame[chiaveT(f)];
  const lato=tr?(f.t==='foto'?1.6:TRAMA[f.t][0]/100)*(+f.s||1):gr*2,n=Math.max(1,Math.round(lato/gr)),nm=rilievo(fi,Math.min(24,n)).clone();nm.needsUpdate=true;
  const m=new THREE.MeshPhysicalMaterial({color:tr?0xffffff:lin(col(f.a)),roughness:ro,metalness:fi==='lame'||f.t==='paillettes'?.75:0,normalMap:nm,normalScale:new THREE.Vector2(no,no),clearcoat:lu,clearcoatRoughness:fi==='vernice'?.04:.35,envMapIntensity:fi==='vernice'?.62:fi==='raso'?.36:fi==='lame'||f.t==='paillettes'?.9:.24,side:o.due===false?0:2});
  if(['velluto','raso','camoscio'].includes(fi))m.sheen=lin(col(f.a)).multiplyScalar(fi==='raso'?1.3:.8);
  if(tr){const t=new THREE.CanvasTexture(tr);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;m.map=t;if(f.t==='pizzo'){m.transparent=true;m.alphaTest=.12}}
  const t=m.map||nm;t.repeat.set(1/lato,1/lato);t.rotation=(+f.r||0)*Math.PI/180;nm.repeat.copy(t.repeat);nm.rotation=t.rotation;
  return Mst[k]=incanta(m);
}
const Mmt={};
const metallo=c=>Mmt[c]||(Mmt[c]=incanta(new THREE.MeshStandardMaterial({color:lin(col(c,'#d9a93b')),metalness:1,roughness:.2,envMapIntensity:1.3,side:2})));
const tinta=(c,ro=.6,x={})=>new THREE.MeshPhysicalMaterial({color:lin(c),roughness:ro,side:2,...x});
// ---- superfici ----
function griglia(f,nu,nv,o={}){        // f(u,v) -> [x,y,z]; uv in misura reale
  const nu0=nu,nv0=nv;if(G3.q<1&&nu*nv>300){nu=Math.max(10,Math.round(nu*G3.q));nv=Math.max(8,Math.round(nv*G3.q))} // forma provvisoria mentre si trascina
  const P=[],U=[],I=[],R=[];
  for(let j=0;j<=nv;j++){const r=[];for(let i=0;i<=nu;i++)r.push(f(i/nu,j/nv));R.push(r)}
  const mid=R[nv>>1];let L=0;const su=[0];for(let i=1;i<=nu;i++){let m=0;for(const r of[R[0],mid,R[nv]])m=Math.max(m,Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1],r[i][2]-r[i-1][2]));L+=m;su.push(L)}
  const sv=[0];for(let j=1;j<=nv;j++){let m=0;for(const i of[0,nu>>2,nu>>1])m=Math.max(m,Math.hypot(R[j][i][0]-R[j-1][i][0],R[j][i][1]-R[j-1][i][1],R[j][i][2]-R[j-1][i][2]));sv.push(sv[j-1]+m)}
  if(o.giro)for(let i=0;i<=nu;i++)su[i]*=Math.max(1,Math.round(L/(o.tile||.5)))*(o.tile||.5)/L;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...R[j][i]);U.push(su[i],-sv[j])}
  const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i;I.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const g=new THREE.BufferGeometry();g.userData={nu,nv,nu0,nv0,giro:!!o.giro};g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  if(o.giro){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*w,b=a+nu,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;for(const i of[a,b])n.setXYZ(i,x/l,y/l,z/l)}}
  return g;
}
const spw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
const se=(a,rx,rz,e=1)=>[rx*spw(Math.sin(a),e),rz*spw(Math.cos(a),e)];   // superellisse, a=0 davanti
const T2=Math.PI*2;
const mesh=(g,m,z)=>{const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=true;if(z)x.userData.z=z;return x};
const curva=(P,c)=>new THREE.CatmullRomCurve3(P.map(p=>p.isVector3?p:new THREE.Vector3(...p)),!!c);
const tubo=(P,r,m,z,n=60,c)=>mesh(new THREE.TubeGeometry(curva(P,c),n,r,12,!!c),m,z);
function nastro(P,w,t,m,z,o={}){       // striscia (cinghia, manico) con spessore e bordi tondi; asse = direzione della larghezza
  const c=curva(P,o.chiusa),n=o.n||90;
  const F=u=>{const p=c.getPointAt(Math.min(1,u)),d=c.getTangentAt(Math.min(1,u)),s=(o.asse?new THREE.Vector3(...(typeof o.asse==='function'?o.asse(u):o.asse)):new THREE.Vector3(1,0,0));s.addScaledVector(d,-s.dot(d)).normalize();return[p,s,s.clone().cross(d).normalize()]};
  const K=[];for(let j=0;j<=n;j++)K.push(F(j/n));
  return mesh(griglia((u,v)=>{const[p,s,q]=K[Math.round(v*n)],[a,b]=se(u*T2,w/2*(o.largo?o.largo(v):1),t/2,.5);return[p.x+s.x*a+q.x*b,p.y+s.y*a+q.y*b,p.z+s.z*a+q.z*b]},24,n,{giro:1}),m,z);
}
const GCUC={};
let filoC='#b9a07c';
function cuciB(P,c,passo,r,bello){ // P: punti già sulla superficie
  const k=curva(P),L=k.getLength(),n=Math.max(2,Math.round(L/passo)),g=GCUC.g||(GCUC.g=(()=>{const g=new THREE.CylinderGeometry(1,1,1,6);g.rotateX(Math.PI/2);return g})()),im=new THREE.InstancedMesh(bello?geoFilo():g,bello?matFilo(c):GCUC[c]||(GCUC[c]=tinta(c,.8)),n),o=new THREE.Object3D();
  for(let i=0;i<n;i++){const u=(i+.5)/n;o.position.copy(k.getPointAt(u));o.lookAt(o.position.clone().add(k.getTangentAt(u)));o.scale.set(r,r,bello?Math.min(passo*.36,passo/2):passo*.62);o.updateMatrix();im.setMatrixAt(i,o.matrix)}
  im.frustumCulled=false;return im;
}
function lamina(sh,sp,m,z,bev=.02,seg=3){const g=new THREE.ExtrudeGeometry(sh,{depth:sp,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:seg,curveSegments:28});return mesh(g,m,z)}
const formaP=P=>{const s=new THREE.Shape();P.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],p[1]));return s};
const rett=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const tornio=(P,m,z,n=72)=>{const c=curva(P.map(p=>[p[0],p[1],0]));return mesh(griglia((u,v)=>{const p=c.getPoint(v),a=u*T2;return[p.x*Math.sin(a),p.y,p.x*Math.cos(a)]},n,48,{giro:1}),m,z)};
const sfera=(r,m,x,y,z,s=[1,1,1])=>{const o=mesh(new THREE.SphereGeometry(r,28,20),m);o.position.set(x,y,z);o.scale.set(...s);return o};
const cil=(r,h,m,x,y,z,asse='y',r2=r,n=32)=>{const g=new THREE.CylinderGeometry(r2,r,h,n);if(asse==='z')g.rotateX(Math.PI/2);if(asse==='x')g.rotateZ(Math.PI/2);const o=mesh(g,m);o.position.set(x,y,z);return o};
const fondo=(ho,hv)=>{};
