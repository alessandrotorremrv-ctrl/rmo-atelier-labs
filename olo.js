// Interfaccia olografica: mani, prodotto e dati disegnati come proiezioni di luce
const OLO={on:true,c:'150,232,255',o:'255,206,120',t:0};
OLO.col=(m,a)=>`rgba(${m.luce>.5?OLO.o:OLO.c},${a})`;
OLO.scuro=(g,l)=>{g.strokeStyle='rgba(2,14,20,.32)';g.lineWidth=l;g.stroke()};
OLO.linea=(g,P,col,l=1.2,al=.2)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle=col(al);g.lineWidth=l*4.5;g.stroke();g.strokeStyle=col(.95);g.lineWidth=l;g.stroke()};
OLO.arco=(g,r,a,b,col,l,al)=>{g.beginPath();g.arc(0,0,r,a,b);if(al>.5)OLO.scuro(g,l+2.5);g.strokeStyle=col(al);g.lineWidth=l;g.stroke()};
OLO.testo=(g,s,x,y,col,al,px=13,av='left')=>{g.font=`500 ${px}px Jost, sans-serif`;g.textAlign=av;g.textBaseline='middle';const lw=g.measureText(s).width+14,lx=av==='right'?x-lw+7:av==='center'?x-lw/2:x-7;g.fillStyle=`rgba(3,16,22,${.62*Math.min(1,al*1.2)})`;g.fillRect(lx,y-px*.78,lw,px*1.56);g.fillStyle=col(al);g.fillText(s,x,y)};
let oloB={};OLO.alone=(g,x,y,r,a,oro)=>{const k=oro?'o':'c';if(!oloB[k]){const c=oloB[k]=tela(64,64),q=c.getContext('2d'),w=q.createRadialGradient(32,32,0,32,32,32),C=oro?OLO.o:OLO.c;w.addColorStop(0,'rgba(255,255,255,1)');w.addColorStop(.16,`rgba(${C},.85)`);w.addColorStop(.45,`rgba(${C},.25)`);w.addColorStop(1,`rgba(${C},0)`);q.fillStyle=w;q.fillRect(0,0,64,64)}g.globalAlpha=clamp(a,0,1);g.drawImage(oloB[k],x-r,y-r,r*2,r*2);g.globalAlpha=1};
const NOMI_OLO={palmo:'CONTATTO',quattro:'ZOOM',indice:'PUNTATORE',vi:'COLORE',tre:'MATERIALE',elle:'PARTE',corna:'SORPRESA',cornetta:'GIRO',su:'SALVA',giu:'ANNULLA',trepol:'RIPETI',pugno:'PRESA'};
OLO.mano=(g,m,ora,dt)=>{
  const V=m.V,s=m.ms||90,L=m.luce||0,a=m.vis,oro=L>.5,t=ora/1000,col=k=>OLO.col(m,k*a),n=m.pol?.n||[0,0,1],cx=(V[0][0]+V[5][0]+V[17][0]+V[9][0])/4,cy=(V[0][1]+V[5][1]+V[17][1]+V[9][1])/4;m.on=(m.on||0)+dt/420;const en=1-(1-Math.min(1,m.on))**3;
  g.save();g.lineCap=g.lineJoin='round';
  // maglia di luce sul palmo
  const PA=[0,1,5,9,13,17].map(i=>V[i]);g.beginPath();PA.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=col(.055+.07*L);g.fill();g.strokeStyle=col(.35);g.lineWidth=1;g.stroke();g.beginPath();for(const i of[5,9,13,17]){g.moveTo(cx,cy);g.lineTo(...V[i])}g.moveTo(cx,cy);g.lineTo(...V[0]);g.strokeStyle=col(.22);g.stroke();
  // dita: due fili paralleli e segmenti che scorrono verso la punta
  DITA.forEach((d,k)=>{const l=s*[.085,.075,.078,.072,.06][k],F=[[],[]];d.forEach((i,j)=>{const p=V[i],q=V[d[Math.max(0,j-1)]],r=V[d[Math.min(3,j+1)]],vx=r[0]-q[0],vy=r[1]-q[1],z=Math.hypot(vx,vy)||1,w=l*(1-j*.16);F[0].push([p[0]-vy/z*w,p[1]+vx/z*w]);F[1].push([p[0]+vy/z*w,p[1]-vx/z*w])});for(const f of F){g.beginPath();f.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));OLO.scuro(g,5);g.strokeStyle=col(.2);g.lineWidth=4;g.stroke();g.strokeStyle=col(.9);g.lineWidth=1.1;g.stroke()}
    for(let j=0;j<3;j++){const A=V[d[j]],B=V[d[j+1]],f=(t*1.6+k*.13+j/3)%1;g.beginPath();g.moveTo(mix(A[0],B[0],f),mix(A[1],B[1],f));g.lineTo(mix(A[0],B[0],Math.min(1,f+.22)),mix(A[1],B[1],Math.min(1,f+.22)));g.strokeStyle=col(.8*Math.sin(f*Math.PI));g.lineWidth=1.6;g.stroke();
      const r=s*.045;g.save();g.translate(...A);g.rotate(Math.PI/4+t*.4);g.strokeStyle=col(.75);g.lineWidth=1;g.strokeRect(-r/2,-r/2,r,r);g.restore()}
    const p=V[d[3]],r=s*(k<2?.115:.085);g.save();g.translate(...p);g.rotate(t*(k%2?1.3:-1.1)+k);OLO.arco(g,r,0,1.7,col,1.5,.9);OLO.arco(g,r,2.4,3.4,col,1.5,.55);OLO.arco(g,r*1.5,3.6,5.6,col,.8,.5);g.restore();OLO.alone(g,p[0],p[1],s*(k<2?.15:.1),a*(.5+.4*L),oro)});
  // dischi rotanti sul palmo, inclinati come la mano
  const R=s*(.5-.1*L)*en,sch=clamp(Math.abs(n[2]),.28,1),in_=Math.atan2(n[0],n[1]||1e-3);g.save();g.translate(cx,cy);g.rotate(-in_);g.scale(1,sch);g.rotate(in_);
  OLO.arco(g,R,0,6.283,col,.8,.45);g.save();g.rotate(t*.7);for(let i=0;i<3;i++)OLO.arco(g,R*1.13,i*2.094,i*2.094+1.25,col,2.4,.75);g.restore();g.save();g.rotate(-t*1.2);for(let i=0;i<4;i++)OLO.arco(g,R*.74,i*1.571,i*1.571+.8,col,1.4,.7);g.restore();
  g.save();g.rotate(t*.25);g.beginPath();for(let i=0;i<48;i++){const q=i/48*6.283,e=i%6?1.24:1.31;g.moveTo(Math.cos(q)*R*1.2,Math.sin(q)*R*1.2);g.lineTo(Math.cos(q)*R*e,Math.sin(q)*R*e)}g.strokeStyle=col(.5);g.lineWidth=1;g.stroke();g.restore();
  const pr=m.giu?1:clamp(1-(m.pz?.max-1)/.9,0,1);OLO.arco(g,R*.5,-1.571,-1.571+6.283*pr,col,3,.85);OLO.arco(g,R*.5,0,6.283,col,3,.14);g.restore();OLO.alone(g,cx,cy,R*(.55+.5*L),a*(.16+.4*L),oro);
  // polso
  const u=[V[9][0]-V[0][0],V[9][1]-V[0][1]],ul=Math.hypot(...u)||1,wa=Math.atan2(u[1],u[0]);g.save();g.translate(V[0][0]-u[0]/ul*s*.16,V[0][1]-u[1]/ul*s*.16);g.rotate(wa);g.scale(.3,1);for(const[r,w,z]of[[.36,1.6,.8],[.42,.8,.45]]){OLO.arco(g,s*r,-1.35+Math.sin(t)*.1,1.35,col,w*1.6,z);OLO.arco(g,s*r,1.8,4.5,col,w,z*.6)}g.restore();
  // raggi verso il prodotto quando lo tieni
  if(m.modo==='scena'&&m.tiene||m.palma||m.modo==='due'){const[px,py]=RA.sullo();for(const i of[4,8,12,16,20]){const p=V[i],k=(t*1.4+i*.11)%1,qx=mix(p[0],px,.55),qy=mix(p[1],py,.55);const w=g.createLinearGradient(p[0],p[1],qx,qy);w.addColorStop(0,`rgba(${OLO.o},${.75*a*L})`);w.addColorStop(1,`rgba(${OLO.o},0)`);g.strokeStyle=w;g.lineWidth=1.3;g.beginPath();g.moveTo(...p);g.lineTo(qx,qy);g.stroke();OLO.alone(g,mix(p[0],qx,k),mix(p[1],qy,k),s*.05,a*L*(1-k),true)}}
  // filo di energia tra pollice e indice
  if(!m.penna&&m.r<.95&&m.pz.indice>.4&&!(m.tipo==='presa'&&m.giu)){const A=V[4],B=V[8],f=clamp((.95-m.r)/.65,0,1),dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1;for(const z of[1,-1]){g.beginPath();for(let i=0;i<=16;i++){const k=i/16,w=Math.sin(k*Math.PI)*Math.sin(k*13+t*14*z)*s*.05*f;g[i?'lineTo':'moveTo'](A[0]+dx*k-dy/l*w,A[1]+dy*k+dx/l*w)}g.strokeStyle=col(.75*f);g.lineWidth=1.2;g.stroke()}if(m.giu)OLO.alone(g,(A[0]+B[0])/2,(A[1]+B[1])/2,s*.34,a,oro)}
  // scia
  if(!m.giu){m.sc_=m.sc_||[];m.sc_.push([ora,V[8],V[12],V[16]].map((x,i)=>i?[...x]:x));while(ora-m.sc_[0][0]>260)m.sc_.shift();for(let i=1;i<m.sc_.length;i++){const p=m.sc_[i-1],q=m.sc_[i],f=1-(ora-q[0])/260;for(const k of[1,2,3])if(Math.hypot(q[k][0]-p[k][0],q[k][1]-p[k][1])>4){g.strokeStyle=`rgba(${OLO.c},${f*.45*a})`;g.lineWidth=1+f*2.5;g.beginPath();g.moveTo(...p[k]);g.lineTo(...q[k]);g.stroke()}}}else m.sc_=null;
  if(m.lampo&&ora-m.lampo<520){const f=(ora-m.lampo)/520,e=1-(1-f)**3;g.save();g.translate(cx,cy);g.rotate(f*2);for(let i=0;i<6;i++)OLO.arco(g,s*(.4+.8*e),i*1.047,i*1.047+.6,k=>`rgba(${OLO.o},${k*(1-f)})`,2.5*(1-f)+.5,1);g.restore()}
  g.restore();if(m.penna)PEN.disegna(g,m,ora);
  // etichetta dati, agganciata alla mano
  const nome=m.penna?'PENNA':m.palma?'SUL PALMO':m.modo==='due'?'DUE MANI':m.giu?m.modo==='tasto'||m.modo==='corsa'||m.modo==='dock'?'COMANDO':m.modo==='porta'?'TRASPORTO':m.tipo==='presa'?'PRESA':'PIZZICO':NOMI_OLO[m.pn]||'MANO';const W=g.canvas.width/(Math.min(1.5,devicePixelRatio||1)),de=cx<W/2?-1:1,bx=clamp(cx+de*s*1.35,70,W-70),by=cy-s*.55;
  const c2=k=>col(k*en);g.beginPath();g.moveTo(cx+de*s*.72,cy-s*.12);g.lineTo(bx-de*18,by);g.lineTo(bx+de*52,by);g.strokeStyle=c2(.6);g.lineWidth=1;g.stroke();g.fillStyle=c2(.95);g.fillRect(cx+de*s*.72-2,cy-s*.12-2,4,4);const tx=de<0?bx+14:bx-14,av=de<0?'right':'left';OLO.testo(g,nome,tx,by-13,c2,1,15,av);const gr=Math.round((m.pol?.roll||0)*57.3),pz=Math.round(clamp((m.ms||90)/(m.ms0||(m.ms0=m.ms||90))*100,10,400));OLO.testo(g,`${gr>0?'+':''}${gr}°   ${pz}%`,tx,by+14,c2,.8,13,av);
};
// il prodotto dentro il mirino, con i suoi dati
OLO.scena=(g,w,h,ora,dt,M)=>{
  if(!OLO.on||!G3.viv||G3.morto||!G3.dove?.clientWidth||provando())return;const t=ora/1000,[x,y]=RA.sullo(),k=ppm(),rx=clamp((G3.L||1)*G3.sca*k*1.22,70,w*.42),ry=clamp((G3.H||1)*G3.sca*k*1.18,70,h*.4);OLO.v=(OLO.v||0)+((M.length?1:.42)-(OLO.v||0))*Math.min(1,dt/300);const te=RA.preso(),a=OLO.v,C=te?OLO.o:OLO.c,col=q=>`rgba(${C},${q*a})`;
  g.save();g.lineCap='round';const l=Math.min(34,rx*.3),e=te?-6:Math.sin(t*2)*2;g.beginPath();for(const sx of[-1,1])for(const sy of[-1,1]){const X=x+sx*(rx+e),Y=y+sy*(ry+e);g.moveTo(X-sx*l,Y);g.lineTo(X,Y);g.lineTo(X,Y-sy*l)}OLO.scuro(g,5);g.strokeStyle=col(.2);g.lineWidth=6;g.stroke();g.strokeStyle=col(.95);g.lineWidth=1.5;g.stroke();
  // corona che segue la rotazione vera del prodotto
  const R=Math.max(rx,ry)*1.16;if(R<Math.min(w,h)*.62){g.save();g.translate(x,y);g.rotate(G3.ry%6.283);g.beginPath();for(let i=0;i<72;i++){const q=i/72*6.283,z=i%6?.014:.04;g.moveTo(Math.cos(q)*R,Math.sin(q)*R);g.lineTo(Math.cos(q)*R*(1+z),Math.sin(q)*R*(1+z))}g.strokeStyle=col(.32);g.lineWidth=1;g.stroke();OLO.arco(g,R*1.06,-.28,.28,col,3,.7);g.restore();g.save();g.translate(x,y);OLO.arco(g,R*1.1,t*.3,t*.3+.9,col,1.2,.45);g.rotate(Math.PI);OLO.arco(g,R*1.1,t*.3,t*.3+.9,col,1.2,.45);g.restore()}
  g.restore();
  // dati veri: parte scelta, materiale, rotazione
  if(w>760){const d=doc(),z=d.spec.z?.[U.zona],r1=d.tipo==='gioiello'?(METALLI[d.spec.met]||['Oro'])[0]:(ZONE(d)[U.zona]||''),r2=d.tipo==='gioiello'?(GEMME[d.spec.gemma]||[''])[0]:z?FIN[z.f||(d.tipo==='accessorio'?FDEF[d.spec.t]?.[U.zona==='b'?1:0]:finDi(z))]||'':'',X=x+rx+30,Y=y-ry*.55,gr=((Math.round(G3.ry*57.3)%360)+360)%360;if(X<w-150){g.beginPath();g.moveTo(x+rx+6,Y+20);g.lineTo(X-8,Y);g.lineTo(X+96,Y);g.strokeStyle=col(.6);g.lineWidth=1;g.stroke();OLO.testo(g,r1,X,Y-14,col,1,16);OLO.testo(g,r2,X,Y+15,col,.85,14);OLO.testo(g,`Rotazione ${gr}°`,X,Y+36,col,.7,13);OLO.testo(g,`Scala ${Math.round(G3.sca*100)}%`,X,Y+55,col,.7,13)}}
};
