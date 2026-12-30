/* ---------- games ---------- */
const TONES=[['詩','si1','high flat'],['史','si2','rising'],['試','si3','mid flat'],['時','si4','low falling'],['市','si5','low rising'],['事','si6','low flat']];
const SPOT=[['奶茶','naai5 caa4','🧋','milk tea'],['菠蘿包','bo1 lo4 baau1','🍞','pineapple bun'],['蛋撻','daan6 taat1','🥧','egg tart'],['魚蛋','jyu4 daan2','🍢','fish balls'],['咖啡','gaa3 fe1','☕','coffee'],['的士','dik1 si2','🚕','taxi'],['巴士','baa1 si2','🚌','bus'],['電話','din6 waa2','📱','phone'],['雨遮','jyu5 ze1','☂️','umbrella'],['雞蛋','gai1 daan2','🥚','egg']];
const STOPS=[['中環','zung1 waan4','Central'],['灣仔','waan1 zai2','Wan Chai'],['銅鑼灣','tung4 lo4 waan1','Causeway Bay'],['北角','bak1 gok3','North Point'],['旺角','wong6 gok3','Mong Kok'],['尖沙咀','zim1 saa1 zeoi2','Tsim Sha Tsui']];
const GAMES={
 tone:{t:'Tone Catcher',ico:'🎯',bg:'#FFE7E3',d:'Hear "si" and catch the right tone.',total:10,timer:0,say:'Listen to "si" and tap the tone you hear. The colours match the Sound Lab chart.'},
 price:{t:'Price Rush',ico:'💰',bg:'#FFF3D1',d:'Hear a price, pay the right amount. Fast!',total:8,timer:9,say:'The shopkeeper says a price. Tap the right amount before the bar runs out!'},
 spot:{t:'Spot it',ico:'🔍',bg:'#E2EEFC',d:'Hear a word, tap the picture.',total:8,timer:0,say:'Listen, then tap the matching picture. Snacks, transport and everyday things.'},
 memory:{t:'Memory pairs',ico:'🃏',bg:'#ECE6FB',d:'Match the sound to the meaning.',total:1,timer:0,say:'Flip two cards. Match each Cantonese word (you\'ll hear it) with its English meaning.'},
 daily:{t:'Daily challenge',ico:'⚡',bg:'#FFE7E3',d:'10 mixed questions, 10 seconds each.',total:10,timer:10,say:'Ten questions from everything in Cantown. 10 seconds each. Ready?',hidden:1}};
const pool=()=>[...UNITS.filter(u=>u.id!=='tones'),...PACKS].flatMap(u=>u.w);
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
let G=null,gInt=null,gTo=null;
const stopGame=()=>{clearInterval(gInt);clearTimeout(gTo);gInt=null;};
const renderGames=()=>{const b=prog().best||{},keys=Object.keys(GAMES).filter(k=>!GAMES[k].hidden),next=keys.find(k=>b[k]===undefined);
  $('gameList').innerHTML=keys.map(k=>{const g=GAMES[k];return `<a class="gcard${k===next?' next':''}" href="#game-${k}"><span class="ico" style="background:${g.bg}">${g.ico}</span><b class="${k==='bus'?'zh':''}">${g.t}</b><small>${g.d}</small><div class="meta"><span>${b[k]!==undefined?'Best: '+b[k]+(k==='memory'?' moves':'/'+g.total):'Not played yet'}</span><span>${k===next?'▶ Next':''}</span></div></a>`}).join('');
  const nk=next||'tone';$('gameCta').href='#game-'+nk;$('gameCta').textContent=(next?'▶ Play: ':'▶ Play again: ')+GAMES[nk].t;};
const openGame=id=>{stopGame();const g=GAMES[id];if(!g){location.hash='#games';return;}
  G={id,r:0,score:0,moves:0};$('gCrumb').textContent=g.t;$('gTitle').innerHTML=g.ico+' <span class="'+(id==='bus'?'zh':'')+'">'+g.t+'</span>';$('gSay').innerHTML=g.say;
  const b=(prog().best||{})[id];$('gBest').textContent=b!==undefined?'Best: '+b+(id==='memory'?' moves':'/'+g.total):'';
  document.querySelector('#v-game .crumb a[href="#games"]').textContent=id==='daily'?'Challenges':'Games';document.querySelector('#v-game .crumb a[href="#games"]').href=id==='daily'?'#challenges':'#games';
  nextRound();};
const gTimer=sec=>{$('gTimerWrap').style.display=sec?'':'none';if(!sec)return;let t=100;$('gTimer').style.width='100%';clearInterval(gInt);gInt=setInterval(()=>{t-=100/(sec*10);$('gTimer').style.width=Math.max(t,0)+'%';if(t<=0){clearInterval(gInt);result(false,'⏰ Time\'s up! '+G.cur.ex);}},100);};
const result=(ok,msg)=>{if(G.done)return;G.done=1;stopGame();if(ok)G.score++;
  $('gStage').querySelectorAll('button').forEach(b=>{b.disabled=true;if(b.dataset.ok)b.classList.add('right');});
  $('gFb').className='fb '+(ok?'ok':'bad');$('gFb').innerHTML=(ok?'好嘢！ (hou2 je5, "Nice one!") ':'加油！ (gaa1 jau2, "Keep going!") ')+msg;mood('gBolo',ok?'happy':'oops');
  $('gScore').textContent=`Round ${G.r} of ${GAMES[G.id].total} · Score ${G.score}`;$('gSkip').style.display='none';$('gNext').style.display='';$('gNext').textContent=G.r<GAMES[G.id].total?'Next →':'See your score →';};
const optBtns=(opts,cls='qopt')=>`<div class="qopts">${opts.map(o=>`<button class="${cls}" ${o.ok?'data-ok="1"':''} data-v="${o.v}">${o.h}</button>`).join('')}</div>`;
const playBtns=zh=>`<button class="qplay" data-say="${zh}" aria-label="Play">🔊</button><div style="margin-top:10px"><button class="mini" data-say="${zh}" data-slow="1" aria-label="Play slowly">🐢</button></div>`;
const nextRound=()=>{const g=GAMES[G.id];stopGame();G.done=0;
  if(G.r>=g.total){return finishGame();}
  G.r++;$('gFb').className='fb';$('gNext').style.display='none';$('gSkip').style.display='';$('gScore').textContent=G.id==='memory'?'Find all 6 pairs':`Round ${G.r} of ${g.total} · Score ${G.score}`;
  const S=$('gStage');
  if(G.id==='tone'){const a=TONES[Math.floor(Math.random()*6)];G.cur={ex:`That was <span class="zh">${a[0]}</span> (${a[1]}), ${a[2]}.`};
    S.innerHTML=playBtns(a[0])+`<div class="tbtn">${TONES.map((t,i)=>`<button style="border-color:${TC[i+1]};color:${TC[i+1]}" data-v="${t[1]}" ${t===a?'data-ok="1"':''}><span class="zh">${t[0]}</span>${t[1]}</button>`).join('')}</div>`;
    G.check=v=>v===a[1];setTimeout(()=>speak(a[0]),250);}
  else if(G.id==='price'){const n=Math.floor(Math.random()*98)+2,[zh,jp]=canNum(n),phrase=zh+'蚊';G.cur={ex:`<span class="zh">${phrase}</span> (${jp} man1) = $${n}.`};
    const opts=shuffle([n,...shuffle([n+1,n-1,n+10,n-10,(n%10)*10+Math.floor(n/10)].filter(x=>x>0&&x<100&&x!==n)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3)]);
    S.innerHTML=playBtns(phrase)+optBtns(opts.map(o=>({v:o,h:'$'+o,ok:o===n})));G.check=v=>+v===n;setTimeout(()=>speak(phrase),250);}
  else if(G.id==='spot'){const a=SPOT[Math.floor(Math.random()*SPOT.length)];G.cur={ex:`<span class="zh">${a[0]}</span> (${a[1]}) = ${a[3]} ${a[2]}`};
    const opts=shuffle([a,...shuffle(SPOT.filter(x=>x!==a)).slice(0,3)]);
    S.innerHTML=playBtns(a[0])+optBtns(opts.map(o=>({v:o[0],h:o[2],ok:o===a})),'qopt emopt');G.check=v=>v===a[0];setTimeout(()=>speak(a[0]),250);}
  else if(G.id==='daily'){const P=pool(),a=P[Math.floor(Math.random()*P.length)];G.cur={ex:`<span class="zh">${a[0]}</span> (${a[1]}) = ${a[2]}`};
    const opts=shuffle([a,...shuffle(P.filter(x=>x[2]!==a[2])).slice(0,3)]);
    S.innerHTML=playBtns(a[0])+optBtns(opts.map(o=>({v:o[2].replace(/"/g,'&quot;'),h:o[2],ok:o===a})));G.check=v=>v===a[2];setTimeout(()=>speak(a[0]),250);}
  else if(G.id==='bus'){const tgt=Math.floor(Math.random()*STOPS.length);let at=-1,laps=0;G.cur={ex:`Your stop was <span class="zh">${STOPS[tgt][0]}</span> (${STOPS[tgt][1]}).`};
    S.innerHTML=`<div class="narr">Your stop: <span class="zh" style="font-size:20px">${STOPS[tgt][0]}</span> (${STOPS[tgt][1]}), ${STOPS[tgt][2]}</div><div class="bus"><div class="stops">${STOPS.map((s,i)=>`<div class="stop${i===tgt?' target':''}" id="stop${i}"><span class="zh">${s[0]}</span><small>${s[2]}</small></div>`).join('')}</div></div><div class="row2"><button class="btn btn-green shout" id="shoutBtn" data-v="shout"><span class="zh">有落！</span></button></div>`;
    gInt=setInterval(()=>{if(at>=0)$('stop'+at).classList.remove('here');at=(at+1)%STOPS.length;if(at===0)laps++;if(laps>1){result(false,'The minibus drove past your stop! '+G.cur.ex);return;}$('stop'+at).classList.add('here');speak(STOPS[at][0]);},1500);
    G.check=()=>at===tgt;G.bus=1;}
  else if(G.id==='memory'){const P=shuffle(pool().filter(w=>w[0].length<=4)).slice(0,6);G.pairs=0;G.open=[];G.cur={ex:''};
    const cards=shuffle(P.flatMap((w,i)=>[{k:i,zh:w[0],h:`<span class="zh">${w[0]}</span>`},{k:i,h:w[2]}]));
    S.innerHTML=`<div class="memgrid">${cards.map((c,i)=>`<button class="mcard" data-i="${i}" data-k="${c.k}" ${c.zh?`data-z="${c.zh}"`:''} data-h="${encodeURIComponent(c.h)}">?</button>`).join('')}</div>`;G.check=null;}
  gTimer(G.id==='memory'||G.id==='bus'?0:g.timer);};
$('gStage').addEventListener('click',e=>{if(!G)return;
  if(G.id==='memory'){const c=e.target.closest('.mcard');if(!c||c.classList.contains('up')||G.open.length>1)return;c.classList.add('up');c.innerHTML=decodeURIComponent(c.dataset.h);if(c.dataset.z)speak(c.dataset.z);G.open.push(c);
    if(G.open.length===2){G.moves++;const[a,b]=G.open;if(a.dataset.k===b.dataset.k){[a,b].forEach(x=>{x.classList.add('got');x.disabled=true});G.open=[];G.pairs++;mood('gBolo','happy');$('gScore').textContent=`Pairs ${G.pairs} of 6 · Moves ${G.moves}`;if(G.pairs===6){G.score=G.moves;gTo=setTimeout(finishGame,700);}}
      else{gTo=setTimeout(()=>{[a,b].forEach(x=>{x.classList.remove('up');x.textContent='?'});G.open=[];},900);$('gScore').textContent=`Pairs ${G.pairs} of 6 · Moves ${G.moves}`;}}return;}
  const b=e.target.closest('[data-v]');if(!b||b.disabled||G.done||!G.check)return;
  const ok=G.check(b.dataset.v);if(!ok&&!G.bus)b.classList.add('wrong');result(ok,G.cur.ex);});
$('gNext').addEventListener('click',nextRound);$('gSkip').addEventListener('click',()=>{if(G.id==='memory'){finishGame(true);return;}stopGame();nextRound();});
const finishGame=(skipped)=>{stopGame();const g=GAMES[G.id],p=prog();p.best=p.best||{};
  const isMem=G.id==='memory',sc=isMem?G.moves:G.score,better=!skipped&&(p.best[G.id]===undefined||(isMem?sc<p.best[G.id]:sc>p.best[G.id]));
  if(better)p.best[G.id]=sc;
  if(G.id==='daily'&&!skipped){const t=today();if(p.dailyDate!==t){p.streak=(p.dailyDate===yesterday()?(p.streak||0):0)+1;p.dailyDate=t;}}
  saveProg(p);$('gTimerWrap').style.display='none';$('gSkip').style.display='none';
  $('gScore').textContent=skipped?'Game ended':isMem?`All pairs found in ${sc} moves`:`Final score: ${sc} of ${g.total}`;
  $('gFb').className='fb ok';$('gFb').innerHTML=skipped?'No worries. Come back any time!':(better?'🏆 New best score! ':'')+(G.id==='daily'?'Daily challenge done. See you tomorrow!':'Nice playing!');mood('gBolo','happy');
  const keys=Object.keys(GAMES).filter(k=>!GAMES[k].hidden),nxt=G.id==='daily'?null:keys[(keys.indexOf(G.id)+1)%keys.length];
  $('gStage').innerHTML=`<div class="row2"><button class="btn btn-ghost" id="gAgain">↻ Play again</button>${nxt?`<a class="btn btn-red btn-big" href="#game-${nxt}">Next game: ${GAMES[nxt].t} →</a>`:`<a class="btn btn-red btn-big" href="#challenges">Back to Challenges →</a>`}</div>`;
  $('gNext').style.display='none';$('gAgain').addEventListener('click',()=>openGame(G.id));};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};

/* ---------- challenges ---------- */
const MISSIONS=[['m1','Order your drink in Cantonese','凍奶茶，少甜，唔該','dung3 naai5 caa4, siu2 tim4, m4 goi1'],['m2','Get off a minibus by shouting','有落！','jau5 lok6'],['m3','Ask a price at a market','幾多錢？','gei2 do1 cin2?'],['m4','Say thanks to three people who serve you','唔該','m4 goi1'],['m5','Tell a taxi driver where to go','唔該去…','m4 goi1 heoi3 …'],['m6','Greet a neighbour in the morning','早晨！','zou2 san4'],['m7','Top up your Octopus card in Cantonese','增值，唔該','zang1 zik6, m4 goi1']];
const renderChallenges=()=>{const p=prog(),done=p.dailyDate===today();
  $('dailyState').textContent=done?'✓ Done today':'Not done today';$('streak').textContent=p.streak?'🔥 '+p.streak+'-day streak':'';$('dailyCard').classList.toggle('next',!done);
  $('bossState').textContent=p.boss?'👑 Beaten!':(p.cct?'Ready when you are':'Tip: play the normal scene first');
  const m=new Set(p.missions||[]);
  $('missions').innerHTML=MISSIONS.map(x=>`<label class="mrow${m.has(x[0])?' done':''}"><input type="checkbox" data-m="${x[0]}" ${m.has(x[0])?'checked':''}><div style="flex:1"><b>${x[1]}</b><small><span class="zh">${x[2]}</span> · ${x[3]}</small></div><button class="mini" data-say="${x[2].replace('…','')}" aria-label="Listen">🔊</button><button class="mini" data-say="${x[2].replace('…','')}" data-slow="1" aria-label="Listen slowly">🐢</button></label>`).join('');};
$('missions').addEventListener('change',e=>{const c=e.target.closest('[data-m]');if(!c)return;const p=prog(),m=new Set(p.missions||[]);c.checked?m.add(c.dataset.m):m.delete(c.dataset.m);p.missions=[...m];saveProg(p);c.closest('.mrow').classList.toggle('done',c.checked);if(c.checked)speak('好嘢');});

/* ---------- sound lab ---------- */
const CHAO=[[5,5],[2,5],[3,3],[2,1],[2,3],[2,2]];
const renderSound=()=>{const y=v=>230-v*40,cols=TONES.map((t,i)=>{const x=20+i*103,[a,b]=CHAO[i];
    return `<g class="tcol" data-say="${t[0]}" style="cursor:pointer"><rect x="${x}" y="10" width="95" height="240" rx="12" fill="transparent"/><line x1="${x+15}" y1="${y(a)}" x2="${x+80}" y2="${y(b)}" stroke="${TC[i+1]}" stroke-width="9" stroke-linecap="round"/><text x="${x+47}" y="${y(Math.max(a,b))-14}" text-anchor="middle" font-family="Noto Sans HK,sans-serif" font-weight="900" font-size="22" fill="${TC[i+1]}">${t[0]}</text><text x="${x+47}" y="248" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="13" fill="currentColor">${t[1]} · ${t[2]}</text></g>`;}).join('');
  $('pitchSvg').innerHTML=[1,2,3,4,5].map(v=>`<line x1="16" x2="634" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="1.5"/>`).join('')+`<text x="2" y="${y(5)+4}" font-size="11" fill="currentColor">high</text><text x="2" y="${y(1)+4}" font-size="11" fill="currentColor">low</text>`+cols;
  const sets=[['si',TONES.map(t=>[t[0],t[1],t[2].includes('·')?t[2]:['poem','history','try','time','market','matter'][TONES.indexOf(t)]])],
   ['ji',[['衣','ji1','clothes'],['椅','ji2','chair'],['意','ji3','meaning'],['兒','ji4','child'],['耳','ji5','ear'],['二','ji6','two']]],
   ['fan',[['分','fan1','minute / divide'],['粉','fan2','powder'],['訓','fan3','sleep'],['焚','fan4','burn'],['憤','fan5','angry'],['份','fan6','portion']]]];
  $('pairs').innerHTML=sets.map(([n,w])=>`<div class="pairrow"><b>"${n}" in six tones</b><div class="ptones">${w.map((x,i)=>`<button style="border-color:${TC[i+1]}" data-say="${x[0]}"><span class="zh" style="color:${TC[i+1]}">${x[0]}</span><span style="color:${TC[i+1]}">${x[1]}</span><br>${x[2]}</button>`).join('')}</div></div>`).join('');};

/* ---------- passport ---------- */
const STAGES=['Just landed','Getting by','Regular','Local-ish'];
const allStamps=()=>{const p=prog(),b=new Set(p.basics||[]),k=new Set(p.packs||[]),m=new Set(p.missions||[]),best=p.best||{};
  return [['你好','Just landed',!!p.land],['奶茶','Cha chaan teng',!!p.cct],['有落','Minibus',!!p.bus],...UNITS.map(u=>[u.w[0][0],u.t,b.has(u.id)]),...PACKS.map(u=>[u.ico,u.t,k.has(u.id)]),
   ...Object.keys(GAMES).filter(x=>!GAMES[x].hidden).map(x=>[GAMES[x].ico,GAMES[x].t,best[x]!==undefined]),['⚡','Daily challenge',!!p.dailyDate],['👑','Boss scene',!!p.boss],...MISSIONS.map(x=>['🎯',x[1],m.has(x[0])])];};
const renderPassport=()=>{const S=allStamps(),got=S.filter(s=>s[2]).length,p=prog();
  const si=got<3?0:got<10?1:got<20?2:3,nextAt=[3,10,20,S.length][si];
  $('passStage').textContent=STAGES[si];$('passNext').textContent=si<3?`${got} stamps · ${nextAt-got} more to reach "${STAGES[si+1]}"`:`${got} of ${S.length} stamps. You're Hong Kong Ready!`;
  $('stageBar').innerHTML=STAGES.map((s,i)=>`<span class="${i===si?'now':''}">${s}</span>`).join('');
  $('stats').innerHTML=[[got,'stamps'],[(p.heard||[]).length,'phrases heard'],[(p.fav||[]).length,'favourites ★'],[p.streak||0,'day streak 🔥']].map(x=>`<div class="stat"><b>${x[0]}</b><small>${x[1]}</small></div>`).join('');
  $('stampGrid').innerHTML=S.map(s=>`<div class="st2${s[2]?' got':''}"><div><span class="zh">${s[2]?s[0]:'?'}</span>${s[1]}</div></div>`).join('');
  const d=new Set(p.basics||[]),nu=UNITS.find(u=>!d.has(u.id));
  $('passCta').href=!p.land?'#scene-land':!p.cct?'#scene':nu?'#unit-'+nu.id:'#phrases';$('passCta').textContent=!p.land?'▶ Play Just landed':!p.cct?'▶ Play the cha chaan teng':nu?'▶ Next: '+nu.t:'▶ Explore phrase packs';};
$('resetBtn').addEventListener('click',()=>{$('resetConfirm').style.display='block';});
$('resetNo').addEventListener('click',()=>{$('resetConfirm').style.display='none';});
$('resetYes').addEventListener('click',()=>{store.set('cantown-progress','{}');$('resetConfirm').style.display='none';renderPassport();});

/* ---------- behind the design ---------- */
const THEORY=[
 ['🧠','#E2EEFC','Cognitive theory of multimedia learning','Mayer · Session 3',['Pre-training: each scene starts with Learn, so key phrases are known before the busy scene.','Segmenting: five-minute steps (Learn → Play → Challenge → Stamp), one at a time.','Signalling: one colour per tone, used everywhere.','Coherence: one job per screen, with no decorative clutter.','Personalisation and embodiment: Bo Lo speaks to you directly as a friendly guide.']],
 ['🎨','#FFF3D1','Multimodality and affordances','Kress; Bezemer · Session 1',['Meaning is shared across modes: speech (audio), writing (characters, Jyutping), colour (tones), image (scenes) and movement (reactions).','Each mode does what it is best at: audio for tones, colour for pitch patterns, pictures for context.']],
 ['🖼️','#ECE6FB','Visual grammar','Kress & van Leeuwen · Session 2',['Representational: scenes show who acts on whom (you order, the auntie serves).','Interactive: Bo Lo looks at and addresses the learner.','Compositional: the "given" (what you know) sits left or top; the "new" (the next action) sits right or bottom, as the big red button.']],
 ['🤸','#DFF5E9','Embodied learning','Session 4',['Say it aloud: speaking is part of every first word.','Your character acts out your choices: the right reply gets you the milk tea.','Real-world missions turn phrases into physical actions in the city.']],
 ['🏙️','#FFE7E3','Situated learning','Lave & Wenger · Session 9',['Every phrase lives in a real Hong Kong place: cha chaan teng, minibus, wet market.','Real-world missions connect the website to the community of Cantonese speakers outside.']],
 ['👀','#E3F4F7','Gestalt principles','Session 5',['Similarity: same tone, same colour.','Proximity: each word\'s 🔊 and 🐢 sit right beside it.','Figure and ground: one bright red button stands out as the next step.']],
 ['📱','#FDEBD3','Micro-learning and responsive design','Session 6',['Units of 3–5 minutes and games under 3 minutes fit a commute.','The layout adapts from desktop to phone, with swipeable sections and big touch targets.']],
 ['🤖','#E2EEFC','Generative AI co-design','Session 8',['Designed and built in collaboration with Claude, an AI assistant.','AI Cantonese voices for now, checked by a human and to be replaced by native recordings.']],
 ['🥽','#ECE6FB','Next: AR, VR and computer vision','Sessions 7 and 9',['360° panoramas of real cha chaan tengs and minibuses.','Pitch tracking so learners can see their own tone shape.']]];
$('theory').innerHTML=THEORY.map(t=>`<div class="th"><span class="ico" style="background:${t[1]}">${t[0]}</span><div><b>${t[2]}</b><div class="src">${t[3]}</div><ul>${t[4].map(x=>`<li>${x}</li>`).join('')}</ul></div></div>`).join('');


/* ---------- word of the day (changes every local day) ---------- */
const renderWotd=()=>{const all=[...UNITS.filter(u=>u.id!=='tones'),...PACKS].flatMap(u=>u.w.map(w=>[w,u]));
  const seen=new Set(),list=all.filter(([w])=>!seen.has(w[0])&&seen.add(w[0]));
  const d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
  let seed=20261217;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  for(let i=list.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
  const [w,u]=list[day%list.length],c=colour(w[0],w[1]),f=isFav(w[0]);
  $('wotdDate').textContent=d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
  $('wotdZh').innerHTML=c.zh;$('wotdJp').innerHTML=c.jp;$('wotdEn').textContent=w[2];
  $('wotdBtns').innerHTML=`<button class="mini" data-say="${w[0]}" aria-label="Listen">🔊</button><button class="mini" data-say="${w[0]}" data-slow="1" aria-label="Listen slowly">🐢</button><button class="mini fav${f?' on':''}" id="wotdFav" aria-label="Favourite" aria-pressed="${f}">★</button>`;
  $('wotdFav').addEventListener('click',()=>{const on=toggleFav(w);$('wotdFav').classList.toggle('on',on);$('wotdFav').setAttribute('aria-pressed',on);});
  $('wotdFrom').href='#unit-'+u.id;$('wotdFrom').textContent=`From ${UNITS.includes(u)?'Basics':'Phrases'}: ${u.t} →`;};
const hv=$('heroVid');if(hv&&matchMedia('(prefers-reduced-motion: reduce)').matches){hv.removeAttribute('autoplay');hv.pause();}
/* ---------- router ---------- */
const SOON={phrases:['Phrases','📒 Phrase library','Topic packs you can browse any time, with audio, Jyutping, tone colours and ★ favourites.',['Essentials','Numbers','Food & Drink','Getting Around','Shopping','Making Friends','Home & Daily Life']],
 games:['Games','🕹️ Arcade','Quick games for spare minutes on the MTR or in a queue.',['Tone Catcher','Price Rush','Spot it','Memory pairs']],
 challenges:['Challenges','⚡ Challenges','Test yourself in real-life conditions.',['Daily challenge: 3 minutes, mixed phrases','Boss scenes: no hints, no English','Real-world missions to try in the city']],
 'sound-lab':['Sound Lab','🎵 Sound Lab','Train your ear for the six tones, with colours and slow playback.',['Six tones on "si"','Tone Catcher practice','Pitch shapes for every tone']],
 passport:['Passport','🛂 My Passport','Sign in free to save your stamps and progress across devices.',['Stamps for every place','Your personal phrasebook','Real-world missions','Hong Kong Ready certificate']],
 design:['Behind the design','💡 Behind the design','How Cantown uses learning science from multimodal design in education.',['Multimedia learning (CTML)','Multimodality','Embodied and situated learning','Gestalt and signalling','Micro-learning']],
 about:['About','👋 About Cantown','Who made Cantown and why.',[]],privacy:['Privacy','🔒 Privacy','How Cantown handles your data.',[]]};
let bossMode=false;
const route=()=>{const h=(location.hash||'#home').slice(1);document.querySelectorAll('.view').forEach(v=>v.classList.remove('on'));stopGame();
  if(bossMode&&h!=='boss'){bossMode=false;$('v-scene').classList.remove('no-jp','no-en');document.querySelectorAll('.hl').forEach(x=>{x.classList.add('on');x.setAttribute('aria-pressed',true);x.style.display='';});}
  const show=id=>$(id).classList.add('on');
  if(h==='basics'){renderBasics();show('v-basics');}
  else if(h.startsWith('unit-')){show('v-unit');openUnit(h.slice(5));}
  else if(h==='story'){renderStory();show('v-story');}
  else if(h==='scene'||h==='scene-bus'||h==='scene-land'){const id=h==='scene'?'cct':h==='scene-bus'?'bus':'land';loadScene(id);show('v-scene');const p=prog();goStep(p[SCENES[id].key]?0:(p[SCENES[id].stepKey]||0));}
  else if(h==='boss'){loadScene('cct');bossMode=true;turnOk=new Set();show('v-scene');$('v-scene').classList.add('no-jp','no-en');document.querySelectorAll('.hl').forEach(x=>x.style.display='none');goStep(1);$('turnHint').textContent='👑 Boss mode · no hints';}
  else if(h==='phrases'){renderPhrases();show('v-phrases');}
  else if(h==='games'){renderGames();show('v-games');}
  else if(h.startsWith('game-')){show('v-game');openGame(h.slice(5));}
  else if(h==='daily'){show('v-game');openGame('daily');}
  else if(h==='challenges'){renderChallenges();show('v-challenges');}
  else if(h==='sound-lab'){renderSound();show('v-sound-lab');}
  else if(h==='passport'){renderPassport();show('v-passport');}
  else if(h==='design'){show('v-design');}
  else if(h==='about'){show('v-about');}
  else if(h==='privacy'){show('v-privacy');}
  else{renderHome();renderWotd();show('v-home');}
  window.scrollTo(0,0);};
addEventListener('hashchange',route);route();
{const s=document.createElement('script');s.src='js/chat.js';document.body.appendChild(s);}
