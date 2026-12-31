// Riconoscimento delle mani fuori dalla pagina: la grafica resta fluida mentre qui si analizza la fotocamera
let H=null,L=null,PUI=null,KO=0;
// la libreria si aspetta una pagina: qui bastano una finta finestra, i canvas fuori schermo e il caricamento degli script
self.window=self;self.HTMLVideoElement=self.HTMLVideoElement||class{};self.HTMLImageElement=self.HTMLImageElement||class{};self.HTMLCanvasElement=self.HTMLCanvasElement||OffscreenCanvas;
const canvas=()=>{const c=new OffscreenCanvas(1,1);c.style={};return c};
const elemento=t=>t==='canvas'?canvas():{f:{},style:{},setAttribute(k,v){this[k]=v},addEventListener(k,f){this.f[k]=f}};
const inserisci=s=>{importScripts(s.src);setTimeout(()=>{s.f.load&&s.f.load();s.onload&&s.onload()})};
self.document={createElement:elemento,body:{appendChild:inserisci,append:inserisci},head:{appendChild:inserisci},addEventListener(){},removeEventListener(){},querySelector:()=>null,getElementById:()=>null,documentElement:{style:{}}};
self.alert=()=>{};
onmessage=async e=>{
  const d=e.data;
  if(d.avvia){try{
    const U=d.file,B=d.base;importScripts(B+'hands.js');try{importScripts(B+'penna-cerca.js')}catch(x){}
    H=new Hands({locateFile:f=>U[f]||B+f});H.setOptions({maxNumHands:2,modelComplexity:d.cx||0,minDetectionConfidence:.6,minTrackingConfidence:.5});H.onResults(r=>{L=[r.multiHandLandmarks||[],r.multiHandedness||[]]});
    await H.initialize();const c=new OffscreenCanvas(64,64);c.getContext('2d').fillRect(0,0,64,64);await H.send({image:c});postMessage({pronto:true});
  }catch(x){postMessage({errore:String(x&&x.message||x)})}return}
  if(d.cx!=null){try{H.setOptions({modelComplexity:d.cx})}catch(x){}return}
  if(d.punta){PUI=d.punta.x==null?null:d.punta;if(!PUI&&self.PU_via)PU_via();return}
  if(d.img){L=null;try{await H.send({image:d.img});KO=0}catch(x){if(++KO>4)return postMessage({rotto:1})}let pe=null;const la=(L?.[1]||[]).map(x=>({label:x.label}));if(L?.[0]?.length&&self.pennaDaImmagine)try{pe=pennaDaImmagine(d.img,L[0],la)}catch(x){}let pu=null,im=null;try{if(PUI&&self.puntaImpara){im=puntaImpara(d.img,PUI.x,PUI.y);PUI=null}if(self.puntaSegui)pu=puntaSegui(d.img,L?.[0])}catch(x){}d.img.close&&d.img.close();postMessage({mani:L?.[0]||[],lati:la,penne:pe,punta:pu,impara:im,t:d.t})}
};
