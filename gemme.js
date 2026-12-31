// Pietre vere: la luce entra, rimbalza tra le faccette e ne esce scomposta. Montature con griffe, gallerie e castoni come da un orafo.
const GEMU={t:{value:null},off:{value:0},srg:{value:1},ek:{value:1}};
GEMU.pronta=()=>{if(GEMU.r!==G3.r||!GEMU.st){GEMU.r=G3.r;const t=GEMU.st=new THREE.CanvasTexture(G3.envC);t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}if(!GEMU.via)GEMU.t.value=GEMU.st};
// indice di rifrazione, quanto assorbe, dispersione dei colori
const GEM_F={diamante:[2.42,.0,.03,'#ffffff'],rubino:[1.77,.62,.012,'#e0062c'],zaffiro:[1.77,.58,.012,'#1840d8'],smeraldo:[1.58,.55,.012,'#07a35a'],ametista:[1.55,.45,.012,'#9a4be0'],topazio:[1.63,.5,.014,'#ff9d1e'],acquamarina:[1.58,.42,.012,'#5cd2ec'],morganite:[1.59,.4,.012,'#ffa3b8'],peridoto:[1.67,.7,.016,'#9fd22a']};
const GEM_V='varying vec3 vP,vN;varying vec3 vO;varying mat3 vM;\n#include <clipping_planes_pars_vertex>\nvoid main(){vP=position;vN=normal;vO=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vM=mat3(modelMatrix);vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}';
const gemF=(n,b,di)=>`#define NP ${n}
uniform vec4 pl[NP];uniform float ior,off,srg,ek,disp;uniform vec3 sig;uniform sampler2D t;varying vec3 vP,vN;varying vec3 vO;varying mat3 vM;
#include <clipping_planes_pars_fragment>
vec3 amb(vec3 l){vec3 d=normalize(vM*l);vec2 q=vec2(atan(d.z,d.x)*.15915494+off,asin(clamp(d.y,-1.,1.))*.31830989+.5);vec3 c=texture2D(t,q).rgb;return srg>.5?pow(c,vec3(2.4))*2.1:min(c,vec3(14.))*ek;}
float fre(float c,float r0){return r0+(1.-r0)*pow(1.-clamp(c,0.,1.),5.);}
void main(){
#include <clipping_planes_fragment>
 vec3 D=normalize(vP-vO),N=normalize(vN);float cs=-dot(D,N);if(cs<0.){N=-N;cs=-cs;}float r0=(ior-1.)/(ior+1.);r0*=r0;float F=fre(cs,r0);vec3 col=F*amb(reflect(D,N)),T=refract(D,N,1./ior),P=vP;float a=1.-F,len=0.;
 for(int b=0;b<${b};b++){float m=1e3;vec3 n=-T;for(int i=0;i<NP;i++){float k=dot(pl[i].xyz,T);if(k>1e-3){float s=(pl[i].w-dot(pl[i].xyz,P))/k;if(s<m){m=s;n=pl[i].xyz;}}}m=max(m,0.);P+=T*m;len+=m;float c=dot(T,n),R2=1.-ior*ior*(1.-c*c);if(R2>0.){float f=fre(sqrt(R2),r0);vec3 as=exp(-sig*len)*a*(1.-f);${di?'vec3 o1=refract(T,-n,ior-disp),o2=refract(T,-n,ior),o3=refract(T,-n,ior+disp);if(dot(o1,o1)<.1)o1=o2;if(dot(o3,o3)<.1)o3=o2;col+=as*vec3(amb(o1).r,amb(o2).g,amb(o3).b);':'col+=as*amb(refract(T,-n,ior));'}a*=f;}T=reflect(T,n);if(a<.025)break;}
 col+=a*exp(-sig*len)*amb(T)*.55;gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
const gemPiani=t=>{const g=geoGem(t);if(g.userData.pl)return g.userData.pl;const A=g.attributes.position,L=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();for(let i=0;i<A.count;i+=3){a.fromBufferAttribute(A,i);b.fromBufferAttribute(A,i+1);c.fromBufferAttribute(A,i+2);const n=b.clone().sub(a).cross(c.clone().sub(a));if(n.length()<1e-7)continue;n.normalize();if(n.dot(a)<0)n.negate();const w=n.dot(a);if(!L.some(q=>q.x*n.x+q.y*n.y+q.z*n.z>.9996&&Math.abs(q.w-w)<.012))L.push(new THREE.Vector4(n.x,n.y,n.z,w))}
  // le forme rientranti (cuore) usano l'involucro: ogni piano deve lasciare dentro tutti i vertici
  for(const q of L){let m=q.w;for(let i=0;i<A.count;i++){m=Math.max(m,q.x*A.getX(i)+q.y*A.getY(i)+q.z*A.getZ(i))}q.w=m}return g.userData.pl=L.slice(0,72)};
const matGemma=(k,t,fine)=>{const id='gv'+k+t+(fine?1:0);if(Mat[id]&&Mat[id].userData.r===G3.r)return Mat[id];const[io,as,di,co]=GEM_F[k],L=gemPiani(t),c=new THREE.Color(co).convertSRGBToLinear(),s=x=>-Math.log(clamp(x,.02,.995))*as;return Mat[id]=Object.assign(new THREE.ShaderMaterial({uniforms:{pl:{value:L},ior:{value:io},disp:{value:di},sig:{value:new THREE.Vector3(s(c.r),s(c.g),s(c.b))},t:GEMU.t,off:GEMU.off,srg:GEMU.srg,ek:GEMU.ek},vertexShader:GEM_V,fragmentShader:gemF(L.length,fine?6:4,fine),clipping:true}),{userData:{r:G3.r,gem:1}})};
// taglio: corona e padiglione con le proporzioni di una pietra tagliata bene
{const g0=geoGem;geoGem=t=>{if(cacheGem[t]||t==='cabochon')return g0(t);const N=t==='cuore'?24:t==='smeraldo'||t==='principessa'?16:16,o=contorno(t,N),st=t==='smeraldo',Lv=st?[[.6,.3,0],[.8,.2,0],[1,.03,0],[1,-.03,0],[.72,-.34,0],[.4,-.6,0]]:[[.56,.34,0],[.8,.215,.5],[1,.025,0],[1,-.025,0],[.56,-.42,.5]],P=[],q=(l,i)=>{const[k,z,f]=Lv[l],a=o[i%N],b=o[(i+1)%N];return[mix(a[0],b[0],f)*k,mix(a[1],b[1],f)*k,z]},tri=(...v)=>v.forEach(a=>P.push(...a)),T=[0,0,Lv[0][1]],n=Lv.length,K=[0,0,st?-.74:-.86];
  for(let i=0;i<N;i++){tri(T,q(0,i),q(0,i+1));for(let l=0;l<n-1;l++){const a=q(l,i),b=q(l,i+1),c=q(l+1,i),d=q(l+1,i+1);if(Lv[l+1][2]>Lv[l][2])tri(a,c,b),tri(b,c,d);else tri(a,c,d),tri(a,d,b)}tri(q(n-1,i),K,q(n-1,i+1))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return cacheGem[t]=g}}
{const p0=pietra;pietra=(k,t,r)=>{if(!GEM_F[k]||t==='cabochon'||!G3.r?.capabilities?.isWebGL2)return p0(k,t,r);GEMU.pronta();const m=new THREE.Mesh(geoGem(t),matGemma(k,t,r>.12));m.scale.setScalar(r);const g=new THREE.Group();g.add(m);m.castShadow=true;return g}}
{const m0=matGem;matGem=(k,d)=>{const m=m0(k,d);if(['onice','turchese','corallo'].includes(k)&&!m.userData.fin){m.userData.fin=1;m.flatShading=false;m.needsUpdate=true}return m}}
// ---- montature: pezzi fusi in un'unica mesh, così anche cento pietre restano leggere ----
const fondiG=L=>{const P=[],N=[],I=[];let b=0;for(const g0 of L){const g=g0.index?g0:g0,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i))}if(g.index)for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+b);else for(let i=0;i<p.count;i++)I.push(i+b);b+=p.count;g.dispose()}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setIndex(I);return G};
// tubo che si assottiglia: raggio diverso in ogni punto
const tuboV=(P,R,n=24,k=10,ch=false)=>{const c=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)),ch,'centripetal'),g=new THREE.TubeGeometry(c,n,1,k,ch),A=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<=n;i++){const u=i/n,q=c.getPointAt(u),f=u*(R.length-1),j=Math.min(R.length-2,Math.floor(f)),r=mix(R[j],R[j+1],f-j);for(let s=0;s<=k;s++){const x=i*(k+1)+s;v.fromBufferAttribute(A,x).sub(q).multiplyScalar(r).add(q);A.setXYZ(x,v.x,v.y,v.z)}}g.computeVertexNormals();return g};
const pallaG=(r,x,y,z,n=12)=>{const g=new THREE.SphereGeometry(r,n,n*.75|0);g.translate(x,y,z);return g};
const anelloG=(C,k,z,r,n=56)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(C.map(([x,y])=>V(x*k,y*k,z)),true),n,r,8,true);return g};
const PUNTE={cuore:[1,6,12,18,23],trillion:[4,9,15],goccia:[1,4,7,10,12,14],navetta:[1,4,7,9,12,15]};
castone=(sp,k,t,r,griffe=true)=>{const g=new THREE.Group(),m=matMet(sp.met),t2=t==='cabochon'?'tondo':t,C=contorno(t2,t==='cuore'?24:16).map(([x,y])=>t==='cabochon'?[x*.85,y]:[x,y]),L=[],Q=C.map(([x,y])=>[x*r,y*r]);g.add(pietra(k,t,r));
  if(k==='perla'){L.push(new THREE.CylinderGeometry(r*.62,r*.3,r*.22,24).rotateX(Math.PI/2).translate(0,0,-r*.62),tuboV([[0,0,-r*.9],[0,0,-r*.6]],[r*.12,r*.12],4,8))}
  else if(!griffe){ // piccole pietre: sede piena e quattro grani che le tengono
    L.push(anelloG(Q,1.02,-r*.1,r*.13,32));for(let i=0;i<4;i++){const p=Q[Math.round((i+.5)*Q.length/4)%Q.length];L.push(pallaG(r*.17,p[0]*1.0,p[1]*1.0,r*.07,8))}}
  else{const n=t2==='tondo'||t2==='ovale'?(+sp.gr===4?[2,6,10,14]:+sp.gr===8?[0,2,4,6,8,10,12,14]:[0,3,5,8,11,13]):PUNTE[t2]||[2,6,10,14],h=r*.92,R=r*.082;
    for(const i of n){const[x,y]=Q[i%Q.length],f=1+.07;L.push(tuboV([[x*.42,y*.42,-h],[x*.72,y*.72,-h*.62],[x*.98,y*.98,-h*.22],[x*f,y*f,r*.02],[x*1.035,y*1.035,r*.16],[x*.87,y*.87,r*.255]],[R*.8,R*.95,R*1.05,R*1.1,R*1.05,R*.85],22,10),pallaG(R*.95,x*.86,y*.86,r*.255,10))}
    L.push(anelloG(Q,.86,-h*.36,r*.05),anelloG(Q,.5,-h*.86,r*.062))}
  const q=M(fondiG(L),m);q.castShadow=q.receiveShadow=true;g.add(q);g.userData.cas=[k,t,r];return g};
{const d0=dispone;dispone=(sp,r)=>{if(!['solitario','trilogy','halo','doppio'].includes(sp.disp))return d0(sp,r);const g=new THREE.Group();g.name='disG';const k=sp.gemma,k2=sp.gemma2,t=sp.taglio,m=matMet(sp.met),add=(o,x,y,z=0,rx=0,ry=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,0);g.add(o);return o};add(castone(sp,k,t,r),0,0);const t2=t==='cabochon'?'tondo':t,C=contorno(t2,t2==='cuore'?48:40);
  if(sp.disp==='trilogy'){const w=Math.max(...C.map(p=>p[0]))*r,s=r*.66,ws=['goccia','cuore'].includes(t)?s:Math.max(...contorno(t2,16).map(p=>p[0]))*s;for(const x of[-1,1])add(castone(sp,k2,['goccia','cuore'].includes(t)?'tondo':t,s),x*(w+ws*.93),0,-r*.2,0,x*.3)}
  if(sp.disp==='halo'||sp.disp==='doppio')for(let giro=0;giro<(sp.disp==='doppio'?2:1);giro++){const s=r*.135,of=r*(1.075+giro*.29)+s,c=new THREE.CatmullRomCurve3(C.map(([x,y],i)=>{const a=C[(i+C.length-1)%C.length],b=C[(i+1)%C.length],nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny)||1;return V(x*r+nx/l*(of-r),y*r+ny/l*(of-r))}),true),L=c.getLength(),n=Math.max(10,Math.round(L/(s*2.12)));c.getSpacedPoints(n).slice(0,-1).forEach(p=>add(castone(sp,k2,'tondo',s,false),p.x,p.y,-r*(.06+giro*.1)));
    const P=c.getSpacedPoints(96).slice(0,-1),N=P.length,ro=[[-1.12,-.03],[-1.12,-.5],[1.12,-.5],[1.16,-.03],[1.0,.03]],X=[],I=[];ro.forEach(([o,z])=>P.forEach((p,i)=>{const a=P[(i+N-1)%N],b=P[(i+1)%N],nx=b.y-a.y,ny=a.x-b.x,l=Math.hypot(nx,ny)||1;X.push(p.x+nx/l*o*s,p.y+ny/l*o*s,z*s*2-r*(.06+giro*.1)-s*.3)}));for(let a=0;a<ro.length-1;a++)for(let i=0;i<N;i++){const j=(i+1)%N;I.push(a*N+i,a*N+N+i,a*N+j,a*N+j,a*N+N+i,a*N+N+j)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(X,3));G.setIndex(I);G.computeVertexNormals();const q=M(G,m);q.castShadow=q.receiveShadow=true;g.add(q)}
  return g}}
// nel video le pietre riflettono il luogo vero
GEMU.off.value=.5;
{const s0=REG.scatto;REG.scatto=(...a)=>{const D=REG.D_,o=[GEMU.t.value,GEMU.off.value,GEMU.srg.value];if(D){GEMU.via=1;GEMU.t.value=D.tx;GEMU.off.value=0;GEMU.srg.value=0;GEMU.ek.value=1.15}try{s0(...a)}finally{GEMU.via=0;[GEMU.t.value,GEMU.off.value,GEMU.srg.value]=o}}}
