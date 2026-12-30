/* ---------- Accounts: sign in with an email link, and keep progress in Supabase ---------- */
(()=>{const SB_URL='https://jgiumyxssoypzrvblefc.supabase.co',SB_KEY='YOUR_SUPABASE_PUBLISHABLE_KEY';
  const st=document.createElement('style');st.textContent=`
.acbtn{display:flex;align-items:center;gap:8px;height:44px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:800 14px var(--font);padding:0 12px;cursor:pointer;white-space:nowrap}
.acbtn .av{width:26px;height:26px;border-radius:50%;background:var(--red);color:#fff;display:grid;place-items:center;font-size:13px;font-weight:900}
.acbtn .ic{font-size:17px}
@media (max-width:860px){.acbtn .l{display:none}.acbtn{padding:0 9px}}
@media (max-width:420px){.nav-right{gap:4px!important}.nav-right .icon-btn,.nav-right .speed-btn,.nav-right .savedbtn,.acbtn{height:36px!important;min-width:36px;padding:0 6px!important;border-radius:12px}.nav-right .icon-btn{width:36px!important;font-size:16px}.acbtn .ic{font-size:15px}.logo{font-size:19px!important;gap:6px!important}.logo svg{width:30px!important;height:30px!important}}
.am{position:fixed;inset:0;z-index:80;background:rgba(27,42,65,.45);display:grid;place-items:center;padding:16px}
.am[hidden]{display:none}
.am-box{width:min(420px,100%);background:var(--card);color:var(--ink);border-radius:22px;border:2px solid var(--line);box-shadow:0 18px 50px rgba(0,0,0,.25);padding:20px;position:relative}
.am-box h2{margin:0 0 6px;font-size:22px;font-weight:900;padding-right:40px}
.am-box p{margin:0 0 12px;color:var(--ink-2);font-weight:700;line-height:1.5}
.am-box label{display:block;font-weight:800;font-size:14px;margin:0 0 4px}
.am-box input{width:100%;border:2px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);font:700 15px var(--font);padding:12px;margin-bottom:12px}
.am-box input:focus{outline:none;border-color:var(--blue)}
.am-box .btn{width:100%}
.am-x{position:absolute;right:14px;top:14px;width:38px;height:38px;border-radius:12px;border:0;background:var(--bg);color:var(--ink);font-size:18px;cursor:pointer}
.am-msg{font-weight:800;margin-top:10px;min-height:20px}.am-msg.ok{color:var(--green-d)}.am-msg.bad{color:var(--red)}
.am-ok{background:#DFF5E9;color:#1E6B45;border-radius:14px;padding:10px 12px;font-weight:800;margin-bottom:14px}
.am-row{display:flex;gap:8px;flex-wrap:wrap}.am-row .btn{flex:1 1 140px;width:auto}
.am-del{margin-top:14px;border-top:2px solid var(--line);padding-top:12px}
.am-link{border:0;background:none;color:var(--ink-2);font:800 13px var(--font);text-decoration:underline;cursor:pointer;padding:0}
.am-small{font-size:12.5px;color:var(--ink-2);font-weight:700;margin-top:10px}
.acnudge{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#FFF3D1;color:#5A4300;border:2px solid #F6E2A6;border-radius:16px;padding:12px 14px;margin:0 0 14px;font-weight:800}
.acnudge .btn{min-height:40px;padding:8px 16px;font-size:14px;margin-left:auto}
.acnudge.on{background:#DFF5E9;color:#1E6B45;border-color:#BDE8CF}`;document.head.appendChild(st);

  let sb=null,user=null,pushT=null,ready=false,sending=false;
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const firstName=()=>{const m=(user&&user.user_metadata)||{};return m.first_name||m.given_name||(m.full_name||'').split(' ')[0]||'';};

  /* header button and the sign-in panel */
  const right=document.querySelector('header .nav-right');
  const btn=document.createElement('button');btn.className='acbtn';btn.id='acBtn';btn.type='button';
  right.insertBefore(btn,right.querySelector('a[href="#passport"]'));
  const am=document.createElement('div');am.className='am';am.hidden=true;am.innerHTML='<div class="am-box" role="dialog" aria-modal="true" aria-labelledby="amTitle"><button class="am-x" type="button" aria-label="Close">✕</button><div id="amBody"></div></div>';
  document.body.appendChild(am);
  const close=()=>{am.hidden=true;btn.focus();};
  am.addEventListener('click',e=>{if(e.target===am||e.target.closest('.am-x'))close();});
  am.addEventListener('keydown',e=>{if(e.key==='Escape')close();});

  const paintBtn=()=>{if(user){const n=firstName()||'You';btn.innerHTML=`<span class="av">${esc(n[0].toUpperCase())}</span><span class="l">${esc(n)}</span>`;btn.setAttribute('aria-label','Your account');btn.title='Your account';}
    else{btn.innerHTML='<span class="ic">👤</span><span class="l">Sign in</span>';btn.setAttribute('aria-label','Sign in to save your progress');btn.title='Sign in to save your progress';}
    paintNudge();window.cantownUser=user?{id:user.id,firstName:firstName()}:null;window.dispatchEvent(new CustomEvent('cantown-auth'));};
  const signInForm=()=>`<h2 id="amTitle">Save your progress</h2><p>Keep your stamps, streak and saved words on every device. It's free, and there's no password: we email you a sign-in link.</p>
    <form id="amForm"><label for="amName">First name</label><input id="amName" maxlength="40" autocomplete="given-name" placeholder="e.g. Mehak">
    <label for="amMail">Email</label><input id="amMail" type="email" required maxlength="200" autocomplete="email" placeholder="you@example.com">
    <button class="btn btn-red" type="submit" id="amSend">Email me a sign-in link</button><div class="am-msg" id="amMsg" role="status"></div></form>
    <div class="am-small">Open the link on this device. Your progress here is kept and added to your account. <a href="#privacy" class="am-link" data-amclose>How we use your data</a></div>`;
  const accountView=()=>`<h2 id="amTitle">Hi ${esc(firstName()||'there')}!</h2><div class="am-ok">✓ Your progress is saved to your account.</div>
    <p>Signed in as ${esc(user.email||'')}. Sign in with the same email on another device to carry on there.</p>
    <div class="am-row"><button class="btn btn-ghost" type="button" id="amOut">Sign out</button></div>
    <div class="am-del" id="amDel"><button class="am-link" type="button" id="amDelAsk">Delete my account</button></div><div class="am-msg" id="amMsg" role="status"></div>`;
  const open=()=>{const b=$('amBody');b.innerHTML=user?accountView():signInForm();am.hidden=false;setTimeout(()=>{const f=b.querySelector('input,button.btn');if(f)f.focus();},30);
    if(!sb&&!user){const m=$('amMsg');if(m){m.className='am-msg';m.textContent=ready?'':'Connecting…';}}};
  btn.addEventListener('click',open);window.cantownOpenAccount=open;
  document.addEventListener('click',e=>{if(e.target.closest('[data-acopen]')){e.preventDefault();open();}if(e.target.closest('[data-amclose]'))am.hidden=true;});

  am.addEventListener('submit',async e=>{e.preventDefault();if(sending)return;const m=$('amMsg'),mail=$('amMail').value.trim(),name=$('amName').value.trim();
    if(!sb){m.className='am-msg bad';m.textContent='Sign-in is not available right now. Please try again later.';return;}
    sending=true;$('amSend').disabled=true;m.className='am-msg';m.textContent='Sending…';
    const {error}=await sb.auth.signInWithOtp({email:mail,options:{emailRedirectTo:location.origin+location.pathname,data:name?{first_name:name}:{}}});
    sending=false;$('amSend').disabled=false;
    if(error){m.className='am-msg bad';m.textContent=/rate|many|seconds/i.test(error.message)?'Too many emails just now. Please wait a minute and try again.':'Sorry, that didn\'t work: '+error.message;return;}
    m.className='am-msg ok';m.textContent=`Check your inbox at ${mail} and tap the link. It may take a minute (check spam too).`;});
  am.addEventListener('click',async e=>{
    if(e.target.id==='amOut'){await sb.auth.signOut();close();}
    if(e.target.id==='amDelAsk'){$('amDel').innerHTML='<p style="margin-bottom:8px">This deletes your account and the progress saved in it. Progress on this device stays. Are you sure?</p><div class="am-row"><button class="btn btn-ghost" type="button" id="amDelNo">Keep my account</button><button class="btn btn-red" type="button" id="amDelYes">Delete it</button></div>';}
    if(e.target.id==='amDelNo'){$('amDel').innerHTML='<button class="am-link" type="button" id="amDelAsk">Delete my account</button>';}
    if(e.target.id==='amDelYes'){const m=$('amMsg');const {error}=await sb.rpc('delete_my_account');if(error){m.className='am-msg bad';m.textContent='Sorry, that didn\'t work. Please use "Write to us" on the About page.';return;}await sb.auth.signOut();$('amBody').innerHTML='<h2 id="amTitle">Account deleted</h2><p>Your account and its saved progress have been removed.</p>';}});

  /* a gentle nudge on the Passport page */
  const nudge=document.createElement('div');nudge.className='acnudge';
  const pv=document.querySelector('#v-passport .crumb');if(pv)pv.after(nudge);
  const paintNudge=()=>{nudge.classList.toggle('on',!!user);
    nudge.innerHTML=user?`<span>✓ Your passport is saved to your account${firstName()?', '+esc(firstName()):''}.</span>`:'<span>💾 Your passport lives on this device only. Sign in free to keep it on every device.</span><button class="btn btn-red" type="button" data-acopen>Save my progress</button>';};

  /* progress <-> database */
  const P_SCENES=[['land','step_land'],['cct','step'],['bus','step_bus']];
  const iso=d=>{const [y,m,dd]=String(d).split('-').map(Number);return `${y}-${String(m).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;};
  const local=d=>{const [y,m,dd]=String(d).slice(0,10).split('-').map(Number);return `${y}-${m}-${dd}`;};
  const addDays=(d,n)=>{const [y,m,dd]=iso(d).split('-').map(Number);const t=new Date(Date.UTC(y,m-1,dd+n));return t.toISOString().slice(0,10);};
  const lowerIsBetter=g=>g==='memory';

  const pull=async uid=>{const q=t=>sb.from(t).select('*').eq('user_id',uid);
    const [sc,un,hw,sw,da,gs]=await Promise.all([q('scene_progress'),q('unit_progress'),q('heard_words'),q('saved_words').order('saved_at'),q('daily_activity'),q('game_scores')]);
    for(const r of [sc,un,hw,sw,da,gs])if(r.error)throw r.error;
    const p={};
    sc.data.forEach(r=>{if(r.scene==='boss'){if(r.completed_at)p.boss=1;return;}const s=P_SCENES.find(x=>x[0]===r.scene);if(!s)return;if(r.completed_at)p[s[0]]=1;else if(r.step)p[s[1]]=r.step;});
    p.basics=un.data.filter(r=>r.kind==='basics').map(r=>r.unit_id);p.packs=un.data.filter(r=>r.kind==='pack').map(r=>r.unit_id);
    p.heard=hw.data.map(r=>r.word);p.fav=sw.data.map(r=>[r.word,r.jyutping||'',r.english||'']);
    const days=da.data.filter(r=>r.daily_done).map(r=>r.day).sort();
    if(days.length){const last=days.at(-1),set=new Set(days);let n=0;while(set.has(addDays(last,-n)))n++;p.dailyDate=local(last);p.streak=n;}
    p.missions=[...new Set(da.data.flatMap(r=>r.missions||[]))];
    p.best={};gs.data.forEach(r=>{p.best[r.game]=r.best_score;});
    return p;};

  const merge=(a,b)=>{const p={...b,...a},u=(x,y)=>[...new Set([...(x||[]),...(y||[])])];
    P_SCENES.forEach(([k,sk])=>{if(a[k]||b[k]){p[k]=1;delete p[sk];}else{const s=Math.max(a[sk]||0,b[sk]||0);if(s)p[sk]=s;else delete p[sk];}});
    if(a.boss||b.boss)p.boss=1;
    ['basics','packs','heard','missions'].forEach(k=>{p[k]=u(a[k],b[k]);});
    const fav=[...(a.fav||[])];(b.fav||[]).forEach(w=>{if(!fav.some(x=>x[0]===w[0]))fav.push(w);});p.fav=fav;
    p.best={...(b.best||{})};Object.entries(a.best||{}).forEach(([g,v])=>{const o=p.best[g];p.best[g]=o===undefined?v:(lowerIsBetter(g)?Math.min(o,v):Math.max(o,v));});
    const da=a.dailyDate?iso(a.dailyDate):'',db=b.dailyDate?iso(b.dailyDate):'';
    if(da||db){if(da>db){p.dailyDate=a.dailyDate;p.streak=a.streak||1;}else if(db>da){p.dailyDate=b.dailyDate;p.streak=b.streak||1;}else{p.dailyDate=a.dailyDate;p.streak=Math.max(a.streak||1,b.streak||1);}}
    return p;};

  const push=async()=>{if(!sb||!user)return;const uid=user.id,p=prog(),now=new Date().toISOString(),jobs=[];
    const up=(t,rows,on,ign)=>{if(rows.length)jobs.push(sb.from(t).upsert(rows,{onConflict:on,ignoreDuplicates:!!ign}));};
    const scenes=[];P_SCENES.forEach(([k,sk])=>{if(p[k])scenes.push({user_id:uid,scene:k,step:3,completed_at:now,updated_at:now});else if(p[sk])scenes.push({user_id:uid,scene:k,step:p[sk],completed_at:null,updated_at:now});});
    if(p.boss)scenes.push({user_id:uid,scene:'boss',step:0,completed_at:now,updated_at:now});
    up('scene_progress',scenes,'user_id,scene');
    up('unit_progress',[...(p.basics||[]).map(id=>({user_id:uid,unit_id:id,kind:'basics'})),...(p.packs||[]).map(id=>({user_id:uid,unit_id:id,kind:'pack'}))],'user_id,unit_id',true);
    up('heard_words',(p.heard||[]).map(w=>({user_id:uid,word:w})),'user_id,word',true);
    const fav=p.fav||[];up('saved_words',fav.map(w=>({user_id:uid,word:w[0],jyutping:w[1]||null,english:w[2]||null})),'user_id,word',true);
    const del=sb.from('saved_words').delete().eq('user_id',uid);jobs.push(fav.length?del.not('word','in',`(${fav.map(w=>'"'+String(w[0]).replace(/["\\]/g,'\\$&')+'"').join(',')})`):del);
    const t=today(),days={};
    if(p.dailyDate){for(let i=0;i<(p.streak||1);i++){const d=addDays(p.dailyDate,-i);days[d]={user_id:uid,day:d,daily_done:true,missions:[]};}}
    const td=iso(t);days[td]=days[td]||{user_id:uid,day:td,daily_done:false,missions:[]};days[td].missions=p.missions||[];
    up('daily_activity',Object.values(days),'user_id,day');
    jobs.push(sb.from('daily_activity').update({missions:[]}).eq('user_id',uid).neq('day',td));
    up('game_scores',Object.entries(p.best||{}).map(([g,v])=>({user_id:uid,game:g,best_score:v,updated_at:now})),'user_id,game');
    const res=await Promise.all(jobs);const bad=res.find(r=>r&&r.error);if(bad)console.warn('Cantown sync',bad.error);};

  const schedule=()=>{if(!user)return;clearTimeout(pushT);pushT=setTimeout(push,1500);};
  const set0=store.set;store.set=function(k,v){set0.call(store,k,v);if(k==='cantown-progress')schedule();};
  let syncedFor=null;
  const sync=async()=>{if(!user||syncedFor===user.id)return;syncedFor=user.id;
    try{const merged=merge(prog(),await pull(user.id));set0.call(store,'cantown-progress',JSON.stringify(merged));await push();window.dispatchEvent(new HashChangeEvent('hashchange'));}
    catch(err){syncedFor=null;console.warn('Cantown sync',err);}};

  /* load Supabase */
  paintBtn();
  const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  s.onload=async()=>{try{sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{flowType:'pkce',persistSession:true,detectSessionInUrl:true}});
      sb.auth.onAuthStateChange((ev,session)=>{user=session?session.user:null;if(!user)syncedFor=null;paintBtn();
        if(user&&ev==='SIGNED_IN'&&/[?&]code=/.test(location.search))history.replaceState(null,'',location.pathname+location.hash);
        if(user)setTimeout(sync,0);});
      const {data}=await sb.auth.getSession();user=data.session?data.session.user:null;paintBtn();if(user)sync();}
    catch(err){console.warn('Cantown accounts',err);}ready=true;};
  s.onerror=()=>{ready=true;};
  document.head.appendChild(s);

  /* privacy page: what accounts store */
  const pr=document.querySelector('#v-privacy .prose');if(pr){const p=document.createElement('p');p.innerHTML='<b>Your account (optional):</b> if you sign in, Cantown stores your first name, your email and your learning progress (scenes, units, heard and saved words, daily practice and game scores) in a secure database run by Supabase, so you can carry on from any device. Each learner can see only their own data. You can delete your account and everything saved in it at any time from the account menu.';pr.insertBefore(p,pr.lastElementChild);}
})();
