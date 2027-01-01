/* Create Custom Order (CCO): a full-screen form view inside the skill page (no new page file).
   Colours are copied from the page it opens on, so it always matches that skill. Files go straight to Cloudflare R2. */
(function(){
  var SK={graphics:{n:'Graphic design',t:'Create Custom Order of Graphics Designing'},code:{n:'Coding',t:'Create a coding order'},video:{n:'Video editing',t:'Create a video editing order'},ads:{n:'Ads and promotion',t:'Create an ads order'}};
  var NOTE={video:'This is basic video editing (cuts, captions, music, simple effects). It is not high-level work.'};
  var MAXB=120*1024*1024,MAXW=5000;
  var I={
    logo:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 15.5l3.5-7 3.5 7M9.8 13h4.4"/>',
    poster:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
    thumb:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>',
    social:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6"/>',
    ad:'<path d="M4 10v4l3 .5L13 19V5L7 9.5z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>',
    web:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.1M10 6.5h.1"/>',
    app:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    video:'<rect x="3" y="5" width="13" height="14" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    reel:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 10v4l3.5-2z"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
    other:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'
  };
  function icoFor(c){var s=(c.id+' '+c.n).toLowerCase();
    if(/logo|brand|identity/.test(s))return'logo';if(/poster|flyer|banner/.test(s))return'poster';if(/thumb/.test(s))return'thumb';if(/social|post|insta|story|carousel/.test(s))return'social';
    if(/apk|app|mobile/.test(s))return'app';if(/web|site|landing|page/.test(s))return'web';if(/reel|short|tiktok/.test(s))return'reel';if(/video|youtube|promo|edit/.test(s))return'video';
    if(/search/.test(s))return'search';if(/ad|creative|campaign/.test(s))return'ad';return'other'}
  function svg(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(I[k]||I.other)+'</svg>'}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function rng(c){return (+c.pmin>0&&+c.pmin<+c.p)?pkr(c.pmin)+' - '+pkr(c.p):pkr(c.p)}
  function pkr(n){n=Math.round(+n||0);return window.SKM&&SKM.fmt?SKM.fmt(n):'PKR '+n.toLocaleString('en-US')}
  function mb(b){return b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB'}
  function token(){if(window.SKTok)return window.SKTok();try{var s=JSON.parse(localStorage.getItem('sk_sess')||'null');return s&&s.access||''}catch(e){return ''}}
  function words(t){t=t.trim();return t?t.split(/\s+/).length:0}
  var ov=null,st=null,cfg=null;

  function theme(el){
    var cs=getComputedStyle(document.body),bg=cs.backgroundColor,ink=cs.color,b=document.querySelector('.btn-solid'),bs=b?getComputedStyle(b):null;
    if(!bg||/rgba\(0, 0, 0, 0\)|transparent/.test(bg))bg=getComputedStyle(document.documentElement).backgroundColor;
    if(!bg||/rgba\(0, 0, 0, 0\)|transparent/.test(bg))bg='#fff';
    var m=bg.match(/\d+(\.\d+)?/g)||[255,255,255],lum=(.299*m[0]+.587*m[1]+.114*m[2])/255,dark=lum<.5;
    el.style.setProperty('--cc-bg',bg);el.style.setProperty('--cc-ink',ink);
    el.style.setProperty('--cc-btn',bs&&bs.backgroundImage&&bs.backgroundImage!=='none'?bs.backgroundImage:(bs?bs.backgroundColor:'#2f6bff'));
    el.style.setProperty('--cc-btnt',bs?bs.color:'#fff');
    el.style.setProperty('--cc-card',dark?'rgba(255,255,255,.06)':'rgba(15,23,42,.04)');
    el.style.setProperty('--cc-line',dark?'rgba(255,255,255,.18)':'rgba(15,23,42,.16)');
    el.style.setProperty('--cc-mut',dark?'rgba(255,255,255,.62)':'rgba(15,23,42,.6)');
    el.classList.toggle('dk',dark);
  }
  function brand(){var b=document.querySelector('.brand svg');return b?'<svg viewBox="'+b.getAttribute('viewBox')+'" aria-hidden="true">'+b.innerHTML+'</svg>':''}

  function dkey(){return st.edit?['ccoedit',String(st.edit)]:['cco',st.skill]}
  /* save at once, on every key press (text) and every file change (files); one place per skill, rewritten each time */
  function persist(){
    if(!st||!ov||!window.SKDraft)return;var t=ov.querySelector('#cco-title'),sh=ov.querySelector('#cco-short'),d=ov.querySelector('#cco-desc');if(!t)return;
    var k=dkey();SKDraft.save(k[0],k[1],{skill:st.skill,platform:st.platform,cat:st.cat,title:t.value,short:sh?sh.value:'',desc:d?d.value:''});
  }
  function persistFiles(){if(!st||!window.SKDraft)return;var k=dkey();SKDraft.putFiles(k[0],k[1],st.files.filter(function(f){return f.file}).map(function(f){return f.file}))}
  function restore(){
    if(!window.SKDraft||!ov)return;var k=dkey(),d=SKDraft.load(k[0],k[1]);if(!d)return;
    var t=ov.querySelector('#cco-title'),sh=ov.querySelector('#cco-short'),x=ov.querySelector('#cco-desc');
    if(t&&d.title)t.value=d.title;if(sh&&d.short)sh.value=d.short;if(x&&d.desc){x.value=d.desc;var n=words(d.desc),c=ov.querySelector('#cco-cnt');if(c)c.textContent=n+' / '+MAXW+' words'}
    SKDraft.getFiles(k[0],k[1]).then(function(a){if(!ov||!a.length)return;a.forEach(function(f){if(!st.files.some(function(g){return g.file&&g.name===f.name&&g.size===f.size}))st.files.push({name:f.name,size:f.size,file:f,pct:0})});files_()});
  }
  function open(skill){
    if(ov||!SK[skill])return;
    st={skill:skill,platform:'google',cat:'',files:[],busy:false};
    try{var dd=window.SKDraft&&SKDraft.load('cco',skill);if(dd){st.platform=dd.platform||'google';st.cat=dd.cat||''}}catch(e){}
    ov=document.createElement('div');ov.className='cco-pg';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Create custom order');
    theme(ov);document.body.appendChild(ov);document.body.classList.add('cco-lock');
    try{history.pushState({cco:1},'','#custom-order')}catch(e){}
    ov.innerHTML='<p class="cco-wait">Loading…</p>';
    var r=window.SK_LIVE_READY;(r&&r.then?r:Promise.resolve(null)).then(function(d){cfg=d&&d.cco||null;paint();restore()},function(){cfg=null;paint();restore()});
    document.addEventListener('keydown',key);
  }
  /* edit an order that is already placed (until the admin adds the step "Received") */
  function openEdit(orderId){
    if(ov)return;st={skill:'',edit:orderId,platform:'google',cat:'',files:[],busy:false};
    ov=document.createElement('div');ov.className='cco-pg';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Edit custom order');
    theme(ov);document.body.appendChild(ov);document.body.classList.add('cco-lock');
    try{history.pushState({cco:1},'','#custom-order')}catch(e){}
    ov.innerHTML='<p class="cco-wait">Loading…</p>';document.addEventListener('keydown',key);
    var r=window.SK_LIVE_READY;
    Promise.all([(r&&r.then?r:Promise.resolve(null)).catch(function(){return null}),rpc('cco_edit_state',{p_order:orderId})]).then(function(a){
      cfg=a[0]&&a[0].cco||null;var s=a[1];
      if(!s||!s.ok){ov.innerHTML=top()+'<main class="cco-main"><h1>Edit your order</h1><p class="cco-note">'+(s&&s.reason==='locked'?'This order is already received, so it can no longer be edited.':'This order could not be opened.')+'</p></main>';return}
      st.skill=s.skill;st.platform=s.platform||'google';st.cat=s.category;st.key=s.key;st.oldCat=s.category;
      var ds=String(s.description||''),ix=ds.indexOf('\n\n');st.short=ix>-1?ds.slice(0,ix):'';st.desc=ix>-1?ds.slice(ix+2):ds;st.title=s.title;
      st.files=(s.files||[]).map(function(f){return {name:f.name,size:+f.size||0,url:f.url,old:1,pct:100}});st.nOld=st.files.length;
      paint();var t=ov.querySelector('#cco-title');t.value=s.title;ov.querySelector('#cco-short').value=st.short;var x=ov.querySelector('#cco-desc');x.value=st.desc;ov.querySelector('#cco-cnt').textContent=words(st.desc)+' / '+MAXW+' words';
      restore();
    }).catch(function(e){ov.innerHTML=top()+'<main class="cco-main"><h1>Edit your order</h1><p class="cco-note">'+esc(e.message||'Could not open it.')+'</p></main>'});
  }
  function rpc(fn,body){var C=window.SK_CFG||{};return fetch(String(C.url||'').replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify(body||{})}).then(function(r){return r.json().catch(function(){return null}).then(function(j){if(!r.ok)throw new Error(String((j&&(j.message||j.error))||('Error '+r.status)).replace(/^LOCKED:\s*/,''));return j})})}
  function key(e){if(e.key==='Escape'&&!st.busy)close(true)}
  function close(back){
    if(!ov)return;document.removeEventListener('keydown',key);ov.remove();ov=null;document.body.classList.remove('cco-lock');
    if(back&&location.hash==='#custom-order'){try{history.back()}catch(e){}}
  }
  window.addEventListener('popstate',function(){if(ov&&location.hash!=='#custom-order')close(false)});

  function cats(){
    var s=cfg&&cfg.skills&&cfg.skills[st.skill];if(!s)return[];
    var a=st.skill==='ads'?s[st.platform]:s.cats;return(a||[]).filter(function(c){return c&&c.id&&+c.p>0})}
  function top(){return '<header class="cco-top"><button type="button" class="cco-back" data-a="back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Back</button><span class="cco-brand">'+brand()+'</span><span class="cco-sp"></span></header>'}
  function paint(){
    var S=SK[st.skill];
    if(!st.edit&&(!cfg||!cfg.skills||!cfg.skills[st.skill])){ov.innerHTML=top()+'<main class="cco-main"><h1>'+esc(S.t)+'</h1><p class="cco-note">Custom orders for this skill open very soon. Please check back later.</p></main>';return}
    var li=!!token();
    ov.innerHTML=top()+'<main class="cco-main"><h1>'+esc(st.edit?'Edit your custom order':S.t)+'</h1>'+(st.edit?'<p class="cco-note">You can change your order until we mark it as received. After that it is locked.</p>':'')+(NOTE[st.skill]?'<p class="cco-note">'+esc(NOTE[st.skill])+'</p>':'')+
      (li?'':'<p class="cco-warn">You need to <a href="login.html">log in</a> before you can send a custom order, so your Order Key stays with your account.</p>')+
      '<div class="cco-cols"><div class="cco-c1">'+
      (st.edit?'':st.skill==='ads'?'<section class="cco-box"><span class="cco-l">1. Platform</span><div class="cco-plats" role="radiogroup" aria-label="Platform"><button type="button" class="cco-pl" role="radio" data-a="plat" data-v="google" aria-selected="'+(st.platform==='google')+'"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.800 2.400 30.300 0 24 0 14.600 0 6.500 5.400 2.600 13.200l7.900 6.100C12.400 13.600 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M46.500 24.500c0-1.600-.1-3.100-.4-4.500H24v9h12.700c-.6 3-2.300 5.500-4.800 7.200l7.600 5.900c4.500-4.100 7-10.200 7-17.600z"/><path fill="#FBBC05" d="M10.500 28.700c-.5-1.400-.8-3-.8-4.700s.3-3.200.8-4.700l-7.900-6.100C.9 16.400 0 20.100 0 24s.9 7.600 2.600 10.800l7.900-6.100z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg><b>Google Ads</b><small>Search, YouTube and display</small></button><button type="button" class="cco-pl" role="radio" data-a="plat" data-v="meta" aria-selected="'+(st.platform==='meta')+'"><svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="cc-mg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0064E0"/><stop offset="1" stop-color="#0081FB"/></linearGradient></defs><path d="M24 24C28 16 31 12 35 12C40 12 43 17 43 24C43 31 40 36 35 36C31 36 28 32 24 24C20 16 17 12 13 12C8 12 5 17 5 24C5 31 8 36 13 36C17 36 20 32 24 24Z" fill="none" stroke="url(#cc-mg)" stroke-width="5" stroke-linejoin="round"/></svg><b>Meta Ads</b><small>Facebook and Instagram</small></button></div></section>':'')+
      (st.edit?'<section class="cco-box"><span class="cco-l">What you need</span><div class="cco-cats" id="cco-cats"></div></section>':'<section class="cco-box"><span class="cco-l">'+(st.skill==='ads'?'2':'1')+'. What do you need? <small>(required)</small></span><div class="cco-cats" id="cco-cats"></div></section>')+
      '<section class="cco-box"><span class="cco-l">'+(st.skill==='ads'?'3':'2')+'. Attachments <small>(optional, any file type, up to 120 MB in total)</small></span><label class="cco-drop" id="cco-drop"><input type="file" id="cco-file" multiple hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg><b>Choose files</b><span>or drop them here</span></label><ul class="cco-files" id="cco-files"></ul><div class="cco-meter" id="cco-meter" hidden><i></i></div><p class="cco-cnt" id="cco-size"></p></section>'+
      '</div><div class="cco-c2">'+
      '<section class="cco-box"><label class="cco-l" for="cco-title">Title of your order <small>(required)</small></label><input id="cco-title" maxlength="120" autocomplete="off" placeholder="For example: Logo for my bakery"></section>'+
      '<section class="cco-box"><label class="cco-l" for="cco-short">Short detail <small>(required)</small></label><input id="cco-short" maxlength="200" autocomplete="off" placeholder="One line: what is it and who is it for?"></section>'+
      '<section class="cco-box"><label class="cco-l" for="cco-desc">Big detail <small>(required)</small></label><textarea id="cco-desc" rows="12" placeholder="Tell me everything: what it is for, style, colours, sizes, deadline, links, examples you like…"></textarea><p class="cco-cnt" id="cco-cnt">0 / '+MAXW+' words</p></section>'+
      '</div></div>'+
      '<p class="cco-err" id="cco-err" role="alert" hidden></p>'+
      '<div class="cco-foot"><div class="cco-price" id="cco-price"></div><button type="button" class="cco-go" data-a="go"'+(li?'':' disabled')+'>'+(st.edit?'Save changes':'Continue to checkout')+'</button></div></main>';
    cats_();files_();
  }
  function cats_(){
    var box=ov.querySelector('#cco-cats'),L=cats();
    if(st.edit){var cc0=L.filter(function(c){return c.id===st.cat})[0];box.innerHTML='<p class="cco-note"><b>'+esc(cc0?cc0.n:st.cat)+'</b><br>The kind of order cannot be changed here.</p>';ov.querySelector('#cco-price').innerHTML='';return}
    box.innerHTML=L.length?L.map(function(c){return '<button type="button" class="cco-cat'+(st.cat===c.id?' on':'')+'" data-a="cat" data-v="'+esc(c.id)+'" aria-pressed="'+(st.cat===c.id)+'">'+svg(icoFor(c))+'<b>'+esc(c.n)+'</b><i>'+esc(rng(c))+'</i></button>'}).join(''):'<p class="cco-note">No options are available here yet.</p>';
    var cc=L.filter(function(c){return c.id===st.cat})[0];ov.querySelector('#cco-price').innerHTML=cc?'Price range <b>'+esc(rng(cc))+'</b><small>You pay after I read your details; the price stays inside this range.</small>':'';
  }
  function files_(){
    var tot=st.files.reduce(function(a,f){return a+f.size},0);
    ov.querySelector('#cco-files').innerHTML=st.files.map(function(f,i){return '<li><span>'+esc(f.name)+'</span><em>'+mb(f.size)+'</em><div class="cco-bar"><i style="width:'+(f.pct||0)+'%"></i></div><button type="button" data-a="rm" data-v="'+i+'" aria-label="Remove '+esc(f.name)+'">&times;</button></li>'}).join('');
    ov.querySelector('#cco-size').textContent=st.files.length?'Total '+mb(tot)+' of 120 MB':'';
    var m=ov.querySelector('#cco-meter');m.hidden=!st.files.length;m.firstChild.style.width=Math.min(100,tot/MAXB*100)+'%';
  }
  function err(t){var e=ov.querySelector('#cco-err');e.textContent=t||'';e.hidden=!t;if(t)e.scrollIntoView({block:'center',behavior:'smooth'})}
  function addFiles(list){
    var tot=st.files.reduce(function(a,f){return a+f.size},0),bad='';
    [].forEach.call(list,function(f){if(tot+f.size>MAXB){bad='The files together can be 120 MB at most. "'+f.name+'" was not added.';return}if(st.files.length>=30){bad='You can attach 30 files at most.';return}tot+=f.size;st.files.push({name:f.name,size:f.size,file:f,pct:0})});
    err(bad);files_();persistFiles();
  }
  function upload(f,C,key,n,i){
    return fetch(C.url.replace(/\/+$/,'')+'/functions/v1/sk-cco-upload',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify({name:f.name,size:f.size,key:key||'',n:n||0,i:i||0})})
      .then(function(r){return r.ok?r.json():r.json().then(function(j){throw new Error(j&&j.error||'upload link failed')},function(){throw new Error('upload link failed ('+r.status+')')})},function(e){throw new Error(navigator.onLine===false?'You are offline. Check your internet and try again.':'The server did not answer the upload request (step: link, '+(token()?'logged in':'not logged in')+'). Please log out, log in again and retry; if it keeps happening, tell us this exact text')})
      .then(function(j){return new Promise(function(res,rej){var x=new XMLHttpRequest();x.open('PUT',j.put_url);x.upload.onprogress=function(e){if(e.lengthComputable){f.pct=Math.round(e.loaded/e.total*100);var b=ov&&ov.querySelectorAll('.cco-bar i')[st.files.indexOf(f)];if(b)b.style.width=f.pct+'%'}};
        x.onload=function(){x.status>=200&&x.status<300?res({name:f.name,size:f.size,url:j.url}):rej(new Error('upload failed ('+x.status+')'))};x.onerror=function(){rej(new Error('upload failed'))};x.send(f.file)})});
  }
  /* a missing field: Google-style red border, a short message under it, and the page goes to it */
  function req(el,m){err('');if(!el)return;el.classList.add('rq-bad');var x=document.createElement('small');x.className='rq-msg';x.textContent=m;el.insertAdjacentElement('afterend',x);
    try{el.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}setTimeout(function(){try{el.focus({preventScroll:true})}catch(e){}},250);
    var clr=function(){el.classList.remove('rq-bad');if(x.parentNode)x.remove();el.removeEventListener('input',clr)};el.addEventListener('input',clr)}
  function go(){
    err('');[].forEach.call(ov.querySelectorAll('.rq-msg'),function(x){x.remove()});[].forEach.call(ov.querySelectorAll('.rq-bad'),function(x){x.classList.remove('rq-bad')});var t=ov.querySelector('#cco-title').value.trim(),d=ov.querySelector('#cco-desc').value;
    var sh=ov.querySelector('#cco-short').value.trim(),bad=[];
    if(!t)bad.push([ov.querySelector('#cco-title'),'The title is required.']);
    if(!st.cat&&!st.edit)bad.push([ov.querySelector('#cco-cats'),'Please choose what you need.']);
    if(!sh)bad.push([ov.querySelector('#cco-short'),'The short detail is required.']);
    if(!d.trim())bad.push([ov.querySelector('#cco-desc'),'The big detail is required.']);
    if(bad.length){bad.forEach(function(p,i){if(!p[0])return;p[0].classList.add('rq-bad');var x=document.createElement('small');x.className='rq-msg';x.textContent=p[1];p[0].insertAdjacentElement('afterend',x);
        var clr=function(){p[0].classList.remove('rq-bad');if(x.parentNode)x.remove();p[0].removeEventListener('input',clr)};p[0].addEventListener('input',clr)});
      var f=bad[0][0];if(f){try{f.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},250)}return}
    d=sh+'\n\n'+d;
    if(words(d)>MAXW){err('The description is longer than 5000 words.');return}
    var C=window.SK_CFG||{};if(st.files.length&&!(C.url&&C.anon)){err('File upload is not available right now.');return}
    var btn=ov.querySelector('.cco-go');st.busy=true;btn.disabled=true;btn.textContent='Uploading files…';
    var done=[],chain=Promise.resolve();
    var okey='';
    var back=st.edit?'Save changes':'Continue to checkout';
    try{var pv=JSON.parse(sessionStorage.getItem('sk_cco')||'null');if(!st.edit&&pv&&pv.skill===st.skill&&/^\d{10}$/.test(pv.key||''))okey=pv.key}catch(e){}
    if(st.edit)okey=st.key||'';
    /* one folder per order, named order-<Order Key>-<number of files>: the key is reserved first */
    if(st.files.length&&!okey){chain=chain.then(function(){return fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/cco_reserve_key',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():''}).then(function(k){okey=/^\d{10}$/.test(k||'')?k:''},function(){okey=''})})}
    st.files.forEach(function(f,ix){if(f.old){done.push({name:f.name,size:f.size,url:f.url});return}chain=chain.then(function(){return upload(f,C,okey,st.files.length,ix+1)}).then(function(r){done.push(r)})});
    if(st.edit)chain=chain.then(function(){btn.textContent='Saving…';return rpc('cco_edit_save',{p_order:st.edit,p_title:t,p_desc:d,p_files:done})}).then(function(){var k=dkey();if(window.SKDraft)SKDraft.clear(k[0],k[1]);location.reload()});
    else chain=chain.then(function(){
      try{sessionStorage.setItem('sk_cco',JSON.stringify({skill:st.skill,platform:st.skill==='ads'?st.platform:'',cat:st.cat,title:t,desc:d,files:done,key:okey}))}catch(e){throw new Error('Your browser blocked saving the order. Please allow site storage and try again.')}
      location.href='checkout.html?item=cco';
    });
    chain.catch(function(e){st.busy=false;btn.disabled=false;btn.textContent=back;err((st.edit?'Could not save your changes: ':'Could not send your files: ')+(e.message||'error')+'. Please try again.')});
  }
  document.addEventListener('click',function(e){
    var o=e.target.closest('[data-cco]');if(o){e.preventDefault();open(o.getAttribute('data-cco'));return}
    if(!ov||!ov.contains(e.target))return;
    var a=e.target.closest('[data-a]');if(!a)return;var k=a.getAttribute('data-a'),v=a.getAttribute('data-v');
    if(st.busy)return;
    if(k==='back')close(true);
    else if(k==='plat'){st.platform=v;st.cat='';[].forEach.call(ov.querySelectorAll('[data-a=plat]'),function(b){b.setAttribute('aria-selected',b===a)});cats_();persist()}
    else if(k==='cat'){st.cat=v;cats_();persist()}
    else if(k==='rm'){st.files.splice(+v,1);files_();persistFiles()}
    else if(k==='go')go();
  });
  document.addEventListener('input',function(e){
    if(!ov)return;persist();if(e.target.id==='cco-desc'){var n=words(e.target.value),c=ov.querySelector('#cco-cnt');c.textContent=n+' / '+MAXW+' words';c.classList.toggle('bad',n>MAXW)}
  });
  document.addEventListener('change',function(e){if(ov&&e.target.id==='cco-file'){addFiles(e.target.files);e.target.value=''}});
  document.addEventListener('dragover',function(e){if(ov&&e.target.closest&&e.target.closest('#cco-drop'))e.preventDefault()});
  document.addEventListener('drop',function(e){if(ov&&e.target.closest&&e.target.closest('#cco-drop')){e.preventDefault();addFiles(e.dataTransfer.files)}});
  window.addEventListener('pagehide',function(){persist()});document.addEventListener('visibilitychange',function(){if(document.hidden)persist()});
  window.SKCCO={edit:openEdit,open:open};
  if(location.hash==='#custom-order'){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
  /* "edit" pencil in the checkout comes back here with ?cco=<skill>: the form opens with everything the customer already wrote */
  try{var qq=new URLSearchParams(location.search).get('cco');if(qq&&SK[qq]){history.replaceState(null,'',location.pathname);setTimeout(function(){open(qq)},0)}}catch(e){}
})();
