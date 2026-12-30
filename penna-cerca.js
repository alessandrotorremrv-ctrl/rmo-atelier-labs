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
