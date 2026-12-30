/* ---------- Ask Bo Lo: AI chat buddy (Gemini via Cloudflare Worker), with a word-bank fallback ---------- */
const BOLO_API='https://bolo-chat.mehakinhongkong-707.workers.dev', BOLO_DAILY=40;
(()=>{const css=`
.cb-fab{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:8px;background:var(--red);color:#fff;border:0;border-radius:999px;padding:6px 18px 6px 6px;font:900 16px var(--font);cursor:pointer;box-shadow:0 5px 0 var(--red-d),0 8px 24px rgba(0,0,0,.18)}
.cb-fab:active{transform:translateY(4px);box-shadow:0 1px 0 var(--red-d)}
.cb-fab .bolo{width:46px;height:46px;background:#FFF3D1;border-radius:50%;padding:4px}
.cb-fab[hidden]{display:none}
.cb{position:fixed;right:18px;bottom:18px;z-index:61;width:min(400px,calc(100vw - 24px));height:min(620px,calc(100vh - 36px));background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.25);display:flex;flex-direction:column;overflow:hidden}
.cb[hidden]{display:none}
.cb-head{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--red);color:#fff}
.cb-head .bolo{width:48px;height:48px;background:#FFF3D1;border-radius:50%;padding:4px;flex:none}
.cb-head b{display:block;font-size:17px;font-weight:900;line-height:1.1}.cb-head small{font-weight:700;opacity:.9;font-size:13px}
.cb-x{margin-left:auto;width:40px;height:40px;border-radius:12px;border:0;background:rgba(255,255,255,.2);color:#fff;font-size:20px;cursor:pointer}
.cb-log{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:10px;background:var(--bg)}
.cb-m{max-width:88%;padding:10px 13px;border-radius:16px;font-weight:700;font-size:15px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.cb-m.me{align-self:flex-end;background:var(--blue);color:#fff;border-bottom-right-radius:4px}
.cb-m.bot{align-self:flex-start;background:var(--card);border:2px solid var(--line);border-bottom-left-radius:4px}
.cb-m.bot .zh{color:var(--red)}
.cb-fact{display:block;margin-top:6px;font-size:13px;color:var(--ink-2);font-weight:700;white-space:normal}.cb-fact b{color:var(--ink)}.cb-m.factm{background:#FFF3D1;border-color:#F6E2A6;color:#5A4300}.cb-m.factm .cb-fact{margin-top:0;color:#5A4300}.cb-m.factm .cb-fact b{color:#5A4300}
.cb-m .note{display:block;margin-top:6px;font-size:12px;color:var(--ink-2);font-weight:700}
.cb-ph{display:flex;align-items:center;gap:8px;margin-top:8px;padding:8px 8px 8px 10px;border:2px solid var(--line);border-radius:12px;background:var(--bg);white-space:normal}
.cb-ph .t{flex:1}.cb-ph .zh{display:block;font-size:22px;font-weight:900;color:inherit}.cb-ph .jp{display:block;font-weight:900;font-size:14px}.cb-ph .en{display:block;color:var(--ink-2);font-size:13px}
.cb-ph .mini{width:38px;height:38px;font-size:16px;border-radius:10px}
.cb-sug{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px 0;background:var(--card)}
.cb-sug button{border:2px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 11px;font:800 13px var(--font);cursor:pointer}
.cb-form{display:flex;gap:8px;padding:10px 12px 6px;background:var(--card)}
.cb-form input{flex:1;border:2px solid var(--line);border-radius:14px;padding:12px;font:700 15px var(--font);background:var(--bg);color:var(--ink)}
.cb-form button{border:0;border-radius:14px;background:var(--red);color:#fff;font:900 15px var(--font);padding:0 16px;cursor:pointer;box-shadow:0 4px 0 var(--red-d)}
.cb-form button:disabled{opacity:.5}
.cb-foot{font-size:11.5px;color:var(--ink-2);font-weight:700;padding:0 12px 10px;background:var(--card)}
.cb-dots span{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:var(--ink-2);animation:cbd 1s infinite}
.cb-dots span:nth-child(2){animation-delay:.15s}.cb-dots span:nth-child(3){animation-delay:.3s}
@keyframes cbd{0%,80%,100%{opacity:.25}40%{opacity:1}}
@media (max-width:600px){.cb{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0;border:0}.cb-fab .lbl{display:none}.cb-fab{padding:6px}}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);})();

const cbWrap=document.createElement('div');
cbWrap.innerHTML=`<button class="cb-fab" id="cbFab" aria-label="Ask Bo Lo, your Cantonese chat buddy"><span class="bolo" id="cbFabBolo"></span><span class="lbl">Ask Bo Lo</span></button>
<div class="cb" id="cb" role="dialog" aria-label="Chat with Bo Lo" hidden>
 <div class="cb-head"><span class="bolo" id="chatBolo"></span><div><b>Ask Bo Lo</b><small>Your Cantonese buddy · AI</small></div><button class="cb-x" id="cbX" aria-label="Close chat">✕</button></div>
 <div class="cb-log" id="cbLog" aria-live="polite"></div>
 <div class="cb-sug" id="cbSug"></div>
 <form class="cb-form" id="cbForm"><input id="cbIn" maxlength="300" autocomplete="off" placeholder="Ask anything about Cantonese…" aria-label="Your question"><button id="cbSend" type="submit">Send</button></form>
 <div class="cb-foot">🤖 Bo Lo uses AI (Google Gemini) and can make mistakes. Check important phrases with a Cantonese speaker.</div>
</div>`;
document.body.appendChild(cbWrap);
$('cbFabBolo').innerHTML=boloSVG;$('chatBolo').innerHTML=boloSVG;

const cbEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cbClean=s=>String(s==null?'':s).replace(/[<>&"]/g,'').trim();
let cbHist=[],cbBusy=false,cbPh=[];
const cbScroll=()=>{const l=$('cbLog');l.scrollTop=l.scrollHeight;};
const cbPhrase=p=>{const zh=cbClean(p.zh),jp=cbClean(p.jp).toLowerCase(),en=cbClean(p.en);if(!zh)return '';
  const i=cbPh.push([zh,jp,en])-1,c=colour(zh,jp),f=isFav(zh);
  return `<div class="cb-ph"><span class="t"><span class="zh">${c.zh}</span><span class="jp">${c.jp}</span><span class="en">${cbEsc(en)}</span></span><button class="mini" data-say="${zh}" aria-label="Listen">🔊</button><button class="mini" data-say="${zh}" data-slow="1" aria-label="Listen slowly">🐢</button><button class="mini fav${f?' on':''}" data-cbfav="${i}" aria-label="Save to favourites" aria-pressed="${f}">★</button></div>`;};
const cbAdd=(who,text,phrases,note)=>{const d=document.createElement('div');d.className='cb-m '+who;
  d.innerHTML=cbEsc(text)+(phrases||[]).map(cbPhrase).join('')+(note?`<span class="note">${cbEsc(note)}</span>`:'');
  $('cbLog').appendChild(d);cbScroll();return d;};

/* word bank: everything Cantown already teaches, checked by hand */
const cbBank=()=>{const seen=new Set(),out=[];const add=w=>{if(w&&!seen.has(w[0])){seen.add(w[0]);out.push(w);}};
  UNITS.forEach(u=>u.w.forEach(add));PACKS.forEach(u=>u.w.forEach(add));
  Object.values(SCENES).forEach(s=>s.PH.forEach(p=>add([p.zh,p.jp,p.en])));return out;};
const CB_STOP=new Set('a an the to i you me my is are do does how say what whats what\'s in cantonese mean means meaning of for and or can please word phrase tell about it this that with when where which who why be at on as by from'.split(' '));
const CB_FAQ=[
 [/\btones?\b|pitch/i,'Cantonese has six tones, so one sound can mean six different things! In Cantown, every tone has its own colour. Listen to "si" in all six:',['詩','史','試','時','市','事']],
 [/m4 ?goi|mgoi|唔該|多謝|do1 ?ze|thank/i,'Two ways to say thanks: 唔該 (m4 goi1) for a service, like a waiter or driver, and 多謝 (do1 ze6) for a gift or a compliment.',['唔該','多謝','唔該晒']],
 [/cha ?chaan|茶餐廳|café|cafe/i,'A cha chaan teng (茶餐廳, caa4 caan1 teng1, "tea restaurant") is a busy Hong Kong-style café, famous for milk tea and quick meals. Try these:',['凍奶茶','少甜','埋單']],
 [/jyut ?ping|romani[sz]/i,'Jyutping is a way to write Cantonese sounds in English letters. The number at the end of each syllable is the tone (1 to 6). So m4 goi1 means "m" in tone 4, then "goi" in tone 1.',['唔該']],
 [/minibus|小巴|get(ting)? off|stop here/i,'On a minibus, call out before your stop. The driver won\'t stop otherwise!',['有落','街口有落','喺呢度停']],
 [/^(hi|hello|hey|hiya|你好|早晨)\b/i,'早晨！ (zou2 san4, "Good morning!") Ask me how to say anything for life in Hong Kong.',['你好','早晨']]];
const cbLocal=q=>{const bank=cbBank(),find=zh=>bank.find(w=>w[0]===zh);
  for(const [re,txt,list] of CB_FAQ){if(re.test(q))return {reply:txt,phrases:list.map(find).filter(Boolean)};}
  const han=[...q].filter(c=>/\p{Script=Han}/u.test(c)).join('');
  let hits=[];
  if(han){hits=bank.map(w=>[w,w[0].includes(han)||han.includes(w[0].replace(/[？?]/g,''))?3:[...w[0]].filter(c=>han.includes(c)).length/ w[0].length]).filter(x=>x[1]>=.5);}
  else{const toks=q.toLowerCase().replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(t=>t.length>1&&!CB_STOP.has(t));
    hits=bank.map(w=>{const en=' '+w[2].toLowerCase().replace(/[^a-z0-9' ]/g,' ')+' ',jp=w[1].replace(/[0-9?]/g,'');let s=0;
      toks.forEach(t=>{if(en.includes(' '+t+' '))s+=2;else if(en.includes(t))s+=1;if(t.length>2&&jp.replace(/ /g,'').includes(t.replace(/[0-9]/g,'')))s+=1;});return [w,s];}).filter(x=>x[1]>0);}
  hits.sort((a,b)=>b[1]-a[1]);const top=hits.slice(0,3).map(x=>x[0]);
  if(top.length)return {reply:'Here\'s what I found in my phrasebook:',phrases:top.map(w=>({zh:w[0],jp:w[1],en:w[2]}))};
  return {reply:'Hmm, that one isn\'t in my phrasebook yet! Try "How do I say…" with an everyday word, like milk tea, left, how much or thank you. Meanwhile, here\'s a lifesaver:',phrases:['講慢啲','我唔明'].map(find).filter(Boolean)};};
const cbToPh=r=>({reply:r.reply,phrases:(r.phrases||[]).map(w=>Array.isArray(w)?{zh:w[0],jp:w[1],en:w[2]}:w)});

const CB_FACTS=['A 菠蘿包 (bo1 lo4 baau1, "pineapple bun") has no pineapple in it. It is named after its crackly, golden top.',
 'Hong Kong milk tea is nicknamed 絲襪奶茶 (si1 mat6 naai5 caa4, "silk stocking milk tea"): the cloth bag used to strain the tea looks like a stocking.',
 'Cantonese has six tones, while Mandarin has four. Get the tone wrong and you may say a different word!',
 '四 (sei3, "four") sounds a lot like 死 (sei2, "die"), so some Hong Kong buildings skip floors with a 4.',
 '八 (baat3, "eight") is a lucky number because it sounds like 發 (faat3, "to prosper").',
 '唔該 (m4 goi1) works as "thanks", "please" and "excuse me". It might be the most useful word in Hong Kong!',
 '飲茶 (jam2 caa4) literally means "drink tea", but it really means going out for dim sum.',
 'Can\'t choose between coffee and tea? Order 鴛鴦 (jyun1 joeng1), a Hong Kong mix of both, named after mandarin ducks.',
 'Hong Kong\'s trams have run since 1904. Locals call them 叮叮 (ding1 ding1), after the sound of their bell.',
 '的士 (dik1 si2, "taxi") and 巴士 (baa1 si2, "bus") are borrowed from English. Say them out loud!',
 'Hong Kong taxis come in three colours: red for the city, green for the New Territories and blue for Lantau Island.',
 'Green minibuses run fixed routes. Red minibuses are more flexible, so always check where they stop.',
 'The Octopus card, launched in 1997, was one of the world\'s first contactless payment cards.',
 'Hong Kong writes Cantonese in Traditional Chinese characters, like 說 rather than the Simplified 说.',
 '蛋撻 (daan6 taat1, "egg tart"): the 撻 (taat1) is borrowed from the English word "tart".'];
let cbFi=Math.floor(Math.random()*15);
const cbQuota=()=>{const t=new Date().toDateString();let d;try{d=JSON.parse(store.get('cantown-chat')||'{}')}catch(e){d={}}if(d.day!==t)d={day:t,n:0};return d;};
const cbAsk=async q=>{if(cbBusy||!q.trim())return;cbBusy=true;$('cbSend').disabled=true;$('cbSug').innerHTML='';
  cbAdd('me',q);cbHist.push({role:'user',text:q});
  const wait=cbAdd('bot','');const fact=CB_FACTS[cbFi++%CB_FACTS.length];wait.innerHTML='<span class="cb-dots" aria-label="Bo Lo is thinking"><span></span><span></span><span></span></span><span class="cb-fact"><b>💡 Did you know?</b> '+cbEsc(fact)+'</span>';
  let r=null,note='',why='';const qd=cbQuota();
  if(qd.n<BOLO_DAILY){try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),20000);
      const res=await fetch(BOLO_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:cbHist.slice(-10)}),signal:ctl.signal});clearTimeout(tm);
      const d=await res.json().catch(()=>({}));if(res.ok&&d.reply){r=d;qd.n++;store.set('cantown-chat',JSON.stringify(qd));}else why='AI said: '+res.status+' '+(d.error||'')+' '+(d.detail||'');}catch(e){why='could not reach the AI ('+(e.name==='AbortError'?'timed out':'blocked or offline')+')';}}
  if(!r){r=cbToPh(cbLocal(q));note=qd.n>=BOLO_DAILY?'You\'ve used today\'s AI chats, so this answer comes from Cantown\'s own phrasebook. Come back tomorrow!':'Bo Lo\'s AI brain is resting, so this answer comes from Cantown\'s own phrasebook.'+(why?' ['+why.trim()+']':'');}
  const dd=wait.querySelector('.cb-dots');if(dd)dd.remove();wait.classList.add('factm');cbAdd('bot',r.reply,r.phrases,note);mood('chatBolo','happy');
  cbHist.push({role:'model',text:r.reply+((r.phrases||[]).length?'\nPhrases: '+r.phrases.map(p=>`${cbClean(p.zh)} (${cbClean(p.jp)}) = ${cbClean(p.en)}`).join('; '):'')});
  cbBusy=false;$('cbSend').disabled=false;$('cbIn').focus();};

const CB_SUG=['How do I say "thank you"?','What does 走冰 mean?','How do the six tones work?','How do I ask "how much"?'];
const cbOpen=()=>{$('cb').hidden=false;$('cbFab').hidden=true;
  if(!$('cbLog').children.length){cbAdd('bot','你好！ (nei5 hou2, "Hello!") I\'m Bo Lo, your Cantonese buddy. Ask me how to say something, what a word means, or how things work in Hong Kong. Every answer comes with Jyutping, English and 🔊/🐢 audio.');
    $('cbSug').innerHTML=CB_SUG.map(s=>`<button type="button">${cbEsc(s)}</button>`).join('');}
  setTimeout(()=>$('cbIn').focus(),50);};
const cbClose=()=>{$('cb').hidden=true;$('cbFab').hidden=false;$('cbFab').focus();};
$('cbFab').addEventListener('click',cbOpen);$('cbX').addEventListener('click',cbClose);
$('cb').addEventListener('keydown',e=>{if(e.key==='Escape')cbClose();});
$('cbSug').addEventListener('click',e=>{const b=e.target.closest('button');if(b)cbAsk(b.textContent);});
$('cbForm').addEventListener('submit',e=>{e.preventDefault();const v=$('cbIn').value;$('cbIn').value='';cbAsk(v);});
$('cbLog').addEventListener('click',e=>{const b=e.target.closest('[data-cbfav]');if(!b)return;const on=toggleFav(cbPh[+b.dataset.cbfav]);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#ask-bolo"]');if(a){e.preventDefault();cbOpen();}});

/* tell learners about Bo Lo on the Privacy and Behind the design pages */
(()=>{const pv=document.querySelector('#v-privacy .prose');if(pv){const p=document.createElement('p');p.innerHTML='<b>Chatting with Bo Lo:</b> questions you type into "Ask Bo Lo" are sent to Google\'s Gemini AI (through a small Cantown server) to write an answer. Google\'s free service may use them to improve its products, so please don\'t type personal details. Your chat isn\'t saved by Cantown and disappears when you close the page.';pv.insertBefore(p,pv.lastElementChild);const p2=document.createElement('p');p2.innerHTML='<b>Writing to us:</b> messages you send through "Write to us" are delivered to Mehak by email (using a service called Web3Forms). Add your email only if you would like a reply.';pv.insertBefore(p2,pv.lastElementChild);}
  const th=$('theory');if(th){const d=document.createElement('div');d.className='th';d.innerHTML='<span class="ico" style="background:#FFE7E3">💬</span><div><b>Conversational pedagogical agent</b><div class="src">Mayer (personalisation, embodiment) · Session 8</div><ul><li>Bo Lo answers learners\' own questions, in a friendly conversational voice.</li><li>Every AI answer is turned into the same multimodal phrase card: characters, Jyutping, tone colours, English and 🔊/🐢 audio.</li><li>Guardrails: Hong Kong Cantonese only (no Mandarin), honest when unsure, and a checked phrasebook takes over if the AI is unavailable.</li></ul></div>';const ai=[...th.children].find(x=>/Generative AI/.test(x.textContent));th.insertBefore(d,ai?ai.nextSibling:null);}})();

/* ---------- home: one Bo Lo, who invites you to chat ---------- */
(()=>{const st=document.createElement('style');st.textContent=`
.hero2 .say{max-width:290px}
.hero2 .say .ask{display:flex;flex-direction:column;gap:6px;margin-top:9px}
.hero2 .say .ask button{text-align:left;border:2px solid #F3D9D4;background:#FFF6F4;color:#1B2A41;border-radius:12px;padding:7px 10px;font:800 13px var(--font);cursor:pointer}
.hero2 .say .ask button:hover{border-color:var(--red)}
.hero2 .say .ask .go{border:0;background:var(--red);color:#fff;text-align:center;box-shadow:0 3px 0 var(--red-d)}
.hero2 p .short{display:none}
@media (max-width:600px){.hero2 p .long{display:none}.hero2 p .short{display:inline}.hero2 p{font-size:16px;margin-bottom:20px}.hero2 .say{margin-bottom:24px;max-width:none;flex:1}.hero2 .say .ask button[data-ask]:nth-child(2){display:none}.hero2 .say .ask{flex-direction:row;flex-wrap:wrap}.hero2 .say .ask button{flex:1 1 auto}}
body.on-hero .cb-fab,body.in-task .cb-fab{opacity:0;pointer-events:none;transform:scale(.8)}
.cb-fab{transition:opacity .25s,transform .25s}`;document.head.appendChild(st);
  const hp=document.querySelector('.hero2 .copy p');
  if(hp)hp.innerHTML='<span class="long">'+hp.innerHTML+'</span><span class="short">Learn what to say at a Hong Kong café, on the minibus and at the market, by playing through real moments.</span>';
  const fill=()=>{const s=$('homeSay');if(!s||!$('v-home').classList.contains('on'))return;
    s.innerHTML='<span class="zh">你好！</span> (nei5 hou2, "Hello!") I\'m Bo Lo, your Cantonese buddy. <b style="color:var(--red)">Ask me anything 💬</b>';};
  $('homeSay').style.cursor='pointer';$('homeSay').setAttribute('role','button');$('homeSay').setAttribute('tabindex','0');
  $('homeSay').addEventListener('click',e=>{if(e.target.closest('[data-say]'))return;cbOpen();});
  $('homeSay').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cbOpen();}});
  const old=$('homeBolo'),nb=old.cloneNode(true);old.replaceWith(nb);nb.setAttribute('aria-label','Bo Lo the pineapple bun. Tap for a trick!');nb.title='Poke me!';
  nb.addEventListener('click',()=>boloTrick());
  nb.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();boloTrick();}});
  /* the corner chat button only shows once the hero Bo Lo is out of view */
  const hero=document.querySelector('.hero2'),sync=()=>{const r=hero.getBoundingClientRect();
    document.body.classList.toggle('on-hero',$('v-home').classList.contains('on')&&r.bottom>80&&$('cb').hidden);};
  addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);
  const task=()=>document.body.classList.toggle('in-task',/^#(scene|unit-|game-|daily|boss)/.test(location.hash));
  addEventListener('hashchange',()=>{fill();sync();task();});task();
  new MutationObserver(sync).observe($('cb'),{attributes:true,attributeFilter:['hidden']});
  fill();sync();})();

/* ---------- navigation, saved words and the Jyutping tip ---------- */
(()=>{const st=document.createElement('style');st.textContent=`
.subnav{display:flex;gap:4px;height:44px;align-items:center;overflow-x:auto;scrollbar-width:none}
.subnav::-webkit-scrollbar{display:none}
.subnav a{flex:none;text-decoration:none;font-weight:800;font-size:15px;color:var(--ink-2);padding:8px 12px;border-radius:12px;white-space:nowrap}
.subnav a:hover{background:var(--card);color:var(--ink)}
.subnav a.on{color:var(--red);background:var(--card);box-shadow:inset 0 -3px 0 var(--red)}
.savedbtn{position:relative;display:flex;align-items:center;gap:6px;height:44px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:800 14px var(--font);padding:0 12px;text-decoration:none;white-space:nowrap}
.savedbtn .s{color:#F2B300;font-size:18px}
.savedbtn .n{min-width:22px;height:22px;border-radius:11px;background:var(--red);color:#fff;font-size:12px;display:grid;place-items:center;padding:0 6px}
.savedbtn .n[hidden]{display:none}
.savedbtn.pop{animation:hop .5s ease-out}
.tabbar{display:none}
.logo,.logo svg,.nav-right>*{flex:none}
@media (max-width:420px){.nav{gap:8px}.nav-right{gap:6px}.icon-btn,.speed-btn,.savedbtn{height:40px}.icon-btn{width:40px}.speed-btn{padding:0 9px}.savedbtn{padding:0 8px}.logo{font-size:21px;gap:8px}.logo svg{width:34px;height:34px}}
.svtoast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(20px);opacity:0;z-index:70;background:#1B2A41;color:#fff;border-radius:14px;padding:11px 14px;font:800 14px var(--font);display:flex;gap:12px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.25);transition:.25s;pointer-events:none}
.svtoast.on{opacity:1;transform:translateX(-50%);pointer-events:auto}
.svtoast a{color:#FFC93C;text-decoration:none}
.jptip{display:flex;gap:12px;align-items:flex-start;background:#E2EEFC;color:#1B2A41;border:2px solid #C6DBF7;border-radius:16px;padding:12px 14px;margin:0 0 14px;font-weight:700;font-size:14.5px;line-height:1.45}
.jptip b{font-weight:900}.jptip .x{margin-left:auto;flex:none;border:0;background:var(--blue);color:#fff;border-radius:10px;padding:8px 12px;font:900 13px var(--font);cursor:pointer}
.jptip a{color:var(--blue);font-weight:900}
.jptip[hidden]{display:none}
@media (max-width:860px){
 .subnav{display:none}
 .savedbtn .l{display:none}.savedbtn{padding:0 9px}
 .tabbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:55;background:var(--card);border-top:1px solid var(--line);padding:6px 4px calc(6px + env(safe-area-inset-bottom))}
 .tabbar a{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;text-decoration:none;font-size:11.5px;font-weight:800;color:var(--ink-2);padding:4px 0;border-radius:12px}
 .tabbar a span{font-size:21px;line-height:1.1;filter:grayscale(.6);opacity:.75}
 .tabbar a.on{color:var(--red)}.tabbar a.on span{filter:none;opacity:1}
 body{padding-bottom:74px}
 .cb-fab{bottom:84px}
 .svtoast{bottom:88px}
}`;document.head.appendChild(st);

  const NAV=[['home','🏠','Home'],['story','🗺️','Story'],['basics','🎒','Basics'],['phrases','📒','Phrases'],['games','🕹️','Games'],['challenges','⚡','Challenges'],['sound-lab','🎵','Sound Lab'],['design','📘','Portfolio']];
  const right=document.querySelector('header .nav-right');document.querySelectorAll('header .signin').forEach(e=>e.remove());
  const sv=document.createElement('a');sv.className='savedbtn';sv.id='savedBtn';sv.href='#unit-fav';sv.title='My saved words';
  sv.innerHTML='<span class="s">★</span><span class="l">Saved</span><span class="n" id="savedN"></span>';
  right.insertBefore(sv,right.querySelector('a[href="#passport"]'));
  const sub=document.createElement('nav');sub.className='wrap subnav';sub.setAttribute('aria-label','Main');
  sub.innerHTML=NAV.map(n=>`<a href="#${n[0]}" data-nav="${n[0]}">${n[2]}</a>`).join('');
  document.querySelector('header').appendChild(sub);
  const tb=document.createElement('nav');tb.className='tabbar';tb.setAttribute('aria-label','Main');
  tb.innerHTML=NAV.slice(0,5).map(n=>`<a href="#${n[0]}" data-nav="${n[0]}"><span>${n[1]}</span>${n[2]}</a>`).join('');
  document.body.appendChild(tb);

  const section=()=>{const h=(location.hash||'#home').slice(1);
    if(h==='story'||h.startsWith('scene'))return 'story';
    if(h==='unit-fav')return 'saved';
    if(h.startsWith('unit-'))return UNITS.some(u=>'unit-'+u.id===h)?'basics':'phrases';
    if(h==='daily'||h==='boss'||h==='challenges')return 'challenges';
    if(h.startsWith('game'))return 'games';
    return NAV.some(n=>n[0]===h)?h:'';};
  const mark=()=>{const s=section();document.querySelectorAll('[data-nav]').forEach(a=>{const on=a.dataset.nav===s;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});
    sv.classList.toggle('on',s==='saved');};
  addEventListener('hashchange',mark);mark();

  /* saved words: a count in the header, and a toast each time you save */
  const count=()=>{const n=(prog().fav||[]).length,b=$('savedN');b.textContent=n;b.hidden=!n;sv.setAttribute('aria-label',`My saved words: ${n}`);};
  const toast=document.createElement('div');toast.className='svtoast';toast.setAttribute('role','status');document.body.appendChild(toast);let tt;
  document.addEventListener('click',e=>{const b=e.target.closest('.fav,[data-cbfav]');if(!b)return;
    setTimeout(()=>{count();if(b.getAttribute('aria-pressed')==='true'){sv.classList.remove('pop');void sv.offsetWidth;sv.classList.add('pop');
      toast.innerHTML='<span>★ Saved to your words</span><a href="#unit-fav">View →</a>';}else toast.innerHTML='<span>Removed from your saved words</span>';
      toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),2600);},0);});
  addEventListener('hashchange',()=>{count();toast.classList.remove('on');});count();

  /* Jyutping tip: shown once on the first Learn screen, until dismissed */
  const seenTip=()=>store.get('cantown-jptip')==='1';
  ['learnCards','uCards'].forEach(id=>{const t=document.createElement('div');t.className='jptip';t.hidden=seenTip();
    t.innerHTML='<span style="font-size:22px">💡</span><div><b>New to Jyutping?</b> The letters show the sound and the number is the tone (1–6). So <b>m4 goi1</b> is “m” in tone 4, then “goi” in tone 1. The colours match the tones. <a href="#sound-lab">Hear all six tones →</a></div><button type="button" class="x">Got it</button>';
    $(id).parentNode.insertBefore(t,$(id));});
  document.addEventListener('click',e=>{if(e.target.closest('.jptip .x')){store.set('cantown-jptip','1');document.querySelectorAll('.jptip').forEach(t=>t.hidden=true);}});
})();

/* ---------- saved words page: show words even before there are 4 to practise ---------- */
(()=>{const fix=()=>{$('uToPrac').style.display='';if(location.hash!=='#unit-fav')return;
    const w=prog().fav||[];
    if(!w.length){$('uSay').innerHTML='Nothing saved yet. Tap ★ on any word or phrase in Cantown and it will appear here.';$('uToPrac').style.display='none';return;}
    if(w.length>=4)return;
    $('uSay').innerHTML=`You've saved ${w.length} so far. Save 4 or more with ★ to practise them as a quiz.`;$('uToPrac').style.display='none';
    $('uCards').innerHTML=w.map((x,i)=>{const c=colour(x[0],x[1]);return `<div class="pc${heardAll().has(x[0])?' heard':''}"><span class="zh">${c.zh}</span><span class="jp">${c.jp}</span><span class="en">${cbEsc(x[2])}</span><div class="row"><button class="mini" data-uh="${i}" aria-label="Listen">🔊</button><button class="mini" data-uh="${i}" data-slow="1" aria-label="Listen slowly">🐢</button><button class="mini fav on" data-fav="${i}" aria-label="Favourite" aria-pressed="true">★</button></div></div>`}).join('');
    $('uHint').textContent=`Tip: hear each word once · 0/${w.length} heard`;};
  addEventListener('hashchange',fix);fix();})();

/* ---------- About: a personal note from Mehak ---------- */
(()=>{const pr=document.querySelector('#v-about .prose');if(!pr)return;
  pr.innerHTML=`<p><b>Hi, I'm Mehak!</b> I moved to Hong Kong from India in 2026 to study for my master's at the University of Hong Kong. Like many expats here, I quickly found that a little Cantonese goes a long way, whether you're ordering a milk tea, catching a minibus or simply saying thank you.</p>
<p>So I built Cantown: the everyday Cantonese I wish I'd had in my first weeks, learnt by playing through the moments newcomers actually live. I'm learning right alongside you.</p>
<p><b>About the Cantonese:</b> several native Cantonese speakers have checked the pronunciation and Jyutping. For now, the audio is an AI Cantonese voice; recordings by native speakers will replace it. If you spot a mistake, I'd love to hear from you.</p>
<p style="margin-bottom:40px"><a class="btn btn-red" href="#scene-land">▶ Start with your first scene</a></p>`;})();

/* ---------- Write to us: messages go to Mehak's inbox via Web3Forms (her email is never shown) ---------- */
(()=>{const KEY='YOUR_WEB3FORMS_ACCESS_KEY';
  const st=document.createElement('style');st.textContent=`
.wbox{background:var(--card);border:2px solid var(--line);border-radius:20px;padding:18px 18px 16px;margin:6px 0 40px;max-width:640px}
.wbox h2{margin:0 0 4px;font-size:22px;font-weight:900}.wbox p{margin:0 0 12px;color:var(--ink-2);font-weight:700}
.wbox textarea,.wbox input{width:100%;border:2px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);font:700 15px var(--font);padding:12px;margin-bottom:10px}
.wbox textarea{min-height:120px;resize:vertical}
.wbox textarea:focus,.wbox input:focus{outline:none;border-color:var(--blue)}
.wbox .hp{position:absolute;left:-9999px}
.wbox .msg{font-weight:800;margin-top:10px;min-height:20px}.wbox .msg.ok{color:var(--green-d)}.wbox .msg.bad{color:var(--red)}`;document.head.appendChild(st);
  const pr=document.querySelector('#v-about .prose');if(!pr)return;
  const box=document.createElement('form');box.className='wbox';box.id='writeUs';
  box.innerHTML=`<h2>💬 Write to us</h2><p>Spotted a mistake, have an idea, or just want to say hi? Send a message.</p>
<label class="sr-only" for="wMsg">Your message</label><textarea id="wMsg" required maxlength="3000" placeholder="Your message…"></textarea>
<label class="sr-only" for="wMail">Your email (optional)</label><input id="wMail" type="email" maxlength="200" placeholder="Your email, if you'd like a reply (optional)">
<input type="checkbox" class="hp" id="wBot" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn btn-red" id="wSend" type="submit">Send</button><div class="msg" id="wOut" role="status"></div>`;
  pr.parentNode.insertBefore(box,pr.nextSibling);
  const last=pr.lastElementChild;if(last&&last.querySelector('.btn'))last.style.marginBottom='18px';
  box.addEventListener('submit',async e=>{e.preventDefault();const out=$('wOut'),m=$('wMsg').value.trim(),em=$('wMail').value.trim();
    if(!m){out.className='msg bad';out.textContent='Please write a message first.';return;}
    if($('wBot').checked)return;
    $('wSend').disabled=true;out.className='msg';out.textContent='Sending…';
    const data={access_key:KEY,subject:'Cantown: new message',from_name:'Cantown website',message:m,page:location.href};if(em)data.email=em;
    try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});
      const d=await r.json().catch(()=>({}));
      if(r.ok&&d.success!==false){out.className='msg ok';out.textContent='Thank you! Your message is on its way to Mehak. 好嘢！ (hou2 je5)';box.reset();}
      else{out.className='msg bad';out.textContent='Sorry, that didn\'t send. Please try again in a moment.';}}
    catch(err){out.className='msg bad';out.textContent='Sorry, that didn\'t send. Check your connection and try again.';}
    $('wSend').disabled=false;});
  /* footer link on every page */
  const ft=document.querySelector('footer .wrap a[href="#privacy"]');
  if(ft){const a=document.createElement('a');a.href='#about';a.dataset.write='1';a.textContent='Write to us';a.style.cssText='text-decoration:none;font-weight:800';ft.after(a);}
  document.addEventListener('click',e=>{const a=e.target.closest('[data-write]');if(!a)return;setTimeout(()=>{box.scrollIntoView({behavior:'smooth',block:'center'});$('wMsg').focus({preventScroll:true});},120);});
  if(!document.querySelector('style[data-sr]')){const s2=document.createElement('style');s2.dataset.sr='1';s2.textContent='.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';document.head.appendChild(s2);}
})();

/* ---------- Poke Bo Lo: a silly trick (and a new word) on every tap ---------- */
(()=>{const st=document.createElement('style');st.textContent=`
#homeBolo{cursor:pointer}
#homeBolo svg{transform-origin:50% 90%}
@keyframes bl-idle{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
#homeBolo:not(.busy) svg{animation:bl-idle 3.2s ease-in-out infinite}
@keyframes bl-spin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
@keyframes bl-dance{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg) translateY(-6px)}40%{transform:rotate(12deg)}60%{transform:rotate(-12deg) translateY(-6px)}80%{transform:rotate(10deg)}}
@keyframes bl-jump{0%,100%{transform:translateY(0) scale(1)}15%{transform:translateY(0) scale(1.08,.88)}45%{transform:translateY(-34px) scale(.95,1.06)}75%{transform:translateY(0) scale(1.06,.92)}}
@keyframes bl-sleep{0%,100%{transform:scale(1)}50%{transform:scale(1.05,.9) rotate(-6deg)}}
@keyframes bl-hot{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@keyframes bl-bye{0%{transform:translateX(0);opacity:1}40%{transform:translateX(120px);opacity:0}60%{transform:translateX(120px);opacity:0}100%{transform:translateX(0);opacity:1}}
@keyframes bl-tickle{0%,100%{transform:rotate(0)}10%,30%,50%,70%,90%{transform:rotate(-9deg) scale(1.04)}20%,40%,60%,80%{transform:rotate(9deg) scale(.97)}}
@keyframes bl-butter{0%{transform:translateY(-90px);opacity:0}30%{opacity:1}55%{transform:translateY(0)}65%{transform:translateY(-6px)}75%,100%{transform:translateY(0)}}
#homeBolo.t-spin svg{animation:bl-spin .9s ease-in-out}
#homeBolo.t-dance svg{animation:bl-dance 1.2s ease-in-out 2}
#homeBolo.t-jump svg{animation:bl-jump .8s ease-out 2}
#homeBolo.t-sleep svg{animation:bl-sleep 1.6s ease-in-out 2}
#homeBolo.t-hot svg{animation:bl-hot .25s linear 8}
#homeBolo.t-bye svg{animation:bl-bye 1.8s ease-in-out}
#homeBolo.t-tickle svg{animation:bl-tickle 1s linear 2}
#homeBolo .butter{animation:bl-butter 1s ease-out forwards}
@media (prefers-reduced-motion:reduce){#homeBolo svg,#homeBolo.busy svg,#homeBolo .butter{animation:none!important}}`;document.head.appendChild(st);
  const T=[['spin','轉吓轉吓！','zyun3 haa5 zyun3 haa5!','Round and round!','happy'],
   ['dance','跳舞！','tiu3 mou5!','Dancing!','happy'],
   ['sleep','好眼瞓…','hou2 ngaan5 fan3…','So sleepy…','sleep'],
   ['hot','好熱！','hou2 jit6!','So hot!','oops'],
   ['butter','菠蘿油！','bo1 lo4 jau4!','Pineapple bun with butter!','happy'],
   ['jump','加油！','gaa1 jau2!','Keep going!','happy'],
   ['bye','拜拜… 呃你㗎！','baai1 baai3… ngaak1 nei5 gaa3!','Bye-bye… just kidding!','happy']];
  const TICKLE=['tickle','好痕呀！','hou2 han4 aa3!','That tickles! (literally "so itchy")','happy'];
  let last=-1,taps=[],back;
  window.boloTrick=()=>{const el=$('homeBolo');if(!el)return;const now=Date.now();taps=taps.filter(t=>now-t<6000);taps.push(now);
    let t;if(taps.length>=5){t=TICKLE;taps=[];}else{let i;do{i=Math.floor(Math.random()*T.length);}while(i===last&&T.length>1);last=i;t=T[i];}
    const svg=el.querySelector('svg');if(window.boloGrinOff)boloGrinOff();el.className=el.className.replace(/\bt-\w+|\bbusy\b/g,'').trim();void el.offsetWidth;el.classList.add('busy','t-'+t[0]);
    svg.querySelectorAll('.butter').forEach(b=>b.remove());
    if(t[0]==='butter'){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','butter');g.innerHTML='<rect x="62" y="24" width="36" height="16" rx="3" fill="#FFE27A" stroke="#D9A520" stroke-width="2"/><rect x="66" y="27" width="14" height="4" rx="2" fill="#FFF3B8"/>';svg.appendChild(g);}
    if(t[4]==='sleep'){mood('homeBolo','idle');const sh=(c,v)=>svg.querySelector('.'+c).style.display=v?'':'none';sh('eyes',0);sh('happy',1);}else mood('homeBolo',t[4]);
    const c=colour(t[1],t[2]);
    $('homeSay').innerHTML=`<span class="zh">${c.zh}</span> (${t[2]}, "${t[3]}") <button class="mini" data-say="${t[1]}" aria-label="Listen" style="width:34px;height:34px;font-size:15px;vertical-align:middle">🔊</button>`;
    speak(t[1]);
    clearTimeout(back);back=setTimeout(()=>{el.classList.remove('busy','t-'+t[0]);svg.querySelectorAll('.butter').forEach(b=>b.remove());mood('homeBolo','idle');
      const s=$('homeSay');if(s&&$('v-home').classList.contains('on'))s.innerHTML='<span class="zh">你好！</span> (nei5 hou2, "Hello!") I\'m Bo Lo, your Cantonese buddy. <b style="color:var(--red)">Ask me anything 💬</b>';},4500);};
})();

/* ---------- Bo Lo at rest: blinks, glances and big toothy grins ---------- */
(()=>{const st=document.createElement('style');st.textContent=`
#homeBolo .eyes{transform-box:fill-box;transform-origin:center;transition:transform .12s ease}
#homeBolo .eyes.blink{transform:scaleY(.12)}
#homeBolo .eyes.left{transform:translateX(-3px)}#homeBolo .eyes.right{transform:translateX(3px)}
#homeBolo .cheek{transition:opacity .3s}#homeBolo.grinning .cheek{opacity:.95!important}`;document.head.appendChild(st);
  const el=$('homeBolo');if(!el)return;const svg=el.querySelector('svg');
  svg.querySelectorAll('circle[fill="#F28C7E"]').forEach(c=>c.classList.add('cheek'));
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','m-grin');g.style.display='none';
  g.innerHTML='<path d="M65 99Q80 119 95 99Z" fill="#9A2416"/><path d="M67 100Q80 104 93 100L92 104Q80 108 68 104Z" fill="#fff"/><path d="M73 110Q80 114 87 110Q80 106 73 110Z" fill="#E8645A"/>';
  svg.appendChild(g);
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show=(c,v)=>{const n=svg.querySelector('.'+c);if(n)n.style.display=v?'':'none';};
  const free=()=>!el.classList.contains('busy')&&$('v-home').classList.contains('on')&&!document.hidden;
  const eyes=()=>svg.querySelector('.eyes');
  const blink=(twice)=>{const e=eyes();if(!e)return;e.classList.add('blink');setTimeout(()=>{e.classList.remove('blink');if(twice)setTimeout(()=>blink(false),180);},130);};
  const grin=()=>{show('m-idle',0);show('m-grin',1);el.classList.add('grinning');setTimeout(()=>{if(!el.classList.contains('busy')){show('m-grin',0);show('m-idle',1);}el.classList.remove('grinning');},1600+Math.random()*800);};
  const glance=()=>{const e=eyes();if(!e)return;const d=Math.random()<.5?'left':'right';e.classList.add(d);setTimeout(()=>e.classList.remove(d),900);};
  const tick=()=>{if(free()){const r=Math.random();
      if(r<.45)blink(Math.random()<.3);else if(r<.75)grin();else if(!calm)glance();else blink(false);}
    setTimeout(tick,1800+Math.random()*2200);};
  setTimeout(tick,1200);
  window.boloGrinOff=()=>{show('m-grin',0);el.classList.remove('grinning');const e=eyes();if(e)e.classList.remove('blink','left','right');};
})();

/* ---------- My learning portfolio (TDLL 6329): replaces Behind the design ---------- */
(()=>{const st=document.createElement('style');st.textContent=`
.pf-intro{background:var(--card);border:2px solid var(--line);border-radius:20px;padding:18px;margin:6px 0 14px;display:grid;grid-template-columns:64px minmax(0,1fr);gap:16px;align-items:center}
.pf-intro .bolo{width:64px;height:64px;background:#FFF3D1;border-radius:50%;padding:6px}
.pf-intro p{margin:0;font-weight:700;color:var(--ink-2);line-height:1.55}.pf-intro p b{color:var(--ink)}
.pf-jump{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 18px}
.pf-jump a{text-decoration:none;border:2px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 12px;font-weight:800;font-size:13.5px}
.pf-jump a:hover{border-color:var(--red);color:var(--red)}
.pf-h{font-size:22px;font-weight:900;margin:28px 0 10px;scroll-margin-top:120px}
.pf-card{background:var(--card);border:2px solid var(--line);border-radius:20px;padding:18px;margin:0 0 12px;display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;scroll-margin-top:120px}
.pf-card .ico{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;font-size:26px}
.pf-card .ses{font-size:13.5px;font-weight:800;color:var(--ink-2)}
.pf-card h3{margin:2px 0 8px;font-size:19px;font-weight:900}
.pf-card p{margin:0;color:var(--ink);font-weight:700;line-height:1.55}
.pf-card ul{margin:0;padding-left:18px;color:var(--ink-2);font-weight:700;line-height:1.5}
.pf-card li{margin:3px 0}
.pf-card .see{margin-top:8px;font-size:14px;font-weight:800;color:var(--ink-2)}
.pf-card li a,.pf-intro a,.pf-list a{color:var(--blue);font-weight:900;text-decoration:none;white-space:nowrap}
.pf-card .lbl{display:block;font-size:12.5px;font-weight:900;letter-spacing:.03em;text-transform:uppercase;color:var(--red);margin:12px 0 4px}.pf-card h3+.lbl{margin-top:4px}.pf-card .refl{margin:0;color:var(--ink-2)}
.pf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.pf-art{display:block;text-decoration:none;color:var(--ink);background:var(--card);border:2px solid var(--line);border-radius:16px;padding:14px}
.pf-art:hover{border-color:var(--red)}
.pf-art .e{font-size:24px}.pf-art b{display:block;font-weight:900;margin:4px 0 2px}.pf-art span{display:block;font-size:13px;color:var(--ink-2);font-weight:800}
.pf-box{background:var(--card);border:2px solid var(--line);border-radius:20px;padding:16px 18px}
.pf-list{margin:0;padding-left:18px;color:var(--ink-2);font-weight:700;line-height:1.55}.pf-list li{margin:3px 0}.pf-list b{color:var(--ink)}
.pf-refs{margin:0;padding:0;list-style:none;color:var(--ink-2);font-weight:700;font-size:14px;line-height:1.5}
.pf-refs li{padding-left:24px;text-indent:-24px;margin:0 0 6px}
@media (max-width:600px){.pf-card,.pf-h{scroll-margin-top:84px}.pf-card,.pf-intro{grid-template-columns:1fr}.pf-card .ico{width:44px;height:44px;font-size:22px}}`;document.head.appendChild(st);
  const v=$('v-design');if(!v)return;
  const see=l=>l.length?`<div class="see">See it: ${l.map(x=>`<a href="#${x[0]}">${x[1]}</a>`).join(' · ')}</div>`:'';
  /* [id, icon, colour, session, title, what I learned, in Cantown [text, link, label][], reflection] */
  const S=[
   ['s1','🎨','#FFF3D1','Session 1 · Introduction to Multimodal Texts','Affordances','Every mode has affordances: what it does well, and what it can’t do (Kress, 2010). Sound can show tones, which text can’t. A picture gives context that words take long to explain.',
    [['Tones are taught through sound, with a slow option.','sound-lab','Sound Lab'],['Characters and Jyutping give learners something to read and come back to.','basics','Basics'],['Pictures show where you are and who you’re talking to.','scene','Cha chaan teng scene'],['A harbour video sets the place on the home page.','home','Home']],
    'At normal speed I couldn’t hear the tones clearly, so I slowed the voice down: 0.8× by default, and 0.4× with the 🐢 button.'],
   ['s2','🖼️','#ECE6FB','Session 2 · Foundations of Multimodal Discourse','Social semiotics','Colour, layout and where a character looks all carry meaning, not just the words (Kress & van Leeuwen, 2006).',
    [['Each tone has one colour, used everywhere on the site.','sound-lab','See the six colours'],['Bo Lo looks at you and talks to you directly.','home','Meet Bo Lo'],['The next step is always the one red button.','scene-land','See a lesson']],
    'Bo Lo’s speech bubble on the home page started as a long message. I cut it to a hello and “Ask me anything”, because nobody reads long text on a home page.'],
   ['s3','🧠','#E2EEFC','Session 3 · Principles of Multimodal Design','Cognitive theory of multimedia learning','We take in words and pictures through two channels, and both are easy to overload (Mayer, 2021).',
    [['Each scene starts with Learn, so the conversation isn’t overwhelming.','scene-land','Just landed scene'],['Lessons are split into short steps: Learn, Play, Challenge.','scene-bus','Minibus scene'],['No photos on Learn screens, and Jyutping and English can be switched off.','basics','Basics']],
    'At one point there were two Bo Los on screen: the one on the page and the chat button. I hid the chat button during lessons, so learners have one guide to follow.'],
   ['s4','🤸','#DFF5E9','Session 4 · Embodiment and Embodied Design','Embodied cognition','We learn better when the body is involved, not just the eyes (Barsalou, 2008).',
    [['You’re asked to say each new word aloud.','basics','Basics'],['Real-world missions send you out to use a phrase in the city.','challenges','Missions'],['Tap Bo Lo and he acts out a new word.','home','Poke Bo Lo']],
    ''],
   ['s5','👀','#E3F4F7','Session 5 · Digital Multimodality: HTML and Screen-Based Texts','Gestalt principles','People see things that look alike, or sit close together, as belonging together.',
    [['Each word’s 🔊, 🐢 and ★ buttons sit right next to it.','phrases','Phrases'],['The same tone always has the same colour.','sound-lab','Sound Lab'],['The story map is one path, from the airport into the city.','story','Story map']],
    'Saved words were hard to find, so I moved them to a ★ button in the header, with a count.'],
   ['s6','📱','#FDEBD3','Session 6 · Designing for Micro-Learning','Micro-learning and responsive design','Short units fit into a busy day, and one layout should work on every screen.',
    [['Units take 3–5 minutes.','basics','Basics'],['Games take under 3 minutes.','games','Games'],['A 3-minute daily challenge keeps a streak going.','daily','Daily challenge'],['On a phone, the menu moves to the bottom, within thumb reach.']],
    'I opened the site on my phone with a QR code and found the logo squashed in the header, so I fixed the phone layout.'],
   ['s8','🤖','#FFE7E3','Session 8 · The Rise of Generative Multimodal AI','Generative AI','AI is useful, but what it produces needs checking.',
    [['Ask Bo Lo answers any Cantonese question, with Jyutping and audio.','ask-bolo','Ask Bo Lo'],['It sticks to Hong Kong Cantonese, and falls back to a checked phrasebook if the AI fails.'],['It warns that it can make mistakes, and the privacy page explains what is shared.','privacy','Privacy']],
    'I can’t always tell when the AI is wrong, because I’m still learning Cantonese myself. That’s why I added the warning and a checked phrasebook as a backup.'],
   ['s9','🏙️','#DFF5E9','Session 9 · Immersive Technology in Education','Situated learning','Language sticks best when it’s learned in the place you’ll use it (Lave & Wenger, 1991).',
    [['The site follows your first months in Hong Kong.','story','Story'],['Level 1: landing at the airport.','scene-land','Just landed'],['Level 2: ordering at a cha chaan teng.','scene','Cha chaan teng'],['Level 3: catching a minibus.','scene-bus','Minibus']],
    'Level 1 was empty at first. I built it as a full scene, because the story should start where every newcomer starts: the airport.']];
  const JUMP=['Affordances','Social semiotics','CTML','Embodied cognition','Gestalt','Micro-learning','Generative AI','Situated learning'];
  const card=s=>`<article class="pf-card" id="pf-${s[0]}"><span class="ico" style="background:${s[2]}">${s[1]}</span><div>
    <div class="ses">${s[3]}</div><h3>${s[4]}</h3><span class="lbl">What I learned</span><p>${s[5]}</p>
    <span class="lbl">Where it shows in Cantown</span><ul>${s[6].map(x=>`<li>${x[0]}${x[1]?` <a href="#${x[1]}">${x[2]} →</a>`:''}</li>`).join('')}</ul>${s[7]?`<span class="lbl">What I changed</span><p class="refl">${s[7]}</p>`:''}</div></article>`;
  const ART=[['🎬','Video','home'],['🖌️','Illustrations','scene-land'],['🍍','Character','home'],['🔊','Audio','sound-lab'],['🕹️','Games','games'],['💬','AI chat','ask-bolo']];
  v.innerHTML=`<div class="crumb"><a href="#home">Home</a> / My learning portfolio</div>
  <div class="sec-head"><h1>📘 My learning portfolio</h1><p>TDLL 6329 Multimodal Design in Education · HKU · December 2026</p></div>
  <div class="pf-intro"><span class="bolo" id="pfBolo"></span><div><p><b>I’m Mehak,</b> an MSc TDLL student at HKU. When I moved to Hong Kong in 2026, not knowing Cantonese made everyday life harder than I expected. I also felt I could connect much better with locals if I spoke their language, and other expats told me the same. So I built Cantown to help newcomers like us learn the everyday Cantonese we need.</p><p style="margin-top:8px">Below is what I learned in each session, and where it shows in Cantown. <a href="#about">About me →</a></p></div></div>
  <nav class="pf-jump" aria-label="Portfolio sections">${S.map((s,i)=>`<a href="#pf-${s[0]}" data-pf>${JUMP[i]}</a>`).join('')}<a href="#pf-art" data-pf>Artefacts</a><a href="#pf-ai" data-pf>Use of AI</a><a href="#pf-next" data-pf>Next</a><a href="#pf-refs" data-pf>References</a></nav>
  ${S.map(card).join('')}
  <h2 class="pf-h" id="pf-art">Artefacts</h2>
  <div class="pf-grid">${ART.map(a=>`<a class="pf-art" href="#${a[2]}"><span class="e">${a[0]}</span><b>${a[1]}</b><span>Open →</span></a>`).join('')}</div>
  <h2 class="pf-h" id="pf-ai">How I used AI</h2>
  <div class="pf-box"><ul class="pf-list">
   <li>I came up with Cantown and made the design decisions: the story, scenes, words, look and features.</li>
   <li>Claude (an AI assistant) helped me write the code and the text.</li>
   <li>What Bo Lo’s chat shares, and with whom, is on the <a href="#privacy">Privacy page →</a></li>
   <li>Google Gemini powers Ask Bo Lo, and the audio is an AI Cantonese voice for now.</li>
   <li>Several native Cantonese speakers checked the pronunciation and Jyutping across the site.</li></ul></div>
  <h2 class="pf-h" id="pf-next">Next</h2>
  <div class="pf-box"><ul class="pf-list">
   <li>Native-speaker audio.</li>
   <li>More places: the wet market and the MTR.</li>
   <li>360° scenes, and pitch tracking so learners can see their own tones.</li>
   <li>Testing with people who have just moved to Hong Kong. Feedback is welcome: <a href="#about" data-write="1">Write to us →</a></li></ul></div>
  <h2 class="pf-h" id="pf-refs">References</h2>
  <div class="pf-box" style="margin-bottom:40px"><ul class="pf-refs">
   <li>Barsalou, L. W. (2008). Grounded cognition. <i>Annual Review of Psychology, 59</i>, 617–645.</li>
   <li>Kress, G. (2010). <i>Multimodality: A social semiotic approach to contemporary communication</i>. Routledge.</li>
   <li>Kress, G., &amp; van Leeuwen, T. (2006). <i>Reading images: The grammar of visual design</i> (2nd ed.). Routledge.</li>
   <li>Lave, J., &amp; Wenger, E. (1991). <i>Situated learning: Legitimate peripheral participation</i>. Cambridge University Press.</li>
   <li>Mayer, R. E. (2021). <i>Multimedia learning</i> (3rd ed.). Cambridge University Press.</li></ul></div>`;
  $('pfBolo').innerHTML=boloSVG;
  v.addEventListener('click',e=>{const a=e.target.closest('a[data-pf]');if(!a)return;e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView({behavior:'smooth',block:'start'});});
  document.querySelectorAll('a[href="#design"]').forEach(a=>{if(/Behind the design/i.test(a.textContent))a.textContent='My learning portfolio';});
  const t=()=>{if(location.hash==='#design')document.title='My learning portfolio · Cantown';};addEventListener('hashchange',t);t();
})();

/* ---------- load accounts (sign-in and progress saving) ---------- */
{const s=document.createElement('script');s.src='js/acct.js';document.body.appendChild(s);}
