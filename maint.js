/* Full shutdown page. The owner turns it on in the admin page (Live control > Shutdown).
   While it is on, every page of the website shows only this maintenance page. It comes back by itself when the end time passes. */
(function(){
  var pv=/[#&]maint-preview=([^&]+)/.exec(location.hash),preview=null;
  if(pv){try{preview=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(pv[1])))))}catch(e){}}
  if(window.top!==window&&!preview)return;              /* not inside the admin preview frame */
  function active(s){var n=Date.now();return !!(s&&s.on&&(!s.start||n>=s.start)&&(!s.end||n<s.end))}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function fmt(ms,full){try{return new Intl.DateTimeFormat(undefined,full?{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}:{hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(new Date(ms))}catch(e){return new Date(ms).toLocaleString()}}
  function hrs(a,b){var h=(b-a)/36e5;if(h>=48)return Math.round(h/24)+' days';var r=Math.round(h*10)/10;return r+(r===1?' hour':' hours')}
  function paras(box,text){String(text||'').split(/\n\s*\n/).forEach(function(p){p=p.trim();if(!p)return;var d=el('p');p.split('\n').forEach(function(l,i){if(i)d.appendChild(document.createElement('br'));d.appendChild(document.createTextNode(l))});box.appendChild(d)})}

  function list(box,text,style){
    var cur=null,curT=null;
    String(text||'').split('\n').forEach(function(l){l=l.trim();
      if(!l){cur=null;return}
      if(/:$/.test(l)){box.appendChild(el('h3',null,l.replace(/:$/,'')));cur=null;return}
      if(style==='plain'){var p=el('p',null,l);box.appendChild(p);return}
      var t=style==='dot'?'ul':'ol';if(!cur){cur=el(t);box.appendChild(cur)}cur.appendChild(el('li',null,l.replace(/^(\d+[.)]|[-*•])\s+/,'')))});
  }
  var CSS='.sk-mt{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483646;overflow:auto;-webkit-overflow-scrolling:touch;background:#fff;color:#000;font:16px/1.6 "Inter",system-ui,-apple-system,"Segoe UI",sans-serif;display:flex;justify-content:center;padding:max(24px,env(safe-area-inset-top)) 16px 40px}'+
  '.sk-mt *{box-sizing:border-box}.sk-mt-bg{display:none}'+
  '.sk-mt-bg i{position:absolute;border-radius:50%;filter:blur(70px);opacity:.55;animation:skmtf 18s ease-in-out infinite alternate}'+
  '.sk-mt-bg i:nth-child(1){width:46vmax;height:46vmax;left:-12vmax;top:-14vmax;background:#9fe9e0}.sk-mt-bg i:nth-child(2){width:40vmax;height:40vmax;right:-10vmax;top:8vh;background:#c9b6ff;animation-delay:-6s}.sk-mt-bg i:nth-child(3){width:38vmax;height:38vmax;left:20vw;bottom:-18vmax;background:#ffc2e4;animation-delay:-11s}'+
  '@keyframes skmtf{from{transform:translate(0,0) scale(1)}to{transform:translate(4vmax,3vmax) scale(1.12)}}'+
  '.sk-mt-card{position:relative;width:min(760px,100%);margin:auto;background:#fff;border:1px solid #e5e5e5;border-radius:32px;padding:clamp(26px,5vw,52px);box-shadow:0 30px 80px rgba(60,70,160,.18);animation:skmtu .8s cubic-bezier(.22,1,.36,1) both}'+
  '@keyframes skmtu{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}'+
  '.sk-mt-ic{width:84px;height:84px;margin:0 auto 18px;border-radius:26px;display:grid;place-items:center;color:#fff;background:#000;box-shadow:none}'+
  '.sk-mt-ic svg{width:50px;height:38px;animation:skmtp 3.2s ease-in-out infinite}@keyframes skmtp{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}'+
  '.sk-mt-k{text-align:center;font:700 12px/1 "Plus Jakarta Sans","Inter",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#000;margin:0 0 12px}'+
  '.sk-mt h1{color:#000;margin:0 0 6px;text-align:center;font:800 clamp(1.7rem,5vw,2.5rem)/1.15 "Plus Jakarta Sans","Inter",sans-serif;letter-spacing:-.02em}'+
  '.sk-mt-when{margin:16px auto 0;text-align:center;font-weight:600;color:#222}.sk-mt-when b{color:#000}'+
  '.sk-mt-pill{display:inline-block;margin-top:8px;padding:5px 14px;border-radius:999px;background:#f1f1f1;color:#000;font-size:.85rem;font-weight:700}'+
  '.sk-mt-cd{display:flex;justify-content:center;gap:10px;margin:24px 0 8px}.sk-mt-cd div{min-width:78px;padding:12px 8px;border-radius:18px;background:#fff;box-shadow:0 6px 20px rgba(60,70,160,.1);text-align:center}'+
  '.sk-mt-cd b{display:block;font:800 1.7rem/1.1 "Plus Jakarta Sans","Inter",sans-serif;font-variant-numeric:tabular-nums}.sk-mt-cd small{font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;color:#555}'+
  '.sk-mt-back{text-align:center;font-size:.85rem;color:#555;margin:0 0 6px}'+
  '.sk-mt-sec{margin-top:26px;padding:20px 22px;border-radius:20px;background:rgba(255,255,255,.75);border:1px solid #e6eafc}'+
  '.sk-mt-sec h2{margin:0 0 8px;font:800 .8rem/1 "Plus Jakarta Sans","Inter",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#000}'+
  '.sk-mt-sec p{margin:0 0 .85em;color:#222}.sk-mt-sec p:last-child{margin-bottom:0}'+
  '.sk-mt-ft{margin-top:26px;text-align:center;font-size:.9rem;color:#555}.sk-mt-ft b{color:#000}'+
  '.sk-mt-sec h3{margin:1em 0 .3em;font:800 1rem/1.3 "Plus Jakarta Sans","Inter",sans-serif;color:#000}.sk-mt-sec h3:first-child{margin-top:0}.sk-mt-sec ol,.sk-mt-sec ul{margin:0 0 .85em;padding-left:1.4em;color:#222}.sk-mt-sec li{margin:.2em 0}'+
  '.sk-mt-bt{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:20px}.sk-mt-bt .sk-mt-login{margin:0}.sk-mt-sup{background:#fff!important;color:#000!important;border:1.5px solid #000!important;text-decoration:none;display:inline-block!important}.sk-mt-a{color:inherit;font-weight:700;text-decoration:underline}'+
  '.sk-mt-login{display:block;margin:20px auto 0;padding:.75rem 2.2rem;border:0;border-radius:999px;background:#000;color:#fff;font:700 .95rem "Inter",system-ui,sans-serif;cursor:pointer}'+
  '@media(max-width:480px){.sk-mt-cd{gap:6px}.sk-mt-cd div{min-width:0;flex:1}.sk-mt-sec{padding:16px}}'+
  '@media(prefers-reduced-motion:reduce){.sk-mt-bg i,.sk-mt-ic svg,.sk-mt-card{animation:none}}'+
  'html.sk-down,html.sk-down body{overflow:hidden!important}html.sk-down body{visibility:hidden!important}';

  function show(s){
    if(document.getElementById('sk-mt'))return;
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    var o=el('div','sk-mt');o.id='sk-mt';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Website maintenance');
    var bg=el('div','sk-mt-bg');bg.appendChild(el('i'));bg.appendChild(el('i'));bg.appendChild(el('i'));o.appendChild(bg);
    var c=el('main','sk-mt-card');
    var ic=el('div','sk-mt-ic');ic.innerHTML='<svg viewBox="1.1 1.5 131.8 97.0" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><polyline points="60.4,8 24.4,8 16.6,47 52.6,47 43.6,92 7.6,92"/><polyline points="84.4,8 67.6,92"/><polyline points="126.4,8 87.8,41"/><polyline points="76.8,51 107.6,92"/></svg>';c.appendChild(ic);
    c.appendChild(el('p','sk-mt-k','Scheduled maintenance'));
    c.appendChild(el('h1',null,s.title||'We are improving SkillsKnowledge'));
    var start=s.start||Date.now(),end=s.end||0,w=el('div','sk-mt-when');
    if(end){
      w.appendChild(document.createTextNode('Maintenance from '));w.appendChild(el('b',null,fmt(start,true)));w.appendChild(document.createTextNode(' to '));w.appendChild(el('b',null,(new Date(end).toDateString()===new Date(start).toDateString()?'':new Date(end).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})+', ')+fmt(end)));
      w.appendChild(document.createElement('br'));w.appendChild(el('span','sk-mt-pill',hrs(start,end)));
    }else{w.appendChild(document.createTextNode('The website is closed for maintenance. '));w.appendChild(el('b',null,'It will open again as soon as the work is finished.'))}
    c.appendChild(w);
    var tick=null;
    if(end){
      var cd=el('div','sk-mt-cd'),bx={};[['d','days'],['h','hours'],['m','minutes'],['s','seconds']].forEach(function(p){var b=el('div');bx[p[0]]=el('b',null,'00');b.appendChild(bx[p[0]]);b.appendChild(el('small',null,p[1]));cd.appendChild(b)});
      c.appendChild(cd);c.appendChild(el('p','sk-mt-back','until we are back'));
      var two=function(n){return n<10?'0'+n:''+n};
      tick=function(){var left=Math.max(0,end-Date.now());if(left<=0&&!preview){check();return}
        var t=Math.floor(left/1000);bx.d.textContent=two(Math.floor(t/86400));bx.h.textContent=two(Math.floor(t%86400/3600));bx.m.textContent=two(Math.floor(t%3600/60));bx.s.textContent=two(t%60)};
      tick();var iv=setInterval(function(){tick();if(end-Date.now()<=0)clearInterval(iv)},1000);
    }
    if(s.reason&&s.reason.trim()){var r=el('section','sk-mt-sec');r.appendChild(el('h2',null,'Why we are doing this'));paras(r,s.reason);c.appendChild(r)}
    if(s.desc&&s.desc.trim()){var d=el('section','sk-mt-sec');d.appendChild(el('h2',null,'What is happening'));list(d,s.desc,s.descStyle||'num');c.appendChild(d)}
    var f=el('div','sk-mt-ft');f.appendChild(el('b',null,'Thank you for your patience.'));f.appendChild(document.createElement('br'));var ct=s.contact&&s.contact.trim()?s.contact.trim():'Your account, points and orders are safe. Nothing is lost.';
    ct.split(/\{here\/link\}|\{here\}|\{link\}/).forEach(function(part,i){if(i){var a=el('a','sk-mt-a','contact support');a.href='support.html';f.appendChild(a)}f.appendChild(document.createTextNode(part))});
    c.appendChild(f);
    var bx2=el('div','sk-mt-bt');var lb=el('button','sk-mt-login','Log in');lb.type='button';lb.setAttribute('data-maint-login','');lb.onclick=function(){location.href='login.html'};bx2.appendChild(lb);var sb=el('a','sk-mt-login sk-mt-sup','Contact support');sb.href='support.html';bx2.appendChild(sb);c.appendChild(bx2);o.appendChild(c);
    document.documentElement.classList.add('sk-down');document.documentElement.appendChild(o);
    try{[].forEach.call(document.body.children,function(n){n.setAttribute('inert','');n.setAttribute('aria-hidden','true')})}catch(e){}
    try{o.setAttribute('tabindex','-1');o.focus({preventScroll:true})}catch(e){}
  }

  window.skShutdownActive=function(d){return active(d&&d.shutdown)};
  if(preview){var go=function(){show(Object.assign({},preview,{on:true,start:preview.start||Date.now()}))};if(document.body)go();else document.addEventListener('DOMContentLoaded',go);return}
  /* remove the maintenance page again (shutdown ended or was turned off) */
  function hide(){
    var o=document.getElementById('sk-mt');if(!o)return;o.remove();shown=null;
    document.documentElement.classList.remove('sk-down');
    try{[].forEach.call(document.body.children,function(n){n.removeAttribute('inert');n.removeAttribute('aria-hidden')})}catch(e){}
  }
  var shown=null;
  function apply(s){
    try{if(s!==undefined)localStorage.setItem('sk_sd',JSON.stringify(s||null))}catch(e){}
    var on=active(s)&&!/\/(login|support|appeal|newpass|terms|connect-soon)(\.html)?\/?$/.test(location.pathname),sig=on?JSON.stringify([s.start,s.end,s.title,s.reason,s.desc,s.contact,s.descStyle]):'';
    if(!on){if(shown!==null)hide();return}
    if(shown===sig)return;
    if(shown!==null)hide();           /* the owner changed the texts or the time: draw it again */
    shown=sig;show(s);
  }
  /* read the settings straight from the server (no 1 minute cache) so a shutdown starts and ends within seconds */
  function fresh(){
    var C=window.SK_CFG;if(!C||!C.url||!C.anon)return Promise.resolve(null);
    return fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/site_live_get',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+C.anon,'Content-Type':'application/json'},body:'{}',cache:'no-store'})
      .then(function(r){return r.ok?r.json():null}).then(function(j){return j&&(j.shutdown!==undefined?j:(j.value||j))}).catch(function(){return null});
  }
  var T=0,dl=null;
  function plan(s){
    clearTimeout(dl);if(!s||!s.on)return;var n=Date.now(),next=0;
    if(s.start&&n<s.start)next=s.start-n;else if(s.end&&n<s.end)next=s.end-n;
    if(next>0&&next<2147483000)dl=setTimeout(function(){apply(s);plan(s)},next+250);
  }
  function check(){fresh().then(function(d){if(d&&typeof d==='object'){var s=d.shutdown||null;apply(s);plan(s)}})}
  /* at once from the last known settings: no flash of the website on reload, back or forward */
  function early(){try{var c=JSON.parse(localStorage.getItem('sk_sd')||'null');if(c&&active(c)){if(shown===null){shown=JSON.stringify([c.start,c.end,c.title,c.reason,c.desc,c.contact,c.descStyle]);show(c)}}else if(shown!==null&&c)apply(c)}catch(e){}}
  early();
  window.addEventListener('pageshow',function(e){early();if(e.persisted)check()});
  var go0=function(){
    var L=window.SK_LIVE_READY;
    if(L&&L.then)L.then(function(d){if(d&&d.shutdown){apply(d.shutdown);plan(d.shutdown)}});
    check();
    T=setInterval(function(){if(!document.hidden)check()},15000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)check()});
  };
  if(document.body)go0();else document.addEventListener('DOMContentLoaded',go0);
})();
