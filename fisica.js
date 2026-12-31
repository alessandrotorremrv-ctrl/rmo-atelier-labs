// Re.Aum.: il prodotto come oggetto vero. Contatto, presa nel punto toccato, dondolio, peso, appoggio.
G3.pos=null;G3.sca=1;G3.osc=0;
RA.osc={z:0,v:0};RA.vel={x:0,y:0};RA.ab=null;
const posV=()=>G3.pos||(G3.pos=new THREE.Vector3());
const ppm=()=>G3.dove.clientHeight/(2*G3.cam.position.z*Math.tan(13*Math.PI/180))*G3.cam.zoom; // pixel per unità, alla distanza del prodotto
const suolo=()=>(G3.H||0)*(G3.sca-1);          // altezza del centro quando il prodotto è appoggiato
RA.sullo=()=>{const c=centroV().project(G3.cam),b=G3.dove;return[(c.x+1)/2*b.clientWidth,(1-c.y)/2*b.clientHeight]}; // centro sullo schermo
// il raggio passa per il corpo del prodotto? (scatola del prodotto, quasi a costo zero); agio: margine attorno
const rag=window.THREE&&{r:new THREE.Raycaster(),m:new THREE.Matrix4(),b:new THREE.Box3(),p:new THREE.Vector3()};
RA.tocco=(x,y,agio=.04)=>{if(!G3.viv||!G3.bx)return null;const w=G3.dove.clientWidth,h=G3.dove.clientHeight;rag.r.setFromCamera({x:x/w*2-1,y:1-y/h*2},G3.cam);rag.m.copy(G3.viv.matrixWorld).invert();const l=rag.r.ray.clone().applyMatrix4(rag.m);rag.b.copy(G3.bx).expandByScalar(agio*G3.R);const p=l.intersectBox(rag.b,new THREE.Vector3());return p&&rag.b.min.z<=p.z?p:null};
// cambia il punto attorno a cui il prodotto è tenuto, senza spostarlo
RA.impugna=l=>{const v=l.clone().sub(pernoV()).multiplyScalar(G3.sca).applyQuaternion(G3.mond.quaternion);posV().add(v);G3.perno.copy(l)};
RA.afferra=(m,b)=>{
  const p=RA.tocco(m.x,m.y,m.tipo==='presa'?.22:.08);m.tiene=!!p||m.tipo==='presa';if(!m.tiene)return;
  let l=new THREE.Vector3();if(p){const h=colpo(m.x+b.left,m.y+b.top);l=h?G3.viv.worldToLocal(h.point.clone()):p;l.z*=.3;const e=G3.bx.max;l.set(clamp(l.x,-e.x,e.x),clamp(l.y,-e.y,e.y),l.z)}
  RA.impugna(l);m.leva=p?clamp((l.y/(G3.H||1)-.15)/.7,0,1):0;RA.vola=false;RA.vel={x:0,y:0};const r=RA.res;r.ry=r.rx=r.rz=r.x=r.y=r.z=0};
// lasciato: cade con il suo peso, rimbalza piano e si raddrizza sulla pedana
RA.libera=m=>{RA.impugna(new THREE.Vector3());const h=m?.h?.[0],n=m?.h?.[m.h.length-1],k=ppm()||1,dt=h&&n?n[0]-h[0]:0;RA.vel=dt>35?{x:clamp((n[1]-h[1])/dt/k,-.02*G3.R,.02*G3.R),y:clamp(-(n[2]-h[2])/dt/k,-.02*G3.R,.02*G3.R)}:{x:0,y:0};RA.vola=true;RA.tv=performance.now();RA.fermoDa=0};
RA.tenutoDa=()=>!!RA.ab||Object.values(RA.mani).some(m=>m.palma||m.giu&&(m.modo==='due'||m.modo==='scena'&&m.tiene));
RA.fisica=dt=>{
  const p=posV(),o=RA.osc,R=G3.R||1,ten=RA.tenutoDa();dt=Math.min(40,dt);
  // dondolio: conta quanto in alto lo tieni e quanto accelera la mano
  const M=Object.values(RA.mani).find(m=>m.giu&&m.modo==='scena'&&m.tiene),vx=(p.x-(RA.px??p.x))/dt/R,ac=(vx-(RA.vx||0))/dt;RA.px=p.x;RA.vx=vx;const le=M?.leva||0;
  if(le>.02)o.v+=clamp(ac,-.0006,.0006)*dt*le*1.5;o.v+=(-.00006*(1+le*.4)*o.z)*dt;o.v*=Math.exp(-dt/(le>.02?520:190));o.z=clamp(o.z+o.v*dt,-.75,.75);if(Math.abs(o.z)+Math.abs(o.v)*200>.0008){G3.osc=0}else G3.osc=o.z=0;if(!RA.libero){RA.vola=false;return}
  if(ten){RA.vola=false;RA.fermoDa=0;return}
  if(RA.vola){
    const s=suolo(),v=RA.vel;if(p.y>s){v.y-=R*.0000088*dt;p.y+=v.y*dt;if(p.y<=s){p.y=s;const f=Math.abs(v.y)/R;if(f>.0008){suono('posa');MAG.colpo=performance.now();MAG.scoppio(centroV().add(new THREE.Vector3(0,-G3.H*G3.sca*.95,R*.2)),Math.round(clamp(f*9000,6,34)),.5)}v.y=f>.0011?-v.y*.27:0}}
    else{p.y+=(s-p.y)*(1-Math.exp(-dt/130));if(s-p.y<R*.002){p.y=s}v.y=0}
    const lim=G3.dove.clientWidth/ppm()*.3;p.x+=v.x*dt;v.x*=Math.exp(-dt/(p.y>s?1500:200));if(Math.abs(p.x)>lim)p.x+=(Math.sign(p.x)*lim-p.x)*(1-Math.exp(-dt/170));p.z*=Math.exp(-dt/200);
    if(p.y===s&&!v.y&&Math.abs(v.x)<R*.00002&&Math.abs(p.x)<=lim*1.01)RA.vola=false;G3.ridisegna()}
  if(!RA.libero)return;
  // da appoggiato torna dritto: subito se era in mano, con calma se lo stavi guardando dall'alto o dal basso
  if(!RA.toccato&&G3.zoom<1.5&&!RA.guarda){RA.fermoDa=(RA.fermoDa||0)+dt;const q=1-Math.exp(-dt/(RA.vola?170:260));if(Math.abs(G3.rz||0)>.001){G3.rz=angolo(G3.rz)*(1-q);G3.ridisegna()}if(Math.abs(G3.rx)>.002&&(RA.fermoDa>1300||performance.now()-(RA.tv||0)<1600)){G3.rx*=1-q*(RA.fermoDa>1300?.35:1);G3.ridisegna()}}else RA.fermoDa=0;
};
// mano aperta: accarezza, ferma, sostiene, abbraccia. Restituisce vero se la mano sta già facendo qualcosa col prodotto
RA.contatti=(M,b,ora)=>{
  if(!RA.libero&&!provando()){for(const m of M){m.car=null;m.pr=null;m.palma=false;m.sopra=false}RA.toccato=false;if(!GS.avanzati&&!provando()||M.length<2&&!RA.bat.h.length)return false;return RA.battito(M,ora)}
  if(RA.battito(M,ora)){for(const m of M){m.car=null;m.palT=0}RA.abT=0;return true}
  if(RA.schiaffo(ora,ppm())){for(const m of M){m.car=null;m.palT=0;m.pr=null}RA.toccato=false;return true}
  const k=ppm(),s=G3.sca,Rp=Math.max(G3.L||0,(G3.R||1)*.5)*s*k,Hp=(G3.H||1)*s*k,[cx,cy]=RA.sullo(),ap=m=>!m.giu&&m.pz.media>1.5&&m.pn!=='indice'&&m.pz.dita!=='01000';let usato=false;RA.toccato=false;
  // tra due mani, come una scatola
  if(M.length===2&&M.every(ap)&&!provando()){const[p,q]=M[0].P[9][0]<M[1].P[9][0]?M:[M[1],M[0]],n=RA.coppia({x:p.P[9][0],y:p.P[9][1]},{x:q.P[9][0],y:q.P[9][1]}),l=cx-p.P[9][0],r=q.P[9][0]-cx;n.g=Math.log(q.ms/p.ms);
    if(!RA.ab){if(l>Rp*.35&&r>Rp*.35&&l<Rp+110&&r<Rp+110&&Math.abs(n.y-cy)<Hp*1.1){RA.abT=RA.abT||ora;if(ora-RA.abT>170){RA.ab={...n,d0:n.d};RA.impugna(new THREE.Vector3());RA.vola=false;cancelAnimationFrame(lSpinta);lMoto=false;suono('prendi');RA.passo_('presa')}return true}else RA.abT=0}
    else{const a=RA.ab;if(n.d>a.d0*1.38+20){RA.ab=null;RA.abT=0;RA.libera()}else{RA.spingi({x:n.x-a.x,y:n.y-a.y,rz:-angolo(n.a-a.a),ry:clamp(n.g-a.g,-.12,.12)*2.2});RA.ab={...n,d0:Math.min(a.d0,n.d*1.1)}}}
    if(RA.ab){for(const m of M){m.car=null;m.pt=ora}return true}
  }else if(RA.ab){RA.ab=null;RA.abT=0;if(!M.some(m=>m.giu))RA.libera()}
  for(const m of M){
    const c=m.P[9];{const v=!RA.sottoUi(c)&&M.length===1&&!m.palma&&(ap(m)||m.giu&&m.modo==='scena'&&m.tiene);RA.profondita(m,ora,v)}
    // sul palmo: la mano aperta sotto il prodotto lo solleva
    const piatta=Math.abs(m.pol.n[1]),sotto=ap(m)&&Math.abs(c[0]-cx)<Rp*1.15&&c[1]>cy+Hp*.18&&c[1]<cy+Hp*1.45;
    if(m.palma){if(!ap(m)||piatta<.32){m.palmaV=m.palmaV||ora;if(ora-m.palmaV>180||m.giu){m.palma=false;m.palmaV=0;if(!m.giu){m.h=m.hp||[];RA.libera(m)}}}else m.palmaV=0;
      if(m.palma){RA.spingi({x:c[0]-m.pl[0],y:c[1]-m.pl[1],rz:-clamp(angolo(m.pol.roll-m.pl[2]),-.1,.1)*.5});m.pl=[c[0],c[1],m.pol.roll];m.hp.push([ora,c[0],c[1]]);while(ora-m.hp[0][0]>130)m.hp.shift();usato=true;m.pt=ora;continue}}
    else if(sotto&&piatta>.55&&!m.giu){m.palT=m.palT||ora;if(ora-m.palT>150){m.palma=true;m.palT=0;m.pl=[c[0],c[1],m.pol.roll];m.hp=[[ora,c[0],c[1]]];RA.impugna(new THREE.Vector3(0,-(G3.H||0)*.9,0));RA.vola=false;m.car=null;suono('prendi');RA.passo_('presa')}usato=true;m.car=null;continue}else m.palT=0;
    // carezza: la superficie segue le dita, come un mappamondo
    const d=[(m.P[8][0]+m.P[12][0])/2,(m.P[8][1]+m.P[12][1])/2],su=ap(m)&&!provando()&&!RA.sottoUi(d)&&(RA.tocco(d[0],d[1])||RA.tocco(c[0],c[1])||RA.tocco(m.P[12][0],m.P[12][1]));m.sopra=!!su;
    if(su){RA.toccato=usato=true;m.pt=ora;if(!m.car){m.car={t:ora,x:d[0],y:d[1],h:[],v:0};if(lMoto||U.gira){cancelAnimationFrame(lSpinta);lMoto=false;RA.eraGiro=true}}
      const a=m.car,f=m.spinge&&ora-m.spinge<260?0:clamp((ora-a.t)/150,0,1),dx=d[0]-a.x,dy=d[1]-a.y;a.x=d[0];a.y=d[1];a.v+=Math.hypot(dx,dy);a.h.push([ora,d[0],d[1]]);while(ora-a.h[0][0]>110)a.h.shift();
      if(Math.hypot(dx,dy)>.7)RA.spingi({ry:clamp(dx/Rp,-.5,.5)*f,rx:Math.abs(dy)>Math.abs(dx)*.6?clamp(dy/Rp,-.4,.4)*f*.8:0});if(a.v>150)RA.passo_('tocca')}
    else if(m.car)RA.stacca(m);
  }
  return usato;
};
RA.stacca=m=>{const sp=m.spinge&&performance.now()-m.spinge<420,a=m.car,h=a?.h[0],n=a?.h[a.h.length-1];m.car=null;if(sp||m.giu||!h||n[0]-h[0]<30)return;const Rp=Math.max(G3.L||0,(G3.R||1)*.5)*G3.sca*ppm(),v=(n[1]-h[1])/(n[0]-h[0])/Rp*100;if(Math.abs(v)>.18)lancia(clamp(v,-1.7,1.7),0,950)}; // la mano scivola via: continua a girare
RA.sottoUi=p=>{const d=$('#dock').getBoundingClientRect();return p[1]>d.top+14&&!document.body.classList.contains('lez')};
// una presa vera non è un pugno: basta che le dita si chiudano insieme sul prodotto
RA.chiude=(m)=>{const p=m.pz,sp=p.max-p.min;m.ap=Math.max(p.media,(m.ap||p.media)-.012);if(sp>.5||p.verso)return false;const x=(m.P[4][0]+m.P[12][0]+m.P[9][0])/3,y=(m.P[4][1]+m.P[12][1]+m.P[9][1])/3;return(p.media<m.ap-.24&&p.media<1.6||p.media<1.42)&&!!RA.tocco(x,y,.12)};
RA.tieneChiusa=m=>{const p=m.pz;m.mn=Math.min(m.mn??p.media,p.media);return p.media<Math.max(1.32,m.mn+.24)&&p.media<1.74&&p.max-p.min<.75};
// ---- le dita vere davanti al prodotto ----
function ritagliaMano(q,V,s,cosa){q.lineCap=q.lineJoin='round';for(const[e,a]of[[1.42,.4],[1.24,.6],[1.1,1]]){q.globalAlpha=a;
  if(cosa==='tutta'){q.beginPath();[0,1,5,9,13,17].forEach((i,j)=>q[j?'lineTo':'moveTo'](...V[i]));q.closePath();q.lineWidth=s*.24*e;q.stroke();q.fill()}
  DITA.forEach((d,k)=>{const da=cosa==='tutta'?0:cosa==='punte'?1:cosa==='pollice'?(k?9:0):cosa==='pinza'?(k>1?9:k?1:0):9;for(let i=da;i<3;i++){q.lineWidth=s*LARG[k][i]*e;q.beginPath();q.moveTo(...V[d[i]]);q.lineTo(...V[d[i+1]]);q.stroke()}})}q.globalAlpha=1}
RA.pelle=(q,g,m,d,W,H,cosa,al)=>{const v=$('#vid');if(v.readyState<2||al<.03)return;const s=m.ms||90,X=m.V.map(p=>p[0]),Y=m.V.map(p=>p[1]),x=Math.max(0,Math.floor((Math.min(...X)-s*.4)*d)),y=Math.max(0,Math.floor((Math.min(...Y)-s*.4)*d)),w=Math.min(W,Math.ceil((Math.max(...X)+s*.4)*d))-x,h=Math.min(H,Math.ceil((Math.max(...Y)+s*.4)*d))-y;if(w<2||h<2)return;
  const bw=W/d,bh=H/d,k=Math.max(bw/v.videoWidth,bh/v.videoHeight),vw=v.videoWidth*k,vh=v.videoHeight*k,ox=(bw-vw)/2,oy=bh-vh;
  q.setTransform(d,0,0,d,0,0);q.globalCompositeOperation='source-over';q.clearRect(x/d,y/d,w/d,h/d);q.strokeStyle=q.fillStyle='#fff';ritagliaMano(q,m.V,s,cosa);
  q.save();q.beginPath();q.rect(x/d,y/d,w/d,h/d);q.clip();q.globalCompositeOperation='source-in';if(RA.spec){q.translate(ox+vw,oy);q.scale(-1,1);q.drawImage(v,0,0,vw,vh)}else q.drawImage(v,ox,oy,vw,vh);q.restore();if(OLO.on){q.globalCompositeOperation='source-atop';q.fillStyle='rgba(0,0,0,.26)';q.fillRect(x/d,y/d,w/d,h/d);q.globalCompositeOperation='source-over'}
  for(const t of[].concat(g)){t.save();t.globalAlpha=al;t.setTransform(1,0,0,1,0,0);t.drawImage(q.canvas,x,y,w,h,x,y,w,h);t.restore()}};
// ---- profondità: spingi verso il monitor e si allontana, tira verso di te e si avvicina ----
// zona neutra del 10%, poi risposta graduale; i movimenti di lato e il tremolio non contano
const PROF={morta:.10,forza:1.25,min:.38,max:2.1};
RA.profondita=(m,ora,attiva)=>{
  const pa=Math.min(400,ora-(m.so||ora));m.so=ora;m.sm=m.sm?m.sm+(m.pz.mis-m.sm)*(1-Math.exp(-pa/110)):m.pz.mis;const c=m.P[9],p=m.pr;if(!attiva){m.pr=null;m.spinge=0;return}
  if(!p){m.pr={t:ora,r:m.sm,s:G3.sca,h:[]};return}p.h.push([ora,m.sm,c[0],c[1]]);while(ora-p.h[0][0]>220)p.h.shift();if(ora-p.t<260){p.r=m.sm;p.s=G3.sca;return}
  const h=p.h[0],vel=Math.log(m.sm/h[1]),lat=Math.hypot(c[0]-h[2],c[1]-h[3])/m.sm;
  if(lat>.55&&Math.abs(vel)<lat*.22){p.r=m.sm*Math.exp(-(p.o||0));return}                    // sta andando di lato: la distanza non cambia
  if(Math.abs(vel)>.055)m.spinge=ora;const l=Math.log(m.sm/p.r);p.o=l;const e=Math.sign(l)*Math.max(0,Math.abs(l)-PROF.morta);if(!e&&!p.via)return;p.via=true;if(Math.abs(e)>.12&&provando()){accendi('spingi');return}if(provando())return;
  const v=clamp(p.s*Math.exp(-e*PROF.forza),PROF.min,PROF.max),d=Math.log(v/G3.sca)-RA.res.z;if(Math.abs(d)>.004)RA.spingi({z:clamp(d,-.0022*pa-.01,.0022*pa+.01)});if(Math.abs(e)>.12)RA.passo_('spingi')};
// ---- battere le mani salva la bozza ----
RA.bat={h:[],fino:0};
RA.battito=(M,ora)=>{
  const B=RA.bat,colpo_=()=>{B.h=[];B.fino=ora+1700;RA.ab=null;RA.abT=0;for(const m of M){m.car=null;m.pr=null;m.pt=ora}if(provando())return accendi('batti');RA.eco('Salvo la bozza');suono('ok');MAG.scoppio(centroV(),90,1.2);salva()};
  if(ora<B.fino)return true;while(B.h.length&&ora-B.h[0][0]>520)B.h.shift();
  if(M.length===2&&!M.some(m=>m.giu)){const[p,q]=M,r=Math.hypot(p.P[9][0]-q.P[9][0],p.P[9][1]-q.P[9][1])/((p.ms+q.ms)/2);B.h.push([ora,r]);const mx=Math.max(...B.h.map(x=>x[1]));B.vel=B.h.length>1?(B.h[0][1]-r)/Math.max(60,ora-B.h[0][0])*1000:0;if(r<1.05&&mx-r>.95){colpo_();return true}return B.vel>2.6}
  // all'impatto una mano copre l'altra e sparisce: conta se si stavano avvicinando in fretta
  const u=B.h[B.h.length-1],a=B.h[0];if(M.length<2&&u&&ora-u[0]<330&&u[1]<1.75&&a[1]-u[1]>.75&&(a[1]-u[1])/Math.max(60,u[0]-a[0])*1000>2.6){colpo_();return true}
  return false};
// ---- schiaffo: un colpo veloce di lato la fa girare di scatto, più forte colpisci più gira ----
const SCH={soglia:7,max:22};                 // velocità in «larghezze di mano» al secondo; una carezza sta tra 1 e 4
RA.schF=0;
RA.schiaffo=(ora,k)=>{
  if(ora<RA.schF)return true;
  for(const m of Object.values(RA.mani)){
    if(m.giu||m.palma||RA.ab){m.vc=null;m.vs=0;continue}const c=m.P[9],h=m.vc=m.vc||[],nuova=m.t===ora;
    if(nuova){h.push([ora,c[0],c[1]]);while(ora-h[0][0]>170)h.shift()}else if(ora-m.t>210){m.vs=0;continue}
    if(h.length<2){m.vs=0;continue}const a=h[Math.max(0,h.length-3)],z=h[h.length-1],dt=z[0]-a[0];if(dt<12)continue;
    const vx=(z[1]-a[1])/dt,vy=(z[2]-a[2])/dt,vs=m.vs=Math.hypot(vx,vy)*1000/(m.sm||m.ms||90);if(Math.abs(vx)*1000/(m.sm||m.ms||90)<SCH.soglia||Math.abs(vx)<Math.abs(vy)*1.25)continue;
    const dir=Math.sign(vx);if(ora-(RA.schT||0)<750&&dir!==RA.schD)continue;                 // la mano che torna indietro non conta
    if(provando()){RA.schF=ora+500;RA.schT=ora;RA.schD=dir;accendi('schiaffo');return true}
    // la mano è veloce: conta tutto il tratto percorso, più un soffio in avanti se la fotocamera l'ha persa
    const[cx,cy]=RA.sullo(),s=G3.sca,Rp=Math.max(G3.L||0,(G3.R||1)*.4)*s*k,Hp=(G3.H||1)*s*k,av=nuova?45:130,x1=Math.min(a[1],z[1]+vx*av),x2=Math.max(a[1],z[1]+vx*av),y=(a[2]+z[2])/2,mg=(m.ms||90)*.5;
    if(x2<cx-Rp*.55||x1>cx+Rp*.55||Math.abs(y-cy)>Hp+mg||RA.sottoUi([z[1],z[2]]))continue;
    const f=clamp((Math.abs(vx)*1000/(m.sm||m.ms||90)-SCH.soglia)/(SCH.max-SCH.soglia),0,1),R=G3.R||1;
    RA.schF=ora+550;RA.schT=ora;RA.schD=dir;for(const q of Object.values(RA.mani)){q.car=null;q.pr=null;q.pt=ora}m.vc=[];for(const q in RA.res)RA.res[q]=0;if(U.gira)giraDaSolo(false);
    RA.impugna(new THREE.Vector3());lancia(dir*(1.7+2.3*f),0,1150);RA.osc.v+=-dir*(.0011+.0012*f);posV().y=Math.max(G3.pos.y,suolo())+R*.004;RA.vel={x:dir*R*(.0002+.0003*f),y:R*(.0012+.0013*f)};RA.vola=true;RA.tv=ora;
    suono('schiaffo');MAG.scoppio(centroV().add(new THREE.Vector3(-dir*(G3.L||R)*s*.8,0,R*.3)),Math.round(24+40*f),.9);RA.passo_('tocca');return true}
  return false};
