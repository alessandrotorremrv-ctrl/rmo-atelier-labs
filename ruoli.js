// RMO Atelier: profili (titolare, stilista, laboratorio) e dati riservati
// Le regole del database applicano i limiti: costi, clienti, spedizioni e rettifiche li legge solo il titolare.
const RUOLI={titolare:'Titolare',stilista:'Stilista',laboratorio:'Laboratorio'};
const PERMESSI={titolare:['catalogo','studio','foto','look','creazioni','collezioni','panoramica','produzione','magazzino','distribuzione','materiali','dati'],stilista:['catalogo','studio','foto','look','creazioni','collezioni','produzione'],laboratorio:['produzione','creazioni']};
const R={vero:null,ruolo:'stilista',editor:false,pronto:false};
let RAW=[],COSTI={},APPR={},AV={},ORD=[];
const tit=()=>R.ruolo==='titolare',lab=()=>R.ruolo==='laboratorio';
const permessa=v=>v==='scheda'||PERMESSI[R.ruolo].includes(v);
function separa(spec){           // toglie i costi dal progetto condiviso
  const s=copia(spec),h=s.sch;let c=null;
  if(h){c={man:h.man??'',alt:h.alt??'',ric:h.ric??2.5,iva:h.iva??22,c:{}};for(const k of['man','alt','ric','iva'])delete h[k];for(const r of h.mat||[]){if(!r.k)r.k=uid();c.c[r.k]=r.c??'';delete r.c}}
  for(const i of s.pezzi||[])if(i.d?.spec)delete i.d.spec.sch
  return[s,c];
}
function unisci(){               // progetti + (solo per il titolare) costi + approvazioni
  if(!db)return;
  CREA=RAW.map(r=>{const c=copia(r),h=c.spec.sch;if(h){
    const k=COSTI[c.id];if(tit()){Object.assign(h,{man:k?.man??'',alt:k?.alt??'',ric:k?.ric??2.5,iva:k?.iva??22});for(const m of h.mat||[])m.c=k?.c?.[m.k]??''}
    const ap=APPR[c.id];if(ap?.agg===c.agg){h.stato='Approvato';h.rev=ap.rev||1;h.appr=ap.data||ap.agg}else if(h.stato==='Approvato')h.stato='In revisione'}return c});
  AZ.ordini=ORD.map(o=>({...o,fase:o.chiuso?6:clamp(+AV[o.id]?.fase||0,0,5),msg:String(AV[o.id]?.msg||'')}));
}
function aggiorna(){unisci();if(!R.pronto)return;if(vista==='creazioni')lista();else if(GEST[vista]){if(!U.ed)gestione()}else if(vista==='look')pannello();else if(vista==='collezioni'){if(!U.coll)collezioni()}else if(vista==='catalogo')griglia_();disegnaMenu()}
async function scriviCrea(d){    // unico punto in cui un progetto viene salvato
  if(d.spec.sch){for(const r of d.spec.sch.mat||[])if(!r.k)r.k=uid();if(!tit()&&d.spec.sch.stato==='Approvato'){d.spec.sch.stato='In revisione';d.riap=true}}
  const agg=Date.now(),ok=d.spec.sch?.stato==='Approvato';
  const seg=ok?{rev:0,data:agg}:null;
  if(ok){const v=(db?RAW:CREA).find(x=>x.id===d.id),pr=db?APPR[d.id]:v?.spec.sch?.rev?{rev:v.spec.sch.rev}:null;seg.rev=(pr?.rev||0)+1;d.spec.sch.rev=seg.rev;d.spec.sch.appr=agg}
  if(!db){CREA=[{id:d.id,tipo:d.tipo,nome:d.nome,spec:copia(d.spec),agg},...CREA.filter(c=>c.id!==d.id)];locali();return}
  const[s,c]=separa(d.spec);
  await db.doc('creazioni/'+d.id).set({tipo:d.tipo,nome:d.nome,spec:JSON.stringify(s),agg});
  if(tit()&&c){await db.doc('costi/'+d.id).set({j:JSON.stringify(c),agg});COSTI[d.id]=c}
  if(tit()&&ok){const a={agg,rev:seg.rev,data:agg};await db.doc('approvazioni/'+d.id).set(a);APPR[d.id]=a}
  RAW=[{id:d.id,tipo:d.tipo,nome:d.nome,spec:s,agg},...RAW.filter(x=>x.id!==d.id)];unisci();
}
async function togliCrea(id){
  if(!db){CREA=CREA.filter(c=>c.id!==id);locali();return}
  await db.doc('creazioni/'+id).delete();if(tit())for(const c of['costi','approvazioni'])await db.doc(c+'/'+id).delete().catch(()=>{});
  RAW=RAW.filter(x=>x.id!==id);unisci();
}
async function scriviFase(o,fase,msg){
  if(!db){await scriviAz('ordini',{...o,fase,msg:msg??o.msg});return}
  if(tit()&&!!o.chiuso!==(fase===6)){const q={...o,chiuso:fase===6};delete q.fase;delete q.msg;await db.doc('ordini/'+o.id).set({j:JSON.stringify(q),agg:o.agg||Date.now()});ORD=ORD.map(x=>x.id===o.id?q:x)}
  const a={fase:Math.min(fase,5),msg:String(msg??o.msg??'').slice(0,1000),agg:Date.now()};await db.doc('avanzamento/'+o.id).set(a);AV[o.id]=a;unisci();
}
function ascolta(){
  const err=()=>avviso('Alcuni dati non si caricano: riapri la pagina tra poco'),J=d=>{try{return JSON.parse(d)}catch(e){return null}};
  const su=(c,f)=>db.collection(c).onSnapshot(s=>{f(s.docs.map(d=>[d.id,d.data()]));aggiorna()},err);
  su('creazioni',L=>RAW=L.map(([id,r])=>({id,tipo:r.tipo,nome:String(r.nome||''),agg:+r.agg||0,spec:J(r.spec)})).filter(r=>r.spec&&TIPO[r.tipo]).sort((a,b)=>b.agg-a.agg));
  su('approvazioni',L=>APPR=Object.fromEntries(L));
  for(const c of['collezioni','materiali','dati'])su(c,L=>AZ[c]=L.map(([id,r])=>({...J(r.j),id})).sort((a,b)=>c==='materiali'?String(a.nome).localeCompare(b.nome):(b.agg||0)-(a.agg||0)));
  su('ordini',L=>ORD=L.map(([id,r])=>({...J(r.j),id})).sort((a,b)=>(b.agg||0)-(a.agg||0)));
  su('avanzamento',L=>AV=Object.fromEntries(L));
  if(R.vero==='titolare'){su('costi',L=>COSTI=Object.fromEntries(L.map(([id,r])=>[id,J(r.j)||{}])));for(const c of['spedizioni','clienti','rettifiche'])su(c,L=>AZ[c]=L.map(([id,r])=>({...J(r.j),id})).sort((a,b)=>(b.agg||0)-(a.agg||0)))}
}
function barraRuolo(){
  const e=$('#ruolo');if(R.vero==='titolare'){e.innerHTML='';return}const o=R.editor?['stilista','laboratorio']:[R.ruolo];
  e.innerHTML=!R.pronto?'':o.length>1?`<label>Profilo <select id="sruolo">${o.map(r=>`<option value="${r}" ${r===R.ruolo?'selected':''}>${RUOLI[r]}</option>`).join('')}</select></label>`:`<span>${RUOLI[R.ruolo]}</span>`;
}
function imposta(r,ricorda=true){
  R.ruolo=r;document.body.dataset.ruolo=r;if(ricorda&&R.vero!=='titolare')try{localStorage.setItem('rmo.profilo',r)}catch(e){}
  R.pronto=true;U.ed=null;$('#chi').hidden=true;unisci();barraRuolo();
  const h=location.hash.slice(1),v=VISTE[h]?h:R.vuole||vista;apriVista(v);
}
async function riconosci(user){
  R.vuole=location.hash.slice(1)||vista;const o=user?await user.isOwner():false;R.editor=user?await user.canEdit():false;
  if(o){R.vero='titolare';imposta('titolare');return}
  R.vero='ospite';if(!R.editor){imposta('laboratorio');return}
  let p=null;try{p=localStorage.getItem('rmo.profilo')}catch(e){}
  if(p==='stilista'||p==='laboratorio')imposta(p);else $('#chi').hidden=false;
}
