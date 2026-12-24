/* Create Custom Order (CCO): a full-screen form view inside the skill page (no new page file).
   Colours are copied from the page it opens on, so it always matches that skill. Files go straight to Cloudflare R2. */
(function(){
  var SK={graphics:{n:'Graphic design',t:'Create a graphic design order'},code:{n:'Coding',t:'Create a coding order'},video:{n:'Video editing',t:'Create a video editing order'},ads:{n:'Ads and promotion',t:'Create an ads order'}};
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

  function open(skill){
    if(ov||!SK[skill])return;
    st={skill:skill,platform:'google',cat:'',files:[],busy:false};
    ov=document.createElement('div');ov.className='cco-pg';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Create custom order');
    theme(ov);document.body.appendChild(ov);document.body.classList.add('cco-lock');
    try{history.pushState({cco:1},'','#custom-order')}catch(e){}
    ov.innerHTML='<p class="cco-wait">Loading…</p>';
    var r=window.SK_LIVE_READY;(r&&r.then?r:Promise.resolve(null)).then(function(d){cfg=d&&d.cco||null;paint()},function(){cfg=null;paint()});
    document.addEventListener('keydown',key);
  }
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
    if(!cfg||!cfg.skills||!cfg.skills[st.skill]){ov.innerHTML=top()+'<main class="cco-main"><h1>'+esc(S.t)+'</h1><p class="cco-note">Custom orders for this skill open very soon. Please check back later.</p></main>';return}
    var li=!!token();
    ov.innerHTML=top()+'<main class="cco-main"><p class="cco-kick">CCO</p><h1>'+esc(S.t)+'</h1>'+(NOTE[st.skill]?'<p class="cco-note">'+esc(NOTE[st.skill])+'</p>':'')+
      (li?'':'<p class="cco-warn">You need to <a href="login.html">log in</a> before you can send a custom order, so your Order Key stays with your account.</p>')+
      '<div class="cco-cols"><div class="cco-c1">'+
      (st.skill==='ads'?'<section class="cco-box"><span class="cco-l">1. Platform</span><div class="cco-tabs" role="tablist"><button type="button" role="tab" data-a="plat" data-v="google" aria-selected="'+(st.platform==='google')+'">Google</button><button type="button" role="tab" data-a="plat" data-v="meta" aria-selected="'+(st.platform==='meta')+'">Meta</button></div></section>':'')+
      '<section class="cco-box"><span class="cco-l">'+(st.skill==='ads'?'2':'1')+'. What do you need? <small>(required)</small></span><div class="cco-cats" id="cco-cats"></div></section>'+
      '<section class="cco-box"><span class="cco-l">'+(st.skill==='ads'?'3':'2')+'. Attachments <small>(optional, any file type, up to 120 MB in total)</small></span><label class="cco-drop" id="cco-drop"><input type="file" id="cco-file" multiple hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg><b>Choose files</b><span>or drop them here</span></label><ul class="cco-files" id="cco-files"></ul><div class="cco-meter" id="cco-meter" hidden><i></i></div><p class="cco-cnt" id="cco-size"></p></section>'+
      '</div><div class="cco-c2">'+
      '<section class="cco-box"><label class="cco-l" for="cco-title">Title of your order <small>(required)</small></label><input id="cco-title" maxlength="120" autocomplete="off" placeholder="For example: Logo for my bakery"></section>'+
      '<section class="cco-box"><label class="cco-l" for="cco-short">Short detail <small>(required)</small></label><input id="cco-short" maxlength="200" autocomplete="off" placeholder="One line: what is it and who is it for?"></section>'+
      '<section class="cco-box"><label class="cco-l" for="cco-desc">Big detail <small>(required)</small></label><textarea id="cco-desc" rows="12" placeholder="Tell me everything: what it is for, style, colours, sizes, deadline, links, examples you like…"></textarea><p class="cco-cnt" id="cco-cnt">0 / '+MAXW+' words</p></section>'+
      '</div></div>'+
      '<p class="cco-err" id="cco-err" role="alert" hidden></p>'+
      '<div class="cco-foot"><div class="cco-price" id="cco-price"></div><button type="button" class="cco-go" data-a="go"'+(li?'':' disabled')+'>Continue to checkout</button></div></main>';
    cats_();files_();
  }
  function cats_(){
    var box=ov.querySelector('#cco-cats'),L=cats();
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
    err(bad);files_();
  }
  function upload(f,C,key,n,i){
    return fetch(C.url.replace(/\/+$/,'')+'/functions/v1/sk-cco-upload',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify({name:f.name,size:f.size,key:key||'',n:n||0,i:i||0})})
      .then(function(r){return r.ok?r.json():r.json().then(function(j){throw new Error(j&&j.error||'upload link failed')},function(){throw new Error('upload link failed')})})
      .then(function(j){return new Promise(function(res,rej){var x=new XMLHttpRequest();x.open('PUT',j.put_url);x.upload.onprogress=function(e){if(e.lengthComputable){f.pct=Math.round(e.loaded/e.total*100);var b=ov&&ov.querySelectorAll('.cco-bar i')[st.files.indexOf(f)];if(b)b.style.width=f.pct+'%'}};
        x.onload=function(){x.status>=200&&x.status<300?res({name:f.name,size:f.size,url:j.url}):rej(new Error('upload failed ('+x.status+')'))};x.onerror=function(){rej(new Error('upload failed'))};x.send(f.file)})});
  }
  function go(){
    err('');var t=ov.querySelector('#cco-title').value.trim(),d=ov.querySelector('#cco-desc').value;
    if(!t){err('Please write a title.');return}
    if(!st.cat){err('Please choose what you need.');return}
    var sh=ov.querySelector('#cco-short').value.trim();if(!sh){err('Please write the short detail.');return}
    if(!d.trim()){err('Please write the big detail.');return}
    d=sh+'\n\n'+d;
    if(words(d)>MAXW){err('The description is longer than 5000 words.');return}
    var C=window.SK_CFG||{};if(st.files.length&&!(C.url&&C.anon)){err('File upload is not available right now.');return}
    var btn=ov.querySelector('.cco-go');st.busy=true;btn.disabled=true;btn.textContent='Uploading files…';
    var done=[],chain=Promise.resolve();
    var okey='';
    /* one folder per order, named order-<Order Key>-<number of files>: the key is reserved first */
    if(st.files.length){chain=chain.then(function(){return fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/cco_reserve_key',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():''}).then(function(k){okey=/^\d{10}$/.test(k||'')?k:''},function(){okey=''})})}
    st.files.forEach(function(f,ix){chain=chain.then(function(){return upload(f,C,okey,st.files.length,ix+1)}).then(function(r){done.push(r)})});
    chain.then(function(){
      try{sessionStorage.setItem('sk_cco',JSON.stringify({skill:st.skill,platform:st.skill==='ads'?st.platform:'',cat:st.cat,title:t,desc:d,files:done,key:okey}))}catch(e){throw new Error('Your browser blocked saving the order. Please allow site storage and try again.')}
      location.href='checkout.html?item=cco';
    }).catch(function(e){st.busy=false;btn.disabled=false;btn.textContent='Continue to checkout';err('Could not send your files: '+(e.message||'error')+'. Please try again.')});
  }
  document.addEventListener('click',function(e){
    var o=e.target.closest('[data-cco]');if(o){e.preventDefault();open(o.getAttribute('data-cco'));return}
    if(!ov||!ov.contains(e.target))return;
    var a=e.target.closest('[data-a]');if(!a)return;var k=a.getAttribute('data-a'),v=a.getAttribute('data-v');
    if(st.busy)return;
    if(k==='back')close(true);
    else if(k==='plat'){st.platform=v;st.cat='';[].forEach.call(ov.querySelectorAll('[data-a=plat]'),function(b){b.setAttribute('aria-selected',b===a)});cats_()}
    else if(k==='cat'){st.cat=v;cats_()}
    else if(k==='rm'){st.files.splice(+v,1);files_()}
    else if(k==='go')go();
  });
  document.addEventListener('input',function(e){
    if(!ov)return;if(e.target.id==='cco-desc'){var n=words(e.target.value),c=ov.querySelector('#cco-cnt');c.textContent=n+' / '+MAXW+' words';c.classList.toggle('bad',n>MAXW)}
  });
  document.addEventListener('change',function(e){if(ov&&e.target.id==='cco-file'){addFiles(e.target.files);e.target.value=''}});
  document.addEventListener('dragover',function(e){if(ov&&e.target.closest&&e.target.closest('#cco-drop'))e.preventDefault()});
  document.addEventListener('drop',function(e){if(ov&&e.target.closest&&e.target.closest('#cco-drop')){e.preventDefault();addFiles(e.dataTransfer.files)}});
  if(location.hash==='#custom-order'){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
})();
