/* ---------- Cantown as an app: register the service worker and offer "Add to Home Screen" ---------- */
(()=>{if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const hidden=()=>{try{return localStorage.getItem('cantown-pwa-hide')==='1';}catch(e){return false;}};
  if(standalone||hidden())return;
  const st=document.createElement('style');st.textContent=`
.pwa-card{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:var(--card);border:2px solid var(--line);border-radius:20px;padding:14px 16px;margin:16px 0 0;font-weight:700}
.pwa-card img{width:52px;height:52px;border-radius:14px;flex:none}
.pwa-card .tx{flex:1 1 220px;min-width:0}.pwa-card b{display:block;font-size:17px;font-weight:900;color:var(--ink)}.pwa-card span{color:var(--ink-2);font-size:14px}
.pwa-card .acts{display:flex;gap:8px;align-items:center}
.pwa-card .btn{min-height:42px;padding:8px 16px;font-size:14px}
.pwa-x{border:0;background:none;color:var(--ink-2);font:800 13px var(--font);text-decoration:underline;cursor:pointer;padding:4px}
.pwa-ios{flex-basis:100%;background:var(--bg);border-radius:14px;padding:10px 12px;font-size:14px;color:var(--ink);line-height:1.6}
.pwa-ios[hidden]{display:none}
@media (max-width:600px){.pwa-card .tx{flex:1 1 0}.pwa-card .acts{flex-basis:100%}.pwa-card img{width:44px;height:44px}}`;document.head.appendChild(st);
  const card=document.createElement('div');card.className='wrap';card.innerHTML=`<div class="pwa-card" role="region" aria-label="Get the Cantown app"><img src="icon-192.png" alt="">
    <div class="tx"><b>Get the Cantown app</b><span>Add Cantown to your home screen: one tap to open, works offline, free.</span></div>
    <div class="acts"><button class="btn btn-red" type="button" id="pwaGo">Add to home screen</button><button class="pwa-x" type="button" id="pwaNo">Not now</button></div>
    <div class="pwa-ios" id="pwaIos" hidden>On iPhone or iPad, in <b style="display:inline;font-size:inherit">Safari</b>: tap the <b style="display:inline;font-size:inherit">Share</b> button (the square with an arrow), scroll down, then tap <b style="display:inline;font-size:inherit">Add to Home Screen</b>.</div></div>`;
  const hero=document.querySelector('#v-home .hero2');let prompt=null;
  const show=()=>{if(hero&&!card.isConnected)hero.after(card);};
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;show();});
  if(ios)show();
  addEventListener('appinstalled',()=>card.remove());
  card.addEventListener('click',async e=>{
    if(e.target.id==='pwaNo'){try{localStorage.setItem('cantown-pwa-hide','1');}catch(err){}card.remove();}
    if(e.target.id==='pwaGo'){if(prompt){prompt.prompt();const r=await prompt.userChoice;prompt=null;if(r.outcome==='accepted')card.remove();}else{$('pwaIos').hidden=false;}}});
})();
