/* ---------- shared: theme, speech, speed ---------- */
const root=document.documentElement, $=id=>document.getElementById(id);
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
if(store.get('cantown-theme')==='dark') root.setAttribute('data-theme','dark');
const tb=$('themeBtn'), syncTheme=()=>{const d=root.getAttribute('data-theme')==='dark';tb.textContent=d?'☀️':'🌙';tb.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode');};
syncTheme();
tb.addEventListener('click',()=>{const d=root.getAttribute('data-theme')==='dark';d?root.removeAttribute('data-theme'):root.setAttribute('data-theme','dark');store.set('cantown-theme',d?'light':'dark');syncTheme();});

let slowAll=store.get('cantown-slow')==='1';
const NORMAL=0.8, SLOW=0.4;
/* Cantonese only: never let the browser fall back to a Mandarin voice */
const CANTO_LANG=/^(yue|zh[-_]HK|zh[-_]Hant[-_]HK)/i, CANTO_NAME=/cantonese|粵|粤|hong ?kong|香港|sin-?ji|hiugaai|hiumaan|wanlung/i;
let cantoVoice=null;
const pickVoice=()=>{if(!('speechSynthesis' in window))return null;const vs=speechSynthesis.getVoices();
  cantoVoice=vs.find(v=>CANTO_LANG.test(v.lang)&&/natural|online|google|neural/i.test(v.name))||vs.find(v=>CANTO_LANG.test(v.lang))||vs.find(v=>CANTO_NAME.test(v.name)&&!/mandarin|普通/i.test(v.name))||null;
  const n=$('voiceName');if(n)n.textContent=cantoVoice?'Cantonese voice: '+cantoVoice.name:'No Cantonese voice on this device';return cantoVoice;};
if('speechSynthesis' in window){pickVoice();speechSynthesis.addEventListener?.('voiceschanged',pickVoice);}
const speak=(text,rate)=>{
  if(!('speechSynthesis' in window)){showVoiceHelp();return;}
  const v=cantoVoice||pickVoice();
  if(!v){showVoiceHelp();return;}
  const u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.rate=rate||(slowAll?SLOW:NORMAL);
  speechSynthesis.cancel();speechSynthesis.speak(u);};
const showVoiceHelp=()=>{const w=$('voiceWarn');if(w)w.hidden=false;};
$('voiceClose').addEventListener('click',()=>{$('voiceWarn').hidden=true;});
const sb=$('speedBtn'), syncSpeed=()=>{sb.setAttribute('aria-pressed',slowAll);sb.querySelector('span').textContent='Slow audio: '+(slowAll?'on':'off');store.set('cantown-slow',slowAll?'1':'0');};
sb.addEventListener('click',()=>{slowAll=!slowAll;syncSpeed();}); syncSpeed();
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]'); if(b) speak(b.dataset.say,b.dataset.slow?SLOW:null);});

/* tone colouring: one colour per tone, everywhere */
const TC=['','var(--t1)','var(--t2)','var(--t3)','var(--t4)','var(--t5)','var(--t6)'];
const colour=(zh,jp)=>{const ch=[...zh].filter(c=>/\p{Script=Han}/u.test(c)), sy=jp.match(/[a-z]+[1-6]/g)||[]; let i=0;
  return {zh:[...zh].map(c=>/\p{Script=Han}/u.test(c)?`<span style="color:${TC[+((sy[i++]||'0').slice(-1))]||'inherit'}">${c}</span>`:c).join(''),
          jp:jp.replace(/([a-z]+)([1-6])/g,(m,a,t)=>`<span style="color:${TC[t]}">${m}</span>`)};};

/* ---------- Bo Lo ---------- */
const boloSVG=`<svg viewBox="0 0 160 150" aria-hidden="true"><ellipse cx="80" cy="142" rx="46" ry="6" fill="rgba(0,0,0,.15)"/><path d="M30 98Q14 94 12 80" stroke="#E9A63A" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M130 98Q146 96 150 108" stroke="#E9A63A" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M26 92Q22 40 80 34Q138 40 134 92Q130 122 80 124Q30 122 26 92Z" fill="#F2B54A" stroke="#C98522" stroke-width="2"/><path d="M30 84Q34 46 80 42Q126 46 130 84Q110 70 80 70Q50 70 30 84Z" fill="#F9D27B"/><path d="M44 60L66 46M60 70L92 44M84 70L114 50M50 52L80 74M76 46L110 72M100 46L124 64" stroke="#D9952A" stroke-width="3" stroke-linecap="round"/><g class="eyes"><circle cx="63" cy="90" r="6" fill="#1B2A41"/><circle cx="97" cy="90" r="6" fill="#1B2A41"/><circle cx="65" cy="88" r="2" fill="#fff"/><circle cx="99" cy="88" r="2" fill="#fff"/></g><path class="happy" style="display:none" d="M56 91Q63 83 70 91M90 91Q97 83 104 91" stroke="#1B2A41" stroke-width="3.5" fill="none" stroke-linecap="round"/><path class="m-idle" d="M70 102Q80 110 90 102" stroke="#1B2A41" stroke-width="3" fill="none" stroke-linecap="round"/><path class="m-happy" style="display:none" d="M69 101Q80 118 91 101Z" fill="#9A2416"/><path class="m-oops" style="display:none" d="M70 108Q75 102 80 107Q85 112 90 106" stroke="#1B2A41" stroke-width="3" fill="none" stroke-linecap="round"/><path class="sweat" style="display:none" d="M124 62q6 10 0 14q-6-4 0-14Z" fill="#7CC4F2"/><circle cx="52" cy="100" r="5" fill="#F28C7E" opacity=".6"/><circle cx="108" cy="100" r="5" fill="#F28C7E" opacity=".6"/></svg>`;
['homeBolo','learnBolo','quizBolo','soonBolo','uBolo','uqBolo','gBolo'].forEach(id=>$(id).innerHTML=boloSVG);
const mood=(id,m)=>{const g=$(id).querySelector('svg'),sh=(c,v)=>g.querySelector('.'+c).style.display=v?'':'none';
  sh('eyes',m!=='happy');sh('happy',m==='happy');sh('m-idle',m==='idle');sh('m-happy',m==='happy');sh('m-oops',m==='oops');sh('sweat',m==='oops');
  g.classList.remove('hop','wob');void g.getBBox();if(m!=='idle')g.classList.add(m==='happy'?'hop':'wob');
  clearTimeout(g._t);if(m!=='idle')g._t=setTimeout(()=>mood(id,'idle'),2000);};

/* ---------- progress ---------- */
const prog=()=>{try{return JSON.parse(store.get('cantown-progress')||'{}')}catch(e){return {}}};
const saveProg=p=>store.set('cantown-progress',JSON.stringify(p));

/* ---------- home ---------- */
const tips=['<span class="zh">早晨！</span> (zou2 san4, "Good morning!") I\'m Bo Lo. Let\'s order your first milk tea!',
 'Psst: say <span class="zh">唔該</span> (m4 goi1) to thank someone who serves you, and <span class="zh">多謝</span> (do1 ze6) to thank someone for a gift.',
 'Fun fact: <span class="zh">菠蘿包</span> (bo1 lo4 baau1, "pineapple bun") has no pineapple in it. Just the crunchy top!',
 'Every 🔊 has a 🐢 next to it. Slow is smart, not shameful.'];
let ti=0; const homeSay=$('homeSay'), nextTip=()=>{ti=(ti+1)%tips.length;homeSay.innerHTML=tips[ti];mood('homeBolo','happy');};
$('homeBolo').addEventListener('click',nextTip);$('homeBolo').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();nextTip();}});
const renderHome=()=>{const p=prog(),hb=$('heroBtn'),set=(lbl,t,m,href,btn)=>{$('nextLbl').textContent=lbl;$('nextTitle').textContent=t;$('nextMeta').textContent=m;$('nextBtn').href=href;$('nextBtn').textContent=btn;hb.href=href;hb.textContent='▶ '+btn;};
  const S3=[['land','step_land','Get your Octopus card at the airport','Level 1 · Just landed','#scene-land'],['cct','step','Order a milk tea at a cha chaan teng','A Hong Kong-style café · Level 2 · Eating out','#scene'],['bus','step_bus','Catch a minibus to Mong Kok','Level 3 · Getting around','#scene-bus']];
  const nx=S3.find(s=>!p[s[0]]);
  if(!nx){homeSay.innerHTML='Three scenes done! 好嘢 (hou2 je5, "nice one!"). Time to grow your basics.';set('▶ Continue your journey','Build your basics','Starter Kit · tones, numbers, essentials','#basics','Continue');return;}
  const st=p[nx[1]],started=!!st||S3.some(s=>p[s[0]]);homeSay.innerHTML=tips[0];
  set(st?'▶ Continue where you left off':'▶ Your next step',nx[2],nx[3]+(st?' · Step '+(st+1)+' of 4':''),nx[4],started?'Continue':'Start');if(!started)hb.textContent='▶ Start learning';};

/* ---------- story ---------- */
const LV=[['🎒','Starter Kit','Tones, essentials, numbers','#FFF3D1',60,280,'basics'],['✈️','1 · Just landed','Airport, Octopus card, train','#E2EEFC',200,168,'scene-land'],['🥟','2 · Eating out','Cha chaan teng (Hong Kong café)','#FFE7E3',290,182,'scene'],['🚐','3 · Getting around','Minibus, MTR, taxi','#DFF5E9',350,140,'scene-bus'],['🛒','4 · Shopping','Wet market, prices','#ECE6FB',330,72,''],['🧋','5 · Making friends','Small talk, plans','#FFF3D1',420,56,''],['🏠','6 · Sorting life out','Landlord, clinic, bank','#E2EEFC',470,130,'']];
const renderStory=()=>{const p=prog(),done={1:!!p.land,2:!!p.cct,3:!!p.bus},nowI=!p.land?1:!p.cct?2:!p.bus?3:-1;
  $('storyCta').href=nowI===1?'#scene-land':nowI===2?'#scene':nowI===3?'#scene-bus':'#basics';$('storyCta').textContent=nowI===1?'▶ Play next: Just landed':nowI===2?'▶ Play next: Cha chaan teng':nowI===3?'▶ Play next: The minibus':'▶ Next: build your basics';
  const LIMG={1:'https://static.wixstatic.com/media/117bda_f8829e236728424b8045050fbf95eb5c~mv2.jpeg/v1/fill/w_300,h_300,al_c,q_80,enc_auto/taxi-tram.jpg',3:'https://static.wixstatic.com/media/117bda_c4ed2c8f18be4635be8a23c351987c47~mv2.jpg/v1/fill/w_300,h_300,al_c,q_80,enc_auto/minibus.jpg'};
  $('levels').innerHTML=LV.map((l,i)=>{const isD=done[i],now=i===nowI,st=isD?'✓ Done':now?'▶ Play now':(l[6]?'Open':(i<2?'Open':'🔒 Soon'));
    const tag=l[6]?'a':'div';
    return `<${tag} class="lvl${now?' now':''}${isD?' done':''}" ${tag==='a'?`href="#${l[6]}" style="text-decoration:none"`:''}><span class="ico" style="background:${LIMG[i]?`url(${LIMG[i]}) center/cover`:l[3]}">${LIMG[i]?'':l[0]}</span><div><b>${l[1]}</b><span class="d">${l[2]}</span></div><span class="st">${st}</span></${tag}>`;}).join('');
  $('mapNodes').innerHTML=LV.map((l,i)=>{const cur=i===nowI,d=done[i];return `<g transform="translate(${l[4]} ${l[5]})"><circle r="${cur?26:20}" fill="${i<=3||cur?'#fff':'#EEF2F7'}" stroke="${cur?'#E8412C':(d?'#3BB273':(i<=3?'#2A7DE1':'#B8C3D3'))}" stroke-width="${cur?6:4}"/><text text-anchor="middle" dy="7" font-size="20">${l[0]}</text></g>`}).join('');};

/* ---------- scenes ---------- */
const BUS_SVG=`<svg viewBox="0 0 520 400" width="100%" aria-hidden="true">
  <rect width="520" height="400" fill="#CDE6F7"/>
  <g fill="#9FB7CC"><rect x="10" y="40" width="70" height="200"/><rect x="90" y="80" width="60" height="160"/><rect x="160" y="20" width="80" height="220"/><rect x="250" y="70" width="60" height="170"/><rect x="320" y="30" width="90" height="210"/><rect x="420" y="90" width="90" height="150"/></g>
  <defs><pattern id="win" width="42" height="26" patternUnits="userSpaceOnUse" x="18" y="54"><rect width="10" height="12" rx="2" fill="#E3EEF7"/></pattern></defs><rect x="18" y="54" width="472" height="168" fill="url(#win)"/>
  <rect x="300" y="120" width="120" height="44" rx="8" fill="#E8412C"/><text x="360" y="150" text-anchor="middle" font-family="Noto Sans HK,sans-serif" font-weight="900" font-size="22" fill="#FFC93C">旺角</text>
  <rect y="240" width="520" height="160" fill="#6B7787"/><rect y="236" width="520" height="12" fill="#C9D2DC"/>
  <path d="M0 330H520" stroke="#F3D36B" stroke-width="5" stroke-dasharray="30 22"/>
  <g transform="translate(470 150)"><rect x="-3" y="0" width="6" height="100" fill="#2E3A4C"/><rect x="-26" y="-6" width="52" height="34" rx="5" fill="#3BB273"/><text x="0" y="18" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="13" fill="#fff">BUS</text></g>
  <g id="busG" style="transition:transform .9s ease-in-out">
    <rect x="40" y="170" width="300" height="130" rx="22" fill="#F3EAD3" stroke="#1B2A41" stroke-width="3"/>
    <path d="M40 200 Q40 170 62 170 H318 Q340 170 340 200 Z" fill="#E8412C" stroke="#1B2A41" stroke-width="3"/>
    <rect x="60" y="205" width="52" height="42" rx="6" fill="#BFE0F5" stroke="#1B2A41" stroke-width="2"/><rect x="122" y="205" width="52" height="42" rx="6" fill="#BFE0F5" stroke="#1B2A41" stroke-width="2"/><rect x="184" y="205" width="52" height="42" rx="6" fill="#BFE0F5" stroke="#1B2A41" stroke-width="2"/>
    <rect x="250" y="205" width="40" height="80" rx="5" fill="#9CC9E8" stroke="#1B2A41" stroke-width="2"/>
    <rect x="298" y="205" width="36" height="42" rx="6" fill="#BFE0F5" stroke="#1B2A41" stroke-width="2"/>
    <rect x="262" y="176" width="70" height="20" rx="4" fill="#1B2A41"/><text x="297" y="191" text-anchor="middle" font-family="Noto Sans HK,sans-serif" font-weight="900" font-size="13" fill="#FFC93C">旺角</text>
    <g id="plWin" opacity="0"><circle cx="148" cy="226" r="13" fill="#E0A982"/><path d="M135 224Q136 210 148 211Q160 210 161 224Q156 216 148 216Q140 216 135 224Z" fill="#1B2A41"/></g>
    <circle cx="315" cy="226" r="12" fill="#C98F6A"/><path d="M303 222Q305 212 315 212Q325 212 327 222Z" fill="#555"/>
    <circle cx="95" cy="302" r="20" fill="#1B2A41"/><circle cx="95" cy="302" r="8" fill="#9AA6B5"/><circle cx="285" cy="302" r="20" fill="#1B2A41"/><circle cx="285" cy="302" r="8" fill="#9AA6B5"/>
  </g>
  <g id="pl" style="transition:transform .7s ease-in-out;transform:translate(420px,200px)">
    <rect x="-24" y="48" width="48" height="56" rx="16" fill="#3BB273"/><circle cx="0" cy="24" r="24" fill="#E0A982"/><path d="M-24 20Q-21-4 0-2Q21-4 24 20Q16 5 0 6Q-16 5-24 20Z" fill="#1B2A41"/><circle cx="-8" cy="26" r="2.6" fill="#1B2A41"/><circle cx="8" cy="26" r="2.6" fill="#1B2A41"/><path d="M-6 36Q0 41 6 36" stroke="#1B2A41" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </g>
  <text id="emote" x="420" y="190" text-anchor="middle" font-size="34"></text>
</svg>`;
const LAND_SVG=`<svg viewBox="0 0 520 400" width="100%" aria-hidden="true">
  <rect width="520" height="400" fill="#EAF2FB"/>
  <rect width="520" height="72" fill="#CFE3F5"/><path d="M40 0V72M100 0V72M160 0V72M220 0V72M280 0V72M340 0V72M400 0V72M460 0V72" stroke="#B3CDE6" stroke-width="3"/>
  <rect y="250" width="520" height="150" fill="#D5DEE8"/><path d="M0 300H520M0 350H520M90 250L40 400M210 250L190 400M330 250L350 400M450 250L500 400" stroke="#C3CDD9" stroke-width="2"/>
  <rect x="30" y="86" width="170" height="44" rx="8" fill="#1B2A41"/><text x="115" y="115" text-anchor="middle" font-family="Noto Sans HK,Nunito,sans-serif" font-weight="900" font-size="18" fill="#FFC93C">抵港 Arrivals</text>
  <g id="lsign"><rect id="lsignBox" x="24" y="146" width="212" height="40" rx="8" fill="#ECE6FB" stroke="#7B5CD6" stroke-width="3"/><text x="130" y="172" text-anchor="middle" font-family="Noto Sans HK,Nunito,sans-serif" font-weight="900" font-size="15" fill="#1B2A41">← 機場快綫 Airport Express</text></g>
  <rect x="320" y="104" width="150" height="40" rx="8" fill="#3BB273"/><text x="395" y="130" text-anchor="middle" font-family="Noto Sans HK,Nunito,sans-serif" font-weight="900" font-size="16" fill="#fff">八達通 Octopus</text>
  <g transform="translate(395 150)"><rect x="-24" y="26" width="48" height="40" rx="14" fill="#E8412C"/><circle cx="0" cy="12" r="22" fill="#F2C49B"/><path d="M-22 8Q-19-14 0-12Q19-14 22 8Q14-4 0-3Q-14-4-22 8Z" fill="#3A2A20"/><circle cx="-7" cy="14" r="2.6" fill="#1B2A41"/><circle cx="7" cy="14" r="2.6" fill="#1B2A41"/><path d="M-6 23Q0 28 6 23" stroke="#1B2A41" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
  <rect x="294" y="190" width="202" height="14" rx="5" fill="#fff" stroke="#1B2A41" stroke-width="2"/><rect x="300" y="204" width="190" height="66" rx="6" fill="#2A7DE1"/>
  <g id="lpl" style="transition:transform .9s ease-in-out;transform:translate(250px,190px)">
    <rect x="30" y="58" width="28" height="42" rx="6" fill="#7B5CD6" stroke="#1B2A41" stroke-width="2"/><path d="M38 58V50H50V58" stroke="#1B2A41" stroke-width="3" fill="none"/>
    <rect x="-24" y="48" width="48" height="56" rx="16" fill="#3BB273"/><circle cx="0" cy="24" r="24" fill="#E0A982"/><path d="M-24 20Q-21-4 0-2Q21-4 24 20Q16 5 0 6Q-16 5-24 20Z" fill="#1B2A41"/><circle cx="-8" cy="26" r="2.6" fill="#1B2A41"/><circle cx="8" cy="26" r="2.6" fill="#1B2A41"/><path d="M-6 36Q0 41 6 36" stroke="#1B2A41" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <g id="lcard" opacity="0"><rect x="-38" y="60" width="34" height="22" rx="4" fill="#FFC93C" stroke="#1B2A41" stroke-width="2"/><text x="-21" y="75" text-anchor="middle" font-family="Noto Sans HK,sans-serif" font-weight="900" font-size="8" fill="#1B2A41">八達通</text></g>
    <text id="ltop" x="-21" y="54" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="#2A8755" opacity="0">+$</text>
  </g>
  <text id="emote" x="300" y="236" text-anchor="middle" font-size="34"></text>
</svg>`;
const landFx=k=>{const pl=$('lpl');if(!pl)return;const c=$('lcard'),t=$('ltop'),b=$('lsignBox');
  if(k==='start'){pl.style.transform='translate(250px,190px)';c.setAttribute('opacity',0);t.setAttribute('opacity',0);b.setAttribute('fill','#ECE6FB');b.setAttribute('stroke','#7B5CD6');}
  else if(k==='card'){c.setAttribute('opacity',1);}
  else if(k==='topup'){c.setAttribute('opacity',1);t.setAttribute('opacity',1);}
  else if(k==='go'){c.setAttribute('opacity',1);t.setAttribute('opacity',0);b.setAttribute('fill','#FFF3D1');b.setAttribute('stroke','#E8412C');pl.style.transform='translate(120px,190px)';}};
const SCENES={
 land:{key:'land',stepKey:'step_land',crumb:'Level 1 · Just landed',title:'✈️ Just landed',
  intro:'<b>Welcome to Hong Kong!</b> You\'ve just walked into the airport arrivals hall. These five phrases get you an Octopus card (八達通, baat3 daat6 tung1, the travel card everyone uses) and onto the train into the city. Tap <b>🔊</b> on each one, or <b>🐢</b> to hear it slowly.',
  stage:LAND_SVG,ok:'🥳',bad:'😵',
  stamp:'<span class="zh">你好</span>JUST LANDED<br>CLEARED',stampZh:'你好',done:'You made it into the city! 好嘢 (hou2 je5, "nice one!")',
  mission:'<b>Real-world mission</b><br>Next time you top up your Octopus card at a counter, say <span class="zh" style="font-weight:900">增值，唔該</span> (zang1 zik6, m4 goi1). Then tick it off in Challenges.',
  next:['#scene','Next: The cha chaan teng →'],
  PH:[{zh:'你好',jp:'nei5 hou2',en:'Hello'},{zh:'唔該',jp:'m4 goi1',en:'Please / thank you (for a service)'},{zh:'我要一張八達通',jp:'ngo5 jiu3 jat1 zoeng1 baat3 daat6 tung1',en:'I\'d like an Octopus card'},{zh:'機場快綫喺邊度？',jp:'gei1 coeng4 faai3 sin3 hai2 bin1 dou6?',en:'Where is the Airport Express?'},{zh:'增值',jp:'zang1 zik6',en:'Top up (add money)'}],
  TURNS:[
   {who:{zh:'你好！要咩呀？',jp:'nei5 hou2! jiu3 me1 aa3?',en:'"Hello! What do you need?"'},narr:'You\'re at the customer service counter. You need a card for trains, buses and minibuses.',
    opts:[{zh:'我要一張八達通',jp:'ngo5 jiu3 jat1 zoeng1 baat3 daat6 tung1',en:'I\'d like an Octopus card',ok:1,fb:'好嘢！ (hou2 je5, "Nice one!") The staff member hands you a shiny new Octopus card.',fx:'card'},
          {zh:'凍奶茶',jp:'dung3 naai5 caa4',en:'Iced milk tea',fb:'🧋 This is the airport, not a cha chaan teng! Try again.'},
          {zh:'埋單',jp:'maai4 daan1',en:'The bill, please',fb:'😅 The bill? You haven\'t bought anything yet. Try again.'}]},
   {who:{zh:'要唔要增值？',jp:'jiu3 m4 jiu3 zang1 zik6?',en:'"Do you want to top it up?"'},narr:'A new card needs money on it before you can ride.',
    opts:[{zh:'要，唔該',jp:'jiu3, m4 goi1',en:'Yes, please',ok:1,fb:'好嘢！ (hou2 je5, "Nice one!") Beep! Your card now has money on it.',fx:'topup'},
          {zh:'拜拜',jp:'baai1 baai3',en:'Bye-bye',fb:'👋 You walk off with an empty card… it won\'t open the gates! Try again.'},
          {zh:'太貴',jp:'taai3 gwai3',en:'Too expensive',fb:'🤔 Topping up just puts your own money on the card. Try again.'}]},
   {who:{zh:'',jp:'',en:''},narr:'Card ready! Now find the train into the city. Ask where the Airport Express is.',
    opts:[{zh:'機場快綫喺邊度？',jp:'gei1 coeng4 faai3 sin3 hai2 bin1 dou6?',en:'Where is the Airport Express?',ok:1,fb:'好嘢！ (hou2 je5, "Nice one!") "嗰度！" (go2 dou6, "Over there!"). The staff member points the way. Welcome to Hong Kong!',fx:'go'},
          {zh:'有落',jp:'jau5 lok6',en:'Getting off!',fb:'😂 Getting off? You\'re not even on a minibus yet! Try again.'},
          {zh:'早晨',jp:'zou2 san4',en:'Good morning',fb:'🙂 The staff member smiles back, but you still don\'t know where to go. Try again.'}]}],
  QUIZ:[[0,['Hello','Goodbye','Sorry','Thank you (for a gift)']],[2,['I\'d like an Octopus card','Where is the toilet?','The bill, please','Iced milk tea']],[3,['Where is the Airport Express?','Does it go to Mong Kok?','How much is it?','Getting off!']],[4,['Top up (add money)','No ice','Takeaway','Less sweet']],[1,['Please / thank you (for a service)','Sorry','Goodbye','No problem']]],
  reset(){landFx('start');},apply(o){landFx(o.fx||'stay');}},
 cct:{key:'cct',stepKey:'step',crumb:'Level 2 · Eating out',title:'☕ The cha chaan teng',
  intro:'<b>What\'s a cha chaan teng?</b> A busy Hong Kong-style café (茶餐廳, caa4 caan1 teng1, "tea restaurant"), famous for milk tea and quick, cheap meals. Staff talk fast, so these five phrases get you through. Tap <b>🔊</b> on each one, or <b>🐢</b> to hear it slowly. Colours show the tone of each syllable.',
  stage:`<svg viewBox="0 0 520 400" width="100%" aria-hidden="true">
          <rect width="520" height="400" fill="#FFF4E0"/><rect width="520" height="180" fill="#BFE6D2"/>
          <path d="M0 40H520M0 80H520M0 120H520M0 160H520M40 0V180M80 0V180M120 0V180M160 0V180M200 0V180M240 0V180M280 0V180M320 0V180M360 0V180M400 0V180M440 0V180M480 0V180" stroke="#9ACFB6" stroke-width="2"/>
          <rect x="340" y="26" width="160" height="74" rx="8" fill="#E8412C"/>
          <text x="420" y="56" text-anchor="middle" font-family="Noto Sans HK,sans-serif" font-weight="900" font-size="20" fill="#fff">凍奶茶 $22</text>
          <text x="420" y="84" text-anchor="middle" font-family="Noto Sans HK,sans-serif" font-weight="900" font-size="16" fill="#FFC93C">熱檸水 $18</text>
          <rect y="180" width="520" height="220" fill="#F7E3C0"/>
          <g transform="translate(110 160)"><rect x="-34" y="70" width="68" height="90" rx="20" fill="#2A7DE1"/><rect x="-26" y="92" width="52" height="60" rx="6" fill="#fff"/><circle cx="0" cy="40" r="34" fill="#F2C49B"/><path d="M-34 36Q-30 2 0 4Q30 2 34 36Q24 18 0 16Q-24 18-34 36Z" fill="#3A2A20"/><circle cx="-11" cy="42" r="3.5" fill="#1B2A41"/><circle cx="11" cy="42" r="3.5" fill="#1B2A41"/><path d="M-9 56Q0 62 9 56" stroke="#1B2A41" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="22" y="92" width="34" height="24" rx="3" fill="#fff" stroke="#1B2A41" stroke-width="2"/></g>
          <rect x="200" y="290" width="300" height="20" rx="6" fill="#C9874A"/><rect x="230" y="310" width="14" height="90" fill="#A86B34"/><rect x="456" y="310" width="14" height="90" fill="#A86B34"/>
          <g transform="translate(410 190)"><rect x="-30" y="60" width="60" height="60" rx="18" fill="#3BB273"/><circle cx="0" cy="30" r="30" fill="#E0A982"/><path d="M-30 26Q-26-4 0-2Q26-4 30 26Q20 6 0 8Q-20 6-30 26Z" fill="#1B2A41"/><circle cx="-10" cy="32" r="3" fill="#1B2A41"/><circle cx="10" cy="32" r="3" fill="#1B2A41"/><path d="M-8 44Q0 50 8 44" stroke="#1B2A41" stroke-width="3" fill="none" stroke-linecap="round"/></g>
          <g id="cup" opacity="0" transform="translate(330 240)"><rect x="-16" y="0" width="32" height="48" rx="5" fill="#fff" stroke="#1B2A41" stroke-width="2"/><rect id="cupFill" x="-13" y="14" width="26" height="31" rx="3" fill="#C98A4B"/><rect id="ice" x="-8" y="18" width="7" height="7" rx="1.5" fill="#E9F6FF"/><path d="M6-10L2 20" stroke="#E8412C" stroke-width="3"/></g>
          <g id="bill" opacity="0" transform="translate(270 262)"><rect width="36" height="26" rx="3" fill="#fff" stroke="#1B2A41" stroke-width="2"/><path d="M6 9H30M6 16H24" stroke="#1B2A41" stroke-width="2"/></g>
          <text id="emote" x="410" y="176" text-anchor="middle" font-size="36"></text>
        </svg>`,ok:'😋',bad:'😵',
  stamp:'<span class="zh">奶茶</span>CHA CHAAN TENG<br>CLEARED',stampZh:'奶茶',done:'You ordered like a local! 好嘢 (hou2 je5, "nice one!")',
  mission:'<b>Real-world mission</b><br>This week, walk into a cha chaan teng and say <span class="zh" style="font-weight:900">凍奶茶，少甜，唔該</span> (dung3 naai5 caa4, siu2 tim4, m4 goi1). Come back and tick it off in Challenges.',
  next:['#scene-bus','Next: The minibus →'],
  PH:[{zh:'飲咩呀？',jp:'jam2 me1 aa3?',en:'What do you want to drink?'},{zh:'凍奶茶',jp:'dung3 naai5 caa4',en:'Iced milk tea'},{zh:'少甜',jp:'siu2 tim4',en:'Less sweet'},{zh:'埋單',jp:'maai4 daan1',en:'The bill, please'},{zh:'唔該',jp:'m4 goi1',en:'Please / thank you (for a service)'}],
  TURNS:[
   {who:{zh:'飲咩呀？',jp:'jam2 me1 aa3?',en:'"What do you want to drink?"'},narr:'It\'s 33°C outside. You want something cold.',
    opts:[{zh:'凍奶茶，唔該',jp:'dung3 naai5 caa4, m4 goi1',en:'Iced milk tea, please',ok:1,fb:'好嘢！ (hou2 je5, "Nice one!") The auntie nods and shouts your order to the kitchen.',cup:'tea'},
          {zh:'熱檸水',jp:'jit6 ning4 seoi2',en:'Hot lemon water',fb:'🥵 A steaming hot lemon water arrives. On a 33°C day. Try again.',cup:'hot'},
          {zh:'埋單',jp:'maai4 daan1',en:'The bill, please',fb:'😅 The bill? You haven\'t ordered anything yet. Try again.',bill:1}]},
   {who:{zh:'凍奶茶，好。',jp:'dung3 naai5 caa4, hou2.',en:'"Iced milk tea, OK."'},narr:'Hong Kong milk tea is very sweet. Ask for less sugar.',
    opts:[{zh:'少甜，唔該',jp:'siu2 tim4, m4 goi1',en:'Less sweet, please',ok:1,fb:'好嘢！ (hou2 je5, "Nice one!") Less sugar. Your teeth say thank you.',cup:'tea'},
          {zh:'多甜',jp:'do1 tim4',en:'Extra sweet',fb:'🍬 Extra sweet?! It\'s basically syrup now. Try again.',cup:'tea'},
          {zh:'走冰',jp:'zau2 bing1',en:'No ice',fb:'🧊 No ice: now it\'s warm milk tea. Close, but you wanted less sugar. Try again.',cup:'warm'}]},
   {who:{zh:'',jp:'',en:''},narr:'Ahh, perfect. You\'ve finished your drink. Time to pay.',
    opts:[{zh:'埋單，唔該',jp:'maai4 daan1, m4 goi1',en:'The bill, please',ok:1,fb:'好嘢！ (hou2 je5, "Nice one!") "二十二蚊" (ji6 sap6 ji6 man1): $22. You pay with your Octopus card. Done!',bill:1,cup:'tea'},
          {zh:'凍奶茶，唔該',jp:'dung3 naai5 caa4, m4 goi1',en:'Iced milk tea, please',fb:'😂 Another milk tea arrives. You\'re now very awake. Try again.',cup:'tea'},
          {zh:'早晨',jp:'zou2 san4',en:'Good morning',fb:'🙂 The auntie smiles back, but you still haven\'t paid. Try again.',cup:'tea'}]}],
  QUIZ:[[0,['What do you want to drink?','Where are you going?','How much is it?','Good morning']],[2,['Less sweet','No ice','Extra sweet','Takeaway']],[1,['Iced milk tea','Hot lemon water','Pineapple bun','Coffee']],[3,['The bill, please','The menu, please','Excuse me','Thank you for the gift']],[4,['Please / thank you (for a service)','Sorry','Goodbye','No problem']]],
  reset(){setCup(null);$('bill').setAttribute('opacity',0);},
  apply(o){setCup(o.cup);$('bill').setAttribute('opacity',o.bill?1:0);}},
 bus:{key:'bus',stepKey:'step_bus',crumb:'Level 3 · Getting around',title:'🚐 The minibus',
  intro:'<b>What\'s a minibus?</b> Hong Kong\'s 16-seat minibuses (小巴, siu2 baa1) are fast and everywhere. The catch: <b>they only stop if you call out</b>. These five phrases get you on, paid and off at the right place.',
  stage:BUS_SVG,ok:'😎',bad:'😵',
  stamp:'<span class="zh">有落</span>MINIBUS<br>CLEARED',stampZh:'有落',done:'You rode the minibus like a local! 好嘢 (hou2 je5, "nice one!")',
  mission:'<b>Real-world mission</b><br>Take a minibus this week and call out <span class="zh" style="font-weight:900">街口有落，唔該</span> (gaai1 hau2 jau5 lok6, m4 goi1) before your stop. Then tick it off in Challenges.',
  next:['#basics','Next: Build your basics →'],
  PH:[{zh:'去唔去旺角？',jp:'heoi3 m4 heoi3 wong6 gok3?',en:'Does it go to Mong Kok?'},{zh:'八達通',jp:'baat3 daat6 tung1',en:'Octopus card'},{zh:'有落',jp:'jau5 lok6',en:'Getting off! (call out to stop)'},{zh:'街口有落',jp:'gaai1 hau2 jau5 lok6',en:'Getting off at the street corner'},{zh:'唔該',jp:'m4 goi1',en:'Please / thank you (for a service)'}],
  TURNS:[
   {who:{zh:'',jp:'',en:''},narr:'A red minibus pulls up at the stop. Does it go to Mong Kok? Ask the driver.',
    opts:[{zh:'去唔去旺角？',jp:'heoi3 m4 heoi3 wong6 gok3?',en:'Does it go to Mong Kok?',ok:1,fb:'好嘢！ (hou2 je5, "Nice one!") The driver nods: "去！" (heoi3, "Going!"), meaning yes, it goes there.',fx:'door'},
          {zh:'幾多錢？',jp:'gei2 do1 cin2?',en:'How much is it?',fb:'🤔 "十二蚊" ($12), says the driver. But you still don\'t know where it goes! Try again.'},
          {zh:'有落',jp:'jau5 lok6',en:'Getting off!',fb:'😂 You haven\'t even got on yet! Try again.'}]},
   {who:{zh:'去，上車啦。',jp:'heoi3, soeng5 ce1 laa1.',en:'"Yes, hop on."'},narr:'You step on. The driver points at the card reader. How do you pay?',
    opts:[{zh:'八達通',jp:'baat3 daat6 tung1',en:'Octopus card',ok:1,fb:'好嘢！ (hou2 je5, "Nice one!") Beep! Paid with your Octopus card. Take a seat.',fx:'inside'},
          {zh:'埋單',jp:'maai4 daan1',en:'The bill, please',fb:'😅 "埋單"? This isn\'t a restaurant! Try again.',fx:'door'},
          {zh:'凍奶茶',jp:'dung3 naai5 caa4',en:'Iced milk tea',fb:'🧋 The driver laughs. No drinks sold here! Try again.',fx:'door'}]},
   {who:{zh:'',jp:'',en:''},narr:'Mong Kok is coming up. The minibus won\'t stop unless you call out! You want to get off at the next street corner.',
    opts:[{zh:'街口有落，唔該',jp:'gaai1 hau2 jau5 lok6, m4 goi1',en:'Getting off at the corner, please',ok:1,fb:'好嘢！ (hou2 je5, "Nice one!") "好！" (hou2, "OK!"). The driver pulls over right at the corner. You made it!',fx:'off'},
          {zh:'早晨',jp:'zou2 san4',en:'Good morning',fb:'👋 The driver waves back… and drives straight past your stop. Try again.',fx:'inside'},
          {zh:'去唔去旺角？',jp:'heoi3 m4 heoi3 wong6 gok3?',en:'Does it go to Mong Kok?',fb:'🙃 You\'re already in Mong Kok! Call out to get off. Try again.',fx:'inside'}]}],
  QUIZ:[[2,['Getting off!','Good morning','The bill, please','How much is it?']],[1,['Octopus card','Iced milk tea','MTR station','Taxi']],[0,['Does it go to Mong Kok?','Where are you going?','How long does it take?','Stop here']],[3,['Getting off at the street corner','Go straight','Turn left','Take a seat']],[4,['Please / thank you (for a service)','Sorry','Goodbye','No problem']]],
  reset(){busFx('stop');},apply(o){busFx(o.fx||'stay');}}};
const setCup=k=>{const cup=$('cup');if(!cup)return;if(!k){cup.setAttribute('opacity',0);return;}cup.setAttribute('opacity',1);$('cupFill').setAttribute('fill',k==='hot'?'#F4E27A':'#C98A4B');$('ice').setAttribute('opacity',k==='tea'?1:0);};
const busFx=k=>{const pl=$('pl'),bg=$('busG'),w=$('plWin');if(!pl)return;
  if(k==='stop'){pl.style.transform='translate(420px,200px)';pl.style.opacity=1;w.setAttribute('opacity',0);bg.style.transform='translateX(0)';}
  else if(k==='door'){pl.style.transform='translate(370px,200px)';pl.style.opacity=1;w.setAttribute('opacity',0);}
  else if(k==='inside'){pl.style.opacity=0;w.setAttribute('opacity',1);}
  else if(k==='off'){bg.style.transform='translateX(-20px)';pl.style.opacity=1;pl.style.transform='translate(380px,200px)';w.setAttribute('opacity',0);}};
let S=SCENES.cct,PH=S.PH,TURNS=S.TURNS,QUIZ=S.QUIZ,sceneId='';
const loadScene=id=>{if(sceneId===id)return;sceneId=id;S=SCENES[id];PH=S.PH;TURNS=S.TURNS;QUIZ=S.QUIZ;heard=new Set();turnOk=new Set();qAns=new Set();
  $('scCrumb').textContent=S.crumb;$('scTitle').textContent=S.title;$('scIntro').innerHTML=S.intro;$('stageArt').innerHTML=S.stage;
  $('stampInner').innerHTML=S.stamp;$('todoZh').textContent=S.stampZh;$('scDone').textContent=S.done;$('scMission').innerHTML=S.mission;
  $('nextScene').href=S.next[0];$('nextScene').textContent=S.next[1];
  $('learnCards').innerHTML=PH.map((p,i)=>{const c=colour(p.zh,p.jp);return `<div class="pc" data-i="${i}"><span class="zh">${c.zh}</span><span class="jp">${c.jp}</span><span class="en">${p.en}</span><div class="row"><button class="mini" data-hear="${i}" aria-label="Listen">🔊</button><button class="mini" data-hear="${i}" data-slow="1" aria-label="Listen slowly">🐢</button></div></div>`}).join('');
  $('learnHint').textContent='Tip: hear each phrase once · 0/5 heard';};

/* ---------- scene engine ---------- */
let step=0, heard=new Set(), turn=0, q=0, qScore=0, qTimer=null, turnOk=new Set(), qAns=new Set();
const panels=['p-learn','p-play','p-challenge','p-stamp'];
const goStep=s=>{step=s;panels.forEach((p,i)=>$(p).classList.toggle('on',i===s));
  document.querySelectorAll('#steps button').forEach((x,i)=>{x.className=i<s?'done':i===s?'on':'';});
  $('sceneBar').style.width=(s*33.4)+'%';const p=prog();if(!p[S.key]){p[S.stepKey]=s;saveProg(p);}
  if(s===1) startTurn(0); if(s===2) startQuiz(); if(s===3) showStamp(); window.scrollTo({top:0,behavior:'smooth'});};
document.querySelectorAll('.hl').forEach(h=>h.addEventListener('click',()=>{const on=h.classList.toggle('on');h.setAttribute('aria-pressed',on);
  document.querySelectorAll(`.hl[data-h="${h.dataset.h}"]`).forEach(x=>{x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});$('v-scene').classList.toggle('no-'+h.dataset.h,!on);$('v-unit').classList.toggle('no-'+h.dataset.h,!on);}));
$('steps').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){clearInterval(qTimer);goStep(+b.dataset.s);}});
/* learn */
$('learnCards').addEventListener('click',e=>{const b=e.target.closest('[data-hear]');if(!b)return;const i=+b.dataset.hear;speak(PH[i].zh,b.dataset.slow?SLOW:null);
  heard.add(i);markHeard(PH[i].zh);b.closest('.pc').classList.add('heard');
  $('learnHint').textContent=heard.size<5?`Tip: hear each phrase once · ${heard.size}/5 heard`:'All five heard. Ready to play!';
  if(heard.size===5) mood('learnBolo','happy');});
$('toPlay').addEventListener('click',()=>goStep(1));
/* play */
const startTurn=t=>{turn=t;const T=TURNS[t];
  $('bub').style.display=T.who.zh?'':'none';
  if(T.who.zh){const c=colour(T.who.zh,T.who.jp);$('bub').innerHTML=`<span class="zh">${c.zh}</span><small class="jp">${T.who.jp}</small><small class="en">${T.who.en}</small><span style="display:flex;gap:6px;margin-top:6px"><button class="mini" data-say="${T.who.zh}" aria-label="Listen">🔊</button><button class="mini" data-say="${T.who.zh}" data-slow="1" aria-label="Listen slowly">🐢</button></span>`;setTimeout(()=>speak(T.who.zh),300);}
  $('narr').textContent=T.narr;$('fb').className='fb';$('turnNext').style.display='none';$('turnSkip').style.display='';$('turnHint').textContent=`Turn ${t+1} of ${TURNS.length}`;
  if(t===0){S.reset();$('emote').textContent='';}
  $('choices').innerHTML=T.opts.map((o,i)=>{const c=colour(o.zh,o.jp);return `<div class="crow"><button class="choice" data-o="${i}"><span><span class="zh">${c.zh}</span><span class="jp">${o.jp}</span></span><span class="en">${o.en}</span></button><button class="mini" data-say="${o.zh}" data-slow="1" aria-label="Hear ${o.en} slowly">🐢</button></div>`}).join('');};
$('choices').addEventListener('click',e=>{const b=e.target.closest('.choice');if(!b)return;const o=TURNS[turn].opts[+b.dataset.o];speak(o.zh);
  $('choices').querySelectorAll('.choice').forEach(x=>x.classList.remove('right','wrong'));b.classList.add(o.ok?'right':'wrong');
  $('fb').className='fb '+(o.ok?'ok':'bad');$('fb').textContent=o.fb;S.apply(o);$('emote').textContent=o.ok?S.ok:S.bad;
  if(o.ok){turnOk.add(turn);$('turnSkip').style.display='none';$('turnNext').style.display='';$('turnNext').textContent=turn<TURNS.length-1?'Next →':(bossMode?'👑 Finish boss →':'Next: Challenge →');}});
const advTurn=()=>{if(turn<TURNS.length-1){startTurn(turn+1);return;}if(bossMode){if(turnOk.size===TURNS.length){const p=prog();p.boss=1;saveProg(p);}location.hash='#challenges';return;}goStep(2);};$('turnNext').addEventListener('click',advTurn);$('turnSkip').addEventListener('click',advTurn);
/* challenge */
const startQuiz=()=>{q=0;qScore=0;qAns=new Set();loadQ();};
const loadQ=()=>{const [pi,opts]=QUIZ[q];$('qScore').textContent=`Round ${q+1} of 5 · Score ${qScore}`;$('qFb').className='fb';$('qNext').style.display='none';$('qSkip').style.display='';
  const sh=[...opts].map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  $('qOpts').innerHTML=sh.map(v=>`<button class="qopt" data-v="${v.replace(/"/g,'&quot;')}">${v}</button>`).join('');
  setTimeout(()=>speak(PH[pi].zh),250);runTimer();};
const runTimer=()=>{clearInterval(qTimer);let t=100;$('qTimer').style.width='100%';qTimer=setInterval(()=>{t-=1;$('qTimer').style.width=t+'%';if(t<=0){clearInterval(qTimer);answer(null);}},100);};
const answer=v=>{clearInterval(qTimer);const [pi,opts]=QUIZ[q],ok=v===opts[0];if(ok)qScore++;if(v!==null)qAns.add(q);
  $('qOpts').querySelectorAll('.qopt').forEach(b=>{b.disabled=true;if(b.dataset.v===opts[0])b.classList.add('right');else if(b.dataset.v===v)b.classList.add('wrong');});
  const p=PH[pi];$('qFb').className='fb '+(ok?'ok':'bad');$('qFb').innerHTML=(ok?'好嘢！ (hou2 je5, "Nice one!") ':v===null?'⏰ Time\'s up! ':'加油！ (gaa1 jau2, "Keep going!") ')+`<span class="zh">${p.zh}</span> (${p.jp}) = ${p.en}`;
  mood('quizBolo',ok?'happy':'oops');$('qScore').textContent=`Round ${q+1} of 5 · Score ${qScore}`;
  $('qSkip').style.display='none';$('qNext').style.display='';$('qNext').textContent=q<4?'Next round →':'Next: Get your stamp →';};
$('qOpts').addEventListener('click',e=>{const b=e.target.closest('.qopt');if(b&&!b.disabled)answer(b.dataset.v);});
$('qPlay').addEventListener('click',()=>speak(PH[QUIZ[q][0]].zh));$('qSlow').addEventListener('click',()=>speak(PH[QUIZ[q][0]].zh,SLOW));
const advQ=()=>{clearInterval(qTimer);q<4?(q++,loadQ()):goStep(3);};$('qNext').addEventListener('click',advQ);$('qSkip').addEventListener('click',advQ);
/* stamp */
const showStamp=()=>{
  const parts=[[heard.size===5,`Learn: hear all 5 phrases (${heard.size}/5)`,0],[turnOk.size===TURNS.length,`Play: answer all 3 turns (${turnOk.size}/3)`,1],[qAns.size===QUIZ.length,`Challenge: answer all 5 rounds (${qAns.size}/5)`,2]];
  const complete=parts.every(x=>x[0])||!!prog()[S.key];
  $('stampOk').style.display=complete?'':'none';$('stampTodo').style.display=complete?'none':'';
  document.querySelectorAll('#steps button').forEach((x,i)=>x.className=i<3?(parts[i][0]?'done':''):(complete?'on':''));if(!complete){$('sceneTodo').innerHTML=parts.map(([ok,t,i])=>`<button ${ok?'class="ok" disabled':`data-go="${i}"`}>${t}<span>${ok?'✓':'Go →'}</span></button>`).join('');return;}
  const s=$('bigStamp');s.classList.remove('slam');void s.offsetWidth;s.classList.add('slam');
  $('stampScore').textContent=`Challenge score: ${qScore} of 5 · New stamp added to your Passport`;
  const p=prog();p[S.key]=1;delete p[S.stepKey];saveProg(p);};
$('sceneTodo').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)goStep(+b.dataset.go);});

/* ---------- basics ---------- */
const UNITS=[
 {id:'tones',ico:'🎵',bg:'#E3F4F7',t:'Sounds & tones',d:'The six tones, on one syllable',say:'Cantonese has six tones. Same sound "si", six meanings! Listen to each one. The colour is the tone.',mode:'jp',
  w:[['詩','si1','poem · high flat'],['史','si2','history · rising'],['試','si3','try · mid flat'],['時','si4','time · low falling'],['市','si5','market · low rising'],['事','si6','matter · low flat']]},
 {id:'essentials',ico:'👋',bg:'#FFF3D1',t:'Essentials',d:'Hello, thanks, sorry, yes, no',say:'These eight words do most of the work in your first week. 唔該 and 多謝 both mean thanks: 唔該 for a service, 多謝 for a gift.',
  w:[['你好','nei5 hou2','hello'],['早晨','zou2 san4','good morning'],['唔該','m4 goi1','thanks (for a service) / excuse me'],['多謝','do1 ze6','thank you (for a gift)'],['對唔住','deoi3 m4 zyu6','sorry'],['係','hai6','yes / it is'],['唔係','m4 hai6','no / it isn\'t'],['拜拜','baai1 baai3','bye-bye']]},
 {id:'num1',ico:'🔢',bg:'#E2EEFC',t:'Numbers 1–10',d:'Count like a local',say:'Ten numbers, and you can build almost every number up to 99 from them.',mode:'num',
  w:[['一','jat1','1'],['二','ji6','2'],['三','saam1','3'],['四','sei3','4'],['五','ng5','5'],['六','luk6','6'],['七','cat1','7'],['八','baat3','8'],['九','gau2','9'],['十','sap6','10']]},
 {id:'num2',ico:'💯',bg:'#ECE6FB',t:'Numbers 11–100',d:'Build big numbers from small ones',say:'Easy pattern: 二十 is "two ten" = 20, and 二十二 is "two ten two" = 22. 一百 is 100.',mode:'num',
  w:[['十一','sap6 jat1','11'],['十五','sap6 ng5','15'],['二十','ji6 sap6','20'],['二十二','ji6 sap6 ji6','22'],['三十八','saam1 sap6 baat3','38'],['五十','ng5 sap6','50'],['九十九','gau2 sap6 gau2','99'],['一百','jat1 baak3','100']]},
 {id:'money',ico:'💰',bg:'#DFF5E9',t:'Money & prices',d:'How much? Too expensive!',say:'In Hong Kong, dollars are 蚊 (man1) in everyday speech. Add it after any number.',
  w:[['幾多錢？','gei2 do1 cin2?','how much is it?'],['蚊','man1','dollar(s), spoken'],['十蚊','sap6 man1','ten dollars'],['二十二蚊','ji6 sap6 ji6 man1','twenty-two dollars'],['太貴','taai3 gwai3','too expensive'],['八達通','baat3 daat6 tung1','Octopus card']]},
 {id:'time',ico:'🕒',bg:'#FFE7E3',t:'Time & days',d:'Today, tomorrow, what time?',say:'Clock times use 點 (dim2): 三點 is three o\'clock.',
  w:[['今日','gam1 jat6','today'],['聽日','ting1 jat6','tomorrow'],['琴日','kam4 jat6','yesterday'],['而家','ji4 gaa1','now'],['幾點？','gei2 dim2?','what time?'],['三點','saam1 dim2','three o\'clock']]},
 {id:'questions',ico:'❓',bg:'#FDEBD3',t:'Question words',d:'What, where, who, why',say:'Learn these six and you can ask almost anything, even if you can\'t understand the full answer yet!',
  w:[['咩','me1','what'],['邊度','bin1 dou6','where'],['邊個','bin1 go3','who'],['幾多','gei2 do1','how many / how much'],['點解','dim2 gaai2','why'],['有冇','jau5 mou5','is there? / do you have?']]},
 {id:'directions',ico:'🧭',bg:'#E3F4F7',t:'Directions',d:'Left, right, here, stop!',say:'Perfect for taxis and minibuses. 有落 is the famous minibus phrase: "getting off!"',
  w:[['左','zo2','left'],['右','jau6','right'],['直行','zik6 haang4','go straight'],['呢度','ni1 dou6','here'],['嗰度','go2 dou6','there'],['有落','jau5 lok6','getting off! (minibus)']]}];
const doneSet=()=>new Set(prog().basics||[]);
const renderBasics=()=>{const d=doneSet(),next=UNITS.find(u=>!d.has(u.id));
  $('units').innerHTML=UNITS.map(u=>{const isD=d.has(u.id),isN=next&&next.id===u.id;return `<a class="unit${isD?' done':''}${isN?' next':''}" href="#unit-${u.id}"><span class="ico" style="background:${u.bg}">${u.ico}</span><div><b>${u.t}</b><small>${u.d} · ${u.w.length} words</small></div><span class="st">${isD?'✓ Done':isN?'▶ Next':''}</span></a>`}).join('');
  $('kitBar').style.width=(d.size/UNITS.length*100)+'%';$('kitCount').textContent=`${d.size} of ${UNITS.length} done`;
  $('kitCta').href=next?'#unit-'+next.id:'#scene';$('kitCta').textContent=next?(d.size?'▶ Continue: ':'▶ Start: ')+next.t:'▶ Kit complete! Play the cha chaan teng';};

let U=null,uHeard=new Set(),uq=0,uqScore=0,uqOrder=[],uAns=new Set();
const uPanels=['u-learn','u-prac','u-done'];
const uStep=s=>{uPanels.forEach((p,i)=>$(p).classList.toggle('on',i===s));$('uSteps').querySelectorAll('button').forEach((x,i)=>x.className=i<s?'done':i===s?'on':'');$('uBar').style.width=(s*50)+'%';window.scrollTo({top:0,behavior:'smooth'});};
const openUnit=id=>{U=id==='fav'?favPack():(UNITS.find(u=>u.id===id)||PACKS.find(u=>u.id===id));if(!U){location.hash='#basics';return;}
  const isPack=!UNITS.includes(U);$('uSec').textContent=isPack?'Phrases':'Basics';$('uSec').href=isPack?'#phrases':'#basics';
  if(U.w.length<4){$('uCrumb').textContent=U.t;$('uTitle').textContent=U.ico+' '+U.t;$('uSay').innerHTML='Star at least 4 phrases with ★ to practise your favourites. Find stars on every phrase card.';$('uCards').innerHTML='';$('uHint').textContent='';uStep(0);return;}
  uHeard=new Set();$('uCrumb').textContent=U.t;$('uTitle').textContent=U.ico+' '+U.t;$('uSay').innerHTML=U.say;
  $('uCards').innerHTML=U.w.map((w,i)=>{const c=colour(w[0],w[1]);const f=isFav(w[0]);return `<div class="pc${heardAll().has(w[0])?' heard':''}"><span class="zh">${c.zh}</span><span class="jp">${c.jp}</span><span class="en">${w[2]}</span><div class="row"><button class="mini" data-uh="${i}" aria-label="Listen">🔊</button><button class="mini" data-uh="${i}" data-slow="1" aria-label="Listen slowly">🐢</button><button class="mini fav${f?' on':''}" data-fav="${i}" aria-label="Favourite" aria-pressed="${f}">★</button></div></div>`}).join('');
  $('uHint').textContent=`Tip: hear each word once · 0/${U.w.length} heard`;uStep(0);};
$('uCards').addEventListener('click',e=>{const fb=e.target.closest('[data-fav]');if(fb){const on=toggleFav(U.w[+fb.dataset.fav]);fb.classList.toggle('on',on);fb.setAttribute('aria-pressed',on);return;}
  const b=e.target.closest('[data-uh]');if(!b)return;const i=+b.dataset.uh;speak(U.w[i][0],b.dataset.slow?SLOW:null);uHeard.add(i);markHeard(U.w[i][0]);b.closest('.pc').classList.add('heard');
  const n=U.w.length;$('uHint').textContent=uHeard.size<n?`Tip: hear each word once · ${uHeard.size}/${n} heard`:'All heard. Ready to practise!';if(uHeard.size===n)mood('uBolo','happy');});
$('uToPrac').addEventListener('click',()=>{
  uq=0;uqScore=0;uAns=new Set();uqOrder=U.w.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,5);uStep(1);loadUQ();});
$('uSteps').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;if(+b.dataset.s===1)$('uToPrac').click();else uStep(0);});
const label=(w)=>U.mode==='jp'?`${w[0]} · ${w[1]}`:U.mode==='num'?w[2]:w[2];
const loadUQ=()=>{const i=uqOrder[uq],w=U.w[i];$('uqScore').textContent=`Question ${uq+1} of ${uqOrder.length} · Score ${uqScore}`;$('uqFb').className='fb';$('uqNext').style.display='none';$('uqSkip').style.display='';
  const others=U.w.filter((_,k)=>k!==i).sort(()=>Math.random()-.5).slice(0,3);
  const opts=[w,...others].sort(()=>Math.random()-.5);
  $('uqOpts').innerHTML=opts.map(o=>`<button class="qopt${U.mode==='jp'?' zh':''}" data-k="${U.w.indexOf(o)}">${label(o)}</button>`).join('');
  setTimeout(()=>speak(w[0]),250);};
$('uqPlay').addEventListener('click',()=>speak(U.w[uqOrder[uq]][0]));$('uqSlow').addEventListener('click',()=>speak(U.w[uqOrder[uq]][0],SLOW));
$('uqOpts').addEventListener('click',e=>{const b=e.target.closest('.qopt');if(!b||b.disabled)return;const i=uqOrder[uq],ok=+b.dataset.k===i,w=U.w[i];if(ok)uqScore++;uAns.add(uq);
  $('uqOpts').querySelectorAll('.qopt').forEach(x=>{x.disabled=true;if(+x.dataset.k===i)x.classList.add('right');else if(x===b)x.classList.add('wrong');});
  $('uqFb').className='fb '+(ok?'ok':'bad');$('uqFb').innerHTML=(ok?'好嘢！ (hou2 je5, "Nice one!") ':'加油！ (gaa1 jau2, "Keep going!") ')+`<span class="zh">${w[0]}</span> (${w[1]}) = ${w[2]}`;mood('uqBolo',ok?'happy':'oops');
  $('uqScore').textContent=`Question ${uq+1} of ${uqOrder.length} · Score ${uqScore}`;$('uqSkip').style.display='none';$('uqNext').style.display='';$('uqNext').textContent=uq<uqOrder.length-1?'Next →':'Finish unit →';});
const advUQ=()=>{if(uq<uqOrder.length-1){uq++;loadUQ();return;}
  const n=U.w.length,parts=[[uHeard.size===n,`Learn: hear all ${n} words (${uHeard.size}/${n})`,0],[uAns.size===uqOrder.length,`Practise: answer all ${uqOrder.length} questions (${uAns.size}/${uqOrder.length})`,1]];
  const complete=parts.every(x=>x[0]);uStep(2);
  $('uOk').style.display=complete?'':'none';$('uTodo').style.display=complete?'none':'';
  $('uSteps').querySelectorAll('button').forEach((x,i)=>x.className=parts[i][0]?'done':'');if(!complete){$('uTodoList').innerHTML=parts.map(([ok,t,i])=>`<button ${ok?'class="ok" disabled':`data-go="${i}"`}>${t}<span>${ok?'✓':'Go →'}</span></button>`).join('');return;}
  const p=prog(),key=UNITS.includes(U)?'basics':'packs';p[key]=[...new Set([...(p[key]||[]),U.id])];saveProg(p);
  const w=U.w[0];$('uStampZh').textContent=w[0];$('uStampEn').textContent=U.t.toUpperCase();
  $('uScore').textContent=`Practice score: ${uqScore} of ${uqOrder.length}`;
  if(UNITS.includes(U)){const d=doneSet(),nx=UNITS.find(u=>!d.has(u.id));$('uNextUnit').href=nx?'#unit-'+nx.id:'#scene';$('uNextUnit').textContent=nx?'Next: '+nx.t+' →':'Kit done! Play the cha chaan teng →';}
  else{const d=new Set(prog().packs||[]),nx=PACKS.find(u=>!d.has(u.id));$('uNextUnit').href=nx?'#unit-'+nx.id:'#games';$('uNextUnit').textContent=nx?'Next pack: '+nx.t+' →':'All packs done! Play a game →';}
  const st=$('uStamp');st.classList.remove('slam');void st.offsetWidth;st.classList.add('slam');};
$('uTodoList').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;if(+b.dataset.go===1)$('uToPrac').click();else uStep(0);});
$('uqNext').addEventListener('click',advUQ);$('uqSkip').addEventListener('click',advUQ);

/* ---------- heard + favourites ---------- */
const heardAll=()=>new Set(prog().heard||[]);
const markHeard=zh=>{const p=prog();const h=new Set(p.heard||[]);if(!h.has(zh)){h.add(zh);p.heard=[...h];saveProg(p);}};
const isFav=zh=>(prog().fav||[]).some(f=>f[0]===zh);
const toggleFav=w=>{const p=prog();let f=p.fav||[];const on=!f.some(x=>x[0]===w[0]);f=on?[...f,w]:f.filter(x=>x[0]!==w[0]);p.fav=f;saveProg(p);return on;};
const favPack=()=>({id:'fav',ico:'⭐',bg:'#FFF3D1',t:'My favourites',d:'Your starred phrases',say:'Your own pack, built from every phrase you starred ★. Practise it often!',w:prog().fav||[]});

/* ---------- phrase packs ---------- */
const PACKS=[
 {id:'survival',ico:'🆘',bg:'#FFE7E3',t:'Survival phrases',d:'When you\'re lost for words',say:'Life-savers for any conversation. 講慢啲 ("speak slower") might be the most useful phrase in Hong Kong!',
  w:[['唔該晒','m4 goi1 saai3','thanks a lot'],['唔緊要','m4 gan2 jiu3','never mind / it\'s OK'],['冇問題','mou5 man6 tai4','no problem'],['我唔明','ngo5 m4 ming4','I don\'t understand'],['講慢啲','gong2 maan6 di1','speak more slowly'],['再講一次','zoi3 gong2 jat1 ci3','say it again'],['識唔識講英文？','sik1 m4 sik1 gong2 jing1 man2?','can you speak English?']]},
 {id:'food',ico:'🍜',bg:'#FFF3D1',t:'Food & Drink',d:'Cha chaan teng, takeaway, snacks',say:'Everything you need to order like a regular. 走 (zau2) means "without": 走冰 is no ice.',
  w:[['凍奶茶','dung3 naai5 caa4','iced milk tea'],['熱奶茶','jit6 naai5 caa4','hot milk tea'],['少甜','siu2 tim4','less sweet'],['走冰','zau2 bing1','no ice'],['外賣','ngoi6 maai6','takeaway'],['堂食','tong4 sik6','eat in'],['菠蘿包','bo1 lo4 baau1','pineapple bun'],['埋單','maai4 daan1','the bill, please']]},
 {id:'transport',ico:'🚇',bg:'#E2EEFC',img:'https://static.wixstatic.com/media/117bda_f8829e236728424b8045050fbf95eb5c~mv2.jpeg/v1/fill/w_1200,h_440,al_c,q_80,enc_auto/taxi-tram-wide.jpg',t:'Getting Around',d:'MTR, minibus, taxi',say:'Taxi drivers love short, clear phrases. Say the place, then 唔該.',
  w:[['去邊度？','heoi3 bin1 dou6?','where to?'],['唔該去中環','m4 goi1 heoi3 zung1 waan4','to Central, please'],['喺呢度停','hai2 ni1 dou6 ting4','stop here'],['有落','jau5 lok6','getting off! (minibus)'],['港鐵站','gong2 tit3 zaam6','MTR station'],['出口','ceot1 hau2','exit'],['要幾耐？','jiu3 gei2 noi6?','how long does it take?']]},
 {id:'shop',ico:'🛍️',bg:'#ECE6FB',t:'Shopping',d:'Markets, shops, haggling',say:'At the wet market, prices are often per 斤 (gan1), about 600 grams.',
  w:[['幾多錢？','gei2 do1 cin2?','how much?'],['太貴喇','taai3 gwai3 laa3','that\'s too expensive'],['平啲得唔得？','peng4 di1 dak1 m4 dak1?','can it be cheaper?'],['我要呢個','ngo5 jiu3 ni1 go3','I want this one'],['一斤','jat1 gan1','one catty (about 600 g)'],['有冇袋？','jau5 mou5 doi2?','do you have a bag?'],['睇吓先','tai2 haa5 sin1','just looking']]},
 {id:'friends',ico:'🧑‍🤝‍🧑',bg:'#DFF5E9',t:'Making Friends',d:'Names, small talk, plans',say:'得閒飲茶 ("let\'s have yum cha when you\'re free") is the classic friendly goodbye.',
  w:[['你叫咩名？','nei5 giu3 me1 meng2?','what\'s your name?'],['我叫阿明','ngo5 giu3 aa3 ming4','my name is Ming'],['你係邊度人？','nei5 hai6 bin1 dou6 jan4?','where are you from?'],['我係英國人','ngo5 hai6 jing1 gwok3 jan4','I\'m from the UK'],['好開心識到你','hou2 hoi1 sam1 sik1 dou2 nei5','nice to meet you'],['一齊食飯？','jat1 cai4 sik6 faan6?','shall we eat together?'],['得閒飲茶','dak1 haan4 jam2 caa4','let\'s have yum cha sometime']]},
 {id:'home',ico:'🏠',bg:'#E3F4F7',t:'Home & Daily Life',d:'Landlord, repairs, feeling unwell',say:'For flats and everyday problems. 壞咗 (waai6 zo2) means "it\'s broken".',
  w:[['業主','jip6 zyu2','landlord'],['交租','gaau1 zou1','pay the rent'],['壞咗','waai6 zo2','it\'s broken'],['冇熱水','mou5 jit6 seoi2','there\'s no hot water'],['幾時嚟整？','gei2 si4 lai4 zing2?','when can you come to fix it?'],['我唔舒服','ngo5 m4 syu1 fuk6','I don\'t feel well'],['睇醫生','tai2 ji1 sang1','see a doctor']]}];
const renderPhrases=()=>{const h=heardAll(),d=new Set(prog().packs||[]),next=PACKS.find(u=>!d.has(u.id)),fp=favPack();
  const card=(u,isNext)=>{const n=u.w.filter(w=>h.has(w[0])).length,pc=u.w.length?Math.round(n/u.w.length*100):0;
    return `<a class="gcard${isNext?' next':''}" href="#unit-${u.id}">${u.img?`<span class="cardimg" style="background-image:url(${u.img})"></span>`:''}<span class="ico" style="background:${u.bg}">${u.ico}</span><b>${u.t}</b><small>${u.d} · ${u.w.length} phrases</small><div class="pbar"><i style="width:${pc}%"></i></div><div class="meta"><span>${n}/${u.w.length} heard</span><span>${d.has(u.id)?'✓ Done':isNext?'▶ Next':''}</span></div></a>`;};
  $('packList').innerHTML=PACKS.map(u=>card(u,next&&u.id===next.id)).join('')+card(fp,false);
  $('packCta').href=next?'#unit-'+next.id:'#unit-fav';$('packCta').textContent=next?'▶ Open: '+next.t:'▶ Practise your favourites';};

/* ---------- numbers in Cantonese ---------- */
const DZ=['','一','二','三','四','五','六','七','八','九'],DJ=['','jat1','ji6','saam1','sei3','ng5','luk6','cat1','baat3','gau2'];
const canNum=n=>{const t=Math.floor(n/10),u=n%10;if(n<10)return[DZ[n],DJ[n]];
  const zh=(t>1?DZ[t]:'')+'十'+(u?DZ[u]:''),jp=[t>1?DJ[t]:'','sap6',u?DJ[u]:''].filter(Boolean).join(' ');return[zh,jp];};

