// Modella: ogni centimetro del prodotto si può cambiare. Le modifiche stanno in spec.mod e valgono ovunque (immagini, look, video, schede).
// mod = {sc:[l,a,p], sez:[{y,r,w,d,x,z,h,pa}], pun:[{p,r,d,g,sim}]}; tutte le posizioni sono quelle della forma di partenza
const CMU={tote:12,tracolla:16.6,pochette:11.5,zaino:16,secchiello:12.6,bauletto:11.5,portafoglio:9.2,borsone:15,cartella:14,marsupio:11,cappello:10.4,baseball:10.4,berretto:10.4,pescatore:10.4,cerchietto:8,occhiali:6.9,orologio:3.4,cintura:9.2,guanti:9,sciarpa:14.8,foulard:14,cravatta:12,papillon:7,ombrello:18,portachiavi:4,collana:4.6,bracciale:2.5,tiara:6,anello:.9,orecchini:.9,ciondolo:1.2,spilla:3,gemelli:1.2};
const cmU=sp=>sp.base?23.8:sp.t==='schizzo'?({cappello:10.4,ciondolo:1.2,orecchini:.9}[sp.v]||12):DALTO.includes(sp.t)?10.4:CMU[sp.t]||10;
const coppia=sp=>!sp.base&&(DALTO.includes(sp.t)||['orecchini','guanti','gemelli'].includes(sp.t)||sp.t==='schizzo'&&sp.v==='orecchini');
const MOD={at:'tira',r:.16,sim:true,y:.5,pa:'corpo'};
const vuotoM=m=>!m||!(m.sc&&m.sc.some(x=>Math.abs(x-1)>1e-4)||m.sez?.length||m.pun?.length||m.fx&&Object.values(m.fx).some(v=>Math.abs(v)>1e-3));
const unitaM=(g,sp)=>{if(!coppia(sp))return[g];const f=g.children.filter(o=>o.name!=='segni'),c=f.length===1&&f[0].children.length===2?f[0].children:f;return c.slice(0,2)};
// ---- campo di deformazione ----
function campoM(g,sp){                      // misura la forma di partenza: ingombro, asse delle maniche e delle gambe
  const u=unitaM(g,sp)[0],C={u:cmU(sp),capo:!!sp.base,ma:null,ga:null};g.updateMatrixWorld(true);const inv=u.matrixWorld.clone().invert(),M=new THREE.Matrix4(),v=new THREE.Vector3(),b=new THREE.Box3(),ma=[],ga=[];
  u.traverse(o=>{if(!o.isMesh||o.userData.giu||o.name==='anelloM'||o.name==='det')return;M.multiplyMatrices(inv,o.matrixWorld);if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(!o.isInstancedMesh)b.union(o.geometry.boundingBox.clone().applyMatrix4(M));
    const q=o.geometry.userData;if(C.capo&&q.giro&&!o.isInstancedMesh&&['maniche','corpo'].includes(o.userData.z)){const P=o.geometry.attributes.position,w=q.nu+1;for(let j=0;j<=q.nv;j+=2){let x=0,y=0,z=0;for(let i=0;i<q.nu;i++){v.fromBufferAttribute(P,j*w+i).applyMatrix4(M);x+=v.x;y+=v.y;z+=v.z}x/=q.nu;y/=q.nu;z/=q.nu;if(o.userData.z==='maniche'?x>0:x>.12)(o.userData.z==='maniche'?ma:ga).push([y,x,z])}}});
  const ord=L=>{if(L.length<4)return null;L.sort((a,b)=>a[0]-b[0]);return L};C.ma=ord(ma);C.ga=['pantaloni','tuta'].includes(sp.base)?ord(ga):null;C.min=b.min.clone();C.max=b.max.clone();C.cz=C.capo?0:(b.min.z+b.max.z)/2;C.cx=C.capo||Math.abs(b.min.x+b.max.x)<.1*(b.max.x-b.min.x)?0:(b.min.x+b.max.x)/2;
  {const b2=new THREE.Box3();if(!C.capo)u.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.userData.z==='a'&&o.geometry.boundingBox)b2.union(o.geometry.boundingBox.clone().applyMatrix4(M.multiplyMatrices(inv,o.matrixWorld)))});C.tb=b2.isEmpty()?1:clamp((b2.max.y-b.min.y)/((b.max.y-b.min.y)||1),.2,1)}
  C.asse=(L,y)=>{if(y<=L[0][0])return L[0];const n=L.length-1;if(y>=L[n][0])return L[n];let a=0,c=n;while(c-a>1){const m=a+c>>1;L[m][0]>y?c=m:a=m}const k=(y-L[a][0])/((L[c][0]-L[a][0])||1);return[y,mix(L[a][1],L[c][1],k),mix(L[a][2],L[c][2],k)]};
  // parte: 'm' manica, 'g' gamba, '' corpo
  C.parte=(z,x,y,zz,c)=>{if(!C.capo)return'';if(z==='maniche')return'm';const X=Math.abs(c?c.x:x),Y=c?c.y:y;if(C.ma&&z==='dettagli'&&c&&X>.3&&Y<C.ma[C.ma.length-1][0]+.1){const a=C.asse(C.ma,Y);if(Math.hypot(X-a[1],(c.z||0)-a[2])<.3&&X>a[1]-.22&&X>.62)return'm'}return''};
  C.mod=sp.mod||{};C.sp=sp;prepC(C);return C;
}
const GAU=(d,r)=>Math.exp(-d*d/(2*r*r));
function prepC(C){const m=C.mod;C.sc=m.sc||[1,1,1];C.K=(m.sez||[]).map(k=>({...k,r:Math.max(.02,k.r)}));C.Q=(m.pun||[]).flatMap(q=>q.sim&&Math.abs(q.p[0]-C.cx)>1e-3?[q,{...q,p:[2*C.cx-q.p[0],q.p[1],q.p[2]],d:q.d&&[-q.d[0],q.d[1],q.d[2]]}]:[q]);C.H=C.K.filter(k=>k.h);C.fx=m.fx&&Object.values(m.fx).some(v=>v)?m.fx:null}
const altM=(C,y)=>{let s=0;for(const k of C.H){const t=S(clamp((y-k.y+k.r*1.5)/(k.r*3),0,1));s+=k.h*(C.capo?t-1:t)}return y+s}; // allunga: nei capi scende l'orlo, negli altri sale la cima
const ya=(C,y)=>{const a=C.capo?C.max.y:C.min.y;return a+(altM(C,y)-a)*C.sc[1]};
const contY=(C,Y)=>{let a=C.min.y-1,b=C.max.y+1;for(let i=0;i<34;i++){const m=(a+b)/2;ya(C,m)<Y?a=m:b=m}return(a+b)/2};
function mappa(C,x,y,z,pa,o){
  const K=C.K;let fw=1,fd=1,dx=0,dz=0;for(const k of K){if((k.pa==='maniche')!==(pa==='m'))continue;const w=GAU(y-k.y,k.r);if(w<.002)continue;fw*=1+(k.w||0)*w;fd*=1+(k.d||0)*w;dx+=(k.x||0)*w;dz+=(k.z||0)*w}
  let cx=C.cx,cz=C.cz,s=x<0?-1:1;if(pa==='m'&&C.ma){const a=C.asse(C.ma,y);cx=s*a[1];cz=a[2]}else if(C.ga&&y<YY(392)){const a=C.asse(C.ga,y),t=S(clamp((YY(392)-y)/.7,0,1));cx=s*a[1]*t;cz=a[2]*t}
  let X=cx+(x-cx)*fw*C.sc[0],Z=cz+(z-cz)*fd*C.sc[2];X+=pa==='m'?s*dx:dx;Z+=dz;if(cx&&pa!=='m')X+=cx*(C.sc[0]-1);if(pa==='m')X+=cx*(C.sc[0]-1)*.8;
  let Y=ya(C,y);
  for(const q of C.Q){const a=x-q.p[0],b=y-q.p[1],c=z-q.p[2],d=(a*a+b*b+c*c)/(q.r*q.r);if(d>=1)continue;const w=(1-d)*(1-d);if(q.d){X+=q.d[0]*w;Y+=q.d[1]*w;Z+=q.d[2]*w}if(q.g){let e=x-cx,f=z-cz,l=Math.hypot(e,f)||1;X+=e/l*q.g*w;Z+=f/l*q.g*w}}
  if(C.fx&&pa!=='m'){const f=C.fx,H=C.max.y-C.min.y||1,t=clamp((y-C.min.y)/H,0,1),b=C.capo?1-t:t,qx=C.ga?cx:C.cx,qz=C.ga?cz:C.cz;let e=X-qx,g=Z-qz;const a=Math.atan2(e,g),lb=C.capo?S(clamp((b-.22)/.78,0,1)):b,pi=Math.sin(Math.PI*clamp(t,0,1)),n=C.capo?7:6;
    let k=1+(f.gon||0)*(C.capo?.55*lb:.42*pi)+(f.ond||0)*(C.capo?.3*lb*lb:.13*pi)*Math.sin(a*n+(C.capo?0:t*4));k=Math.max(.35,k);e*=k;g*=k;if(f.tor&&!C.ga){const w=f.tor*(C.capo?.9*lb:1.15*b),c=Math.cos(w),s_=Math.sin(w),e2=e*c+g*s_;g=g*c-e*s_;e=e2}
    X=qx+e;Z=qz+g;const L_=(C.max.x-C.min.x)/2||1;if(f.inc)X+=f.inc*.42*H*(C.capo?-lb*.6:b);if(f.asi)Y+=f.asi*(C.capo?.24:.3)*H*clamp((X-C.cx)/L_,-1.2,1.2)*(C.capo?lb*lb:b);if(f.pun)Y+=f.pun*H*.13*(C.capo?-Math.pow(lb,5)*(.5+.5*Math.cos(a*8)):(t<C.tb?Math.pow(t/C.tb,6):Math.max(0,1-(t-C.tb)/.12))*(.5+.5*Math.cos(a*10)))}
  if(C.capo&&!pa&&Y>YY(C.ga?386:402)&&y>YY(C.ga?386:402)&&y<YY(120)){const n2=(x,z,c,m)=>Math.pow(Math.abs(x)/(c[1]+m),2.17)+Math.pow(Math.abs(z-c[3])/(c[2]+m),2.17),c=sez(CORPO,Math.min(400,400-Y*100)),l=n2(X,Z,c,.03+STR);if(l<1&&l>1e-4&&n2(x,z,sez(CORPO,Math.min(400,400-y*100)),.004)>.86){const k=Math.pow(l,-1/2.17);X*=k;Z=c[3]+(Z-c[3])*k}} // il tessuto non entra nel corpo
  o[0]=X;o[1]=Y;o[2]=Z}
// ---- applicazione alle superfici ----
function raccogliM(g,sp,C){                 // copia di partenza di ogni punto, per poter rifare la forma dal vivo
  const L=[];g.updateMatrixWorld(true);for(const u of unitaM(g,sp)){const inv=u.matrixWorld.clone().invert(),R=C.max.distanceTo(C.min);
    u.traverse(o=>{if(!o.isMesh||o.name==='anelloM'||o.name==='det')return;const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),I=M.clone().invert(),e={o,u,M,I};
      if(o.isInstancedMesh){e.im=o.instanceMatrix.array.slice();const q=e.im;let x=0,y=0,z=0;const v=new THREE.Vector3();for(let i=0;i<o.count;i++){v.set(q[i*16+12],q[i*16+13],q[i*16+14]).applyMatrix4(M);x+=v.x;y+=v.y;z+=v.z}e.c=new THREE.Vector3(x,y,z).divideScalar(o.count||1);e.pa=C.parte(o.userData.z||(C.ma&&Math.abs(e.c.x)>.62?'dettagli':''),0,0,0,e.c);L.push(e);return}
      const G=o.geometry=o.geometry.clone();if(!G.attributes.normal)G.computeVertexNormals();const P=G.attributes.position,N=G.attributes.normal,n=P.count,p=new Float32Array(n*3),q=new Float32Array(n*3),v=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(M);
      for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);p[i*3]=v.x;p[i*3+1]=v.y;p[i*3+2]=v.z;v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();q[i*3]=v.x;q[i*3+1]=v.y;q[i*3+2]=v.z}
      e.p=p;e.q=q;G.setAttribute('rp',new THREE.BufferAttribute(p,3));G.computeBoundingBox();const b=G.boundingBox.clone().applyMatrix4(M);e.c=b.getCenter(new THREE.Vector3());e.ra=b.getSize(new THREE.Vector3()).length()/2;e.rig=e.ra<R*.055&&!C.capo||C.capo&&e.ra<.075;e.pa=C.parte(o.userData.z,0,0,0,e.c);e.nI=new THREE.Matrix3().getNormalMatrix(I);L.push(e)})}
  return L}
function formaM(L,C,solo){                  // solo: {p,r} limita il lavoro alla zona toccata
  const a=[0,0,0],b=[0,0,0],c=[0,0,0],v=new THREE.Vector3(),E=.004*C.max.distanceTo(C.min);
  for(const e of L){const o=e.o;
    if(solo){const d=Math.min(...solo.map(s=>Math.hypot(e.c.x-s.p[0],e.c.y-s.p[1],e.c.z-s.p[2])-s.r));if(e.ra!=null&&d>e.ra)continue}
    if(e.im){const q=o.instanceMatrix.array;for(let i=0;i<o.count;i++){v.set(e.im[i*16+12],e.im[i*16+13],e.im[i*16+14]).applyMatrix4(e.M);mappa(C,v.x,v.y,v.z,e.pa,a);v.set(a[0],a[1],a[2]).applyMatrix4(e.I);q[i*16+12]=v.x;q[i*16+13]=v.y;q[i*16+14]=v.z}o.instanceMatrix.needsUpdate=true;continue}
    const P=o.geometry.attributes.position,N=o.geometry.attributes.normal,p=e.p,n=P.count;
    if(e.rig){mappa(C,e.c.x,e.c.y,e.c.z,e.pa,a);for(let i=0;i<n;i++){v.set(a[0]+(p[i*3]-e.c.x)*C.sc[0],a[1]+(p[i*3+1]-e.c.y)*C.sc[1],a[2]+(p[i*3+2]-e.c.z)*C.sc[2]).applyMatrix4(e.I);P.setXYZ(i,v.x,v.y,v.z)}P.needsUpdate=true;o.geometry.computeBoundingSphere();o.geometry.computeBoundingBox();continue}
    for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];if(solo&&!solo.some(s=>(x-s.p[0])**2+(y-s.p[1])**2+(z-s.p[2])**2<s.r*s.r*1.1))continue;
      mappa(C,x,y,z,e.pa,a);v.set(a[0],a[1],a[2]).applyMatrix4(e.I);P.setXYZ(i,v.x,v.y,v.z);
      const nx=e.q[i*3],ny=e.q[i*3+1],nz=e.q[i*3+2];let tx,ty,tz;if(Math.abs(ny)<.9){tx=-nz;ty=0;tz=nx}else{tx=0;ty=nz;tz=-ny}let l=E/(Math.hypot(tx,ty,tz)||1);tx*=l;ty*=l;tz*=l;const ux=ny*tz-nz*ty,uy=nz*tx-nx*tz,uz=nx*ty-ny*tx; // u = n x t
      mappa(C,x+tx,y+ty,z+tz,e.pa,b);mappa(C,x+ux,y+uy,z+uz,e.pa,c);const A=b[0]-a[0],B=b[1]-a[1],D=b[2]-a[2],F=c[0]-a[0],G=c[1]-a[1],H=c[2]-a[2];
      v.set(B*H-D*G,D*F-A*H,A*G-B*F);if(v.lengthSq()<1e-16)continue;v.applyMatrix3(e.nI).normalize();N.setXYZ(i,v.x,v.y,v.z)}
    P.needsUpdate=N.needsUpdate=true;o.geometry.computeBoundingSphere();o.geometry.computeBoundingBox()}
}
function deforma(g,sp,cp){                  // cp: campo già pronto (segni aggiunti dopo)
  const m=sp.mod,vivo=G3.mv;if(cp){if(cp.mod&&!vuotoM(cp.mod)){const L=raccogliM(g,{base:1},cp);formaM(L,cp);if(vivo)MOD.piu=L}return g}
  if(vuotoM(m))return g;const C=campoM(g,sp),L=raccogliM(g,sp,C);formaM(L,C);g.userData.campo=C;if(vivo)g.userData.def=L;return g}
// ---- laboratorio: strumenti e misure ----
MOD.g=()=>G3.viv?.children[0];
MOD.pronto=()=>{const g=MOD.g(),sp=doc().spec;if(!g||vista!=='studio'||sp.pezzi||G3.spv?.t!==sp.t||G3.spv?.base!==sp.base||G3.spv?.v!==sp.v)return null;if(sp.base)usaCorpo(kLinea(sp));if(!g.userData.def){const h=g.children.filter(o=>o.userData.pz==='uomo'||o.userData.uomo);for(const o of h)g.remove(o);try{g.userData.campo=campoM(g,sp);g.userData.def=raccogliM(g,sp,g.userData.campo)}finally{for(const o of h)g.add(o)}}const C=g.userData.campo;C.mod=sp.mod||{};prepC(C);return{g,C,L:g.userData.def}};
const modS=()=>{const s=doc().spec,m=s.mod||(s.mod={});m.sez=m.sez||[];m.pun=m.pun||[];m.sc=m.sc||[1,1,1];return m};
MOD.attivo=()=>vista==='studio'&&!RA.on&&TAB.studio==='mis';
MOD.cm=()=>{const e=MOD.pronto();return e?e.C.u:10};
MOD.H0=C=>[ya(C,C.min.y),ya(C,C.max.y)];
// taglio orizzontale: contorno del prodotto a una certa altezza (forma di partenza y)
MOD.fetta=(e,Y)=>{const{C,L}=e,mn=MOD.pa==='maniche'&&C.ma,ga=!mn&&C.ga&&contY(C,Y)<YY(410),P=[],v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
  for(const q of L){if(!q.p||q.rig||q.u!==L[0].u||q.o.name==='buio')continue;if(C.capo&&(mn?q.pa!=='m':q.pa==='m'))continue;const G=q.o.geometry,A=G.attributes.position,I=G.index,b=G.boundingBox.clone().applyMatrix4(q.M);if(b.min.y>Y||b.max.y<Y)continue;const n=A.count,W=new Float32Array(n*3),E_=q.M.elements;
    for(let i=0;i<n;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i);W[i*3]=E_[0]*x+E_[4]*y+E_[8]*z+E_[12];W[i*3+1]=E_[1]*x+E_[5]*y+E_[9]*z+E_[13];W[i*3+2]=E_[2]*x+E_[6]*y+E_[10]*z+E_[14]}
    const N=I?I.count:n;for(let t=0;t<N;t+=3)for(let k=0;k<3;k++){const a=(I?I.getX(t+k):t+k)*3,c=(I?I.getX(t+(k+1)%3):t+(k+1)%3)*3,ya_=W[a+1]-Y,yc=W[c+1]-Y;if(ya_*yc>0||ya_===yc)continue;const f=ya_/(ya_-yc),x=W[a]+(W[c]-W[a])*f;if((mn||ga)&&x<0)continue;P.push([x,W[a+2]+(W[c+2]-W[a+2])*f])}}
  if(P.length<3)return null;P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of P.reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}const Hh=lo.slice(0,-1).concat(up.slice(0,-1));
  let x0=9e9,x1=-9e9,a0=9e9,a1=-9e9,gi=0;Hh.forEach((p,i)=>{const n=Hh[(i+1)%Hh.length];x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);a0=Math.min(a0,p[1]);a1=Math.max(a1,p[1]);gi+=Math.hypot(n[0]-p[0],n[1]-p[1])});return{H:Hh,l:x1-x0,p:a1-a0,g:gi,c:[(x0+x1)/2,(a0+a1)/2]}};
MOD.y0=C=>mix(C.min.y,C.max.y,MOD.y);
MOD.chiave=(crea,C)=>{const m=crea?modS():doc().spec.mod||{sez:[]},y=MOD.y0(C),pa=MOD.pa==='maniche'&&C.ma?'maniche':'corpo',H=C.max.y-C.min.y;let k=(m.sez||[]).find(k=>(k.pa||'corpo')===pa&&Math.abs(k.y-y)<H*.006);if(!k&&crea){k={y:r3(y),r:r3(H*.09),w:0,d:0,x:0,z:0,h:0,pa};m.sez.push(k)}return k};
const r3=x=>Math.round(x*1e4)/1e4;
MOD.anello=()=>{const g=MOD.g();if(!g)return;const v=g.children.find(o=>o.name==='anelloM');if(v){g.remove(v);v.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}if(!MOD.attivo()||MOD.senza)return;const e=MOD.pronto();if(!e)return;const y=MOD.y0(e.C),f=MOD.fetta(e,ya(e.C,y));MOD.f=f;if(!f)return;
  const q=new THREE.Group();q.name='anelloM';const Y=ya(e.C,y),k=1.03,ov=[];f.H.forEach(p=>{const u=ov[ov.length-1],P=new THREE.Vector3(f.c[0]+(p[0]-f.c[0])*k,Y,f.c[1]+(p[1]-f.c[1])*k);if(!u||u.distanceTo(P)>f.g*.012)ov.push(P)});if(ov.length<3)return;
  const R=G3.R||1,c=new THREE.CatmullRomCurve3(ov,true),mk=(r,o,dt)=>{const t=new THREE.Mesh(new THREE.TubeGeometry(c,140,r,6,true),new THREE.MeshBasicMaterial({color:0xe0a93f,toneMapped:false,transparent:true,opacity:o,depthTest:dt,depthWrite:false}));t.raycast=()=>{};t.renderOrder=9;t.name='anelloM';return t};
  q.add(mk(R*.0042,1,true),mk(R*.0042,.28,false),mk(R*.013,.18,true));const U_=e.L[0].u;if(U_!==g){U_.updateMatrix();q.applyMatrix4(U_.matrix);if(U_.parent!==g){const M=new THREE.Matrix4().multiplyMatrices(g.matrixWorld.clone().invert(),U_.matrixWorld);q.matrix.copy(M);q.matrix.decompose(q.position,q.quaternion,q.scale)}}g.add(q)};
let mdA=0;MOD.vivo=(solo)=>{MOD.so=solo;if(mdA)return;mdA=requestAnimationFrame(()=>{mdA=0;const e=MOD.pronto();if(!e)return;formaM(e.L,e.C,MOD.so);if(doc().spec.det?.length){const g=e.g,V_=[];g.traverse(o=>{if(o.name==='det'&&o.parent?.name!=='det')V_.push(o)});for(const o of V_)o.parent.remove(o);DET.monta(g,doc().spec)}if(!solo)MOD.anello();G3.ridisegna();MOD.leggi();if(BAN.on)BAN.presto()})};
const cmT=v=>(Math.round(v*10)/10).toLocaleString('it-IT',{maximumFractionDigits:1,minimumFractionDigits:1});
const cmi=(id,l,v,st=cmU(doc().spec)<3?.1:.5,u='cm')=>`<div class="cmr"><label for="m-${id}">${l}</label><button data-act="mpiu" data-v="${id}|-1" aria-label="${l}: togli">−</button><input id="m-${id}" data-m="${id}" type="number" step="${st}" inputmode="decimal" value="${(Math.round(v*10)/10)}"><button data-act="mpiu" data-v="${id}|1" aria-label="${l}: aggiungi">+</button><span>${u}</span></div>`;
MOD.totali=e=>{const C=e.C,b=new THREE.Box3(),v=new THREE.Vector3();let mx=0;for(const q of e.L){if(!q.p||q.u!==e.L[0].u||C.capo&&q.pa==='m')continue;const A=q.o.geometry;if(!A.boundingBox)A.computeBoundingBox();b.union(A.boundingBox.clone().applyMatrix4(q.M))}const s=b.getSize(v);return[s.x*C.u,s.y*C.u,s.z*C.u]};
MOD.val=()=>{const e=MOD.pronto();if(!e)return null;const C=e.C,y=MOD.y0(C),f=MOD.f=MOD.fetta(e,ya(C,y)),k=MOD.chiave(false,C)||{},[a,b]=MOD.H0(C),Y=ya(C,y),t=MOD.totali(e);return{e,C,t,q:C.capo?(b-Y)*C.u:(Y-a)*C.u,tot:(b-a)*C.u,l:(f?.l||0)*C.u,p:(f?.p||0)*C.u,g:(f?.g||0)*C.u,h:(k.h||0)*C.u*C.sc[1],x:(k.x||0)*C.u,z:(k.z||0)*C.u,r:(k.r||(C.max.y-C.min.y)*.09)*C.u*2}};
MOD.leggi=()=>{const n=$('#mgiro');if(!n)return;const v=MOD.val();if(!v)return;n.textContent=cmT(v.g)+' cm';$('#malt').textContent=cmT(v.q)+' cm';for(const[k,x]of Object.entries({l:v.l,p:v.p,h:v.h,x:v.x,z:v.z,r:v.r,L:v.t[0],A:v.t[1],P:v.t[2]})){const i=$('#m-'+k);if(i&&i!==document.activeElement)i.value=Math.round(x*10)/10}};
MOD.scrivi=(k,cm)=>{const e=MOD.pronto();if(!e||!Number.isFinite(cm))return;const C=e.C,u=C.u,m=modS();
  if('LAP'.includes(k)&&k.length===1){const i='LAP'.indexOf(k),t=MOD.totali(e)[i];if(cm<.2||t<.01)return;m.sc[i]=r3(clamp(m.sc[i]*cm/t,.25,4))}
  else{const q=MOD.chiave(true,C),f=MOD.fetta(e,ya(C,MOD.y0(C)));if(k==='l'||k==='p'){const v=(k==='l'?f?.l:f?.p)*u,a=k==='l'?'w':'d';if(!v||cm<.1)return;q[a]=r3(clamp((1+(q[a]||0))*cm/v-1,-.85,3))}else if(k==='h')q.h=r3(clamp(cm/u/C.sc[1],-(C.max.y-C.min.y)*.6,(C.max.y-C.min.y)*1.5));else if(k==='r')q.r=r3(Math.max(.2/u,cm/u/2));else q[k]=r3(clamp(cm/u,-1.5,1.5));
    if(k==='h'&&q.h<0)q.r=r3(Math.max(q.r,-q.h*.55))}                 // accorciando, la zona si allarga per non accavallare il tessuto
  doc().spec.mod=m;MOD.vivo()};
const PMOD=()=>{const v=MOD.val();if(!v)return'<p class="nota" style="margin-top:18px">Un attimo, sto preparando il prodotto…</p>';const C=v.C,s=doc().spec,m=s.mod||{},n=(m.sez?.length||0)+(m.pun?.length||0)+(m.sc?.some(x=>x!==1)?1:0),T=[['tira','Tira'],['gonfia','Gonfia'],['stringi','Stringi'],['gira','Solo gira']];
  return`<h3>Modella con la mano</h3><div class="ch">${T.map(([k,l])=>`<button data-act="mat" data-v="${k}" aria-pressed="${MOD.at===k}">${l}</button>`).join('')}</div><p class="nota" style="margin-top:8px">${{tira:'Trascina un punto del prodotto: segue il dito.',gonfia:'Trascina sul prodotto: quella zona si gonfia.',stringi:'Trascina sul prodotto: quella zona si stringe.',gira:'Trascina per girare il prodotto.'}[MOD.at]}${MOD.at==='gira'?'':' Dallo sfondo lo giri.'}</p>
  <label class="sl"><span>Zona <b id="mzona">${cmT(MOD.raggio(C)*C.u*2)} cm</b></span><input type="range" id="m-zona" data-mz min=".03" max=".5" step=".005" value="${MOD.r}"></label>${coppia(s)?'':`<div class="ch"><button data-act="msim" aria-pressed="${MOD.sim}">Uguale a destra e sinistra</button></div>`}
  <h3>Centimetro per centimetro</h3>${C.ma?`<div class="ch">${[['corpo','Corpo'],['maniche','Maniche']].map(([k,l])=>`<button data-act="mpa" data-v="${k}" aria-pressed="${MOD.pa===k}">${l}</button>`).join('')}</div>`:''}
  <label class="sl"><span>${C.capo?'Dall\'alto':'Dal basso'} <b id="malt">${cmT(v.q)} cm</b></span><input type="range" id="m-y" data-my min="0" max="1" step="${Math.min(.01,.5/v.tot).toFixed(4)}" value="${C.capo?1-MOD.y:MOD.y}"></label><p class="nota">L'anello dorato mostra il punto che stai misurando.</p>
  ${cmi('l','Larghezza',v.l)}${cmi('p','Profondità',v.p)}<div class="cmr"><span>Giro</span><b id="mgiro">${cmT(v.g)} cm</b></div>${cmi('h',C.capo?'Allunga qui':'Alza qui',v.h)}${cmi('z','Avanti o indietro',v.z)}${coppia(s)?'':cmi('x','Di lato',v.x)}${cmi('r','Quanto si estende',v.r,1)}
  <h3>Misure totali</h3>${cmi('A','Altezza',v.t[1])}${cmi('L','Larghezza',v.t[0])}${cmi('P','Profondità',v.t[2])}<div class="ri"><button class="sec" data-act="mzero" ${n?'':'disabled'}>Torna alla forma iniziale</button></div><p class="nota">Misure stimate sul modello 3D: verificale sul primo prototipo.</p>`};
MOD.raggio=C=>MOD.r*Math.max(C.max.y-C.min.y,(C.max.x-C.min.x)*.7)*.7;
// dal punto toccato al punto corrispondente nella forma di partenza
const origM=(L,h)=>{const q=L.find(q=>q.o===h.object);if(!q)return null;if(!q.p||!h.face)return q.c.clone();const G=q.o.geometry.attributes.position,V_=i=>new THREE.Vector3().fromBufferAttribute(G,i),O=i=>new THREE.Vector3(q.p[i*3],q.p[i*3+1],q.p[i*3+2]),{a,b,c}=h.face,w=new THREE.Vector3();THREE.Triangle.getBarycoord(q.o.worldToLocal(h.point.clone()),V_(a),V_(b),V_(c),w);if(!Number.isFinite(w.x)||w.x<-1)w.set(1,0,0);return O(a).multiplyScalar(w.x).add(O(b).multiplyScalar(w.y)).add(O(c).multiplyScalar(w.z))};
// trascinamento sul prodotto; true se la mano ha preso un punto
MOD.inizia=(x,y,mod)=>{const e=MOD.pronto();if(!e)return false;const h=colpo(x,y);if(!h)return false;const q=e.L.find(q=>q.o===h.object);if(!q)return false;let p;
  p=origM(e.L,h);
  const m=modS();if(m.pun.length>=80){avviso('Hai raggiunto 80 ritocchi: annulla qualcosa per continuare');return false}
  const C=e.C,at=mod||MOD.at,k={p:p.toArray().map(r3),r:r3(MOD.raggio(C))};if(at==='tira')k.d=[0,0,0];else k.g=0;if(MOD.sim&&!coppia(doc().spec))k.sim=1;m.pun.push(k);
  const d=G3.cam.position.distanceTo(h.point),kx=2*d*Math.tan(13*Math.PI/180)/G3.cam.zoom/(G3.dove.clientHeight||600),I=new THREE.Matrix3().setFromMatrix4(q.u.matrixWorld.clone().invert());MOD.t={k,at,kx,I,r:k.r,x,y,mo:0,s:new THREE.Vector3().setFromMatrixScale(q.u.matrixWorld).y};return true};
MOD.muovi=(x,y)=>{const t=MOD.t;if(!t)return;const dx=(x-t.x)*t.kx,dy=(t.y-y)*t.kx,l=Math.hypot(dx,dy);t.mo=Math.max(t.mo,l);
  if(t.at==='tira'){const v=new THREE.Vector3(dx,dy,0).applyQuaternion(G3.cam.quaternion).applyMatrix3(t.I);if(t.k.sim&&Math.abs(t.k.p[0])<t.r*.25)v.x*=0;t.k.d=v.toArray().map(r3);t.k.r=r3(Math.max(t.r,v.length()*1.7))}else{const a=l/(t.s||1)*(t.at==='gonfia'?1:-1);t.k.g=r3(clamp(a,-t.r*.6,t.r*.75))}
  const C=MOD.g()?.userData.campo,z=[t.k.p,...(t.k.sim?[[2*(C?.cx||0)-t.k.p[0],t.k.p[1],t.k.p[2]]]:[])].map(p=>({p,r:Math.max(t.k.r,t.rm||0)}));t.rm=Math.max(t.rm||0,t.k.r);MOD.vivo(z)};
MOD.fine=ann=>{const t=MOD.t;MOD.t=null;if(!t)return;const m=doc().spec.mod;if(ann||t.mo<G3.R*.004){m.pun=m.pun.filter(k=>k!==t.k);if(!ann){const C=MOD.g()?.userData.campo;if(C)MOD.y=clamp((t.k.p[1]-C.min.y)/(C.max.y-C.min.y),0,1)}if(vuotoM(m))delete doc().spec.mod;MOD.vivo();if(!ann)pannello();return}fatto()};
const AC_MOD={mat(v){MOD.at=v;pannello()},msim(){MOD.sim=!MOD.sim;pannello()},mpa(v){MOD.pa=v;MOD.anello();G3.ridisegna();pannello()},mzero(){delete doc().spec.mod;fatto()},
 mpiu(v){const[k,s]=v.split('|'),i=$('#m-'+k),st=+i.step||.5,x=(+i.value||0)+s*st;i.value=Math.round(x*10)/10;MOD.scrivi(k,x);clearTimeout(MOD.tm);MOD.tm=setTimeout(fatto,420)}};
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.my!=null){const C=MOD.pronto()?.C;MOD.y=C?.capo?1-t.value:+t.value;cancelAnimationFrame(MOD.ra);MOD.ra=requestAnimationFrame(()=>{MOD.anello();G3.ridisegna();MOD.leggi()})}else if(t.dataset.mz!=null){MOD.r=+t.value;const C=MOD.pronto()?.C;if(C)$('#mzona').textContent=cmT(MOD.raggio(C)*C.u*2)+' cm'}});
document.addEventListener('change',e=>{const k=e.target.dataset?.m;if(k){MOD.scrivi(k,+e.target.value);clearTimeout(MOD.tm);MOD.tm=setTimeout(fatto,60)}});
// righe per la scheda tecnica
MOD.righe=sp=>{const m=sp.mod,De=[...EST.righe(sp),...DET.righe(sp),...FINO_.righe(sp),...INT.righe(sp),...BOR.righe(sp),...GIO.righe(sp)];if(vuotoM(m)||sp.pezzi)return De;const g=crea3(sp,false);g.updateMatrixWorld(true);const C=g.userData.campo;if(!C)return[];const L=raccogliM(g,sp,C),e={C,L},R=[],pa=MOD.pa,q=k=>C.capo?(ya(C,C.max.y)-ya(C,k.y))*C.u:(ya(C,k.y)-ya(C,C.min.y))*C.u;
  // la fetta legge i punti di partenza: qui le superfici sono già modificate, quindi si cerca all'altezza finale
  for(const k of[...(m.sez||[])].sort((a,b)=>C.capo?b.y-a.y:a.y-b.y)){MOD.pa=k.pa||'corpo';const f=MOD.fetta({C,L},ya(C,k.y));const d=C.capo?`dall'alto`:'dal basso';if(f)R.push({n:`${MOD.pa==='maniche'?'Manica':'Su misura'} a ${cmT(q(k))} cm ${d}`,v:`largh. ${cmT(f.l*C.u)}, prof. ${cmT(f.p*C.u)}, giro ${cmT(f.g*C.u)} cm`})}MOD.pa=pa;
  if(m.pun?.length)R.push({n:'Ritocchi a mano',v:m.pun.length+(m.pun.length===1?' zona':' zone')+', vedi immagini'});return[...R.map(r=>({...r,mod:1})),...De]};
MOD.ingombro=sp=>{const g=crea3(sp,false);g.updateMatrixWorld(true);const u=unitaM(g,sp)[0],inv=u.matrixWorld.clone().invert(),b=new THREE.Box3();u.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)))}});return b.getSize(new THREE.Vector3()).toArray().map(x=>x*cmU(sp))};
