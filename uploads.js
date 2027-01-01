/* Uploads: draws the project slots that you make in the admin page (Uploads). Data comes from the live settings key "uploads". */
(function(){
  var PAGES={home:'proj-grid',graphics:'works',video:'works',code:'works'};
  function pageKey(){
    var p=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');
    if(p===''||p==='index'||p==='portfolio')return 'home';
    return PAGES[p]?p:null;
  }
  function tcs(s){return /^#[0-9a-f]{6}$/i.test(s.tagCol||'')?' style="--tc:'+s.tagCol+'"':''}
  function dot(s){return s.labelDot&&/^(green|red|grey|yellow|orange|blue|purple)$/.test(s.labelDot)?'<i class="up-dot up-dot-'+s.labelDot+(s.labelPulse===true||(s.labelPulse!==false&&!(cfgG&&cfgG.labelPulse===false))?' up-pulse':'')+'"></i>':''}
  /* pictures inside text: {img:ID} or {img:ID|1.6} (1.6 = size in letters). The library is cfg.emo = [{id,url}] */
  function emoMap(){var m={};((cfgG&&cfgG.emo)||[]).forEach(function(e){if(e&&e.id&&e.url)m[e.id]=e.url});return m}
  function rt(x){var m=emoMap();return esc(x).replace(/\{img:([A-Za-z0-9_-]+)(?:\|([0-9.]+))?\}/g,function(a,id,z){var u=m[id];if(!u)return '';z=Math.max(.6,Math.min(6,+z||1.25));return '<img class="up-emo" src="'+esc(u)+'" alt="" style="height:'+z+'em" loading="lazy" decoding="async">'})}
  function pl(x){return String(x==null?'':x).replace(/\{img:[A-Za-z0-9_-]+(?:\|[0-9.]+)?\}/g,'').replace(/\s{2,}/g,' ').trim()}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function num(v,d,a,b){v=parseFloat(v);if(isNaN(v))v=d;return Math.min(b,Math.max(a,v))}
  function safeUrl(u){u=String(u||'').trim();return /^(https:\/\/|\/|[\w.\-\/]+$)/.test(u)?u:''}
  function tags(s){return String(s||'').split(',').map(function(t){return t.trim()}).filter(Boolean).slice(0,6)}
  function priceTxt(p){p=Math.round(+p||0);return p>0?'PKR '+p.toLocaleString('en-US'):''}

  /* cart icon (icon only) on the right edge of a card; click adds or removes the project */
  function cartBtn(s,cls){
    if(!(s.buyOn&&+s.price>0)||!window.SKCART)return '';
    var on=SKCART.has(s.id);
    return '<button type="button" class="up-cart'+(cls?' '+cls:'')+(on?' on':'')+'" data-cart="'+esc(s.id)+'" aria-pressed="'+on+'" aria-label="'+(on?'Remove from cart':'Add to cart')+'" title="'+(on?'In your cart. Tap to remove':'Add to cart')+'">'+(on?SKCART.tick:SKCART.icon)+'</button>';
  }
  function syncCart(){
    [].forEach.call(document.querySelectorAll('[data-cart]'),function(b){
      var id=b.getAttribute('data-cart'),on=SKCART.has(id);
      b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Remove from cart':'Add to cart');b.title=on?'In your cart. Tap to remove':'Add to cart';b.innerHTML=on?SKCART.tick:SKCART.icon;
    });
  }
  var cfgG,slots,SOLD=[];
  var inPrev=window.parent!==window&&/[?&]up-preview=1/.test(location.search);
  function getSold(){var C=window.SK_CFG;if(inPrev||!C||!C.url||!C.anon)return Promise.resolve([]);return new Promise(function(res){var done=false,t=setTimeout(function(){if(!done){done=true;res([])}},1500);fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/sold_slots',{method:'POST',headers:{apikey:C.anon,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():[]}).then(function(a){if(!done){done=true;clearTimeout(t);res(Array.isArray(a)?a:[])}},function(){if(!done){done=true;clearTimeout(t);res([])}})})}
  function show(s,k){var o=(s.hoverShow&&typeof s.hoverShow==='object')?s.hoverShow:cfgG.hoverShow;return o[k]!==false}
  var ORIG=null;
  function orig(t){
    if(!ORIG){ORIG={};try{['home:proj-grid'].forEach(function(k){(window.SK&&SK.list?SK.list(k):[]).forEach(function(p){if(p&&p.title)ORIG[p.title]=p})})}catch(e){}}
    return ORIG[t]||null;
  }
  function classic(s){
    var o=(!s.bg&&!s.img)?orig(s.title):null;
    var bg=s.bg||(o&&o.bg)||'linear-gradient(135deg,rgb(var(--deep)),rgb(var(--card-rgb)))',label=s.label||(o&&o.label)||'',year=s.year||(o&&o.year)||'';
    var t=tags(s.tags);if(!t.length&&o&&o.tags)t=o.tags;
    var mode=s.hoverMode||cfgG.hoverMode,sc=num(s.hoverScale||cfgG.hoverScale,1.12,1,1.6),img=safeUrl(s.img),btn='';
    if(s.buyOn&&+s.price>0)btn+='<a class="up-b buy" href="checkout.html?item=upload&plan='+encodeURIComponent(s.id)+'">'+esc(s.buyText||'Buy now')+'</a>';
    if(s.viewOn!==false)btn+='<button type="button" class="up-b view" data-view="'+esc(s.id)+'">'+esc(s.viewText||'View more')+'</button>';
    return '<article class="card spot proj up-card up-classic '+(mode==='pop'?'pop':'still')+'" tabindex="0" data-id="'+esc(s.id)+'" style="--sp:'+s.sp+';--h:'+s.h+';--sc:'+sc+'">'+
      '<div class="thumb" style="background:'+esc(bg)+'">'+(img?'<img class="up-im" src="'+esc(img)+'" alt="'+esc(pl(s.title))+'" loading="lazy">':'')+(label?'<span>'+dot(s)+esc(label)+'</span>':'')+'</div>'+
      '<div class="proj-body"><div class="up-pt"><h3>'+rt(s.title)+'</h3>'+(s.text?'<p>'+rt(s.text)+'</p>':'<p></p>')+'<div class="meta"><ul class="chips"'+tcs(s)+'>'+t.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>'+(year?'<span>'+esc(year)+'</span>':'')+'</div></div>'+(btn?'<div class="up-side">'+btn+'</div>':'')+'</div></article>';
  }
  function card(s){
    if(cfgG.cardStyle!=='poster')return classic(s);
    var mode=s.hoverMode||cfgG.hoverMode,sc=num(s.hoverScale||cfgG.hoverScale,1.12,1,1.6);
    var img=safeUrl(s.img),bg=s.bg?' style="--sp:'+s.sp+';--h:'+s.h+';--sc:'+sc+';--bgc:'+esc(s.bg).replace(/;/g,'')+'"':' style="--sp:'+s.sp+';--h:'+s.h+';--sc:'+sc+'"';
    var t=tags(s.tags),btn='';
    if(show(s,'buttons')){
      if(s.buyOn&&+s.price>0)btn+='<a class="up-b buy" href="checkout.html?item=upload&plan='+encodeURIComponent(s.id)+'">'+esc(s.buyText||'Buy')+'</a>';
      if(s.viewOn)btn+='<button type="button" class="up-b view" data-view="'+esc(s.id)+'">'+esc(s.viewText||'View')+'</button>';
    }
    var info='';
    if(mode==='pop'){
      info='<div class="up-info">'+(show(s,'title')?'<h3>'+rt(s.title)+'</h3>':'')+(show(s,'tags')&&t.length?'<ul class="chips"'+tcs(s)+'>'+t.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>':'')+(show(s,'text')&&s.text?'<p>'+rt(s.text)+'</p>':'')+(btn?'<div class="up-btns">'+btn+'</div>':'')+'</div>';
    }
    var noinfo=(mode==='pop'&&!show(s,'title')&&!show(s,'text')&&!show(s,'tags')&&!btn)?' noinfo':'';
    return '<article class="up-card '+(mode==='pop'?'pop':'still')+noinfo+'" tabindex="0" data-id="'+esc(s.id)+'"'+bg+'>'+
      '<div class="up-media">'+(img?'<img src="'+esc(img)+'" alt="'+esc(pl(s.title))+'" loading="lazy">':'')+(s.label?'<span class="up-tag">'+dot(s)+esc(s.label)+'</span>':'')+cartBtn(s)+'<div class="up-cap">'+esc(s.title)+'</div></div>'+info+'</article>';
  }
  var IC={t:'<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',a:'<path d="M5 5h14M5 10h14M5 15h9"/>',d:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/>',c:'<path d="M9 4L7 20M17 4l-2 16M4 9h16M3 15h16"/>'};
  function ico(k){return '<svg class="up-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>'}
  function hd(on,t,l,k){l=Math.min(6,Math.max(1,+l||3));return on==='0'||on===0||on===false||!t?'':'<h'+l+' class="up-h">'+ico(k||'c')+esc(t)+'</h'+l+'>'}
  /* every heading and the text that belongs to it sit together in one rounded bordered box.
     In the detailed text, lines starting with # to ###### start a new box with that heading. */
  function details(s){
    var parts=[{h:hd(s.hMon,s.hMt==null?'Details':s.hMt,s.hMl,'d'),b:[]}],buf=[];
    function fl(){if(buf.length){parts[parts.length-1].b.push('<p>'+buf.join('<br>')+'</p>');buf=[]}}
    String(s.more||'').split('\n').forEach(function(L){var m=/^(#{1,6})\s+(.+)$/.exec(L);
      if(m){fl();parts.push({h:'<h'+m[1].length+' class="up-h">'+ico('c')+rt(m[2])+'</h'+m[1].length+'>',b:[]})}
      else if(L.trim()===''){fl()}else buf.push(rt(L))});
    fl();
    return parts.filter(function(p,i){return p.b.length||(i>0)||(p.h&&!p.b.length&&parts.length===1&&false)}).map(function(p){return '<section class="up-sec">'+p.h+p.b.join('')+'</section>'}).join('');
  }
  function find(id){for(var i=0;i<slots.length;i++)if(slots[i].id===id)return slots[i]}
  function loggedIn(){if(window.parent!==window&&/[?&]up-preview=1/.test(location.search))return true;try{return !!localStorage.getItem('sk_sess')}catch(e){return false}}
  function needLogin(){
    if(document.getElementById('up-lg'))return;
    var d=document.createElement('div');d.id='up-lg';d.className='up-lg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
    var web=/^https?:$/.test(location.protocol);
    d.innerHTML='<div class="up-lgb"><h3>Login required</h3><p>Please log in to see the project details.</p><div class="up-lgr"><button type="button" class="up-lgn">Not now</button><a class="btn btn-solid btn-sm" href="'+(web?'login':'login.html')+'">Log in</a></div></div>';
    document.body.appendChild(d);
    function shut(){d.remove()}
    d.addEventListener('click',function(e){if(e.target===d||e.target.closest('.up-lgn'))shut()});
  }
  function open(id){
    
    if(!loggedIn()){needLogin();return}
    var s=find(id);if(!s)return;
    var img=safeUrl(s.img),t=tags(s.tags),pr=priceTxt(s.price);
    var more=(s.gallery||[]).map(safeUrl).filter(Boolean);
    var pvPics=[img].concat((s.slides||[]).map(safeUrl)).filter(Boolean),pvI=0;
    var ov=document.createElement('div');ov.className='up-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
    ov.innerHTML='<div class="up-dt'+(cfgG.previewLayout==='stack'?' stack':'')+((+cfgG.pvW||100)>=100&&(+cfgG.pvH||100)>=100?' full':'')+'" style="--pw:'+(+cfgG.pvW||100)+'%;--ph:'+(+cfgG.pvH||100)+'%;--ps:'+(+cfgG.pvSplit||62)+'"><button class="up-x" type="button" aria-label="Close">&times;</button>'+
      '<div class="up-pv" style="--fit:'+(cfgG.previewFit==='cover'?'cover':'contain')+(s.bg?';--bgc:'+esc(s.bg).replace(/;/g,''):'')+'"><div class="up-pvb"'+(img?' style="background-image:url(\''+esc(img).replace(/'/g,'%27')+'\')"':'')+'></div><div class="up-pvt">'+pvPics.map(function(u){return '<div class="up-pvs"><img src="'+esc(u)+'" alt="'+esc(pl(s.title))+'"></div>'}).join('')+'</div>'+(s.label?'<span class="up-pvl">'+dot(s)+esc(s.label)+'</span>':'')+(pvPics.length>1?'<button type="button" class="up-sa prev" aria-label="Previous picture" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg></button><button type="button" class="up-sa next" aria-label="Next picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg></button>':'')+'</div>'+
      '<div class="up-bd"><section class="up-sec"><h2 class="up-h up-h0">'+ico('t')+rt(s.title)+'</h2>'+
      '<div class="up-row">'+(s.year?'<span class="ad-muted">'+esc(s.year)+'</span>':'')+(pr?'<span class="up-price">'+esc(pr)+'</span>':'')+(s.buyOn&&+s.price>0?'<a class="up-b buy" href="checkout.html?item=upload&plan='+encodeURIComponent(s.id)+'">'+esc(s.buyText||'Buy')+'</a>':'')+cartBtn(s,'in-dt')+'</div>'+
      ((s.cat||s.sub)?'<p class="up-cs">'+esc([s.cat,s.sub].filter(Boolean).join(' › '))+'</p>':'')+(t.length?'<ul class="chips"'+tcs(s)+'>'+t.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>':'')+'</section>'+
      (s.text?'<section class="up-sec">'+hd(s.hAon,s.hAt==null?'About this project':s.hAt,s.hAl,'a')+'<p>'+rt(s.text)+'</p></section>':'')+(s.more?details(s):'')+
      (more.length?'<div class="up-more">'+more.map(function(u){return'<button type="button" class="up-mt" data-src="'+esc(u)+'"><img src="'+esc(u)+'" alt=""></button>'}).join('')+'</div>':'')+
      '</div></div>';
    document.body.appendChild(ov);document.body.classList.add('up-lock');
    requestAnimationFrame(function(){ov.classList.add('on')});
    function close(){document.removeEventListener('keydown',key);ov.classList.remove('on');document.body.classList.remove('up-lock');setTimeout(function(){ov.remove()},230)}
    function key(e){if(e.key==='Escape')close()}
    document.addEventListener('keydown',key);
    ov.addEventListener('click',function(e){
      var cb=e.target.closest('[data-cart]');if(cb){SKCART.toggle(cb.getAttribute('data-cart'));return}
      if(e.target===ov||e.target.closest('.up-x'))return close();
      var m=e.target.closest('.up-mt');if(m){var sl=ov.querySelectorAll('.up-pvs img')[pvI];if(sl)sl.src=m.getAttribute('data-src');var bb=ov.querySelector('.up-pvb');if(bb)bb.style.backgroundImage='url("'+m.getAttribute('data-src')+'")'}
    });
    var pvp=ov.querySelector('.up-pv .prev'),pvn=ov.querySelector('.up-pv .next');
    function pvGo(n){pvI=Math.max(0,Math.min(pvPics.length-1,n));var t=ov.querySelector('.up-pvt');if(t)t.style.transform='translateX(-'+(pvI*100)+'%)';var bb=ov.querySelector('.up-pvb');if(bb)bb.style.backgroundImage='url("'+pvPics[pvI]+'")';pvp.hidden=pvI===0;pvn.hidden=pvI===pvPics.length-1}
    if(pvp&&pvn){pvp.addEventListener('click',function(e){e.stopPropagation();pvGo(pvI-1)});pvn.addEventListener('click',function(e){e.stopPropagation();pvGo(pvI+1)})}
    (function(){var pv=ov.querySelector('.up-pv'),x0=null;pv.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});pv.addEventListener('touchend',function(e){if(x0==null||!pvp)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)pvGo(pvI+(d<0?1:-1));x0=null})})();
    var x=ov.querySelector('.up-x');if(x)x.focus();
  }
  /* category filter (graphics, video and code pages only) and the hover on/off switch (home) */
  var FC='',FS='';
  function hovOn(){try{return localStorage.getItem('sk_hover')!=='0'}catch(e){return true}}
  function hov(box){var on=hovOn();[].forEach.call(box.querySelectorAll('.up-card[data-pop]'),function(el){el.classList.toggle('pop',on);el.classList.toggle('still',!on)})}
  function catTree(txt){return String(txt||'').split('\n').map(function(l){var m=l.split(':'),n=m[0].trim();return n?{n:n,s:(m.slice(1).join(':')||'').split(',').map(function(x){return x.trim()}).filter(Boolean)}:null}).filter(Boolean)}
  function applyF(box){[].forEach.call(box.querySelectorAll('.up-card'),function(el){var ok=(!FC||el.getAttribute('data-cat')===FC)&&(!FS||el.getAttribute('data-sub')===FS);el.hidden=!ok;el.style.display=ok?'':'none'})}
  function pills(k,list,cur){return '<div class="up-pills'+(k==='s'?' sub':'')+'" data-k="'+k+'"><button type="button" class="up-pl'+(cur?'':' on')+'" data-v="">All</button>'+list.map(function(c){return '<button type="button" class="up-pl'+(cur===c?' on':'')+'" data-v="'+esc(c)+'">'+esc(c)+'</button>'}).join('')+'</div>'}
  function bar(box,pk){
    var old=document.getElementById('up-bar');if(old)old.remove();
    var sec=box.closest('section')||box.parentNode,hd=sec.querySelector('h2'),hp=hd?hd.parentNode:null,sw0=document.getElementById('up-swh');if(sw0)sw0.remove();
    var sw=document.createElement('label');sw.id='up-swh';sw.className='up-sw up-sw-h';sw.innerHTML='<span>Hover effects</span><input type="checkbox" '+(hovOn()?'checked':'')+' aria-label="Hover effects on or off"><i></i>';
    if(hp){hp.classList.add('up-hp');hp.appendChild(sw);sw.querySelector('input').addEventListener('change',function(e){try{localStorage.setItem('sk_hover',e.target.checked?'1':'0')}catch(x){}hov(box)})}
    hov(box);
    if(pk==='home')return;
    var tree=catTree(cfgG.cats).map(function(t){var ss=(slots||[]).filter(function(q){return q.cat===t.n});return {n:t.n,s:t.s.filter(function(x){return ss.some(function(q){return q.sub===x})}),c:ss.length}}).filter(function(t){return t.c>0}),b;if(!tree.length)return;if(FC&&!tree.some(function(t){return t.n===FC})){FC='';FS=''}
    var cur=tree.filter(function(t){return t.n===FC})[0];
    b=document.createElement('div');b.id='up-bar';b.className='up-bar';
    b.innerHTML=pills('c',tree.map(function(t){return t.n}),FC)+(cur&&cur.s.length?'<div class="up-subrow">'+pills('s',cur.s,FS)+'</div>':'');
    box.parentNode.insertBefore(b,box);
    b.addEventListener('click',function(e){var x=e.target.closest('.up-pl');if(!x)return;var k=x.parentNode.getAttribute('data-k'),v=x.getAttribute('data-v');if(k==='c'){FC=v;FS=''}else FS=v;bar(box,pk);applyF(box)});
    applyF(box);
  }
  /* pictures slide inside the card like a social post */
  function slider(el,q){
    var pics=[q.img].concat(Array.isArray(q.slides)?q.slides:[]).map(safeUrl).filter(Boolean);if(pics.length<2)return;
    var host=el.querySelector('.up-media')||el.querySelector('.thumb');if(!host)return;
    var f=host.querySelector('img');if(f)f.style.visibility='hidden';
    var w=document.createElement('div');w.className='up-sl';
    w.innerHTML='<div class="up-slt">'+pics.map(function(u){return '<img src="'+esc(u)+'" alt="" loading="lazy" draggable="false">'}).join('')+'</div><button type="button" class="up-sa prev" aria-label="Previous picture" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg></button><button type="button" class="up-sa next" aria-label="Next picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg></button><span class="up-sd">'+pics.map(function(u,i){return '<i'+(i?'':' class="on"')+'></i>'}).join('')+'</span>';
    host.appendChild(w);el.classList.add('has-sl');var i=0,tr=w.querySelector('.up-slt'),pv=w.querySelector('.prev'),nx=w.querySelector('.next');
    function go(n){i=Math.max(0,Math.min(pics.length-1,n));tr.style.transform='translateX(-'+(i*100)+'%)';pv.hidden=i===0;nx.hidden=i===pics.length-1}
    pv.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();go(i-1)});
    nx.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();go(i+1)});
    var x0=null;w.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    w.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){e.stopPropagation();go(i+(dx<0?1:-1))}});
  }
  function render(d){
    var pk=pageKey();if(!pk||!d||!d.slots)return;
    var c=d.cfg||{};
    cfgG={cols:num(c.cols,4,1,6),rowH:num(c.rowH,150,60,500),gap:num(c.gap,14,0,40),hoverMode:c.hoverMode==='none'?'none':'pop',hoverScale:num(c.hoverScale,1.12,1,1.6),
      cats:c['cats_'+pk]||'',hoverShow:Object.assign({title:true,text:true,tags:true,buttons:true},c.hoverShow||{}),cardStyle:c.cardStyle==='poster'?'poster':'classic',previewFit:c.previewFit==='cover'?'cover':'contain',previewLayout:c.previewLayout==='stack'?'stack':'side',labelPulse:c.labelPulse!==false,emo:Array.isArray(c.emo)?c.emo:[],previewRatio:/^\d{1,2}\/\d{1,2}$/.test(c.previewRatio||'')?c.previewRatio:'16/10'};
    slots=d.slots.filter(function(s){return s&&s.on!==false&&s.page===pk&&s.id&&!(SOLD.indexOf(s.id)>-1&&!s.keep)}).map(function(s){s.sp=Math.max(2,Math.min(12,Math.round((s.sw?num(s.sw,33,10,100):num(s.w,1,1,4)*25)/100*12)));s.h=num(s.h,1,1,4);return s});
    if(!slots.length)return;
    var box=document.getElementById(PAGES[pk]);if(!box)return;
    box.className=(box.className.replace(/\bup-grid\b/,'')+' up-grid').trim();
    box.style.setProperty('--row',cfgG.rowH+'px');box.style.setProperty('--gap',cfgG.gap+'px');
    box.innerHTML=slots.map(function(s){try{return card(s)}catch(e){return ''}}).join('');box.classList.toggle('up-locked',!loggedIn());
    [].forEach.call(box.querySelectorAll('.up-card'),function(el){var q=find(el.getAttribute('data-id'));if(q){el.setAttribute('data-cat',q.cat||'');el.setAttribute('data-sub',q.sub||'');if(el.classList.contains('pop'))el.setAttribute('data-pop','1');slider(el,q)}});
    bar(box,pk);hov(box);
    if(pk!=='home'){var sec=box.closest('section')||document;[].forEach.call(sec.querySelectorAll('.tabs,.note'),function(n){n.style.display='none'})}
    if(box._upL)return;box._upL=1;
    box.addEventListener('click',function(e){
      var cb=e.target.closest('[data-cart]');if(cb){e.preventDefault();e.stopPropagation();SKCART.toggle(cb.getAttribute('data-cart'));return}
      var b=e.target.closest('[data-view]');if(b){e.preventDefault();return open(b.getAttribute('data-view'))}
      if(e.target.closest('a'))return;
      var c=e.target.closest('.up-card');if(c){var s=find(c.getAttribute('data-id'));if(s&&s.viewOn!==false)open(s.id)}
    });
    box.addEventListener('keydown',function(e){if(e.key==='Enter'){var c=e.target.closest('.up-card');if(c&&e.target===c){var s=find(c.getAttribute('data-id'));if(s&&s.viewOn!==false)open(s.id)}}});
  }
  function go(){
    if(!pageKey())return;
    var p=window.SK_LIVE_READY;
    if(p&&p.then)Promise.all([p,getSold()]).then(function(a){SOLD=a[1];try{render(a[0]&&a[0].uploads)}catch(e){}},function(){});
  }
  /* inside the admin live preview: show the draft that the admin sends, nothing is saved here */
  if(window.parent!==window&&/[?&]up-preview=1/.test(location.search)){
    window.addEventListener('message',function(e){var m=e.data;if(m&&m.t==='sk-up-draft'&&m.d&&m.d.slots){try{render(m.d);var b=document.getElementById(PAGES[pageKey()]);if(b&&!b._sc){b._sc=1;b.scrollIntoView({block:'center'})}}catch(x){}}});
    try{window.parent.postMessage({t:'sk-up-ready'},'*')}catch(x){}
  }
  window.addEventListener('sk-live-late',function(e){try{if(pageKey()&&e.detail&&e.detail.uploads)getSold().then(function(a){SOLD=a;render(e.detail.uploads)})}catch(x){}});
  window.addEventListener('sk-cart',function(){try{syncCart()}catch(e){}});
  window.addEventListener('storage',function(){try{syncCart()}catch(e){}});
  go();
})();

/* project pictures cannot be held, dragged or saved with a long press or right click; the buyer downloads the clean file from the order page */
(function(){
  var SEL='.up-pv,.up-dt,.up-card,.up-grid,.work,.up-sl,.up-pvs,.up-pvt,.up-im';
  function inside(t){return t&&t.closest&&t.closest(SEL)}
  ['contextmenu','dragstart','selectstart'].forEach(function(n){document.addEventListener(n,function(e){if(inside(e.target))e.preventDefault()},true)});
  document.addEventListener('touchstart',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&inside(t))t.setAttribute('draggable','false')},{passive:true,capture:true});
})();
