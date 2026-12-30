/* ---------- Reminders: an 8pm nudge from Bo Lo, sent by OneSignal (web push) ---------- */
(()=>{const APP_ID='__ONESIGNAL_APP_ID__';
  const st=document.createElement('style');st.textContent=`
.nt-card{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:var(--card);border:2px solid var(--line);border-radius:20px;padding:14px 16px;margin:0 0 16px;font-weight:700}
.nt-card .ic{font-size:30px;flex:none}
.nt-card .tx{flex:1 1 220px;min-width:0}.nt-card b{display:block;font-size:17px;font-weight:900;color:var(--ink)}.nt-card span{color:var(--ink-2);font-size:14px}
.nt-card .acts{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.nt-card .btn{min-height:42px;padding:8px 16px;font-size:14px}
.nt-on{color:#1E6B45;font-weight:900}
.nt-x{border:0;background:none;color:var(--ink-2);font:800 13px var(--font);text-decoration:underline;cursor:pointer;padding:4px}
@media (max-width:600px){.nt-card .acts{flex-basis:100%}}`;document.head.appendChild(st);
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const pushable='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  let OS=null,busy=false;
  const card=document.createElement('div');card.className='nt-card';card.setAttribute('role','region');card.setAttribute('aria-label','Daily reminders');
  const anchor=document.querySelector('#v-challenges .sec-head');if(anchor)anchor.after(card);
  const set=(txt,acts)=>{card.innerHTML=`<span class="ic">🔔</span><div class="tx"><b>Daily reminder at 8pm</b><span>${txt}</span></div><div class="acts">${acts||''}</div>`;};
  const paint=()=>{const u=window.cantownUser;
    if(ios&&!standalone){set('On iPhone, reminders work in the Cantown app. Add Cantown to your home screen first (Share, then Add to Home Screen), open it from the icon, then turn reminders on here.');return;}
    if(!pushable){set('Your browser does not support reminders. Try Chrome, Edge, Firefox or Safari.');return;}
    if(!u){set('Bo Lo nudges you each evening to keep your streak going. Sign in to turn it on.','<button class="btn btn-red" type="button" id="ntSign">Sign in to turn on</button>');return;}
    if(Notification.permission==='denied'){set('Notifications are blocked for Cantown. Allow them in your browser or phone settings, then come back here.');return;}
    if(!OS){set('Getting reminders ready…');return;}
    if(OS.User.PushSubscription.optedIn){set('<span class="nt-on">✓ Reminders are on.</span> Bo Lo will nudge you at 8pm Hong Kong time.','<button class="nt-x" type="button" id="ntOff">Turn off</button>');return;}
    set('Bo Lo nudges you each evening to keep your streak going. At most one a day, and you can turn it off at any time.','<button class="btn btn-red" type="button" id="ntOn">Turn on reminders</button>');};
  card.addEventListener('click',async e=>{if(busy)return;
    if(e.target.id==='ntSign'&&window.cantownOpenAccount)window.cantownOpenAccount();
    if(e.target.id==='ntOn'&&OS){busy=true;try{await OS.Notifications.requestPermission();if(Notification.permission==='granted')await OS.User.PushSubscription.optIn();}catch(err){console.warn('Cantown reminders',err);}busy=false;paint();}
    if(e.target.id==='ntOff'&&OS){busy=true;try{await OS.User.PushSubscription.optOut();}catch(err){}busy=false;paint();}});
  const link=()=>{if(!OS)return;const u=window.cantownUser;
    try{if(u){OS.login(u.id);OS.User.addTags({first_name:u.firstName||'',reminder_time:'20:00'});}else OS.logout();}catch(err){console.warn('Cantown reminders',err);}paint();};
  addEventListener('cantown-auth',link);
  addEventListener('hashchange',()=>{if(location.hash==='#challenges')paint();});
  paint();
  if(!pushable||(ios&&!standalone)||APP_ID.startsWith('__'))return;
  window.OneSignalDeferred=window.OneSignalDeferred||[];
  window.OneSignalDeferred.push(async os=>{try{await os.init({appId:APP_ID,serviceWorkerPath:'sw.js',serviceWorkerParam:{scope:'/'},notifyButton:{enable:false},autoResubscribe:true});OS=os;
      os.User.PushSubscription.addEventListener('change',paint);link();}catch(err){console.warn('Cantown reminders',err);paint();}});
  const s=document.createElement('script');s.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';s.defer=true;document.head.appendChild(s);
})();
