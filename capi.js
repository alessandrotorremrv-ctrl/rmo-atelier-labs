// RMO Atelier: utilità, tessuti, motivi, manichino e capi parametrici (tutto SVG)
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mix=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), S=t=>.5-.5*Math.cos(Math.PI*clamp(t,0,1));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const n1=v=>Math.round(v*10)/10, copia=o=>JSON.parse(JSON.stringify(o)), caso=a=>a[Math.floor(Math.random()*a.length)];
const IMG={}; let onImg=()=>{};              // id immagine -> data URL
function immagine(id){
  if(IMG[id])return IMG[id];
  if(id&&IMG[id]===undefined&&/^[\w.-]+$/.test(id)&&!id.startsWith('loc-')){
    IMG[id]='';const i=new Image();
    i.onload=()=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);IMG[id]=c.toDataURL('image/webp',.9);onImg()};
    i.src='/_blob/'+id;
  }
  return '';
}
const COLORI=['#f4efe6','#e3d2ba','#c8b094','#a8713f','#6b3f22','#3f2414','#121214','#3a3a40','#8a8d94','#7d1423','#a50f22','#c4576a','#e9c3c6','#c46a2b','#d9a93b','#5d6b3a','#0d4a3c','#2f7a78','#2b4a78','#16203a','#3c1a5b','#b7a6cf'];
const TESSUTI={
  tinta:'Tinta unita',righe:'Righe',gessato:'Gessato',vichy:'Vichy',tartan:'Tartan',pois:'Pois',fiori:'Fiori',spigato:'Spigato',
  piedipoule:'Pied-de-poule',leopardo:'Leopardo',denim:'Denim',maglia:'Maglia',paillettes:'Paillettes',pizzo:'Pizzo',onde:'Onde',foto:'Mia immagine'};
const TRAMA={
  righe:[24,(a,b)=>`<rect width="11" height="24" fill="${b}"/>`],
  gessato:[18,(a,b)=>`<rect width="1.4" height="18" fill="${b}"/>`],
  vichy:[24,(a,b)=>`<rect width="12" height="24" fill="${b}" opacity=".55"/><rect width="24" height="12" fill="${b}" opacity=".55"/>`],
  tartan:[60,(a,b)=>`<rect width="22" height="60" fill="${b}" opacity=".45"/><rect width="60" height="22" fill="${b}" opacity=".45"/><path d="M40 0V60M0 40H60" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M46 0V60M0 46H60" stroke="#111" stroke-width="2.5" opacity=".5"/>`],
  pois:[26,(a,b)=>`<circle cx="6.5" cy="6.5" r="4.6" fill="${b}"/><circle cx="19.5" cy="19.5" r="4.6" fill="${b}"/>`],
  fiori:[56,(a,b)=>[[14,15,1,b],[42,40,1.15,b],[42,10,.6,'#fff'],[12,44,.65,'#fff']].map(([x,y,s,c])=>`<g transform="translate(${x} ${y}) scale(${s})">${[0,72,144,216,288].map(r=>`<ellipse cy="-6.5" rx="4.2" ry="6" fill="${c}" transform="rotate(${r})"/>`).join('')}<circle r="3" fill="#ffd23f"/></g>`).join('')+`<path d="M22 24q5 3 5 9M30 48q-5 0-7 5" stroke="#4d7a3c" stroke-width="2" fill="none"/>`],
  spigato:[20,(a,b)=>`<path d="M0 0L10 10L20 0M0 7L10 17L20 7M0 14L10 24L20 14M0 -7L10 3L20 -7" stroke="${b}" stroke-width="2.4" fill="none"/>`],
  piedipoule:[32,(a,b)=>`<path d="M0 0H16V16H32V24L24 16H16L24 24V32H16V24L8 32H0L16 16H0Z M24 0H32V8Z" fill="${b}"/>`],
  leopardo:[64,(a,b)=>[[12,12,0],[42,8,50],[28,32,110],[55,34,20],[10,48,70],[42,56,150]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="6" ry="4.5" fill="${b}" opacity=".35"/><path d="M-8 -1Q-7 -8 0 -7M4 -7Q10 -4 8 2M5 6Q0 9 -5 6" stroke="${b}" stroke-width="4" stroke-linecap="round" fill="none"/></g>`).join('')],
  denim:[8,(a,b)=>`<path d="M-2 10L10 -2M-2 2L2 -2M6 10L10 6" stroke="#fff" stroke-width="1" opacity=".28"/><path d="M0 0V8" stroke="${b}" stroke-width=".8" opacity=".35"/>`],
  maglia:[12,(a,b)=>`<path d="M1 1L6 7L11 1M1 7L6 13L11 7M1 -5L6 1L11 -5" stroke="${b}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".55"/>`],
  paillettes:[16,(a,b)=>[[0,0],[16,0],[8,8],[0,16],[16,16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7.6" fill="${b}" stroke="#0004"/><path d="M${x-5} ${y-2}a5.5 5.5 0 0 1 7 -4" stroke="#fff" stroke-width="2" fill="none" opacity=".85"/>`).join('')],
  pizzo:[36,(a,b)=>`<path d="M0 0L36 36M36 0L0 36" stroke="${b}" stroke-width="1"/>${[0,60,120,180,240,300].map(r=>`<ellipse cx="18" cy="10" rx="3.4" ry="7" fill="${b}" opacity=".9" transform="rotate(${r} 18 18)"/>`).join('')}<circle cx="0" cy="18" r="3" fill="${b}"/><circle cx="36" cy="18" r="3" fill="${b}"/>`],
  onde:[40,(a,b)=>`<path d="M0 10Q10 0 20 10T40 10M0 30Q10 20 20 30T40 30" stroke="${b}" stroke-width="6" fill="none"/>`]
};
let conta=0;
let LATO='fronte',TEC=false;            // vista corrente: fronte o retro, colore o disegno tecnico
const con=(op,f)=>{const a=LATO,b=TEC;LATO=op?.lato||'fronte';TEC=!!op?.tec;try{return f()}finally{LATO=a;TEC=b}};
const col=(c,d='#888888')=>/^#[0-9a-f]{6}$/i.test(c)?c:d;
function Banco(){            // raccoglie le <defs> di un disegno
  const id='r'+(++conta),defs=[`<linearGradient id="${id}o" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity=".03"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>`];
  let k=0;
  return{id,defs,
    stoffa(f){
      if(TEC)return'#ffffff';
      const a=col(f.a),b=col(f.b,'#ffffff'),t=f.t;
      if(t==='foto'){
        const u=immagine(f.img);if(!u)return a;
        const p=id+'p'+k++,z=160*(f.s||1);
        defs.push(`<pattern id="${p}" width="${z}" height="${z}" patternUnits="userSpaceOnUse" patternTransform="rotate(${+f.r||0})"><image href="${u}" width="${z}" height="${z}" preserveAspectRatio="xMidYMid slice"/></pattern>`);
        return`url(#${p})`;
      }
      const T=TRAMA[t];if(!T)return a;
      const p=id+'p'+k++;
      defs.push(`<pattern id="${p}" width="${T[0]}" height="${T[0]}" patternUnits="userSpaceOnUse" patternTransform="rotate(${+f.r||0}) scale(${+f.s||1})"><rect width="${T[0]}" height="${T[0]}" fill="${a}" ${t==='pizzo'?'opacity=".3"':''}/>${T[1](a,b)}</pattern>`);
      return`url(#${p})`;
    },
    metallo(c){
      if(TEC)return'#ffffff';
      const p=id+'m'+k++,g=col(c,'#d9a93b');
      defs.push(`<linearGradient id="${p}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${g}"/><stop offset=".3" stop-color="#fff"/><stop offset=".5" stop-color="${g}"/><stop offset="1" stop-color="#3a2a10"/></linearGradient>`);
      return`url(#${p})`;
    },
    forma(d,p,z,x=''){if(TEC)return`<path ${z?`data-z="${z}"`:''} d="${d}" fill="#fff" fill-rule="evenodd" stroke="#111" stroke-width="1.7" stroke-linejoin="round"/>`;return`<g ${z?`data-z="${z}"`:''}><path d="${d}" fill="${p}" fill-rule="evenodd" ${x}/><path d="${d}" fill="url(#${id}o)" fill-rule="evenodd" stroke="#1a0d1c" stroke-opacity=".45" stroke-width="1.4" stroke-linejoin="round"/></g>`},
    taglio(d,s){const p=id+'c'+k++;defs.push(`<clipPath id="${p}"><path d="${d}"/></clipPath>`);return`<g clip-path="url(#${p})">${s}</g>`}
  };
}
const linea=(d,w=1.4,o=.35,x='')=>`<path d="${d}" fill="none" stroke="#1a0d1c" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" ${x} pointer-events="none"/>`;
const bottone=(x,y,c,r=4.5)=>TEC?`<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="#fff" stroke="#111" stroke-width="1.3"/>`:`<g pointer-events="none"><circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${col(c)}" stroke="#1a0d1c" stroke-opacity=".55"/><circle cx="${n1(x-r*.28)}" cy="${n1(y)}" r="${r*.18}" fill="#0008"/><circle cx="${n1(x+r*.28)}" cy="${n1(y)}" r="${r*.18}" fill="#0008"/></g>`;

const MOTIVI={
  cuore:['Cuore',(a)=>`<path d="M0 40C-60 0-42-42-18-38Q-4-36 0-20Q4-36 18-38C42-42 60 0 0 40Z" fill="${a}"/><path d="M-30-14Q-28-28-17-29" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/>`],
  stella:['Stella',a=>`<path d="M0-46L12-15L45-14L19 7L28 39L0 20L-28 39L-19 7L-45-14L-12-15Z" fill="${a}" stroke="${a}" stroke-width="4" stroke-linejoin="round"/>`],
  fiore:['Margherita',(a,b)=>[...Array(10)].map((_,i)=>`<ellipse cy="-27" rx="9" ry="19" fill="${a}" stroke="#0002" transform="rotate(${i*36})"/>`).join('')+`<circle r="13" fill="${b}"/>`],
  rosa:['Rosa',(a,b)=>`<path d="M-46 22Q-30 6-14 20Q-24 40-46 22ZM46 22Q30 6 14 20Q24 40 46 22Z" fill="${b}"/><circle cy="-4" r="31" fill="${a}"/><path d="M-22-6A22 22 0 0 1 20-14M22-2A22 22 0 0 1-12 16M-12-4A12 12 0 0 1 10-10M10 0A11 11 0 0 1-8 6M-3-3a4 4 0 1 1 4 4" stroke="#0006" stroke-width="3.5" fill="none" stroke-linecap="round"/>`],
  farfalla:['Farfalla',(a,b)=>[-1,1].map(s=>`<g transform="scale(${s} 1)"><path d="M3-4C14-46 50-42 45-14C42 2 20 4 3 2Z" fill="${a}"/><path d="M3 4C24 4 40 16 30 32C20 44 6 24 3 8Z" fill="${b}"/><circle cx="29" cy="-22" r="6" fill="#fff" opacity=".7"/><path d="M1-16Q6-34 15-38" stroke="#221" stroke-width="2" fill="none"/></g>`).join('')+`<ellipse rx="4" ry="20" fill="#221a24"/>`],
  fiocco:['Fiocco',(a,b)=>`<path d="M-4 6L-22 44L-10 40L-2 46L2 10ZM4 6L22 44L10 40L2 46L-2 10Z" fill="${b}"/><path d="M0 0C-20-28-48-30-46-2C-46 24-20 18 0 4ZM0 0C20-28 48-30 46-2C46 24 20 18 0 4Z" fill="${a}"/><path d="M-8 0Q-26-10-36-6M8 0Q26-10 36-6" stroke="#0004" stroke-width="2.5" fill="none"/><rect x="-9" y="-10" width="18" height="21" rx="6" fill="${b}"/>`],
  luna:['Luna',a=>`<path d="M14-44A45 45 0 1 0 40 28A38 38 0 0 1 14-44Z" fill="${a}"/>`],
  fulmine:['Fulmine',a=>`<path d="M10-47L-28 8H-3L-12 47L28-12H3Z" fill="${a}"/>`],
  ciliegie:['Ciliegie',(a,b)=>`<path d="M-18 18Q-10-20 14-40Q16-8 22 20" stroke="${b}" stroke-width="4" fill="none"/><path d="M14-40Q38-46 44-26Q24-20 14-40Z" fill="${b}"/><circle cx="-20" cy="26" r="17" fill="${a}"/><circle cx="22" cy="28" r="17" fill="${a}"/><path d="M-30 21q3-7 9-7M12 23q3-7 9-7" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`],
  corona:['Corona',(a,b)=>`<path d="M-42 28L-46-18L-22 2L0-34L22 2L46-18L42 28Z" fill="${a}" stroke="#0003"/><path d="M-42 28H42V38H-42Z" fill="${a}" stroke="#0004"/><circle cy="14" r="6" fill="${b}"/><circle cx="-24" cy="16" r="4.5" fill="${b}"/><circle cx="24" cy="16" r="4.5" fill="${b}"/>`],
  occhio:['Occhio',(a,b)=>`<path d="M-46 0Q0-46 46 0Q0 46-46 0Z" fill="#fff" stroke="${b}" stroke-width="5"/><circle r="17" fill="${a}"/><circle r="8" fill="#111"/><circle cx="-5" cy="-6" r="3.5" fill="#fff"/>`],
  sole:['Sole',(a,b)=>[...Array(12)].map((_,i)=>`<path d="M-6-28L0-47L6-28Z" fill="${b}" transform="rotate(${i*30})"/>`).join('')+`<circle r="25" fill="${a}"/>`],
  bottoneM:['Bottone',(a)=>`<circle r="40" fill="${a}" stroke="#0005" stroke-width="3"/><circle r="29" fill="none" stroke="#0004" stroke-width="4"/>${[[-9,-9],[9,-9],[-9,9],[9,9]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#0009"/>`).join('')}`],
  borchia:['Borchia',a=>`<path d="M0-40L40 0L0 40L-40 0Z" fill="${a}"/><path d="M0-40L0 0L-40 0Z" fill="#fff" opacity=".55"/><path d="M40 0L0 0L0 40Z" fill="#000" opacity=".4"/>`],
  strass:['Strass',a=>`<circle r="38" fill="${a}"/><path d="M0-38L16-16H-16ZM38 0L16 16V-16ZM0 38L-16 16H16ZM-38 0L-16-16V16Z" fill="#fff" opacity=".4"/><rect x="-16" y="-16" width="32" height="32" fill="#fff" opacity=".6"/>`],
  toppa:['Toppa',(a,b)=>`<circle r="42" fill="${a}"/><circle r="36" fill="none" stroke="${b}" stroke-width="3" stroke-dasharray="7 5"/>`],
  tasca:['Tasca',(a,b)=>`<path d="M-34-40H34V24L0 42L-34 24Z" fill="${a}" stroke="#0005"/><path d="M-28-28H28M-28-34V20L0 35L28 20V-34" stroke="${b}" stroke-width="2.5" fill="none" stroke-dasharray="6 4"/>`],
  frangia:['Frange',(a)=>`<rect x="-48" y="-40" width="96" height="9" fill="${a}"/>`+[...Array(16)].map((_,i)=>`<path d="M${-46+i*6.1}-32q${i%2?3:-3} 36 0 ${64+i%3*5}" stroke="${a}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`).join('')]
};
const FONT={"Italiana":'Elegante',"Pacifico":'Corsivo',"Bungee":'Urbano',"Special Elite":'Macchina da scrivere',"Hanken Grotesk":'Pulito'};

function manichino(){
  const lato=s=>`<g transform="translate(300 0) scale(${s} 1)">
  <path d="M60 158Q82 162 87 200L103 292L120 402Q126 424 122 446Q112 458 107 440L100 404L80 300L62 214Z" fill="#e7d3c8"/>
  <path d="M0 395L64 372Q70 450 54 560Q56 640 38 728L48 764Q30 774 20 762L18 728Q12 640 14 560Q8 470 2 410Z" fill="#e7d3c8"/></g>`;
  return`<g pointer-events="none">${lato(-1)}${lato(1)}
  <path d="M284 100H316V134Q322 146 366 156Q378 180 358 212Q352 250 342 288Q350 330 365 372Q350 408 300 414Q250 408 235 372Q250 330 258 288Q248 250 242 212Q222 180 234 156Q278 146 284 134Z" fill="#efdfd5"/>
  <ellipse cx="300" cy="68" rx="33" ry="44" fill="#efdfd5"/>
  <path d="M308 25A33 44 0 0 1 308 111Q330 70 308 25ZM316 112V134Q322 146 366 156Q378 180 358 212Q352 250 342 288Q350 330 365 372Q350 402 322 411Q345 330 326 288Q342 220 340 170Q312 150 308 134Z" fill="#b98f86" opacity=".28"/>
  <path d="M300 160V396M259 288Q300 296 341 288M284 118Q300 124 316 118" stroke="#b98f86" stroke-width="1" fill="none" opacity=".7"/>
  <ellipse cx="300" cy="782" rx="96" ry="8" fill="#000" opacity=".12"/></g>`;
}

// ---- linee: donna, unisex, uomo (cambiano corpo, proporzioni e taglie) ----
const LINEE={donna:'Donna',uomo:'Uomo',unisex:'Unisex'},kLinea=sp=>({uomo:1,unisex:.5})[sp?.linea]||0;
const figura=sp=>{const k=kLinea(sp);return{k,t:mix(60,65,k),v:mix(43,53,k),f:mix(66,62,k),s:mix(0,8,k),kk:mix(.36,.39,k),ks:mix(.27,.285,k)}};
const TG={donna:['38','40','42','44','46','48'],uomo:['44','46','48','50','52','54'],unisex:['XS','S','M','L','XL','XXL']},taglieDi=d=>TG[d?.spec?.linea]||TG.donna; // la terza è la taglia base
// ---- capi ----
const r1=(k,l)=>({k,l}), sc=(k,l,o)=>({k,l,o});
const SCOLLI={tondo:'Girocollo',v:'A V',quadro:'Quadrato',barca:'Barca',alto:'Collo alto',cuore:'A cuore',spalline:'Spalline sottili',mono:'Monospalla'};
const MANICHE={no:'Senza',aderente:'Aderenti',dritta:'Dritte',campana:'A campana',sbuffo:'A sbuffo',kimono:'Kimono'};
const COLLETTI={no:'Nessuno',camicia:'Camicia',revers:'Revers',coreana:'Coreana',cappuccio:'Cappuccio',fiocco:'Fiocco',volant:'Volant'};
const CHIUSURE={no:'Nessuna',bottoni:'Bottoni',doppio:'Doppiopetto',zip:'Zip',lacci:'Lacci'};
const TASCHE={no:'Nessuna',petto:'Taschino',toppa:'A toppa',filetto:'A filetto',canguro:'A canguro'};
const ORLI={dritto:'Dritto',asim:'Asimmetrico',stondato:'Stondato',punta:'A punta'};
const CINTURE={no:'Senza',tessuto:'In tessuto',fibbia:'Con fibbia'};
const SCHEMA_CAPO={
  sopra:{forma:[r1('lung','Lunghezza'),r1('ampio','Ampiezza'),r1('vita','Punto vita'),r1('svasa','Svasatura'),r1('spalle','Spalle'),sc('scollo','Scollo',SCOLLI),r1('prof','Profondità scollo'),r1('aperto','Larghezza scollo'),sc('manica','Maniche',MANICHE),r1('manL','Lunghezza maniche')],
    dett:[sc('collo','Colletto',COLLETTI),sc('chiusura','Chiusura',CHIUSURE),sc('tasche','Tasche',TASCHE),sc('orlo','Orlo',ORLI),sc('cintura','Cintura',CINTURE),r1('pieghe','Pieghe'),r1('balze','Balze'),r1('spacco','Spacco'),r1('bordo','Bordo a contrasto')]},
  gonna:{forma:[r1('lung','Lunghezza'),r1('ampio','Ampiezza'),r1('svasa','Svasatura'),r1('alta','Vita alta')],dett:[sc('orlo','Orlo',ORLI),sc('chiusura','Chiusura',CHIUSURE),sc('cintura','Cintura',CINTURE),r1('pieghe','Pieghe'),r1('balze','Balze'),r1('spacco','Spacco'),r1('bordo','Bordo a contrasto')]},
  pantaloni:{forma:[r1('lung','Lunghezza'),r1('gamba','Larghezza gamba'),r1('ampio','Ampiezza fianchi'),r1('alta','Vita alta')],dett:[sc('tasche','Tasche',{no:'Nessuna',filetto:'Oblique',toppa:'Cargo'}),sc('cintura','Cintura',CINTURE),r1('piega','Piega stirata'),r1('bordo','Risvolto')]},
  libera:{forma:[],dett:[sc('chiusura','Chiusura',CHIUSURE),r1('bordo','Bordo a contrasto')]}
};
SCHEMA_CAPO.tuta={forma:[...SCHEMA_CAPO.sopra.forma.filter(x=>!['lung','svasa','vita'].includes(x.k)),r1('gambaL','Lunghezza gamba'),r1('gamba','Larghezza gamba')],dett:SCHEMA_CAPO.sopra.dett.filter(x=>['collo','chiusura','cintura','bordo'].includes(x.k))};
const BASE_CAPO={lung:.35,ampio:.35,vita:.3,svasa:0,spalle:.3,scollo:'tondo',prof:.15,aperto:.25,manica:'dritta',manL:.3,collo:'no',chiusura:'no',tasche:'no',orlo:'dritto',cintura:'no',pieghe:0,balze:0,spacco:0,bordo:0,alta:.6,gamba:.3,gambaL:.95,piega:0};
const fab=(t,a,b='#ffffff',s=1,r=0)=>({t,a,b,s,r});
const MODELLI=[
  ['Blazer Milano','sopra',{lung:.36,ampio:.4,vita:.6,spalle:.65,scollo:'v',prof:.75,manica:'dritta',manL:1,collo:'revers',chiusura:'doppio',tasche:'filetto'},{t:'tinta',a:'#121214',b:'#ffffff',s:1,r:0,f:'lana'},null,{t:'tinta',a:'#121214',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['Cappotto Brera','sopra',{lung:.74,ampio:.7,vita:.5,svasa:.22,spalle:.6,scollo:'v',prof:.5,manica:'dritta',manL:1,collo:'revers',chiusura:'doppio',cintura:'tessuto',tasche:'toppa'},{t:'tinta',a:'#b48a63',b:'#ffffff',s:1,r:0,f:'lana'},null,{t:'tinta',a:'#b48a63',b:'#ffffff',s:1,r:0,f:'lana'}],
  ['Abito Scala','sopra',{lung:1,ampio:0,vita:1,svasa:.75,scollo:'cuore',manica:'no',spacco:.8},{t:'tinta',a:'#7d1423',b:'#ffffff',s:1,r:0,f:'raso'},null,{t:'tinta',a:'#7d1423',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['Sottoveste Seta','sopra',{lung:.8,ampio:.12,vita:.62,svasa:.2,scollo:'spalline',manica:'no'},{t:'tinta',a:'#c8b094',b:'#ffffff',s:1,r:0,f:'raso'},null,{t:'tinta',a:'#c8b094',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['Abito Amalfi','sopra',{lung:.58,ampio:.12,vita:1,svasa:.6,scollo:'quadro',aperto:.7,prof:.3,manica:'sbuffo',manL:.3,cintura:'tessuto'},{t:'fiori',a:'#16203a',b:'#c4576a',s:1,r:0,f:'tela'},null,{t:'tinta',a:'#16203a',b:'#ffffff',s:1,r:0,f:'tela'}],
  ['Tubino','sopra',{lung:.56,ampio:.03,vita:.95,scollo:'barca',manica:'aderente',manL:.65},{t:'tinta',a:'#121214',b:'#ffffff',s:1,r:0,f:'lana'},null,{t:'tinta',a:'#121214',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['Camicia Popeline','sopra',{lung:.34,ampio:.3,manica:'dritta',manL:1,collo:'camicia',chiusura:'bottoni',tasche:'petto',orlo:'stondato'},{t:'gessato',a:'#f4efe6',b:'#2b4a78',s:0.8,r:0,f:'tela'},null,{t:'tinta',a:'#f4efe6',b:'#ffffff',s:1,r:0,f:'tela'}],
  ['Blusa Fiocco','sopra',{lung:.3,ampio:.4,vita:.3,manica:'sbuffo',manL:1,collo:'fiocco'},{t:'tinta',a:'#e9c3c6',b:'#ffffff',s:1,r:0,f:'raso'},null,{t:'tinta',a:'#e9c3c6',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['T-shirt Essenziale','sopra',{lung:.29,ampio:.38,manica:'dritta',manL:.24},{t:'tinta',a:'#f4efe6',b:'#ffffff',s:1,r:0,f:'tela'},null,{t:'tinta',a:'#f4efe6',b:'#ffffff',s:1,r:0,f:'tela'},'unisex'],
  ['Dolcevita','sopra',{lung:.3,ampio:.16,vita:.35,scollo:'alto',manica:'aderente',manL:1},{t:'tinta',a:'#0d4a3c',b:'#ffffff',s:1,r:0,f:'maglia'},null,{t:'tinta',a:'#0d4a3c',b:'#ffffff',s:1,r:0,f:'maglia'}],
  ['Felpa Studio','sopra',{lung:.32,ampio:.8,manica:'dritta',manL:1,collo:'cappuccio',tasche:'canguro',bordo:.4},{t:'tinta',a:'#8a8d94',b:'#ffffff',s:1,r:0,f:'tela'},null,{t:'tinta',a:'#8a8d94',b:'#ffffff',s:1,r:0,f:'tela'},'unisex'],
  ['Top Gala','sopra',{lung:.12,ampio:.05,vita:.7,scollo:'spalline',manica:'no'},{t:'paillettes',a:'#a8713f',b:'#d9a93b',s:0.6,r:0,f:'lame'},null,{t:'tinta',a:'#6b3f22',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['Gonna Plissé','gonna',{lung:.72,svasa:.5,pieghe:1},{t:'tinta',a:'#0d4a3c',b:'#ffffff',s:1,r:0,f:'raso'},null,{t:'tinta',a:'#0d4a3c',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['Gonna Highland','gonna',{lung:.3,svasa:.4},{t:'tartan',a:'#7d1423',b:'#16203a',s:0.9,r:0,f:'lana'},null,{t:'tinta',a:'#121214',b:'#ffffff',s:1,r:0,f:'liscia'}],
  ['Pantalone Sartoriale','pantaloni',{lung:.97,gamba:.35,piega:1,tasche:'filetto'},{t:'gessato',a:'#16203a',b:'#8a8d94',s:0.9,r:0,f:'lana'},null,{t:'tinta',a:'#3f2414',b:'#ffffff',s:1,r:0,f:'liscia'}],
  ['Pantalone Palazzo','pantaloni',{lung:1,gamba:.9,piega:.6,alta:.9,cintura:'tessuto'},{t:'tinta',a:'#e3d2ba',b:'#ffffff',s:1,r:0,f:'raso'},null,{t:'tinta',a:'#e3d2ba',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['Jeans','pantaloni',{lung:.94,gamba:.2,ampio:.1,tasche:'filetto',bordo:.35,cintura:'fibbia'},{t:'denim',a:'#2b4a78',b:'#16203a',s:1,r:0,f:'denim'},null,{t:'tinta',a:'#a8713f',b:'#ffffff',s:1,r:0,f:'liscia'}],
  ['Bermuda','pantaloni',{lung:.22,gamba:.5,ampio:.35,piega:.8,tasche:'filetto'},{t:'tinta',a:'#c8b094',b:'#ffffff',s:1,r:0,f:'tela'},null,{t:'tinta',a:'#c8b094',b:'#ffffff',s:1,r:0,f:'tela'}],
  ['Tuta Sera','tuta',{scollo:'v',prof:.4,manica:'kimono',manL:.3,gambaL:1,gamba:.6,cintura:'tessuto'},{t:'tinta',a:'#121214',b:'#ffffff',s:1,r:0,f:'raso'},null,{t:'tinta',a:'#d9a93b',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['Sagoma libera','libera',{manica:'no'},{t:'tinta',a:'#c46a2b',b:'#ffffff',s:1,r:0,f:'raso'},null,{t:'tinta',a:'#c46a2b',b:'#ffffff',s:1,r:0,f:'raso'}],
  ['Completo Torino','sopra',{lung:.38,ampio:.4,vita:.35,spalle:.55,scollo:'v',prof:.75,manica:'dritta',manL:1,collo:'revers',chiusura:'bottoni',tasche:'filetto'},{t:'tinta',a:'#16203a',b:'#ffffff',s:1,r:0,f:'lana'},null,{t:'tinta',a:'#16203a',b:'#ffffff',s:1,r:0,f:'lana'},'uomo'],
  ['Cappotto Langhe','sopra',{lung:.66,ampio:.65,vita:.15,svasa:.1,spalle:.6,scollo:'v',prof:.5,manica:'dritta',manL:1,collo:'revers',chiusura:'doppio',tasche:'toppa'},{t:'spigato',a:'#3a3a40',b:'#121214',s:0.6,r:0,f:'lana'},null,{t:'tinta',a:'#121214',b:'#ffffff',s:1,r:0,f:'lana'},'uomo'],
  ['Camicia Oxford','sopra',{lung:.36,ampio:.35,vita:.1,manica:'dritta',manL:1,collo:'camicia',chiusura:'bottoni',tasche:'petto',orlo:'stondato'},{t:'tinta',a:'#c5d4e6',b:'#ffffff',s:1,r:0,f:'tela'},null,{t:'tinta',a:'#c5d4e6',b:'#ffffff',s:1,r:0,f:'tela'},'uomo'],
  ['Camicia Coreana','sopra',{lung:.36,ampio:.4,vita:.05,manica:'dritta',manL:1,collo:'coreana',chiusura:'bottoni',orlo:'stondato'},{t:'righe',a:'#f4efe6',b:'#a8713f',s:0.6,r:0,f:'tela'},null,{t:'tinta',a:'#f4efe6',b:'#ffffff',s:1,r:0,f:'tela'},'uomo'],
  ['Maglione Alpi','sopra',{lung:.32,ampio:.5,vita:.05,manica:'dritta',manL:1,bordo:.4},{t:'tinta',a:'#c8b094',b:'#ffffff',s:1,r:0,f:'maglia'},null,{t:'tinta',a:'#c8b094',b:'#ffffff',s:1,r:0,f:'maglia'},'uomo'],
  ['Giubbotto Pilota','sopra',{lung:.26,ampio:.6,vita:.1,spalle:.5,manica:'dritta',manL:1,collo:'coreana',chiusura:'zip',tasche:'filetto',bordo:.4},{t:'tinta',a:'#3f2414',b:'#ffffff',s:1,r:0,f:'liscia'},null,{t:'tinta',a:'#3f2414',b:'#ffffff',s:1,r:0,f:'camoscio'},'uomo'],
  ['Chino','pantaloni',{lung:.95,gamba:.3,piega:.5,tasche:'filetto',cintura:'fibbia',alta:.35},{t:'tinta',a:'#a8926d',b:'#ffffff',s:1,r:0,f:'tela'},null,{t:'tinta',a:'#6b3f22',b:'#ffffff',s:1,r:0,f:'liscia'},'uomo'],
  ['Pantalone Completo','pantaloni',{lung:.98,gamba:.32,piega:1,tasche:'filetto',alta:.4},{t:'tinta',a:'#16203a',b:'#ffffff',s:1,r:0,f:'lana'},null,{t:'tinta',a:'#16203a',b:'#ffffff',s:1,r:0,f:'lana'},'uomo'],
  ['Cargo','pantaloni',{lung:.92,gamba:.45,ampio:.3,tasche:'toppa',bordo:.2,alta:.4},{t:'tinta',a:'#5d6b3a',b:'#ffffff',s:1,r:0,f:'tela'},null,{t:'tinta',a:'#5d6b3a',b:'#ffffff',s:1,r:0,f:'tela'},'unisex']
];
const PUNTI0=[[24,142],[76,160],[70,215],[46,290],[74,372],[118,520],[60,600]];
function nuovoCapo(i=4){const[nome,base,p,a,b,c,l]=MODELLI[i];return completa({tipo:'capo',nome,id:null,spec:{linea:l||'donna',base,p:{...BASE_CAPO,...p},z:{corpo:copia(a),maniche:copia(b||a),dettagli:copia(c)},man:true,items:[],...(base==='libera'?{pt:copia(PUNTI0)}:{})}})}

function gambe(b,p,z,wy){
  const FG=p.FG,e=p.ampio*22,hy=446+p.lung*312,hw=13+p.gamba*52,ox=30+hw+(hw>28?hw-28:0),ix=Math.max(3,30-hw),ww=mix(FG.v+15,FG.v+2,clamp((330-wy)/44,0,1)),ky=mix(412,hy,.5);
  const sd=(s)=>[`C${300+s*(FG.f-6+e)} ${wy+30} ${300+s*(FG.f+2+e)} 345 ${300+s*(FG.f+1+e)} 378`,`C${300+s*(FG.f+e)} 430 ${300+s*mix(FG.f-4+e,ox,.7)} ${ky} ${300+s*ox} ${hy}`];
  const d=`M${300-ww} ${wy}Q300 ${wy+7} ${300+ww} ${wy}${sd(1).join('')}L${300+ix} ${hy}Q${300+mix(ix,8,.5)} ${ky} 300 420Q${300-mix(ix,8,.5)} ${ky} ${300-ix} ${hy}L${300-ox} ${hy}C${300-mix(FG.f-4+e,ox,.7)} ${ky} ${300-(FG.f)-e} 430 ${300-(FG.f+1)-e} 378C${300-(FG.f+2)-e} 345 ${300-(FG.f-6)-e} ${wy+30} ${300-ww} ${wy}Z`;
  let o=b.forma(d,z.corpo,'corpo'),i='';
  const RE=LATO==='retro';i+=linea('M300 420V'+(wy+10),1.4,.4)+(RE?linea(`M${300-ww} ${wy+16}Q300 ${wy+52} ${300+ww} ${wy+16}`,1.3,.4):linea(`M300 ${wy+74}Q314 ${wy+70} 313 ${wy+12}`,1.2,.35,'stroke-dasharray="4 3"'));
  for(const s of[-1,1]){
    if(p.piega>.05)i+=linea(`M${300+s*34} ${wy+20}L${300+s*(ox+ix)/2} ${hy}`,1.8,.3*p.piega);
    i+=linea(`M${300+s*8} 424Q${300+s*30} 434 ${300+s*48} 428M${300+s*12} 436Q${300+s*26} 446 ${300+s*38} 442`,1.2,.22);
    if(RE&&p.tasche!=='no')i+=b.forma(`M${300+s*34-17} ${wy+56}h34v30l-17 9l-17-9z`,z.corpo,'corpo')+linea(`M${300+s*34-13} ${wy+62}h26`,1.2,.4,'stroke-dasharray="4 3"');
    if(!RE&&p.tasche==='filetto')i+=linea(`M${300+s*(ww-8)} ${wy+14}Q${300+s*(ww-4)} ${wy+48} ${300+s*(FG.f+e)} ${wy+62}`,2,.5);
    if(p.tasche==='toppa'&&hy>560)i+=b.forma(`M${300+s*(44+hw*.3)-19} 480h38v44h-38z`,z.corpo,'corpo')+b.forma(`M${300+s*(44+hw*.3)-21} 476h42v13h-42z`,z.dettagli,'dettagli');
    if(p.bordo>.03){const h=8+p.bordo*34;i+=b.forma(`M${300+s*(ix-1)} ${hy-h}L${300+s*(ox+2)} ${hy-h}L${300+s*(ox+3)} ${hy}L${300+s*(ix-2)} ${hy}Z`,z.dettagli,'dettagli')}
  }
  o+=b.taglio(d,i)+b.forma(`M${300-ww-1} ${wy}Q300 ${wy+7} ${300+ww+1} ${wy}L${300+ww+4} ${wy+15}Q300 ${wy+22} ${300-ww-4} ${wy+15}Z`,p.cintura==='no'?z.corpo:z.dettagli,p.cintura==='no'?'corpo':'dettagli');
  if(p.cintura==='fibbia')o+=fibbia(b,300,wy+11);
  return{o,d,mis:[['Vita (1/2)',ww*2*FG.kk,2,[300-ww,wy-10,300+ww,wy-10]],['Fianchi (1/2)',(FG.f+e)*2*FG.kk,2,[300-(FG.f)-e,378,300+FG.f+e,378]],['Lunghezza esterna',(hy-wy)*.238,.5,[300+ox+30,wy,300+ox+30,hy]],['Interno gamba',Math.max(0,hy-420)*.238,0,null],['Fondo gamba (1/2)',(ox-ix)*FG.kk,.5,[300-ox,hy+14,300-ix,hy+14]]],h:[{x:300+ox,y:hy,s:(x,y)=>({lung:clamp((y-446)/312,0,1),gamba:clamp(((x-300-30>28?(x-302)/2:x-330)-13)/52,0,1)})},{x:300+FG.f+1+e,y:372,s:x=>({ampio:clamp((x-367)/22,0,1)})}]};
}
const fibbia=(b,x,y,s=1)=>TEC?`<rect x="${x-12*s}" y="${y-11*s}" width="${24*s}" height="${22*s}" rx="3" fill="#fff" stroke="#111" stroke-width="1.7"/><rect x="${x-7*s}" y="${y-6*s}" width="${14*s}" height="${12*s}" fill="none" stroke="#111" stroke-width="1.3"/>`:`<rect x="${x-12*s}" y="${y-11*s}" width="${24*s}" height="${22*s}" rx="${3*s}" fill="none" stroke="${b.metallo('#d9a93b')}" stroke-width="${4.5*s}" pointer-events="none"/><path d="M${x} ${y}h${12*s}" stroke="#d9a93b" stroke-width="${3*s}"/>`;

function capo(sp){
  const b=Banco(),FG=figura(sp),p={...BASE_CAPO,...sp.p,FG},z={};for(const k of['corpo','maniche','dettagli'])z[k]=b.stoffa(sp.z[k]);
  let o='',clip='',h=[],mis=[];
  const RE=LATO==='retro',CO=p.collo;let gira=false;
  if(RE){gira=p.scollo==='mono'||p.orlo==='asim'||p.spacco>.03;p.chiusura='no';if(sp.base!=='pantaloni')p.tasche='no';if(p.cintura!=='no')p.cintura='fascia';p.prof=0;if(['v','quadro'].includes(p.scollo))p.scollo='tondo';p.collo=['volant'].includes(CO)?CO:'no'}
  const X=(s,x)=>n1(300+s*x);
  if(sp.base==='libera'){
    const P=[...sp.pt.map(([x,y])=>[300+x,y]),...[...sp.pt].reverse().map(([x,y])=>[300-x,y])],N=P.length;
    let d=`M${P[0]}`;for(let i=0;i<N;i++){const a=P[(i+N-1)%N],q=P[i],r=P[(i+1)%N],t=P[(i+2)%N],k=(Math.abs(q[0]+r[0]-600)<.1)?.04:.16;d+=`C${n1(q[0]+(r[0]-a[0])*k)} ${n1(q[1]+(r[1]-a[1])*k)} ${n1(r[0]-(t[0]-q[0])*k)} ${n1(r[1]-(t[1]-q[1])*k)} ${n1(r[0])} ${n1(r[1])}`}
    o=b.forma(d+'Z',z.corpo,'corpo');clip=d+'Z';
    if(p.bordo>.03)o+=b.taglio(clip,`<path data-z="dettagli" d="${clip}" fill="none" stroke="${z.dettagli}" stroke-width="${8+p.bordo*40}"/>`);
    const ys=sp.pt.map(q=>q[1]);o+=b.taglio(clip,chiudi(b,p,sp,Math.min(sp.pt[0][1])+4,sp.pt[sp.pt.length-1][1]));
    h=sp.pt.map(([x,y],i)=>({x:300+x,y,pt:i}));
    const mx=Math.max(...sp.pt.map(q=>q[0])),y0=ys[0],y1=ys[ys.length-1];return{b,o,clip,h:RE?[]:h,mis:[['Lunghezza totale',(y1-y0)*.238,1,[300+mx+30,y0,300+mx+30,y1]],['Larghezza massima (1/2)',mx*2*FG.kk,2,[300-mx,y1+20,300+mx,y1+20]]]};
  }
  if(sp.base==='pantaloni'){const g=gambe(b,p,z,330-p.alta*44);return{b,o:g.o,clip:g.d,h:RE?[]:g.h,mis:g.mis}}
  const gon=sp.base==='gonna',tuta=sp.base==='tuta';
  if(tuta){const g=gambe(b,{...p,lung:p.gambaL,tasche:'no',cintura:'no',piega:0},z,288);o+=g.o;clip+=g.d;mis.push(...g.mis.filter(m=>m[0]!=='Vita (1/2)'));h.push({...g.h[0],s:(x,y)=>{const r=g.h[0].s(x,y);return{gambaL:r.lung,gamba:r.gamba}}})}
  const e=p.ampio*34,sh=p.spalle*26-6+FG.s,fl=tuta?0:p.svasa*170,wy=gon?330-p.alta*44:290;
  const hem=tuta?300:gon?350+p.lung*410:250+p.lung*500,ww=gon?mix(FG.v+15,FG.v+2,p.alta)+e*.15:mix(FG.t+e,FG.v+e*.25,tuta?.8:p.vita),G=y=>Math.pow(clamp((y-wy)/(750-wy),0,1.2),gon?.72:.8),hw=FG.f+e+fl*G(370);
  const W=y=>y<=212?FG.t+e:y<=wy?mix(FG.t+e,ww,S((y-212)/(wy-212))):(y<=370?mix(ww,FG.f+e,gon?Math.sin(clamp((y-wy)/(370-wy),0,1)*Math.PI/2):S((y-wy)/(370-wy))):FG.f+e)+fl*G(y);
  const ay=206+e*.5,top=gon?wy:ay;
  const hR=hem+(p.orlo==='asim'?26+p.lung*50:p.orlo==='stondato'?-16:0),hL=hem-(p.orlo==='asim'?26+p.lung*50:p.orlo==='stondato'?16:0),hc=(hR+hL)/2+(p.orlo==='punta'?40:p.orlo==='stondato'?22:7);
  const lato=(s,to,su)=>{const a=[];for(let y=top;y<to;y+=14)a.push([X(s,W(y)),n1(y)]);a.push([X(s,W(to)),n1(to)]);if(su)a.reverse();return a.map(q=>'L'+q).join('')};
  const spa=!gon&&!['cuore','spalline'].includes(p.scollo),mono=p.scollo==='mono';
  const nw=p.scollo==='alto'?19:p.scollo==='barca'?58:20+p.aperto*34,ny=142+(nw-20)/(54+sh)*18,Sx=74+sh;
  let by=ny,co;
  if(gon)co=`M${X(-1,ww)} ${wy}Q300 ${wy+6} ${X(1,ww)} ${wy}`;
  else if(mono){by=ny+50;co=`M${X(-1,nw)} ${n1(ny)}Q${X(1,10)} 178 ${X(1,W(ay))} ${n1(ay-8)}`}
  else if(!spa){by=200;co=`M${X(-1,W(ay))} ${n1(ay-6)}Q${X(-1,56)} 176 ${X(-1,34)} 176Q${X(-1,10)} 178 300 ${p.scollo==='cuore'?204:190}Q${X(1,10)} 178 ${X(1,34)} 176Q${X(1,56)} 176 ${X(1,W(ay))} ${n1(ay-6)}`}
  else{
    const A=`M${X(-1,nw)} ${n1(ny)}`,B=`${X(1,nw)} ${n1(ny)}`;
    if(p.scollo==='v'){by=ny+26+p.prof*140;co=`${A}L300 ${n1(by)}L${B}`}
    else if(p.scollo==='quadro'){by=ny+18+p.prof*80;co=`${A}L${X(-1,nw*.92)} ${n1(by)}L${X(1,nw*.92)} ${n1(by)}L${B}`}
    else{by=ny+(RE?4:p.scollo==='alto'?4:p.scollo==='barca'?10:10+p.prof*90);co=`${A}Q300 ${n1(2*by-ny)} ${B}`}
  }
  const giu=s=>`L${X(s,Sx)} 160Q${X(s,Sx-13)} 190 ${X(s,W(ay))} ${n1(ay)}`;
  let d=co+(spa&&!mono?giu(1):'')+lato(1,hR);
  if(p.spacco>.03&&!tuta){const sp1=Math.min(p.spacco*230,hem-wy-60);d+=`Q${X(1,60)} ${n1(hc)} ${X(1,46)} ${n1(hc)}Q${X(1,38)} ${n1(hc-sp1*.5)} ${X(1,30)} ${n1(hc-Math.max(0,sp1))}Q${X(1,24)} ${n1(hc-sp1*.4)} ${X(1,14)} ${n1(hc)}`}
  else d+=p.orlo==='punta'?`L300 ${n1(hc)}`:`Q300 ${n1(2*hc-(hR+hL)/2)} ${X(-1,W(hL))} ${n1(hL)}`;
  d+=`L${X(-1,W(hL))} ${n1(hL)}`+lato(-1,hL,true)+(spa?`Q${X(-1,Sx-13)} 190 ${X(-1,Sx)} 160`:'')+'Z';
  // dietro del collo
  if(spa&&!mono&&!RE)o+=`<path d="M${X(-1,nw)} ${n1(ny)}Q300 ${n1(ny-14)} ${X(1,nw)} ${n1(ny)}L300 ${n1(Math.min(by,ny+16))}Z" fill="${z.corpo}"/><path d="M${X(-1,nw)} ${n1(ny)}Q300 ${n1(ny-14)} ${X(1,nw)} ${n1(ny)}L300 ${n1(Math.min(by,ny+16))}Z" fill="#000" opacity=".42"/>`;
  // maniche
  if(spa&&p.manica!=='no'){
    const P0=[70+sh*.5,165],P1=[96,290],P2=[115,410],at=t=>t<.5?[mix(P0[0],P1[0],t*2),mix(P0[1],P1[1],t*2)]:[mix(P1[0],P2[0],t*2-1),mix(P1[1],P2[1],t*2-1)];
    const L=.14+p.manL*.86,E=at(L),t0=at(Math.max(0,L-.2)),l=Math.hypot(E[0]-t0[0],E[1]-t0[1]),n=[(E[1]-t0[1])/l,-(E[0]-t0[0])/l];
    const w={aderente:13,dritta:20+e*.2,campana:26+L*32,sbuffo:15,kimono:38+e*.2}[p.manica]||18,M=at(L*.5),bu=p.manica==='sbuffo'?30+L*22:p.manica==='kimono'?30:18+e*.25+(p.manica==='aderente'?-3:0);
    const a0=[Sx,159],a1=[W(ay)-5,ay+4],oe=[E[0]+n[0]*w,E[1]+n[1]*w],ie=[E[0]-n[0]*w,E[1]-n[1]*w];
    const om=[M[0]+n[0]*bu,M[1]+n[1]*bu],im=[M[0]-n[0]*bu*.7,Math.max(M[1]-n[1]*bu*.7,ay)];
    const c1=[2*om[0]-(a0[0]+oe[0])/2,2*om[1]-(a0[1]+oe[1])/2],c2=[2*im[0]-(a1[0]+ie[0])/2,2*im[1]-(a1[1]+ie[1])/2];
    for(const s of mono?[-1]:[-1,1]){
      const q=v=>X(s,v[0])+' '+n1(v[1]);
      const m=`M${q(a0)}Q${q(c1)} ${q(oe)}L${q(ie)}Q${q(c2)} ${q(a1)}L${q([Sx-26,ay])}L${q([Sx-26,166])}Z`;clip+=m;
      o+=b.forma(m,z.maniche,'maniche');
      if(L>.6)o+=b.taglio(m,linea(`M${q([P1[0]-14,284])}q${s*12} 8 ${s*26} 2M${q([P1[0]-12,298])}q${s*10} 6 ${s*20} 1`,1.3,.25));
      if(p.manica==='sbuffo')o+=b.taglio(m,linea([.15,.4,.65,.9].map(k=>`M${q([mix(oe[0],ie[0],k),mix(oe[1],ie[1],k)])}q${s*6} -26 ${s*(8-k*20)} -46`).join(''),1.4,.28));
      if(p.bordo>.03||p.manica==='sbuffo'){const c=9+p.bordo*18,g=[n[1]*c,-n[0]*c].map(v=>v),k=[E[0]-t0[0],E[1]-t0[1]].map(v=>v/l*c);o+=b.forma(`M${q(oe)}L${q(ie)}L${q([ie[0]+k[0],ie[1]+k[1]])}L${q([oe[0]+k[0],oe[1]+k[1]])}Z`,z.dettagli,'dettagli')}
    }
    h.push({x:300+E[0],y:E[1],s:(x,y)=>({manL:clamp(((y<290?(y-165)/250:.5+(y-290)/240)-.14)/.86,0,1)})});
  }
  if(p.scollo==='spalline')for(const s of[-1,1])o+=`<path d="M${X(s,36)} 180L${X(s,38)} 150" stroke="${z.corpo}" stroke-width="7"/>`+linea(`M${X(s,32.5)} 180L${X(s,34.5)} 150M${X(s,39.5)} 180L${X(s,41.5)} 150`,1,.4);
  o+=b.forma(d,z.corpo,'corpo');clip+=d;
  // interno: pieghe, balze, tasche
  let i='';const y0=gon?wy:Math.max(wy,by);
  const nf=Math.round(fl/26);for(let k=1;k<nf;k++){const f=k/nf*2-1;if(hem>wy+50)i+=linea(`M${X(1,f*ww*.9)} ${wy+26}Q${X(1,f*hw*.8)} ${mix(wy,hem,.5)} ${X(1,f*W(hem)*.96)} ${hem+20}`,2,.13)}
  if(!gon&&(p.vita>.5||tuta))i+=linea(`M${X(-1,W(276))} 276q16 8 28 4M${X(1,W(276))} 276q-16 8-28 4M${X(1,W(296))} 298q-14 2-24-3M${X(-1,W(296))} 298q14 2 24-3`,1.3,.28);
  if(p.pieghe>.03&&hem>wy){const N=Math.round(4+p.pieghe*18);for(let k=0;k<=N;k++){const f=k/N*2-1,a=X(1,f*ww),c=X(1,f*W(hem)),w=W(hem)/N;i+=`<path d="M${a} ${wy}L${c} ${hem+50}L${n1(c+w*.8)} ${hem+50}Z" fill="#000" opacity=".17"/>`+linea(`M${a} ${wy}L${c} ${hem+50}`,1,.3)}}
  if(p.balze>.05){const N=Math.round(1+p.balze*5),st=gon?wy:Math.min(wy,hem-40);for(let k=1;k<=N;k++){const y=mix(st,hem,k/(N+1)),w=W(y)+4,m=Math.max(4,Math.round(w/14));let v=`M${X(-1,w)} ${n1(y)}`;for(let j=0;j<m;j++)v+=`q${n1(w/m/2)} ${j%2?2:12} ${n1(w/m)} 0t${n1(w/m)} 0`;i+=`<path d="${v}v16H${X(-1,w)}Z" fill="#000" opacity=".2"/>`+linea(v,2.4,.5)}}
  if(p.bordo>.03&&!tuta){const c=8+p.bordo*28;i+=`<path data-z="dettagli" d="M${X(1,W(hR)+4)} ${n1(hR)}${p.orlo==='punta'?`L300 ${n1(hc)}L`:`Q300 ${n1(2*hc-(hR+hL)/2)} `}${X(-1,W(hL)+4)} ${n1(hL)}" fill="none" stroke="${z.dettagli}" stroke-width="${2*c}"/>`}
  if(p.bordo>.03&&!gon)i+=`<path data-z="dettagli" d="${co}" fill="none" stroke="${z.dettagli}" stroke-width="${8+p.bordo*10}"/>`;
  if(RE&&!gon&&spa)i+=linea(`M300 ${n1(by)}V${n1(hc)}`,1.2,.3);
  if(!tuta)i+=chiudi(b,p,sp,gon?wy+20:by,hc);
  else i+=chiudi(b,p,sp,by,300);
  if(!gon&&!tuta){
    const ty=clamp(hem-74,300,345);
    if(p.tasche==='petto')i+=b.forma(`M322 212h32v30l-16 9l-16-9z`,z.corpo,'corpo')+linea('M322 218h32',1.2,.4);
    if(p.tasche==='toppa')for(const s of[-1,1])i+=b.forma(`M${X(s,20)} ${ty}h${s*38}v40q0 6-${0} 6h${-s*38}z`,z.corpo,'corpo')+linea(`M${X(s,20)} ${ty+8}h${s*38}`,1.3,.4);
    if(p.tasche==='filetto')for(const s of[-1,1])i+=b.forma(`M${X(s,18)} ${ty+6}l${s*36} -5v10l${-s*36} 5z`,z.dettagli,'dettagli');
    if(p.tasche==='canguro')i+=b.forma(`M268 ${ty-28}H332L352 ${ty+8}V${ty+34}H248V${ty+8}Z`,z.corpo,'corpo')+linea(`M264 ${ty-22}L245 ${ty+8}M336 ${ty-22}L355 ${ty+8}`,2,.4);
  }
  o+=b.taglio(d,i);
  if(gon)o+=b.forma(`M${X(-1,ww+1)} ${wy}Q300 ${wy+6} ${X(1,ww+1)} ${wy}L${X(1,W(wy+16)+1)} ${wy+16}Q300 ${wy+22} ${X(-1,W(wy+16)+1)} ${wy+16}Z`,p.cintura==='no'?z.corpo:z.dettagli,p.cintura==='no'?'corpo':'dettagli');
  else if(p.cintura!=='no'&&(tuta||hem>306)){o+=b.forma(`M${X(-1,W(280)+2)} 280Q300 288 ${X(1,W(280)+2)} 280L${X(1,W(299)+2)} 299Q300 307 ${X(-1,W(299)+2)} 299Z`,z.dettagli,'dettagli');if(p.cintura==='tessuto')o+=b.forma('M318 288q24 24 16 74l-13 3q2-46-11-70z',z.dettagli,'dettagli')+b.forma('M302 283h20v20h-20z',z.dettagli,'dettagli')}
  if(p.cintura==='fibbia'&&(gon||hem>306))o+=fibbia(b,300,gon?wy+11:293);
  // colletti
  if(spa&&!mono){const N=n1(ny);
    if(p.scollo==='alto')o+=b.forma(`M${X(-1,20)} ${N}Q${X(-1,17)} 130 ${X(-1,18)} 116Q300 123 ${X(1,18)} 116Q${X(1,17)} 130 ${X(1,20)} ${N}Q300 ${N+12} ${X(-1,20)} ${N}Z`,z.corpo,'corpo')+linea(`M${X(-1,18)} 128Q300 136 ${X(1,18)} 128`,1.3,.3);
    if(p.collo==='cappuccio')o+=b.forma(`M${X(-1,66)} 160C${X(-1,60)} 104 ${X(1,60)} 104 ${X(1,66)} 160Q${X(1,34)} ${n1(by+34)} 300 ${n1(by+20)}Q${X(-1,34)} ${n1(by+34)} ${X(-1,66)} 160ZM${X(-1,28)} 134Q300 112 ${X(1,28)} 134Q${X(1,26)} 156 300 ${n1(by)}Q${X(-1,26)} 156 ${X(-1,28)} 134Z`,z.dettagli,'dettagli')+[-1,1].map(s=>`<path d="M${X(s,12)} ${n1(by+12)}q${s*4} 26 ${s} 56" stroke="#fff" stroke-width="3" fill="none"/><path d="M${X(s,13)} ${n1(by+66)}v10" stroke="#d9a93b" stroke-width="4.5"/>`).join('');
    for(const s of[-1,1]){
      if(p.collo==='camicia')o+=b.forma(`M${X(s,nw-1)} ${n1(ny-14)}Q${X(s,nw*.6)} ${n1(ny+4)} ${X(s,2)} ${n1(by-2)}L${X(s,22)} ${n1(by+28)}L${X(s,nw+20)} ${n1(ny+12)}Z`,z.dettagli,'dettagli');
      if(p.collo==='coreana')o+=b.forma(`M${X(s,nw)} ${N}L${X(s,nw-3)} ${n1(ny-14)}Q${X(s,nw*.5)} ${n1(by-14)} ${X(s,3)} ${n1(by-15)}V${n1(by+1)}Q${X(s,nw*.6)} ${n1(by-1)} ${X(s,nw)} ${N}Z`,z.dettagli,'dettagli');
      if(p.collo==='revers')o+=b.forma(`M${X(s,nw-2)} ${n1(ny-10)}L${X(s,nw+22)} ${n1(ny+22)}L${X(s,nw+14)} ${n1(ny+34)}L${X(s,nw+30)} ${n1(ny+38)}Q${X(s,nw*.9)} ${n1(mix(ny,by,.7))} ${X(s,0)} ${n1(by+4)}Z`,z.dettagli,'dettagli')+linea(`M${X(s,nw+14)} ${n1(ny+34)}L${X(s,nw*.72)} ${n1(ny+24)}`,1.4,.5);
    }
    if(p.collo==='volant'){const m=7;let v=`M${X(-1,nw+3)} ${n1(ny-2)}Q300 ${n1(2*by-ny)} ${X(1,nw+3)} ${n1(ny-2)}L${X(1,nw+26)} ${n1(ny+18)}`;for(let k=1;k<=m;k++){const t=k/m,f=1-2*t,y=ny+18+(by-ny+22)*(1-f*f)*1.1,f0=1-2*(t-.5/m),y00=ny+18+(by-ny+22)*(1-f0*f0)*1.1;v+=`Q${X(1,f0*(nw+30))} ${n1(y00+15)} ${X(1,f*(nw+26))} ${n1(y)}`}o+=b.forma(v+'Z',z.dettagli,'dettagli')}
    if(p.collo==='fiocco')o+=`<g transform="translate(300 ${n1(by+6)}) scale(.95)" data-z="dettagli">${b.forma('M-4 6L-22 78L-8 72L3 80L4 10ZM4 6L22 66L10 64L2 70L-2 10Z',z.dettagli)}${b.forma('M0 0C-20-28-48-30-46-2C-46 24-20 18 0 4C20 18 46 24 46-2C48-30 20-28 0 0Z',z.dettagli)}${b.forma('M-8-9H8V11H-8Z',z.dettagli)}</g>`;
  }
  if(RE&&spa&&!mono){const N=n1(ny);
    if(['camicia','revers','coreana'].includes(CO)){const k=CO==='coreana'?2:CO==='camicia'?20:26;o+=b.forma(`M${X(-1,nw)} ${n1(ny-1)}Q${X(-1,nw*.8)} ${n1(ny-17)} 300 ${n1(ny-19)}Q${X(1,nw*.8)} ${n1(ny-17)} ${X(1,nw)} ${n1(ny-1)}L${X(1,nw+k*.5)} ${n1(ny+k*.55)}Q300 ${n1(ny+k+8)} ${X(-1,nw+k*.5)} ${n1(ny+k*.55)}Z`,z.dettagli,'dettagli')}
    if(CO==='cappuccio')o+=b.forma(`M${X(-1,64)} 157C${X(-1,58)} 106 ${X(1,58)} 106 ${X(1,64)} 157Q${X(1,52)} 226 300 256Q${X(-1,52)} 226 ${X(-1,64)} 157Z`,z.dettagli,'dettagli')+linea(`M300 122V254M${X(-1,40)} 134Q300 170 ${X(1,40)} 134`,1.4,.4);
  }
  // misure in cm (stima dal disegno, taglia base)
  const q=(n,v,g,l)=>mis.push([n,v,g,l]),fx=Math.max(W(hem),gon||!spa||p.manica==='no'?0:Math.min(130,70+p.manL*60))+34;
  if(gon){q('Vita (1/2)',ww*2*FG.kk,2,[300-ww,wy-10,300+ww,wy-10]);q('Fianchi (1/2)',W(370)*2*FG.kk,2,[300-W(370),370,300+W(370),370])}
  else{if(spa&&!mono)q('Spalle',Sx*2*FG.ks,1,[300-Sx,132,300+Sx,132]);q('Torace (1/2)',W(ay)*2*FG.kk,2,[300-W(ay),ay+8,300+W(ay),ay+8]);q('Vita (1/2)',W(290)*2*FG.kk,2,hem>296?[300-W(290),290,300+W(290),290]:null)}
  if(!gon&&hem>=370&&!tuta)q('Fianchi (1/2)',W(370)*2*FG.kk,2,null);
  if(!tuta){q('Fondo (1/2)',W(hem)*2*FG.kk,2,[300-W(hem),hc+22,300+W(hem),hc+22]);q(gon?'Lunghezza':'Lunghezza totale',(hem-(gon?wy:spa?142:176))*.238,1,[300+fx,gon?wy:spa?142:176,300+fx,hem])}
  if(spa&&p.manica!=='no')q('Lunghezza manica',(.14+p.manL*.86)*252*.238,.5,null);
  if(gira)o=`<g transform="translate(600 0) scale(-1 1)">${o}</g>`;
  if(RE)return{b,o,clip:gira?'':clip,h:[],mis};
  // maniglie
  if(!tuta)h.push({x:300+W(hR),y:hR,s:(x,y)=>{const dy=hR-hem,l=clamp((y-dy-(gon?350:250))/(gon?410:500),0,1),yy=y-dy;return{lung:l,svasa:clamp((x-300-FG.f-e)/(170*Math.max(.12,G(yy))),0,1)}}});
  if(!gon&&!tuta&&hem>300)h.push({x:300+W(290),y:290,s:x=>({vita:clamp((FG.t+e-(x-300))/(FG.t-FG.v+e*.75),0,1)})});
  if(spa&&!mono&&p.scollo!=='alto'&&p.scollo!=='barca')h.push({x:300,y:by,s:(x,y)=>({prof:clamp((y-ny-(p.scollo==='v'?26:p.scollo==='quadro'?18:10))/(p.scollo==='v'?140:p.scollo==='quadro'?80:90),0,1)})});
  if(spa)h.push({x:300-Sx,y:160,s:x=>({spalle:clamp((300-x-68-FG.s)/26,0,1)})});
  if(!gon)h.push({x:300-W(ay),y:ay+12,s:x=>({ampio:clamp((300-x-FG.t)/34,0,1)})});
  return{b,o,clip,h,mis};
}
function chiudi(b,p,sp,a,z){
  const c=TEC?'#ffffff':sp.z.dettagli.a,z1=z-6;let s='';if(z1-a<20)return'';
  if(p.chiusura==='bottoni'){s+=linea(`M307 ${n1(a)}V${z}`,1.3,.45);for(let y=a+14;y<z1;y+=30)s+=bottone(300,y,c)}
  if(p.chiusura==='doppio'){s+=linea(`M326 ${n1(a-10)}V${z}`,1.5,.5);for(let y=a+18,k=0;y<z1&&k<4;y+=40,k++)s+=bottone(282,y,c,6)+bottone(314,y,c,6)}
  if(p.chiusura==='zip')s+=`<path d="M300 ${n1(a)}V${z}" stroke="${col(c)}" stroke-width="9"/><path d="M300 ${n1(a)}V${z}" stroke="#e6e6ea" stroke-width="5" stroke-dasharray="2.4 2"/><path d="M296 ${n1(a+4)}h8v18h-8z" fill="#c9ccd4" stroke="#333"/>`;
  if(p.chiusura==='lacci'){for(let y=a+8;y<Math.min(z1,a+130);y+=18)s+=`<path d="M288 ${n1(y)}L312 ${n1(y+14)}M312 ${n1(y)}L288 ${n1(y+14)}" stroke="${col(c)}" stroke-width="3"/><circle cx="288" cy="${n1(y)}" r="2.6" fill="#d9a93b"/><circle cx="312" cy="${n1(y)}" r="2.6" fill="#d9a93b"/>`}
  return s;
}
