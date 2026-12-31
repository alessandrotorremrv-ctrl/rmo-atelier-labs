// Magia: materializzazione, onda di colore, polvere d'oro, pedana di luce, riflessi della stanza, suoni
const MAG={u:{uOR:{value:1e4},uOC:{value:null},uOG:{value:0},uOT:{value:0},uOS:{value:1},uOY:{value:1e4},uTg:{value:null},uTi:{value:0}},ondaT:0,appT:0,tenuto:0,misti:[],sc:null,lite:false,ult:0};
const VERT_=`uniform float uT,uS,uPx,uP;uniform vec3 uCe;attribute vec4 a;varying float vA;void main(){float t=uT,an=a.x*6.283+t*(.05+.1*a.y)*(1.+uP*2.5),r=uS*(.72+a.z*.85)*(1.-uP*.18),y=mod(a.w*2.+t*(.03+.05*a.y),2.)-1.;vec4 p=viewMatrix*vec4(uCe+vec3(cos(an)*r,y*uS*1.05,sin(an)*r*.8),1.);vA=(.35+.65*pow(.5+.5*sin(t*(1.+a.y*2.)+a.x*40.),3.))*smoothstep(1.,.7,abs(y));gl_PointSize=uPx*(.5+1.3*a.y*a.y);gl_Position=projectionMatrix*p;}`;
const FRAG_=`uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float g=pow(max(0.,1.-d),2.4);gl_FragColor=vec4(vec3(1.,.83,.5)*1.2,g*vA*uA);}`;
function incanta(m){                       // aggiunge al materiale l'onda luminosa e il passaggio dal vecchio al nuovo colore
  const p=m.userData.mag={uV:{value:new THREE.Color()},uK:{value:0}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,MAG.u,p);
    s.vertexShader='varying vec3 vMagP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 magp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmagp=instanceMatrix*magp;\n#endif\nvMagP=(modelMatrix*magp).xyz;');
    s.fragmentShader='varying vec3 vMagP;uniform float uOR,uOG,uOT,uOS,uOY,uK,uTi;uniform vec4 uTg;uniform vec3 uOC,uV;\nfloat magD(){return distance(vMagP,uOC)+uOS*.07*sin(vMagP.x*9./uOS+uOT*5.)*sin(vMagP.y*11./uOS-uOT*4.)+uOS*.03*sin(vMagP.y*31./uOS+vMagP.x*23./uOS);}\n'+s.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uV,uK*step(uOR,magD()));')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat magb=(magD()-uOR)/(uOS*.075);totalEmissiveRadiance+=vec3(1.,.72,.34)*uOG*exp(-magb*magb);float magy=(uOY-vMagP.y)/(uOS*.05);totalEmissiveRadiance+=vec3(1.,.75,.38)*1.8*exp(-magy*magy);if(uTi>0.){float magt=(dot(uTg.xyz,vMagP)+uTg.w)/(uOS*.009);totalEmissiveRadiance+=vec3(1.,.72,.32)*uTi*exp(-magt*magt);}')};
  return m;
}
MAG.crea=()=>{
  const g=MAG.g=new THREE.Group(),n=260,A=new Float32Array(n*4).map(()=>Math.random()),q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));q.setAttribute('a',new THREE.BufferAttribute(A,4));
  const M=(v,f,u,add=true)=>new THREE.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:u,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
  MAG.pol=new THREE.Points(q,M(VERT_,FRAG_,{uT:{value:0},uS:{value:1},uPx:{value:8},uP:{value:0},uCe:{value:new THREE.Vector3()},uA:{value:0}}));MAG.pol.frustumCulled=false;
  // pedana: ombra morbida e anelli sottili di luce
  const V='varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',pi=new THREE.PlaneGeometry(2,2);pi.rotateX(-Math.PI/2);
  MAG.om=new THREE.Mesh(pi,M(V,'varying vec2 v;uniform float uA;void main(){float d=length(v);gl_FragColor=vec4(0.,0.,0.,uA*.62*pow(max(0.,1.-d),1.5));}',{uA:{value:0}},false));
  MAG.an=new THREE.Mesh(pi,M(V,`varying vec2 v;uniform float uA,uT;float an(float d,float r,float w){float x=(d-r)/w;return exp(-x*x);}void main(){float d=length(v),a=atan(v.y,v.x),g=.5+.5*cos(a-uT*.7);float l=an(d,.74,.006)*(.35+.9*pow(g,6.))+an(d,.86,.004)*(.2+.9*pow(.5+.5*cos(a+uT*.45+2.),10.));l+=an(d,.8,.018)*step(.86,fract(a*11.459+uT*.12))*.35;l+=.16*pow(max(0.,1.-d*1.15),2.);float on=fract(uT*.22);l+=an(d,on*.95,.02)*.22*(1.-on);gl_FragColor=vec4(vec3(1.,.8,.46),l*uA);}`,{uA:{value:0},uT:{value:0}}));
  MAG.om.renderOrder=-3;MAG.an.renderOrder=-2;
  // scintille
  const N=MAG.N=240,s=new THREE.BufferGeometry();MAG.P=new Float32Array(N*3);MAG.L=new Float32Array(N);MAG.W=new Float32Array(N*3);s.setAttribute('position',new THREE.BufferAttribute(MAG.P,3));s.setAttribute('vita',new THREE.BufferAttribute(MAG.L,1));
  MAG.sci=new THREE.Points(s,M('attribute float vita;uniform float uPx;varying float vA;void main(){vA=vita;gl_PointSize=uPx*(.35+vita);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',FRAG_,{uPx:{value:10},uA:{value:1}}));MAG.sci.frustumCulled=false;
  g.add(MAG.om,MAG.an,MAG.pol,MAG.sci);g.visible=false;G3.sc.add(g);
};
const centroV=()=>{const c=G3.perno?G3.perno.clone().negate():new THREE.Vector3();const b=RA.on&&!U.aperto&&RA.base?.();if(b)c.add(b.c);c.multiplyScalar(G3.sca||1).applyQuaternion(G3.mond.quaternion);return G3.pos?c.add(G3.pos):c};
MAG.scoppio=(p,n=50,f=1)=>{if(ferma_()||!MAG.g)return;for(let i=0;i<n;i++){const j=MAG.ip=((MAG.ip||0)+1)%MAG.N,a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),v=G3.R*f*(.25+Math.random()*.9);MAG.P.set([p.x,p.y,p.z],j*3);MAG.W.set([Math.sin(b)*Math.cos(a)*v,Math.cos(b)*v+G3.R*.12*f,Math.sin(b)*Math.sin(a)*v],j*3);MAG.L[j]=.6+Math.random()*.4}MAG.vivi=1;G3.ridisegna()};
MAG.onda=(p,cop=[])=>{                     // cop: [materiale nuovo, colore vecchio]
  for(const m of MAG.misti)m.userData.mag.uK.value=0;MAG.misti=[];MAG.pross=null;if(ferma_()||!MAG.g)return;for(const[m,c]of cop)if(m.userData.mag){m.userData.mag.uV.value.copy(c);m.userData.mag.uK.value=1;MAG.misti.push(m)}
  MAG.u.uOC.value.copy(p||centroV().add(new THREE.Vector3(0,0,G3.R*.5)));MAG.ondaT=performance.now();MAG.scoppio(MAG.u.uOC.value,26,.8);suono('onda');G3.ridisegna()};
MAG.appare=(ms=1300)=>{if(ferma_()||!MAG.g)return;MAG.appT=performance.now();MAG.appMs=ms;MAG.sParte=0;suono('appare');G3.ridisegna()};
// prima e dopo ogni disegno della scena viva: fuori da qui (miniature, PDF) nessun effetto
MAG.prima=()=>{
  if(!MAG.g)MAG.crea();const t=performance.now(),dt=Math.min(.06,(t-MAG.ult)/1000||0);MAG.ult=t;const U_=MAG.u,ra=RA.on,sc=G3.sca||1,R=(G3.R||1)*sc,q=x=>1-(1-x)**3;MAG.attivo=false;MAG.t=(MAG.t||0)+dt;U_.uOT.value=MAG.t;U_.uOS.value=R;
  if(vista!=='studio'){MAG.g.visible=false;return}
  const c=centroV();MAG.tenuto+=((ra&&RA.preso()?1:0)-MAG.tenuto)*Math.min(1,dt*7);
  if(MAG.ondaT){const k=(t-MAG.ondaT)/1050;if(k>=1){MAG.ondaT=0;U_.uOR.value=1e4;U_.uOG.value=0;for(const m of MAG.misti)m.userData.mag.uK.value=0;MAG.misti=[]}else{U_.uOR.value=R*2.3*(k<.5?2*k*k:1-(-2*k+2)**2/2);U_.uOG.value=1.9*(1-k*k);MAG.attivo=true}}
  let ap=1;if(MAG.appT){const k=(t-MAG.appT)/MAG.appMs;if(k>=1){MAG.appT=0;MAG.piano.constant=1e4;U_.uOY.value=1e4}else{ap=q(k);const y=c.y+(G3.H||1)*sc*1.08*(2*(k*k*(3-2*k))-1);MAG.piano.constant=y;U_.uOY.value=y;MAG.attivo=true;if(t-MAG.sParte>30){MAG.sParte=t;for(let i=0;i<5;i++){const a=Math.random()*6.283,r=R*(.15+Math.random()*.45),v=MAG.vivi;MAG.scoppio(new THREE.Vector3(c.x+Math.cos(a)*r,y,c.z+Math.sin(a)*r),1,.22)}}}}
  const zf=clamp(2.1-G3.zoom,0,1),vivo=ra||MAG.attivo,po=(ra?1:.55)*(ra?1-MAG.tenuto*.35:1)*zf*ap;
  const Bz=ra&&RA.base&&!U.aperto?RA.base():null,cx_=c.x,H=(Bz?Bz.h:G3.H||1)*1.03,R0=G3.R||1,rp=Bz?Bz.l*sc*1.2:Math.min(R*1.05,Math.max(R*.55,(G3.L||1)*sc*1.25)),alto=ra&&G3.pos?Math.max(0,(G3.pos.y-suolo())/R0):0,ti=clamp(.24+(G3.vista?.[0]||0)*.4+G3.rx*.5,-.9,.9);for(const o of[MAG.om,MAG.an]){MAG.pdx=ra?(MAG.pdx??cx_)+(cx_-(MAG.pdx??cx_))*Math.min(1,dt*(MAG.tenuto>.5?3:9)):c.x;if(ra)o.position.set(MAG.pdx,-H,0);else o.position.set(c.x,c.y-H*Math.max(.35,Math.cos(G3.rx)),c.z);const bo=MAG.colpo?Math.max(0,1-(t-MAG.colpo)/420):0;o.scale.setScalar(rp*(o===MAG.om?.95*(1-Math.min(.5,alto*.4)):1.15+.12*bo*bo));o.rotation.x=ra?.27:ti;o.visible=po>.01}
  MAG.om.material.uniforms.uA.value=po*(1-Math.min(.75,alto*.7));MAG.an.material.uniforms.uA.value=po*(ra?1:.5);MAG.an.material.uniforms.uT.value=MAG.t*(ra?1:.6);
  const pu=MAG.pol.material.uniforms,px=G3.r.domElement.height/620;pu.uT.value=MAG.t;pu.uS.value=R;pu.uPx.value=9*px;pu.uP.value=MAG.tenuto;pu.uCe.value.copy(c);MAG.dA=(MAG.dA||0)+((ra?.85+.5*MAG.tenuto:MAG.attivo?.5:0)*zf-(MAG.dA||0))*Math.min(1,dt*4);pu.uA.value=MAG.dA;MAG.pol.visible=MAG.dA>.02&&!MAG.lite&&!ra;
  if(MAG.vivi){let v=0;for(let i=0;i<MAG.N;i++){if(MAG.L[i]<=0)continue;MAG.L[i]-=dt*.85;if(MAG.L[i]>0)v++;else MAG.L[i]=0;for(let j=0;j<3;j++){MAG.P[i*3+j]+=MAG.W[i*3+j]*dt;MAG.W[i*3+j]*=1-dt*2.2}}MAG.vivi=v;const g=MAG.sci.geometry.attributes;g.position.needsUpdate=g.vita.needsUpdate=true}MAG.sci.visible=!!MAG.vivi;MAG.sci.material.uniforms.uPx.value=13*px;
  MAG.g.visible=true;if(ra&&MAG.env)G3.sc.environment=MAG.env;if(MAG.vivi||!ra&&MAG.dA>.02)MAG.attivo=true;
};
MAG.dopo=()=>{if(!MAG.g)return;MAG.g.visible=false;MAG.memo=[MAG.piano.constant,MAG.u.uOR.value,MAG.u.uOY.value];MAG.piano.constant=1e4;MAG.u.uOR.value=1e4;MAG.u.uOY.value=1e4;G3.sc.environment=G3.env};
MAG.stanza=v=>{                             // la stanza vera si riflette su oro, vernice e pietre
  if(!G3.envC||v.readyState<2)return;const c=tela(512,256),g=c.getContext('2d');g.drawImage(G3.envC,0,0,512,256);g.globalAlpha=.5;g.drawImage(v,0,30,256,170);g.translate(512,0);g.scale(-1,1);g.drawImage(v,0,30,256,170);
  const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;const pi=G3.r.clippingPlanes;try{G3.r.clippingPlanes=[];const n=G3.pm.fromEquirectangular(t);MAG.envT?.dispose();MAG.envT=n;MAG.env=n.texture}catch(e){}G3.r.clippingPlanes=pi;t.dispose();G3.ridisegna()};
// ---- suoni leggeri, creati al momento ----
let AUD=null,U_muto=false;try{U_muto=localStorage.getItem('rmo.muto')==='1'}catch(e){}
const NOTE={prendi:[[196,0,.5,.05],[293.7,.05,.5,.04]],lascia:[[293.7,0,.4,.035],[220,.06,.5,.04]],tic:[[1568,0,.05,.012]],onda:[[523,0,.7,.025],[659,.06,.7,.025],[784,.12,.8,.025],[1047,.18,1.1,.025]],schiaffo:[[170,0,.09,.14],[90,.01,.22,.12],[1900,0,.025,.03]],posa:[[98,0,.28,.09],[147,.01,.16,.04]],ok:[[659,0,.6,.04],[988,.1,1,.04]],appare:[[130.8,0,1.8,.05],[196,.12,1.7,.04],[392,.5,1.4,.025],[587,.8,1.4,.02]],foto:[[1200,0,.04,.05],[800,.07,.05,.05]]};
function suono(k){if(U_muto||!AUD||!RA.on&&!VR.on)return;try{const t=AUD.currentTime+.01;for(const[f,d,l,v]of NOTE[k]){const o=AUD.createOscillator(),g=AUD.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v,t+d+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d+l);o.connect(g).connect(AUD.destination);o.start(t+d);o.stop(t+d+l+.05)}}catch(e){}}
