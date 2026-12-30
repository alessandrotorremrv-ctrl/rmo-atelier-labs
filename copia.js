// Copia di sicurezza: tutto l'archivio in un solo file, uguale per la pagina su Claude e per la versione autonoma
const COPIA={racc:['creazioni','costi','approvazioni','ordini','avanzamento','collezioni','materiali','dati','clienti','spedizioni','rettifiche']};
COPIA.leggi=c=>new Promise((ok,no)=>{let via=null,fine=false;const t=setTimeout(()=>{fine=true;via&&via();no(new Error('i dati non arrivano, riprova tra poco'))},15000);via=db.collection(c).onSnapshot(s=>{if(fine||s.metadata?.fromCache)return;fine=true;clearTimeout(t);ok(s.docs.map(d=>[d.id,copia(d.data())]));setTimeout(()=>via&&via())},e=>{if(fine)return;fine=true;clearTimeout(t);no(e)})});
COPIA.immagini=t=>[...new Set([...t.matchAll(/(?:img|logo)\\*":\\*"([\w.-]+)\\*"/g)].map(m=>m[1]))];
COPIA.dati=async()=>{const o={rmo:1,data:new Date().toISOString(),doc:{},img:{},persi:0};if(db)for(const c of COPIA.racc)o.doc[c]=await COPIA.leggi(c);else o.locale={CREA,AZ};
  for(const id of COPIA.immagini(JSON.stringify(o)))try{let u=IMG[id];if(!u){const i=await carica('/_blob/'+id),c=tela(i.naturalWidth,i.naturalHeight);c.getContext('2d').drawImage(i,0,0);u=c.toDataURL('image/webp',.92)}o.img[id]=u}catch(e){o.persi++}return o};
COPIA.salva=async()=>{avviso('Preparo la copia di sicurezza…');try{const o=await COPIA.dati(),n=(o.doc.creazioni||o.locale?.CREA||[]).length,f=`RMO copia ${oggi()}.json`,b=new Blob([JSON.stringify(o)],{type:'application/json'});if(!downloads)return avviso('Il download non è disponibile qui');await downloads.save({filename:f,data:b});avviso(`Copia pronta: ${n} ${n===1?'progetto':'progetti'}${o.persi?`, ${o.persi} immagini non trovate`:''}`)}catch(e){if(e.code!=='declined')avviso('Copia non riuscita: '+(e.message||'riprova'))}};
COPIA.apri=async f=>{let o;try{o=JSON.parse(await f.text())}catch(e){return avviso('Questo file non è una copia di RMO Atelier Labs')}if(o?.rmo!==1||!o.doc&&!o.locale)return avviso('Questo file non è una copia di RMO Atelier Labs');
  if(!db)return avviso('L\'archivio non è disponibile: ricarica la pagina');avviso('Ripristino in corso, non chiudere…');
  try{const m={};for(const[id,u]of Object.entries(o.img||{})){if(!/^data:image\//.test(u))continue;if(assets){const i=await carica(u),c=tela(i.naturalWidth||i.width,i.naturalHeight||i.height);c.getContext('2d').drawImage(i,0,0);const b=await new Promise(r=>c.toBlob(r,'image/webp',.92)),r=await assets.upload(b);IMG[r.id]=u;m[id]=r.id}}
   const cam=t=>t.replace(/((?:img|logo)\\*":\\*")([\w.-]+)(\\*")/g,(x,a,id,z)=>m[id]?a+m[id]+z:x);let D_=o.doc||{};
   if(o.locale){D_={};for(const c of o.locale.CREA||[])await scriviCrea(JSON.parse(cam(JSON.stringify(c))));for(const k in o.locale.AZ||{})for(const r of o.locale.AZ[k])await scriviAz(k,JSON.parse(cam(JSON.stringify(r))))}
   let n=0;for(const c of COPIA.racc)for(const[id,d]of D_[c]||[])if(/^[\w.-]+$/.test(id)&&d&&typeof d==='object'){await db.doc(c+'/'+id).set(JSON.parse(cam(JSON.stringify(d))));n++}
   avviso('Ripristino completato');setTimeout(()=>location.reload(),1200)}catch(e){avviso('Ripristino interrotto: '+(e.message||'riprova')+'. I dati già presenti restano al loro posto')}};
COPIA.barra=()=>{const e=$('#copia');if(e)e.hidden=!tit()};
const AC_COPIA={copiaSalva(){COPIA.salva()}};
document.addEventListener('change',e=>{if(e.target.id==='copiaf'&&e.target.files[0]){const f=e.target.files[0];e.target.value='';COPIA.apri(f)}});
