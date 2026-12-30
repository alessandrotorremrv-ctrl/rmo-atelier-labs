// RMO Atelier: officina foto (selezione, ricolora, modella, ritaglia), tutto nel browser
const F={base:null,orig:null,mask:null,su:[],giu:[],T:{att:'bacchetta',tol:.28,vicini:true,dim:.35,forza:.5},L:{lum:0,con:0,sat:0,cal:0},src:null,crop:null};
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const clona=c=>{const d=tela(c.width,c.height);d.getContext('2d').drawImage(c,0,0);return d};
const cx=c=>c.getContext('2d',{willReadFrequently:true});
F.apri=(img,w,h)=>{const k=Math.min(1,1000/Math.max(w,h));F.base=tela(Math.round(w*k),Math.round(h*k));cx(F.base).drawImage(img,0,0,F.base.width,F.base.height);F.orig=clona(F.base);F.su=[];F.giu=[];F.azzera()};
F.azzera=()=>{F.mask=new Uint8Array(F.base.width*F.base.height);F.src=null;F.L={lum:0,con:0,sat:0,cal:0};F.crop=null};
F.segna=()=>{F.su.push(clona(F.base));if(F.su.length>14)F.su.shift();F.giu=[]};
F.torna=(da,a)=>{if(!da.length)return false;a.push(clona(F.base));F.base=da.pop();F.azzera();return true};
F.allagata=(x,y,agg)=>{
  const w=F.base.width,h=F.base.height,d=cx(F.base).getImageData(0,0,w,h).data,m=agg?F.mask:new Uint8Array(w*h),s=(y*w+x)*4,T=(F.T.tol*230+6)**2*3;
  const ok=i=>{const j=i*4;if(d[j+3]<20)return false;const a=d[j]-d[s],b=d[j+1]-d[s+1],c=d[j+2]-d[s+2];return a*a*1.2+b*b*1.6+c*c<T};
  if(!F.T.vicini){for(let i=0;i<w*h;i++)if(ok(i))m[i]=1}
  else{const v=new Uint8Array(w*h),q=[y*w+x];v[q[0]]=1;while(q.length){const i=q.pop();if(!ok(i))continue;m[i]=1;const X=i%w;if(X&&!v[i-1])v[i-1]=1,q.push(i-1);if(X<w-1&&!v[i+1])v[i+1]=1,q.push(i+1);if(i>=w&&!v[i-w])v[i-w]=1,q.push(i-w);if(i<w*(h-1)&&!v[i+w])v[i+w]=1,q.push(i+w)}}
  F.mask=m;
};
F.pennella=(x,y,val)=>{const w=F.base.width,h=F.base.height,r=F.raggio();for(let j=Math.max(0,y-r|0);j<Math.min(h,y+r);j++)for(let i=Math.max(0,x-r|0);i<Math.min(w,x+r);i++)if((i-x)**2+(j-y)**2<r*r)F.mask[j*w+i]=val};
F.raggio=()=>6+F.T.dim*Math.max(F.base.width,F.base.height)*.16;
F.piena=()=>F.mask&&F.mask.some(v=>v);
F.peso=i=>{const w=F.base.width,m=F.mask;return(m[i]*4+(m[i-1]||0)+(m[i+1]||0)+(m[i-w]||0)+(m[i+w]||0))/8};
F.inverti=()=>{const d=cx(F.base).getImageData(0,0,F.base.width,F.base.height).data;for(let i=0;i<F.mask.length;i++)F.mask[i]=F.mask[i]||d[i*4+3]<20?0:1};
F.sfondo=()=>{
  F.segna();const w=F.base.width,h=F.base.height,g=cx(F.base),I=g.getImageData(0,0,w,h),d=I.data,T=(F.T.tol*150+10)**2*3,A=[0,w-1,(h-1)*w,w*h-1].map(i=>[d[i*4],d[i*4+1],d[i*4+2]]);
  const v=new Uint8Array(w*h),q=[],near=i=>{const j=i*4;return d[j+3]<20||A.some(a=>(d[j]-a[0])**2*1.2+(d[j+1]-a[1])**2*1.6+(d[j+2]-a[2])**2<T)};
  for(let x=0;x<w;x++)q.push(x,(h-1)*w+x);for(let y=0;y<h;y++)q.push(y*w,y*w+w-1);const m=new Uint8Array(w*h);
  while(q.length){const i=q.pop();if(v[i])continue;v[i]=1;if(!near(i))continue;m[i]=1;const X=i%w;if(X)q.push(i-1);if(X<w-1)q.push(i+1);if(i>=w)q.push(i-w);if(i<w*(h-1))q.push(i+w)}
  F.mask=m;for(let i=0;i<w*h;i++){const p=F.peso(i);if(p)d[i*4+3]*=1-Math.min(1,p*1.25)}g.putImageData(I,0,0);F.azzera();
};
F.cancella=()=>{F.segna();const g=cx(F.base),I=g.getImageData(0,0,F.base.width,F.base.height);for(let i=0;i<F.mask.length;i++){const p=F.peso(i);if(p)I.data[i*4+3]*=1-Math.min(1,p*1.2)}g.putImageData(I,0,0);F.azzera()};
// nuovo colore o tessuto mantenendo luci e ombre della foto
F.ricolora=async f=>{
  const w=F.base.width,h=F.base.height,b=Banco(),paint=b.stoffa(f),c=tela(w,h);
  const im=await carica(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${b.defs.join('')}</defs><rect width="${w}" height="${h}" fill="${paint}"/></svg>`);
  const t=cx(c);t.fillStyle=col(f.a);t.fillRect(0,0,w,h);t.drawImage(im,0,0);const P=t.getImageData(0,0,w,h).data;
  F.segna();const g=cx(F.base),I=g.getImageData(0,0,w,h),d=I.data,Y=j=>d[j]*.3+d[j+1]*.59+d[j+2]*.11;let s=0,n=0;
  for(let i=0;i<F.mask.length;i++)if(F.mask[i]){s+=Y(i*4);n++}const md=Math.max(22,s/n);
  for(let i=0;i<F.mask.length;i++){const p=F.peso(i);if(!p)continue;const j=i*4,l=mix(1,Y(j)/md,.9);for(let k=0;k<3;k++){const q=P[j+k],o=l<=1?q*l:q+(255-q)*Math.min(1,(l-1)*.55);d[j+k]=mix(d[j+k],o,Math.min(1,p*1.15))}}
  g.putImageData(I,0,0);
};
F.luce=()=>{
  if(!F.src){F.segna();F.src=cx(F.base).getImageData(0,0,F.base.width,F.base.height)}
  const I=new ImageData(new Uint8ClampedArray(F.src.data),F.base.width),d=I.data,{lum,con,sat,cal}=F.L,c=1+con*.9,s=1+sat;
  for(let j=0;j<d.length;j+=4){let r=d[j]+lum*110+cal*34,g=d[j+1]+lum*110,b=d[j+2]+lum*110-cal*34;r=(r-128)*c+128;g=(g-128)*c+128;b=(b-128)*c+128;const y=r*.3+g*.59+b*.11;d[j]=y+(r-y)*s;d[j+1]=y+(g-y)*s;d[j+2]=y+(b-y)*s}
  cx(F.base).putImageData(I,0,0);
};
F.spingi=(x,y,dx,dy)=>{            // deforma: i pixel seguono il dito
  const r=F.raggio()*1.5,w=F.base.width,h=F.base.height,x0=Math.max(0,x-r|0),y0=Math.max(0,y-r|0),W=Math.min(w,x+r|0)-x0,H=Math.min(h,y+r|0)-y0;if(W<2||H<2)return;
  const g=cx(F.base),A=g.getImageData(x0,y0,W,H),O=new Uint8ClampedArray(A.data),k=.3+F.T.forza*.7,l=Math.hypot(dx,dy),mx=r*.45;if(l>mx){dx*=mx/l;dy*=mx/l}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const q=((i+x0-x)**2+(j+y0-y)**2)/(r*r);if(q>=1)continue;const f=(1-q)**2*k,sx=clamp(i-dx*f,0,W-1.01),sy=clamp(j-dy*f,0,H-1.01),X=sx|0,Y=sy|0,u=sx-X,v=sy-Y,a=(Y*W+X)*4,b=a+W*4,o=(j*W+i)*4;
    for(let c=0;c<4;c++)A.data[o+c]=(O[a+c]*(1-u)+O[a+4+c]*u)*(1-v)+(O[b+c]*(1-u)+O[b+4+c]*u)*v}
  g.putImageData(A,x0,y0);
};
F.gira=()=>{F.segna();const c=tela(F.base.height,F.base.width),g=c.getContext('2d');g.translate(c.width,0);g.rotate(Math.PI/2);g.drawImage(F.base,0,0);F.base=c;F.azzera()};
F.specchia=()=>{F.segna();const c=tela(F.base.width,F.base.height),g=c.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(F.base,0,0);F.base=c;F.azzera()};
F.ritaglia=()=>{const[a,b,c,d]=F.crop,x=Math.round(Math.min(a,c)),y=Math.round(Math.min(b,d)),w=Math.round(Math.abs(a-c)),h=Math.round(Math.abs(b-d));if(w<20||h<20)return false;F.segna();const t=tela(w,h);t.getContext('2d').drawImage(F.base,-x,-y);F.base=t;F.azzera();return[x,y]};
const carica=svg=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Immagine non leggibile'));i.src=/^(data:|blob:|\/)/.test(svg)?svg:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
