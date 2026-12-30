// RMO Atelier: capi in 3D su manichino. Stessi parametri dei disegni tecnici, quindi misure e scheda coincidono.
const YY=y=>(400-y)/100;
// corpo del manichino: [y, mezza larghezza, mezza profondità, spostamento z]
const CORPO_D=[[100,.155,.165,-.02],[132,.165,.17,-.02],[146,.3,.19,-.02],[158,.62,.215,-.01],[172,.68,.25,0],[200,.6,.3,.02],[222,.555,.325,.035],[250,.5,.29,.01],[288,.415,.245,-.01],[320,.5,.285,-.02],[372,.635,.34,-.04],[405,.62,.33,-.04],[420,.52,.2,-.03]];
const sez=(T,y)=>{let i=0;while(i<T.length-2&&T[i+1][0]<y)i++;const a=T[i],b=T[i+1],p=T[i-1]||a,n=T[i+2]||b,d=b[0]-a[0],k=clamp((y-a[0])/d,0,1),k2=k*k,k3=k2*k;return a.map((x,j)=>{const m0=(b[j]-p[j])/((b[0]-p[0])||1)*d,m1=(n[j]-a[j])/((n[0]-a[0])||1)*d;return(2*k3-3*k2+1)*x+(k3-2*k2+k)*m0+(-2*k3+3*k2)*b[j]+(k3-k2)*m1})};
const bra=s=>[[s*(.66+.075*kC),YY(166),0],[s*(.86+.075*kC),YY(232),-.02],[s*(.97+.07*kC),YY(300),0],[s*(1.06+.06*kC),YY(362),.07],[s*(1.12+.05*kC),YY(412),.13]];
const CORPO_U=[[100,.17,.18,-.02],[132,.19,.19,-.02],[146,.35,.21,-.02],[158,.69,.24,-.01],[172,.76,.28,0],[200,.68,.32,.02],[222,.62,.325,.02],[250,.575,.305,.01],[288,.515,.28,-.005],[320,.525,.285,-.02],[372,.585,.32,-.035],[405,.575,.31,-.035],[420,.48,.19,-.03]];
let CORPO=CORPO_D,kC=0;const usaCorpo=k=>{kC=k;CORPO=k?CORPO_D.map((r,i)=>r.map((x,j)=>mix(x,CORPO_U[i][j],k))):CORPO_D};
const manCache={};
function manichino3(){
  if(manCache[kC])return manCache[kC].clone(true);
  const m=new THREE.MeshPhysicalMaterial({color:lin('#cdbfae'),roughness:.55,envMapIntensity:.3,clearcoat:.15,side:0}),o=metallo('#c9a24f'),g=new THREE.Group();
  g.add(mesh(griglia((u,v)=>{const[y,a,b,z]=sez(CORPO,mix(100,420,v)),[X,Z]=se(u*T2,a,b*(1+.1*(1-kC)*Math.exp(-(((y-224)/17)**2))*Math.max(0,Math.cos(u*T2))*(.4+Math.abs(Math.sin(u*T2)))),.92);return[X,YY(y),Z+z]},64,80,{giro:1}),m,'_busto'));
  const te=sfera(.5,m,0,YY(66),.0,[.66,.9,.8]),cl=cil(.17,.03,o,0,YY(99.5),-.02);te.name='testa';cl.name='collo';g.add(te,cl);
  for(const s of[-1,1]){const c=curva(bra(s));g.add(mesh(griglia((u,v)=>{const p=c.getPointAt(v),r=(v<.06?.7+.3*v/.06:1)*mix(.155+.02*kC,.075+.012*kC,S(v))*(1+.12*Math.exp(-((v-.62)**2)*60)),A=u*T2;return[p.x+r*Math.sin(A),p.y+.0*r,p.z+r*Math.cos(A)]},28,50,{giro:1}),m,'_braccio'),(()=>{const q=sfera(.17+.012*kC,m,s*(.655+.075*kC),YY(168),0,[.95,1.0,1.05]);q.name='spalla';return q})());
    {const q=sfera(.1,m,s*(1.15+.05*kC),YY(432),.15,[.55,1.75,.95]);q.name='mano';g.add(q)}
    g.add(mesh(griglia((u,v)=>{const y=mix(395,752,v),k=v,r=k<.45?mix(.325,.175,S(k/.45)):k<.62?mix(.175,.185,S((k-.45)/.17)):mix(.185,.095,S((k-.62)/.38)),A=u*T2,x=mix(.31,.25,k);return[s*x+r*Math.sin(A)*.96,YY(y),r*1.04*Math.cos(A)-.03-.07*S((k-.4)/.5)]},32,60,{giro:1}),m,'_gamba'));
    const pi=mesh(griglia((u,v)=>{const z=-.18+v*.62,w=mix(.085,.13,S(v*1.4))*(v>.88?Math.sqrt(1-((v-.88)/.12)**2):1),h=mix(.16,.05,S(v)),A=u*T2;return[s*(.25+v*.05)+w*Math.sin(A),YY(758)+h*Math.cos(A)*.5+.01,z]},24,24,{giro:1}),m);pi.name='piede';g.add(pi)}
  const base=cil(.92,.05,tinta('#15110e',.5,{envMapIntensity:.12}),0,YY(778),0);const an_=mesh((()=>{const t=new THREE.TorusGeometry(.92,.012,8,96);t.rotateX(Math.PI/2);t.translate(0,YY(775.5),0);return t})(),o);base.name=an_.name='base';g.add(base,an_);
  return(manCache[kC]=g).clone(true);
}
function grafica(g,sp,lato,f){        // stampe e ricami: la tela 600x800 del disegno viene proiettata sul capo
  const t=G3.stampe&&G3.stampe[lato];if(!t||!(sp.items||[]).some(i=>(i.lato||'fronte')===lato))return;
  const q=griglia(f,90,120),P=q.attributes.position,U=q.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,(300+P.getX(i)*100*(lato==='retro'?-1:1))/600,1-(400-P.getY(i)*100)/800);
  const m=new THREE.MeshPhysicalMaterial({map:t,transparent:true,roughness:.6,envMapIntensity:.25,side:2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});const o=new THREE.Mesh(q,m);o.receiveShadow=true;o.renderOrder=1;o.userData.tieni=1;g.add(o)}
let STR=0;                             // strato: i capi sopra gli altri stanno un poco più fuori
// superficie del busto/gonna: per ogni angolo una colonna dal bordo superiore all'orlo
function capo3(sp,man=true){
  const g=new THREE.Group(),FG=figura(sp),p={...BASE_CAPO,...sp.p,FG,...(sp.base==='libera'?{manica:'no',collo:'no'}:{})},fz=k=>{const f={...sp.z[k]};if(!FIN[f.f])f.f=finDi(f)==='tela'&&k!=='dettagli'?'tela':finDi(f);return stoffa(f)},A=fz('corpo'),B=fz('maniche'),C=fz('dettagli'),Me=metallo('#d9a93b');
  const gon=sp.base==='gonna',tuta=sp.base==='tuta',lib=sp.base==='libera',e=p.ampio*34,fl=tuta||lib?0:p.svasa*170,wy=gon?330-p.alta*44:290;
  const morb={raso:1.25,lana:.6,camoscio:.5,velluto:.8,denim:.45,liscia:.45,vernice:.4,cocco:.3,martellata:.4}[finDi(sp.z.corpo)]||.8;
  if(sp.base==='pantaloni'||tuta)gambe3(g,sp,p,A,C,tuta?288:330-p.alta*44,tuta,morb);
  if(sp.base==='pantaloni')return g;
  const sh=p.spalle*26-6+FG.s,Sx=74+sh,hem=lib?Math.max(...sp.pt.map(q=>q[1])):tuta?302:gon?350+p.lung*410:250+p.lung*500;
  const ww=gon?mix(FG.v+15,FG.v+2,p.alta)+e*.15:mix(FG.t+e,FG.v+e*.25,tuta?.8:p.vita),G=y=>Math.pow(clamp((y-wy)/(750-wy),0,1.2),gon?.72:.8);
  const W=lib?y=>{const L=sp.pt;let i=0;while(i<L.length-2&&L[i+1][1]<y)i++;const a=L[i],b=L[i+1];return mix(a[0],b[0],S(clamp((y-a[1])/Math.max(1,b[1]-a[1]),0,1)))}:y=>y<=212?FG.t+e:y<=wy?mix(FG.t+e,ww,S((y-212)/(wy-212))):(y<=370?mix(ww,FG.f+e,gon?Math.sin(clamp((y-wy)/(370-wy),0,1)*Math.PI/2):S((y-wy)/(370-wy))):FG.f+e)+fl*G(y);
  const spa=!gon&&!['cuore','spalline'].includes(p.scollo),mono=p.scollo==='mono'&&!gon,nw=p.scollo==='alto'?20:p.scollo==='barca'?58:20+p.aperto*34,ny=141+(nw-20)/(54+sh)*17,ay=206+e*.5;
  const senza=p.manica==='no',cap=Sx-(senza?7:0);
  // mezzi assi alla quota y (in unità 3D)
  const assi=y=>{let a,b,z;const c=sez(CORPO,clamp(y,100,376));
    if(!gon&&!lib&&y<ay){a=(y>160?mix(cap,W(ay),S((y-160)/(ay-160))):mix(nw,cap,Math.pow(clamp((y-ny)/(160-ny),0,1),.75)))/100}else a=W(y)/100;
    const af=y>372?fl*G(y)/100:0,agio=Math.max(.02,a-c[1]);const b0=c[2]+Math.min(.16,agio*.45)+(y>300?Math.min(agio*.45,.2)*S((y-300)/80):0)+.022;b=mix(b0,Math.max(b0,c[2]+agio*.88),S((y-330)/130));z=c[3]*(1-S((y-400)/150));return[Math.max(a,c[1]*(y>170&&!lib?1:.2)+.014),b,z]};
  const np=Math.round(6+fl/14),npl=p.pieghe>.03?Math.round(14+p.pieghe*34):0;
  const orlo=c=>{const s=Math.sin(c),f=Math.cos(c);let h=hem;if(p.orlo==='asim')h+=s*(26+p.lung*50);if(p.orlo==='stondato')h-=Math.abs(s)**3*26-8;if(p.orlo==='punta')h+=Math.max(0,f)*42*(1-Math.abs(s));return h};
  const su=(c,y,o=0)=>{o+=STR;let[a,b,z]=assi(y);const s=Math.sin(c),f=Math.cos(c);let q=0;
    if(y>wy&&!lib){const t=(y-wy)/Math.max(40,hem-wy);if(npl){const w=(c*npl/T2)%1;q+=(w<.5?w*2:2-w*2)*.075*Math.min(1,t*3+.15)-.03}else if(fl>8)q+=Math.sin(c*np+Math.sin(c*2+1)*.8)*.085*Math.pow(clamp(t,0,1),1.15)*Math.min(1,fl/60)*morb+Math.sin(c*np*1.7+2)*.025*t*morb*Math.min(1,fl/60)}
    if(y>150&&y<420){const rg=Math.exp(-(((y-wy)/26)**2))*Math.abs(s)**1.5,e2=clamp((e+8)/30,.25,1.2);q+=(.009*Math.sin(y*.16+c*4.3+Math.sin(c*2.7)*1.6)*rg+.011*Math.sin(y*.035+c*8+Math.sin(y*.02)*2)*e2*S((y-190)/70)+.006*Math.sin(y*.07-c*5+2)*Math.abs(s))*morb}
    if(p.balze>.05&&y>wy){const N=Math.round(1+p.balze*5),k=(y-wy)/Math.max(1,hem-wy)*(N+1);const w=k%1;if(k>1)q+=.0+.07*w+.02*Math.sin(c*26+Math.floor(k)*2)*w}
    // seno e incavo
    if(y>195&&y<252&&!lib)b+=.035*(1-kC)*Math.exp(-(((y-222)/16)**2))*(f>0?1:0);
    const ex=y<175?.86:.94;return[(a+q+o)*spw(s,ex),YY(y),(b+q*.9+o)*spw(f,ex)+z]};
  // bordo superiore per angolo
  const RE_=c=>Math.cos(c)<0,by=p.scollo==='v'?ny+26+p.prof*140:p.scollo==='quadro'?ny+18+p.prof*80:p.scollo==='alto'?ny+3:p.scollo==='barca'?ny+9:ny+10+p.prof*90;
  const cima=c=>{const s=Math.abs(Math.sin(c)),sg=Math.sin(c),fr=Math.cos(c)>0;if(gon)return wy;if(lib)return sp.pt[0][1];
    if(!spa){const x=s*.6;return fr?ay-4-26*Math.exp(-(((x-.3)/.17)**2))+(p.scollo==='cuore'?0:-10*Math.exp(-((x/.16)**2))):ay-2}
    let F=by;if(!fr)F=ny+5;const f=y=>{const k=(y-ny)/(F-ny);return fr&&p.scollo==='v'?1-k:fr&&p.scollo==='quadro'?Math.pow(Math.max(0,1-k**9),1/9):Math.sqrt(Math.max(0,1-k*k))};let a=ny,b=F;for(let i=0;i<22;i++){const m=(a+b)/2;if(nw/100*f(m)>assi(m)[0]*Math.pow(s,m<175?.86:.94))a=m;else b=m}
    let y=(a+b)/2;if(mono){const t=S((sg*.9+.45)/1.1);y=mix(y,ay-6,fr?t:t)}return y};
  const NU=npl||fl>60?320:200,sp_=p.spacco>.03&&!tuta?Math.max(0,Math.min(p.spacco*230,hem-wy-60)):0,cs=.42;
  const cu=!gon&&!lib&&fl>8&&hem>wy+40,ini=cu?()=>wy-.5:cima;     // punto vita cucito: corpetto e gonna separati
  if(cu)g.add(mesh(griglia((u,v)=>{const c=u*T2;return su(c,mix(cima(c),wy+.5,v))},NU,60,{giro:1}),A,'corpo'));
  if(sp_)g.add(mesh(griglia((u,v)=>{const Y=mix(ini(0),orlo(cs),v),w=Y>hem-sp_?.36*Math.pow((Y-hem+sp_)/sp_,1.1):0,c=cs+w+u*(T2-2*w);return su(c,mix(ini(c),orlo(c),v))},NU,130),A,'corpo'));
  else g.add(mesh(griglia((u,v)=>{const c=u*T2;return su(c,mix(ini(c),orlo(c),v))},NU,130,{giro:1}),A,'corpo'));
  const banda=(y0,y1,o,m,z,n=8)=>g.add(mesh(griglia((u,v)=>{const c=u*T2,k=1-Math.pow(Math.abs(v*2-1),6);return su(c,mix(y0(c),y1(c),v),o*k+.003)},NU,n,{giro:1}),m,z));
  if(!sp_){const bo=p.bordo>.03&&!tuta?8+p.bordo*28:0;if(bo)banda(c=>orlo(c)-bo,c=>orlo(c)+1,.016,C,'dettagli');else if(!tuta)banda(c=>orlo(c)-5,c=>orlo(c)+.6,.008,A,'corpo',4)}
  if(!gon&&p.collo==='no'||gon===false&&p.collo==='fiocco'){const m=p.bordo>.03?C:A,L=[];for(let i=0;i<120;i++){const c=i/120*T2;L.push(su(c,cima(c)+.6,.002))}g.add(tubo(L,p.bordo>.03?.022+p.bordo*.02:.011,m,p.bordo>.03?'dettagli':'corpo',360,1))}
  if(gon)banda(c=>wy-1,c=>wy+15,.018,p.cintura==='no'?A:C,p.cintura==='no'?'corpo':'dettagli');
  // punto sulla superficie davanti, data x e y del disegno
  const zd=(x,y)=>{const[a]=assi(y),s=clamp(x/100/a,-.985,.985),c=Math.asin(spw(s,1/(y<175?.86:.94)));return su(c,y)};
  const pezza=(x0,x1,y0,y1,o,m,z,nu=20,nv=24)=>g.add(mesh(griglia((u,v)=>{const y=mix(y0,y1,v),a=typeof x0==='function'?x0(y,v):x0,b=typeof x1==='function'?x1(y,v):x1,x=mix(a,b,u),q=zd(x,y),k=Math.pow(Math.max(0,1-Math.pow(Math.abs(u*2-1),10))*(1-Math.pow(Math.abs(v*2-1),14)),.5);q[2]+=.004+o*k;return q},nu,nv),m,z));
  const bot=(x,y,r=.042)=>{const q=zd(x,y),b=cil(r,.022,C,q[0],q[1],q[2]+.024,'z',r,24);b.userData.z='dettagli';const an=mesh(new THREE.TorusGeometry(r*.82,.007,8,24),C,'dettagli');an.position.set(q[0],q[1],q[2]+.036);g.add(b,an);for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])g.add(cil(.006,.004,tinta('#000'),q[0]+i*.011,q[1]+j*.011,q[2]+.037,'z',.006,8))};
  const y0=gon?wy+20:by,z1=(tuta?300:hem)-8;
  if(['bottoni','doppio','zip'].includes(p.chiusura)&&z1-y0>20){const lato=p.chiusura==='doppio'?26:9;
    if(p.chiusura!=='zip')pezza(-lato*.6,lato,y0+(p.scollo==='v'?6:2),z1+7,.014,A,'corpo',14,60);
    if(p.chiusura==='bottoni')for(let y=y0+14;y<z1;y+=30)bot(1.5,y);if(p.chiusura==='doppio')for(let y=y0+20,k=0;y<z1&&k<4;y+=38,k++){bot(-14,y,.055);bot(15,y,.055)}
    if(p.chiusura==='zip'){pezza(-5,5,y0+2,z1+6,.006,C,'dettagli',8,50);const n=Math.round((z1-y0)/2.6),im=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.012,.02),metallo('#d5d9e0'),n),o=new THREE.Object3D();for(let i=0;i<n;i++){const q=zd(0,y0+3+i*2.6);o.position.set(q[0],q[1],q[2]+.022);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;g.add(im);const q=zd(0,y0+10),t=lamina(rett(.06,.17,.02),.015,metallo('#d5d9e0'),0,.006);t.position.set(0,q[1]-.05,q[2]+.04);g.add(t)}}
  if(p.chiusura==='lacci')for(let y=y0+8;y<Math.min(z1,y0+125);y+=17)for(const s of[-1,1]){const a=zd(-11*s,y),b=zd(11*s,y+13),m=zd(0,y+6.5);g.add(tubo([[a[0],a[1],a[2]+.02],[m[0],m[1],m[2]+.035],[b[0],b[1],b[2]+.02]],.014,C,'dettagli',12),cil(.022,.02,Me,a[0],a[1],a[2]+.01,'z',.022,16))}
  if(!gon&&!tuta){const ty=clamp(hem-74,300,345);
    if(p.tasche==='petto'){pezza(20,50,214,250,.016,A,'corpo');pezza(19,51,212,219,.02,A,'corpo',14,6)}
    if(p.tasche==='toppa')for(const s of[-1,1]){const a=s>0?18:-56;pezza(a,a+38,ty,ty+46,.02,A,'corpo');pezza(a-1,a+39,ty-3,ty+8,.027,C,'dettagli',14,6)}
    if(p.tasche==='filetto')for(const s of[-1,1])pezza(s>0?20:-54,s>0?54:-20,ty+2,ty+12,.022,C,'dettagli',14,6);
    if(p.tasche==='canguro')pezza((y,v)=>-(v<.5?mix(26,46,v*2):46),(y,v)=>(v<.5?mix(26,46,v*2):46),ty-26,ty+34,.035,A,'corpo',34,24)}
  if(p.cintura!=='no'&&(tuta||gon||hem>306)){const a=gon?wy+1:281,b=gon?wy+15:300;if(!gon)banda(()=>a,()=>b,.03,C,'dettagli');const q=zd(0,(a+b)/2);
    if(p.cintura==='fibbia'){const f=lamina((()=>{const r=rett(.3,.28,.05);r.holes.push(rett(.19,.17,.03));return r})(),.03,Me,0,.016,4);f.position.set(0,q[1],q[2]+.035);g.add(f,cil(.014,.24,Me,.0,q[1],q[2]+.065,'x'))}
    else{for(const[s,l]of[[-1,.62],[1,.78]])g.add(mesh(griglia((u,v)=>{const x=(u*2-1)*.075*(1+v*.3);return[s*(.04+v*.13)+x,q[1]-.03-v*l,q[2]+.055+.03*Math.sin(v*5+s)+.012*Math.cos(x*40)-.0+Math.max(0,su(0,Math.min(hem,300+v*l*100))[2]-q[2])]},14,30),C,'dettagli'));g.add(sfera(.085,C,0,q[1],q[2]+.055,[1.15,.95,.6]))}}
  // maniche
  if(spa&&!senza)for(const s of mono?[-1]:[-1,1]){const c=curva([[s*(Sx-18)/100,YY(170),0],...bra(s).slice(1)]),L=.17+p.manL*.79,ty=p.manica,R=t=>{const k=t/L,b=mix(.215+e*.0028,.105,S(t*1.05));return ty==='aderente'?mix(.2,.085,S(t*1.1))+.012:ty==='campana'?b+.02+Math.pow(k,1.8)*(.12+L*.3):ty==='sbuffo'?mix(.17,.115,k)+(.16+L*.07)*Math.pow(Math.sin(Math.min(1,k*1.0)*Math.PI),.8):ty==='kimono'?.235+.1*k+e*.002:b+.035+e*.0016*k};
    const F=(u,v,o=0)=>{const t=v*L,q=c.getPointAt(t),d=c.getTangentAt(t),C_=u*T2,kv=clamp(t/.13,0,1),r0=R(t)*(ty==='sbuffo'?.7+.3*Math.sqrt(kv):.74+.26*Math.sin(kv*Math.PI/2)),pu=ty==='sbuffo'?.022*Math.sin(C_*13)*Math.pow(Math.abs(v*2-1),2):ty==='campana'?.05*Math.sin(C_*6)*v*v*L:0,go=Math.exp(-(((t-.52)/.09)**2)),r=r0+pu+o+STR+(.013*Math.sin(t*62+Math.cos(C_)*2.2)*go+.008*Math.sin(t*26+C_*2+s))*morb*(ty==='aderente'?.5:1),nx=new THREE.Vector3(d.y,-d.x,0).normalize(),x=nx.multiplyScalar(-r*Math.sin(C_));return[q.x+x.x,q.y+x.y,q.z+r*Math.cos(C_)*(v<.12?1.02:1)]};
    g.add(mesh(griglia((u,v)=>F(u,v),72,80,{giro:1}),B,'maniche'));const po=ty==='sbuffo'||p.bordo>.03?.05+p.bordo*.05:0;if(po)g.add(mesh(griglia((u,v)=>F(u,1-po/L+v*po/L,.016*(1-Math.pow(Math.abs(v*2-1),6))+.004),72,8,{giro:1}),C,'dettagli'));else g.add(tubo([...Array(40)].map((_,i)=>F(i/40,.997)),.01,B,'maniche',100,1))}
  if(p.scollo==='spalline'&&!gon)for(const s of[-1,1]){const a=zd(s*33,cima(Math.asin(.52))+2),z=su(Math.PI-s*.5,ay+2);g.add(nastro([a,[s*.35,YY(158),.2],[s*.36,YY(147.5),.0],[s*.34,YY(158),-.2],z].map(q=>[q[0],q[1]+.012,q[2]]),.055,.014,A,'corpo',{n:50}))}
  // colletti
  if(spa&&!mono&&!lib){const co=(k,o,h)=>{const c=k*T2;return c},K=p.collo,bn=nw/100;
    const fascia=(h,o,m,z,f=0,giu=0)=>g.add(mesh(griglia((u,v)=>{const c=mix(f,T2-f,u),y=cima(c),q=su(c,y),t=v,k=mix(1,.2/Math.max(.2,bn),t*.0);return[q[0]*(1-t*.1)*(1+o),q[1]+t*h,(q[2]+.02)*(1-t*.08)*(1+o)-.02]},120,14,{giro:!f}),m,z));
    if(p.scollo==='alto')g.add(mesh(griglia((u,v)=>{const c=u*T2,k=v<.5?v*2:2-v*2,o=v<.5?0:.022,y=mix(ny+4,112,Math.min(1,k*1.0)),q=sez(CORPO,y),r=.028+o+.006*Math.sin(y*.9);return[(Math.max(q[1]*(y>140?.72:1),.165)+r)*Math.sin(c),YY(y),(q[2]+r)*Math.cos(c)-.02]},90,40,{giro:1}),A,'corpo'));
    if(K==='coreana')fascia(.15,.02,C,'dettagli',.09);
    if(K==='camicia'){fascia(.13,.015,C,'dettagli',.12);g.add(mesh(griglia((u,v)=>{const c=mix(.13,T2-.13,u),q=su(c,cima(c)),f=Math.min(c,T2-c),pt=Math.exp(-f*2.6),l=.17+.2*pt,k=v,s=Math.sin(c)>=0?1:-1,ou=.02+.115*Math.sin(k*Math.PI*.62);return[q[0]*(.93+ou*.9)+s*pt*.1*k,q[1]+.14-k*l-(.03)*k*k,(q[2]+.02)*(.94)+ou*(Math.cos(c)>0?.62:-.5)+(Math.cos(c)>0?.03*k:0)]},140,18),C,'dettagli'))}
    if(K==='revers'){g.add(mesh(griglia((u,v)=>{const c=mix(.75,T2-.75,u),q=su(c,cima(c)),k=v,ou=.02+.14*Math.sin(k*Math.PI*.6);return[q[0]*(.95+ou*.95),q[1]+.12-k*.27,(q[2]+.02)*.95+ou*(Math.cos(c)>0?.45:-.55)]},120,16),C,'dettagli'));
      for(const s of[-1,1]){const x0=y=>nw*(by-y)/(by-ny),yN=ny+(by-ny)*.27,xo=(y,v)=>{const t=(y-ny)/(by-ny);return y<yN?mix(nw+10,nw+27,(y-ny)/(yN-ny)):mix(nw+24,2,Math.pow((y-yN)/(by-yN),.88))+7*Math.sin((y-yN)/(by-yN)*Math.PI)};
        g.add(mesh(griglia((u,v)=>{const y=mix(ny+2,by+2,v),a=Math.max(0,x0(y))-1.5,b=Math.max(a+1,xo(y,v)),q=zd(s*mix(a,b,u),y);q[2]+=.012+.045*Math.sin(Math.min(1,u*1.25)*Math.PI*.62);return q},24,60),C,'dettagli'));}}
    if(K==='cappuccio'){g.add(mesh(griglia((u,v)=>{const c=u*T2,f=Math.cos(c),q=su(c,cima(c)+(f>0?6:0)),B_=-v*T2,r=f>0?mix(.1,.13,f*.5):.2+.1*-f,k=1+.09*Math.sin(c*4+B_*2),X=Math.sin(c),Z=Math.cos(c);return[q[0]*1.02+r*k*Math.cos(B_)*X*.8,q[1]+.05-(f<0?-f*.16:0)+r*k*Math.sin(B_)*(f<0?1.5:.95),q[2]*1.02+r*k*Math.cos(B_)*Z*.8]},120,30,{giro:1}),C,'dettagli'));for(const s of[-1,1]){const q=zd(s*11,by+12),b=zd(s*13,by+72);g.add(tubo([[q[0],q[1],q[2]+.1],[s*.12,(q[1]+b[1])/2,b[2]+.06],[b[0],b[1],b[2]+.035]],.016,tinta('#efeae0',.8),0,30),cil(.021,.1,Me,b[0],b[1]-.03,b[2]+.035))}}
    if(K==='volant')g.add(mesh(griglia((u,v)=>{const c=u*T2,q=su(c,cima(c)),w=Math.sin(c*15)*.05*v,X=Math.sin(c),Z=Math.cos(c),o=.02+.13*Math.sin(v*1.4)+w;return[q[0]+X*o*.9,q[1]+.03-v*.24-(Math.cos(c)>0?v*.05:0),q[2]+Z*o*.8+(Z>0?.02*v:0)]},300,16,{giro:1}),C,'dettagli'));
    if(K==='fiocco'){const q=zd(0,by+4);for(const s of[-1,1]){g.add(mesh(griglia((u,v)=>{const A_=u*T2,x=v,H=mix(.05,.17,S(Math.pow(x,.8))),[y,z]=se(A_,H,.04+.07*Math.sin(Math.min(1,x*1.1)*Math.PI),.85);return[s*x*.4,q[1]+y+.05*x*x,q[2]+.08+z*(x>.95?.4:1)]},40,30,{giro:1}),C,'dettagli'));g.add(mesh(griglia((u,v)=>{const x=(u*2-1)*.075*(1+v*.6),y=by+4+v*78,w=zd(clamp(s*(4+v*9)+x*100,-60,60),Math.min(y,hem-4));return[s*(.04+v*.09)+x,YY(y),w[2]+.045+.02*Math.sin(v*6+s)]},14,34),C,'dettagli'))}g.add(sfera(.075,C,0,q[1],q[2]+.09,[1,1.1,.8]))}}
  // grafica applicata davanti e dietro
  grafica(g,sp,'fronte',(u,v)=>{const c=(u-.5)*Math.PI*.98;return su(c,mix(cima(c)+1,orlo(c)-1,v),.012)});grafica(g,sp,'retro',(u,v)=>{const c=Math.PI+(u-.5)*Math.PI*.98;return su(c,mix(cima(c)+1,orlo(c)-1,v),.012)});
  return g;
}
function gambe3(g,sp,p,A,C,wy,tuta,morb){
  const FG=p.FG,e=p.ampio*22,hy=446+(tuta?p.gambaL:p.lung)*312,ww=mix(FG.v+15,FG.v+2,clamp((330-wy)/44,0,1)),hw=(13+p.gamba*52)/100;
  const an=y=>{const c=sez(CORPO,Math.min(y,376)),t=clamp((y-wy)/(378-wy),0,1),a=mix(ww,FG.f+1+e,S(Math.pow(t,.8)))/100;return[Math.max(a,c[1]+.018)+STR,c[2]+.035+e*.0016+STR,c[3]]};
  g.add(mesh(griglia((u,v)=>{const y=mix(wy,434,v),c=u*T2,[a,b,z]=an(Math.min(y,400)),k=y>388?1-S((y-388)/46)*.25:1,kb=y>388?1-S((y-388)/46)*.9:1;return[a*k*spw(Math.sin(c),.92),YY(y),b*kb*spw(Math.cos(c),.92)+z]},120,60,{giro:1}),A,'corpo'));
  for(const s of[-1,1]){const F=(u,v,o=0)=>{const y=mix(392,hy,v),c=u*T2,k=clamp((y-392)/(752-392),0,1),kb=clamp((y-392)/30,0,1),[a,b,z]=an(392),r0=.335+e*.0028,sn=k<.45?mix(.34,.2,S(k/.45)):mix(.2,.125,S((k-.45)/.55)),lar=mix(sn,Math.max(sn,hw+.02),S(Math.min(1,k*2.1)))+.022,rx=mix(r0,lar,S(Math.min(1,(y-392)/120))),rz=mix(b,Math.max(lar*.98,sn+.03),S(Math.min(1,(y-392)/150))),x=mix(.335+e*.0012,.265+Math.max(0,hw-.22)*.75,S(k*1.6)),pc=p.piega>.05?.045*p.piega*Math.pow(Math.abs(Math.cos(c)),14):0;
      const gi=Math.exp(-(((y-572)/30)**2)),ff=Math.exp(-((hy-y)/26)),q=(.011*Math.sin(y*.15+c*3+Math.sin(c*2+s)*1.7)*gi*(1-p.gamba)+.009*Math.sin(y*.2+c*2+Math.sin(c*3)*1.5)*ff*(hy>690?1:.2)*(1-p.gamba*.7)+.007*Math.sin(y*.07+c*3+s))*morb+(hw>.4?.03*Math.sin(c*5+s)*k*morb:0);
      o+=STR;return[s*x+(rx+q+o)*Math.sin(c),YY(y),(rz+q+o+pc)*Math.cos(c)+mix(z,-.03-.07*S((k-.4)/.5),S(k*2))]};
    g.add(mesh(griglia((u,v)=>F(u,v),84,120,{giro:1}),A,'corpo'));const c=p.bordo>.03?.02+p.bordo*.085:0,h=hy-392;
    if(c)g.add(mesh(griglia((u,v)=>F(u,1-c*360/h+v*c*360/h,.02*(1-Math.pow(Math.abs(v*2-1),8))+.004),84,10,{giro:1}),C,'dettagli'));else g.add(tubo([...Array(48)].map((_,i)=>F(i/48,.998)),.011,A,'corpo',120,1));
    const fz=(x,y)=>{const[a,b,z]=an(y),q=clamp(x/100/a,-.98,.98);return[x/100,YY(y),b*Math.pow(1-Math.pow(Math.abs(q),2/.92),.46)+z]};
    if(p.tasche==='filetto'&&!tuta){const L=[[ww-14,wy+15],[ww-9,wy+36],[ww+2,wy+58]].map(([x,y])=>{const q=fz(s*x,y);q[2]+=.012;return q});g.add(tubo(L,.011,A,'corpo',30),cuciture(L.map(q=>[q[0]-s*.035,q[1],q[2]+.012])));for(const k of[-1]){g.add(mesh(griglia((u,v)=>{const x=s*34+(u*2-1)*17,y=wy+56+v*(38+9*(1-Math.abs(u*2-1))),q=fz(x,Math.min(y,398));return[q[0],YY(y),-(q[2]-an(392)[2])+an(392)[2]-.014]},16,16),A,'corpo'))}}
    if(p.tasche==='toppa'&&hy>560)for(const[y0,y1,m,o,z]of[[482,532,A,.045,'corpo'],[476,492,C,.06,'dettagli']])g.add(mesh(griglia((u,v)=>{const c=s*Math.PI/2+(u*2-1)*.75,y=mix(y0,y1,v),e=Math.pow((1-Math.pow(Math.abs(u*2-1),10))*(1-Math.pow(Math.abs(v*2-1),10)),.5);return F(((c/T2)%1+1)%1,(y-392)/(hy-392),o*e+.004)},24,20),m,z))}
  if(!tuta){const z=y=>{const[,b,q]=an(y);return b+q};const fl=[[0,wy+16],[0,wy+80]].map(([x,y])=>[x,YY(y),z(y)+.004]);g.add(tubo(fl,.006,A,'corpo',10),cuciture([[.085,YY(wy+16),z(wy+16)+.006],[.085,YY(wy+58),z(wy+58)+.006],[.05,YY(wy+72),z(wy+72)+.006],[0,YY(wy+80),z(wy+80)+.008]]));
    const ci=p.cintura!=='no',m=ci?C:A;g.add(mesh(griglia((u,v)=>{const y=wy-1+v*16,c=u*T2,[a,b,q]=an(y),o=.02*(1-Math.pow(Math.abs(v*2-1),6))+.004;return[(a+o)*spw(Math.sin(c),.92),YY(y),(b+o)*spw(Math.cos(c),.92)+q]},120,8,{giro:1}),m,ci?'dettagli':'corpo'));const q=z(wy+7);
    if(p.cintura==='fibbia'){const f=lamina((()=>{const r=rett(.27,.24,.04);r.holes.push(rett(.17,.14,.02));return r})(),.03,metallo('#d9a93b'),0,.014,4);f.position.set(0,YY(wy+7),q+.02);g.add(f)}else if(p.cintura==='tessuto')g.add(sfera(.08,C,0,YY(wy+7),q+.04,[1.2,.9,.6]),mesh(griglia((u,v)=>[(u*2-1)*.06+.05+v*.08,YY(wy+9)-v*.5,q+.05+.02*Math.sin(v*5)],10,24),C,'dettagli'));else{const b=cil(.045,.025,metallo('#d9a93b'),0,YY(wy+7),q+.02,'z');g.add(b)}
    for(const c of[.5,-.5,1.6,-1.6,2.6,-2.6]){const[a,b,k]=an(wy+6);if(ci){const o=mesh(new THREE.BoxGeometry(.045,.2,.02),A,'corpo');o.position.set((a+.03)*spw(Math.sin(c),.92),YY(wy+7),(b+.03)*spw(Math.cos(c),.92)+k);o.rotation.y=c;g.add(o)}}}
}
function vesti(m,L){                   // nasconde le parti del manichino coperte dai capi, così il tessuto non viene bucato
  let br=0,ga=0,sp_=false,vi=0;for(const s of L){const p={...BASE_CAPO,...s.p};if(['pantaloni','tuta'].includes(s.base))vi=s.base==='tuta'?300:330-p.alta*44;if(['sopra','tuta'].includes(s.base)&&p.manica!=='no'&&!['cuore','spalline','mono'].includes(p.scollo)){sp_=true;br=Math.max(br,.17+p.manL*.79)}
    if(!(p.spacco>.03)){const h={pantaloni:446+p.lung*312,tuta:446+p.gambaL*312,gonna:350+p.lung*410,sopra:250+p.lung*500}[s.base]||Math.max(...(s.pt||[[0,0]]).map(q=>q[1]));ga=Math.max(ga,(h-26-395)/357)}}
  m.traverse(o=>{if(o.name==='spalla')o.visible=!sp_;const z=o.userData.z,f=z==='_braccio'?br-.1:z==='_gamba'?ga:0;if(z==='_busto'&&vi){o.geometry=o.geometry.clone();o.geometry.setDrawRange(0,Math.ceil((vi+14-100)/320*80)*64*6)}if(f>.02){const rg=z==='_braccio'?50:60,cl=z==='_braccio'?28:32;o.geometry=o.geometry.clone();o.geometry.setDrawRange(Math.floor(f*rg)*cl*6,Infinity)}});
}
function creaCapo(sp,man=true){CUCI.sp=sp;CUCI.i=0;CUCI.U=cmU(sp);  // aggiunge il manichino e inquadra il capo
  const g=creaCapo_(sp),q=sp.p||{};g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g);
  if(man&&sp.man!==false){const m=manichino3();m.userData.uomo=1;vesti(m,[sp]);g.add(m);b.min.y-=.35;b.max.y+=.5}g.userData.box=b;return g}
function creaCapo_(sp){if(!STR&&!creaLook.attivo)usaCorpo(kLinea(sp));const man=false;const f=copia(sp);const mc=lin(col(sp.z.corpo.a)).lerp(new THREE.Color('#e8d9bd'),.4).convertLinearToSRGB();filoC='#'+mc.getHexString();const g=capo3(f,man);g.userData.vista=[.04,-.38];return deforma(g,sp)}
