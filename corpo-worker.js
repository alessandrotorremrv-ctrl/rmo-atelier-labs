// Riconoscimento del corpo fuori dalla pagina: la grafica resta fluida mentre qui si analizza la fotocamera
let H=null,L=null;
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
    const U=d.file,B=d.base;importScripts(B+'pose.js');
    H=new Pose({locateFile:f=>U[f]||B+f});H.setOptions({modelComplexity:1,smoothLandmarks:true,enableSegmentation:false,minDetectionConfidence:.5,minTrackingConfidence:.5});H.onResults(r=>{L=r.poseLandmarks||null});
    await H.initialize();const c=new OffscreenCanvas(64,64);c.getContext('2d').fillRect(0,0,64,64);await H.send({image:c});postMessage({pronto:true});
  }catch(x){postMessage({errore:String(x&&x.message||x)})}return}
  if(d.img){L=null;try{if(d.ferma)H.reset();for(let i=0;i<(d.ferma?4:1);i++){L=null;await H.send({image:d.img})}}catch(x){}d.img.close&&d.img.close();postMessage({corpo:L&&L.map(p=>[p.x,p.y,p.z,p.visibility??1]),id:d.id})}
};
