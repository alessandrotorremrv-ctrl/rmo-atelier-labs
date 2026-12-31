// Trova una penna qualunque tra le dita: cerca una linea sottile che esce dalla presa, e la segue fino alla punta.
// D: pixel RGBA del ritaglio (x0,y0,w,h); L: 21 punti della mano normalizzati; W,H: misure del fotogramma; pr: angolo precedente
function cercaPenna(D,x0,y0,w,h,L,W,H,pr){
  const P=L.map(p=>[p.x*W-x0,p.y*H-y0]),d=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]),mis=Math.max(d(0,9),d(5,17)*1.35,20);
  if(d(4,8)>mis*.62&&d(4,12)>mis*.5)return null;
  const G=[(P[4][0]+P[8][0])/2,(P[4][1]+P[8][1])/2],B=[(P[2][0]+P[5][0])/2,(P[2][1]+P[5][1])/2],a0=Math.atan2(G[1]-B[1],G[0]-B[0]);
  const OS=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]],r2=(mis*.105)**2;
  const mano=(x,y)=>{for(const[a,b]of OS){const p=P[a],q=P[b],vx=q[0]-p[0],vy=q[1]-p[1],l=vx*vx+vy*vy||1;let t=((x-p[0])*vx+(y-p[1])*vy)/l;t=t<0?0:t>1?1:t;const e=x-p[0]-t*vx,f=y-p[1]-t*vy;if(e*e+f*f<r2)return true}return false};
  const col=(x,y,o)=>{x=x|0;y=y|0;if(x<1||y<1||x>=w-1||y>=h-1)return false;const i=(y*w+x)*4;o[0]=D[i];o[1]=D[i+1];o[2]=D[i+2];return true},cd=(a,b)=>Math.abs(a[0]-b[0])*.35+Math.abs(a[1]-b[1])*.45+Math.abs(a[2]-b[2])*.2;
  const c=[0,0,0],l=[0,0,0],r=[0,0,0],K=[Math.max(3,mis*.05),Math.max(5,mis*.085)],passo=Math.max(1.5,mis*.018);
  const raggio=(an,off)=>{const ux=Math.cos(an),uy=Math.sin(an),ox=G[0]-uy*off,oy=G[1]+ux*off;let ini=-1,ult=0,som=0,n=0,buco=0;
    for(let t=mis*.02;t<mis*1.7;t+=passo){const x=ox+ux*t,y=oy+uy*t;if(mano(x,y)){if(ini>=0&&++buco>5)break;continue}if(!col(x,y,c)){break}
      let e=0;for(const k of K){if(col(x-uy*k,y+ux*k,l)&&col(x+uy*k,y-ux*k,r)){const q=Math.min(cd(c,l),cd(c,r));if(q>e)e=q}}
      if(e>17){if(ini<0){if(t>mis*.75)return null;ini=t}ult=t;som+=Math.min(e,70);n++;buco=0}else if(ini>=0){if(++buco>3)break}else if(t>mis*.75)return null}
    if(ini<0)return null;const lu=ult-ini;return{an,off,ini,ult,lu,q:som/(n||1),v:som*(n*passo/(lu+passo*3))}};
  let m=null;const prova=(a,b,p,O)=>{for(let x=a;x<=b;x+=p)for(const o of O){const q=raggio(x,o*mis);if(q&&(!m||q.v*(pr!=null?1-Math.min(.5,Math.abs(Math.atan2(Math.sin(x-pr),Math.cos(x-pr)))*.6):1)>m.p)){q.p=q.v*(pr!=null?1-Math.min(.5,Math.abs(Math.atan2(Math.sin(x-pr),Math.cos(x-pr)))*.6):1);m=q}}};
  prova(a0-1.2,a0+1.2,.075,[-.12,-.06,0,.06,.12]);if(!m||m.lu<mis*.12)return null;
  const b=m;prova(b.an-.06,b.an+.06,.015,[b.off/mis-.035,b.off/mis-.018,b.off/mis,b.off/mis+.018,b.off/mis+.035]);
  if(m.lu<mis*.15||m.q<20)return null;const ux=Math.cos(m.an),uy=Math.sin(m.an),ox=G[0]-uy*m.off,oy=G[1]+ux*m.off;
  return{t:[(ox+ux*(m.ult+passo)+x0)/W,(oy+uy*(m.ult+passo)+y0)/H],g:[(ox+x0)/W,(oy+y0)/H],an:m.an,lu:m.lu/mis,q:Math.min(1,m.q/45)}
}
let pcC,pcA={};function pennaDaImmagine(img,mani,lati){ // ritaglia attorno alla mano e cerca
  const W=img.width,H=img.height;return mani.map((L,i)=>{const X=L.map(p=>p.x*W),Y=L.map(p=>p.y*H),s=Math.max(Math.hypot(X[0]-X[9],Y[0]-Y[9]),30)*1.75,cx=(X[4]+X[8])/2,cy=(Y[4]+Y[8])/2,x0=Math.max(0,Math.floor(cx-s)),y0=Math.max(0,Math.floor(cy-s)),x1=Math.min(W,Math.ceil(cx+s)),y1=Math.min(H,Math.ceil(cy+s)),w=x1-x0,h=y1-y0;if(w<20||h<20)return null;
    if(!pcC)pcC=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');if(pcC.width<w||pcC.height<h){pcC.width=Math.max(w,pcC.width);pcC.height=Math.max(h,pcC.height)}const g=pcC.getContext('2d',{willReadFrequently:true});g.drawImage(img,x0,y0,w,h,0,0,w,h);
    const k=lati?.[i]?.label||i,r=cercaPenna(g.getImageData(0,0,w,h).data,x0,y0,w,h,L,W,H,pcA[k]);pcA[k]=r?r.an:undefined;return r})}

// ---- la punta insegnata: la fotocamera impara il colore della punta e lo segue da solo, anche quando le dita non si vedono ----
const PU={m:null,u:null,W:480};let puC;
const puPix=(img,W,H)=>{if(!puC)puC=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(W,H):document.createElement('canvas');if(puC.width!==W||puC.height!==H){puC.width=W;puC.height=H}const g=puC.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,W,H);return g.getImageData(0,0,W,H).data};
// spazio in cui la luce pesa meno del colore: un'ombra non fa perdere la punta
const puCol=(D,i)=>{const r=D[i],g=D[i+1],b=D[i+2],y=.299*r+.587*g+.114*b;return[y*.42,(b-y)*1.1,(r-y)*1.1]},puD=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
function puntaImpara(img,nx,ny){const W=PU.W,H=Math.round(W*img.height/img.width),D=puPix(img,W,H),cx=nx*W,cy=ny*H,R=W*.034,Q=[],F=[];
  for(let y=0;y<H;y+=1)for(let x=0;x<W;x+=1){const d=Math.hypot(x-cx,y-cy);if(d<R){const q=puCol(D,(y*W+x)*4);q.d=d/R;Q.push(q)}else if(d>R*2.4&&(x+y*3)%5===0)F.push(puCol(D,(y*W+x)*4))}
  // i colori presenti nel cerchio, e quale di loro nel resto dell'immagine non c'è quasi mai
  let C=[0,.2,.4,.6,.8,.97].map(k=>Q[Math.floor(k*(Q.length-1))].slice());for(let it=0;it<8;it++){const S=C.map(()=>[0,0,0,0]);for(const q of Q){let k=0,m=1e9;C.forEach((c,i)=>{const d=puD(q,c);if(d<m){m=d;k=i}});S[k][0]+=q[0];S[k][1]+=q[1];S[k][2]+=q[2];S[k][3]++}C=C.map((c,i)=>S[i][3]?[S[i][0]/S[i][3],S[i][1]/S[i][3],S[i][2]/S[i][3]]:c)}
  let best=null;for(const c of C)for(const t of[14,20,27]){const t2=t*t,q=Q.filter(x=>puD(x,c)<t2).length/Q.length,f=F.filter(x=>puD(x,c)<t2).length/F.length;const Z=Q.filter(x=>puD(x,c)<t2),ce=Z.filter(x=>x.d<.42).length/(Q.filter(x=>x.d<.42).length||1);if(q<.05||ce<.22)continue;const v=Math.sqrt(Math.min(q,.5))*ce*ce/(f+.0015);if(!best||v>best.v)best={v,c,t,q,f}}
  if(!best)return PU.m=null,{ok:false};PU.m={c:best.c.slice(),o:best.c.slice(),t:best.t};PU.u=[nx,ny,performance.now()];PU.p=null;const ok=best.f<.006;if(!ok)PU.m=null;return{ok,f:best.f,q:best.q}}
function puntaSegui(img,mani){const m=PU.m;if(!m)return null;const W=PU.W,H=Math.round(W*img.height/img.width),D=puPix(img,W,H),n=W*H,M=PU.M&&PU.M.length===n?PU.M:(PU.M=new Uint8Array(n)),t2=m.t*m.t;let k=0;
  for(let i=0,j=0;i<n;i++,j+=4){const r=D[j],g=D[j+1],b=D[j+2],y=.299*r+.587*g+.114*b,a=y*.42-m.c[0],c=(b-y)*1.1-m.c[1],d=(r-y)*1.1-m.c[2],q=a*a+c*c+d*d<t2;M[i]=q?1:0;if(q)k++}
  if(k<4||k>n*.05){PU.p=null;return null}
  const ora=performance.now(),st=[],B=[],T=mani&&mani.length?mani.map(L=>[L[4],L[8],L[12]].map(p=>[p.x*W,p.y*H])):[],u=PU.u&&ora-PU.u[2]<700?[PU.u[0]*W,PU.u[1]*H]:null;
  for(let i=0;i<n;i++)if(M[i]===1){st.length=0;st.push(i);M[i]=2;const P=[];while(st.length){const q=st.pop(),x=q%W;P.push(q);for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,q2=q+dy*W+dx;if(X<0||X>=W||q2<0||q2>=n||M[q2]!==1)continue;M[q2]=2;st.push(q2)}}if(P.length<4)continue;let sx=0,sy=0;for(const q of P){sx+=q%W;sy+=q/W|0}const cx=sx/P.length,cy=sy/P.length;let v=Math.min(P.length,160)**.6;if(u){const d=Math.hypot(cx-u[0],cy-u[1]);if(d>W*.3)continue;v*=1/(1+(d/(W*.055))**2)};if(T.length){let d=1e9;for(const h of T)for(const p of h)d=Math.min(d,Math.hypot(cx-p[0],cy-p[1]));if(d>W*.3)continue;v*=.12+1/(1+(d/(W*.09))**2)}B.push({P,cx,cy,v})}
  if(!B.length)return null;B.sort((a,b)=>b.v-a.v);const o=B[0];
  // la punta è l'estremo della macchia più lontano dalla mano, o quello dov'era un istante fa
  let xx=0,yy=0,xy=0;for(const q of o.P){const a=q%W-o.cx,b=(q/W|0)-o.cy;xx+=a*a;yy+=b*b;xy+=a*b}const an=.5*Math.atan2(2*xy,xx-yy),ux=Math.cos(an),uy=Math.sin(an);let a0=1e9,a1=-1e9;const pr=o.P.map(q=>(q%W-o.cx)*ux+((q/W|0)-o.cy)*uy).sort((a,b)=>a-b);a0=pr[Math.floor(pr.length*.03)];a1=pr[Math.floor(pr.length*.97)];
  let hx=null;if(T.length){let m=1e9;for(let i=0;i<T.length;i++){const h=T[i],d=Math.hypot(o.cx-(h[0][0]+h[1][0])/2,o.cy-(h[0][1]+h[1][1])/2);if(d<m){m=d;hx=[(h[0][0]+h[1][0])/2,(h[0][1]+h[1][1])/2,i]}}}
  const E=[[o.cx+ux*a0,o.cy+uy*a0],[o.cx+ux*a1,o.cy+uy*a1]],dd=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),lung=a1-a0>W*.02,e=!lung?[o.cx,o.cy]:hx?(dd(E[0],hx)>dd(E[1],hx)?E[0]:E[1]):u?(dd(E[0],u)<dd(E[1],u)?E[0]:E[1]):E[0][1]<E[1][1]?E[0]:E[1];
  // il colore si adatta piano alla luce, senza mai allontanarsi troppo da quello insegnato
  let s=[0,0,0];for(const q of o.P){const c=puCol(D,q*4);s[0]+=c[0];s[1]+=c[1];s[2]+=c[2]}s=s.map(x=>x/o.P.length);if(u&&puD(s,m.o)<900)m.c=m.c.map((x,i)=>x+(s[i]-x)*.04);
  PU.u=[e[0]/W,e[1]/H,ora];return{x:e[0]/W,y:e[1]/H,n:o.P.length,mano:hx?hx[2]:-1}}
const PU_via=()=>{PU.m=null;PU.u=null};if(typeof self!=='undefined')Object.assign(self,{puntaImpara,puntaSegui,PU_via});
