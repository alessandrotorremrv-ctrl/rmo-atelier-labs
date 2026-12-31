// Re.Aum. semplice: un gesto per tutto (il pizzico), il prodotto sempre intero al centro, gli altri gesti solo se li accendi.
// ---- il prodotto sta in una zona sua: mai sopra i comandi, mai più grande dello spazio libero ----
RA.quanto=()=>{const b=G3.bx,D=G3.dove;if(!b||!D?.clientWidth||!G3.zoom)return.6;const W=D.clientWidth,H=D.clientHeight,l=ALATO()?Math.min(W-2*Math.max(200,W/2-430),W*.5):W*.8,k=ppm()/G3.zoom,x=Math.hypot(b.max.x,b.max.z)*2*k,y=(b.max.y*2+b.max.z*.4)*k;return clamp(Math.min(l/x,H*.56/y),.2,1.1)};
RA.quadra=(ms=420,gira)=>{if(!RA.on||!G3.viv)return;for(const q in RA.res)RA.res[q]=0;lMoto=false;porta({...(U.aperto?{}:{p:new THREE.Vector3()}),zoom:RA.quanto(),sca:1,rz:0,...(gira&&!U.aperto?{rx:.1,ry:-.42}:{})},ms)};
// se per qualunque motivo esce dalla sua zona mentre nessuno lo tiene, torna da solo
{const F0=RA.fisica;RA.fisica=dt=>{F0(dt);if(RA.libero||GS.avanzati||VR.on||provando())return;const M=Object.values(RA.mani).some(m=>m.giu);if(M){RA.qf=0;return}const p=posV(),R=G3.R||1;if(p.length()>R*.04){p.multiplyScalar(Math.exp(-dt/140));G3.ridisegna()}}}
RA.massimo=()=>GS.avanzati?3.2:2.2;
{const S0=RA.scorri;RA.scorri=dt=>{S0(dt);if(!RA.libero&&G3.sca>RA.massimo())G3.sca=RA.massimo()}}
{const D0=RA.dock;let chi='';RA.dock=()=>{D0();if(!RA.on)return;const c=$('#dock .rcat');if(c&&ALATO()&&!c.querySelector('.racen')){const b=document.createElement('button');b.className='racen';b.dataset.act='racentra';b.textContent='Centra';c.append(b);if(RA.tab==='cio'&&doc().spec.det?.length&&!$('#rcorpo .rtog')){const t=document.createElement('button');t.className='rtog';t.dataset.act='ratogli';t.textContent='Togli '+(DET.trova(DET.sel)?'quello scelto':'l\'ultimo');$('#rcorpo').append(t)}}
  const k=doc().spec.t+'|'+(doc().spec.base||'')+'|'+RA.tab+'|'+U.sv;if(k!==chi){chi=k;setTimeout(()=>RA.quadra(420),60)}};
 const A0=RA.avvia;RA.avvia=async()=>{chi='';await A0();if(RA.on){setTimeout(()=>RA.quadra(1,true),250);setTimeout(()=>RA.quadra(400,true),1300)}}}
Object.assign(AC_LAB,{racentra(){RA.quadra(420,true)},rapiu(){GS.avanzati=!GS.avanzati;try{localStorage.setItem('rmo.ges3',GS.avanzati?'1':'0')}catch(e){}$('[data-act=rapiu]').setAttribute('aria-pressed',GS.avanzati);RA.sk='';RA.eco(GS.avanzati?'Più gesti accesi: li trovi in «?»':'Solo pizzico e due mani')},
 ratogli(){const s=doc().spec;if(!s.det?.length)return;const id=DET.trova(DET.sel)?DET.sel:s.det[s.det.length-1].id;s.det=s.det.filter(d=>d.id!==id);if(!s.det.length)delete s.det;DET.sel=null;fatto();RA.kd='';RA.dock()}});
$('[data-act=rapiu]')?.setAttribute('aria-pressed',GS.avanzati);
// ---- mira: conta il comando su cui eri un attimo prima di chiudere le dita, non quello su cui la mano scivola ----
RA.mirato=(m,t,x,y)=>{const q=m.mirE;if(q&&t-m.mirT<320&&q.isConnected&&!q.disabled&&Math.hypot(m.x-m.mirX,m.y-m.mirY)<90)return q;return RA.sotto(x,y)};
{const L0=RA.leggi;RA.leggi=(L,T)=>{L0(L,T);const t=performance.now();for(const m of Object.values(RA.mani)){if(m.giu)continue;if(m.el&&m.r>.3){m.mirE=m.el;m.mirT=t;m.mirX=m.x;m.mirY=m.y}}}}
// ---- sui comandi il pizzico agisce subito; ciondoli, pietre e pezzi restano tra le dita finché non apri ----
{const S0=RA.stringe;RA.stringe=(m,b,t)=>{m.fattoT=false;S0(m,b,t);if(m.modo!=='tasto'||!m.el||!ALATO())return;const e=m.el;RA.onda(m.x,m.y);if(m.sw&&['det','gemma','pezzo'].includes(m.sw.set)){m.modo='porta';m.el=null;m.zo='';m.mano=1;$('#ragoccia').innerHTML=m.sw.h;$('#ragoccia').hidden=false;suono('prendi');RA.eco('Portalo sul prodotto e apri le dita');return}m.mano=0;m.fattoT=true;suono('tic');e.click()};
 const L0=RA.lascia;RA.lascia=(m,t)=>{if(m.modo==='porta'&&m.mano){m.mano=0;const b=$('#man').getBoundingClientRect();if(!DET.colpo(m.x+b.left,m.y+b.top)){m.modo='';$('#ragoccia').hidden=true;RA.eco('Lascialo sopra il prodotto');return}}L0(m,t);if(RA.tab==='cio'){RA.kd='';RA.dock()}}}
// trascinare un colore già scelto sul prodotto: solo con un movimento largo
{const M0=RA.muove;RA.muove=(m,b,t)=>{if(m.modo==='tasto'&&m.fattoT&&ALATO()&&!(m.sw&&m.x0-m.x>110)){m.lx=m.x;m.ly=m.y;m.mv=Math.max(m.mv||0,Math.hypot(m.x-m.x0,m.y-m.y0));if(m.el&&m.mv>50&&m.sw){const r=$('#dockr');if(r&&r.scrollHeight>r.clientHeight+4)RA.trascina(m,m.x)}return}M0(m,b,t)}}
