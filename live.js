/* Live control. Reads the settings saved in the admin page (Supabase) and applies them to this page.
   - Cached for 1 minute, so a change reaches visitors within about a minute.
   - It is read once when a page opens. Nobody already on a page sees a change until they reload.
   - Holds only show/hide choices, colours and the extra CSS / JS / HTML the owner wrote. No secrets. */
(function(){
  var PAGE=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';if(PAGE==='')PAGE='index';
  var KEY='sk_live_v1',TTL=60000,done=false,res;
  window.SK_LIVE_READY=new Promise(function(r){res=r});
  function ours(list){return (list||[]).filter(function(x){return !x.page||x.page==='*'||x.page===PAGE})}
  function hexA(h,a){var m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return 'rgba(155,92,255,'+a+')';var n=parseInt(m[1],16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'}
  function css(d){
    var o='';
    ours(d.hide).forEach(function(h){if(h&&h.sel&&!h.show)o+=h.sel+'{display:none!important}\n'});
    var b=d.blobs;
    if(b&&b.list&&b.list.length&&document.querySelector('.bgfx')){
      o+='.bgfx .a{background:'+b.list.map(function(x){var s=+x.s||380;return 'radial-gradient('+s+'px '+Math.round(s*.86)+'px at '+(+x.x||50)+'% '+(+x.y||200)+'px,'+hexA(x.c,Math.max(0,Math.min(1,(+x.b||0)/100)))+',transparent 70%)'}).join(',')+'!important}\n.bgfx .b{background:none!important}\n';
    }
    var c=d.css||{};if(c.all)o+=c.all+'\n';if(c.pages&&c.pages[PAGE])o+=c.pages[PAGE]+'\n';
    return o;
  }
  function patch(d){
    ours(d.patch).forEach(function(p){
      if(!p||!p.sel)return;var els;try{els=document.querySelectorAll(p.sel)}catch(e){return}
      [].forEach.call(els,function(el){
        if(p.mode==='remove')el.remove();else if(p.mode==='text')el.textContent=p.value||'';else if(p.mode==='html')el.innerHTML=p.value||'';else if(p.mode==='before')el.insertAdjacentHTML('beforebegin',p.value||'');else if(p.mode==='after')el.insertAdjacentHTML('afterend',p.value||'');
      });
    });
  }
  function runjs(d){
    var j=d.js||{},code=(j.all||'')+'\n'+((j.pages&&j.pages[PAGE])||'');
    if(code.trim()){try{var s=document.createElement('script');s.textContent=code;document.body.appendChild(s)}catch(e){}}
  }
  /* a style file edited in the admin IDE replaces the original file, in the same place in the page */
  function files(d){Object.keys(d).forEach(function(k){if(k.indexOf('fc_')!==0)return;var o=d[k];if(!o||!o.n||!o.t||typeof o.t!=='string')return;try{var l=document.querySelector('link[rel=stylesheet][href^="'+o.n+'"]');if(!l)return;var s=document.createElement('style');s.setAttribute('data-file',o.n);s.textContent=o.t;l.parentNode.insertBefore(s,l);l.remove()}catch(e){}})}
  /* social links in the footer ("Find me"): set in the admin under Website control > Social links */
  var SOC={facebook:['Facebook page','M24 12.07C24 5.44 18.63.07 12 .07S0 5.44 0 12.07c0 5.99 4.39 10.95 10.13 11.85v-8.39H7.08v-3.46h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.95h-1.52c-1.49 0-1.96.93-1.96 1.87v2.25h3.33l-.53 3.46h-2.8v8.39C19.61 23.03 24 18.06 24 12.07z'],
    linkedin:['LinkedIn','M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zM5.2 9.5v9.3h3V9.5zM10.2 9.5v9.3h3.2v-4.5c0-1.2.2-2.3 1.7-2.3s1.5 1.3 1.5 2.4v4.4h3v-5c0-2.5-.6-4.5-3.6-4.5-1.5 0-2.5.7-2.9 1.5V9.5z'],
    x:['X','M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zM17.61 20.64h2.04L6.49 3.24H4.3z'],
    instagram:['Instagram',''],
    youtube:['YouTube','M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2C.5 9.1.5 12 .5 12s0 2.9.5 4.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-4.8.5-4.8s0-2.9-.5-4.8zM9.8 15.4V8.6l5.9 3.4z'],
    tiktok:['TikTok','M16.6 2h-3.2v13.1a2.9 2.9 0 1 1-2-2.8V9a6.1 6.1 0 1 0 5.2 6V8.4a7.4 7.4 0 0 0 4.2 1.3V6.5A4.3 4.3 0 0 1 16.6 2z'],
    whatsapp:['WhatsApp','M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 13.9c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.2 1.5z'],
    github:['GitHub','M12 .3c-6.63 0-12 5.37-12 12 0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58 0-.29-.01-1.04-.02-2.04-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.3 3.5 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.25 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58C20.57 22.09 24 17.59 24 12.3c0-6.63-5.37-12-12-12'],
    telegram:['Telegram','M11.94 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.96 7.22c.1 0 .32.02.47.14a.5.5 0 0 1 .17.33c.02.09.04.3.02.47-.18 1.9-.96 6.5-1.36 8.63-.17.9-.5 1.2-.82 1.23-.7.06-1.22-.46-1.9-.9-1.06-.7-1.65-1.13-2.68-1.8-1.18-.78-.42-1.21.26-1.91.18-.18 3.25-2.98 3.31-3.23.01-.03.01-.15-.06-.21s-.17-.04-.25-.02c-.1.02-1.79 1.14-5.06 3.35-.48.33-.91.49-1.3.48-.43-.01-1.25-.24-1.87-.44-.75-.25-1.35-.37-1.3-.79.03-.22.33-.44.9-.66 3.5-1.52 5.83-2.53 7-3.01 3.33-1.39 4.02-1.63 4.48-1.64z']};
  function social(d){
    var S=d&&d.social;if(!S||typeof S!=='object')return;
    [].forEach.call(document.querySelectorAll('.follow'),function(box){
      Object.keys(SOC).forEach(function(k){
        if(!(k in S))return;var v=String(S[k]||'').trim(),lab=SOC[k][0],a=box.querySelector('a[aria-label^="'+lab+'"]');
        if(v&&!/^https?:\/\//i.test(v))v='https://'+v;
        if(!v){if(a)a.style.display='none';return}
        if(/^javascript:/i.test(v))return;
        if(!a){a=document.createElement('a');a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',lab);a.title=lab;a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="'+SOC[k][1]+'"/></svg>';box.appendChild(a)}
        a.href=v;a.style.display='';
      });
    });
  }
  function apply(d){
    if(done||!d)return;done=true;window.SK_LIVE=d;files(d);
    var st=document.getElementById('sk-live')||document.createElement('style');st.id='sk-live';st.textContent=css(d);document.head.appendChild(st);
    var go=function(){patch(d);social(d);window.SK_BARS=d.bars;try{window.dispatchEvent(new Event('sk-bars'))}catch(e){}runjs(d);setTimeout(function(){patch(d)},1200)};
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
    res(d);
  }
  var cached=null;try{cached=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  var fresh=cached&&cached.t&&Date.now()-cached.t<TTL;
  if(fresh){apply(cached.d);return}
  var C=window.SK_CFG;
  if(!C||!C.url||!C.anon){if(cached)apply(cached.d);else res(null);return}
  /* until the new copy arrives, an older copy (if any) is used so the page does not jump */
  var timer=setTimeout(function(){if(cached)apply(cached.d);else res(null)},1500);
  fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/site_live_get',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+C.anon,'Content-Type':'application/json'},body:'{}'})
    .then(function(r){return r.ok?r.json():null})
    .then(function(d){clearTimeout(timer);if(d&&typeof d==='object'){try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),d:d}))}catch(e){}if(done){/* an older copy (or none) was already used: tell the parts that draw lists so they redraw with the new copy */try{window.SK_LIVE=d;window.dispatchEvent(new CustomEvent('sk-live-late',{detail:d}))}catch(x){}}else apply(d)}else if(!done){if(cached)apply(cached.d);else res(null)}})
    .catch(function(){clearTimeout(timer);if(!done){if(cached)apply(cached.d);else res(null)}});
})();
