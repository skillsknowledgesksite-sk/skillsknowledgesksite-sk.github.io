/* To change the video: upload it in the admin page (Live control > Intro video), or scramble it with scramble-video.html and put the result here as intro.skv.
   A plain file called intro (intro.mkv, intro.mp4 ...) still works, but it is NOT protected from download tools.
   Intro video: plays full screen when the page is reloaded, and once right after you log in or sign up.
   The page dims slowly to black (about 3.5 s), the video plays with no controls, then the black lifts again in about 1.2 s.
   Press X to skip it. On a phone, tap the screen 3 times quickly. */
(function(){
  if(window.top!==window)return;                       /* not inside the admin preview */
  var EXT=['mkv','webm','mp4','mov','m4v','ogv'];   /* file types tried, in this order */
  /* the scrambled file format: "SKV1" + the video bytes XORed with a key (scramble-video.html makes it, the admin upload makes it) */
  var KEYB=[83,75,45,105,110,116,114,111,45,118,49,45,107,101,121,33];
  function unscramble(buf){var u=new Uint8Array(buf);if(u[0]===83&&u[1]===75&&u[2]===86&&u[3]===49){var n=u.length-4,o=new Uint8Array(n);for(var i=0;i<n;i++)o[i]=u[i+4]^KEYB[i&15]^((i>>8)&255);return o}return u}
  function mimeOf(u){
    if(u[4]===0x66&&u[5]===0x74&&u[6]===0x79&&u[7]===0x70)return 'video/mp4';
    if(u[0]===0x1A&&u[1]===0x45&&u[2]===0xDF&&u[3]===0xA3){var t='';for(var i=0;i<64&&i<u.length;i++)t+=String.fromCharCode(u[i]);return /webm/.test(t)?'video/webm':'video/x-matroska'}
    if(u[0]===0x4F&&u[1]===0x67&&u[2]===0x67&&u[3]===0x53)return 'video/ogg';
    return 'video/mp4';
  }
  var KEY='sk_had',reload=false,had='0',prev=null;
  try{var n=performance.getEntriesByType('navigation')[0];reload=!!n&&n.type==='reload'}catch(e){}
  try{had=localStorage.getItem('sk_sess')?'1':'0';prev=sessionStorage.getItem(KEY);sessionStorage.setItem(KEY,had)}catch(e){}
  var after=had==='1'&&prev==='0';                      /* was logged out in this tab, now logged in */
  var kind=after?(localStorage.getItem('sk_welcome')?'signup':'signin'):(reload?'reload':'');   /* what just happened */
  if(!kind)return;
  var P={};try{P=JSON.parse(localStorage.getItem('sk_prefs')||'{}')||{}}catch(e){}
  if(P.noIntro)return;                                  /* the viewer turned the intro off in Profile settings */
  if(kind==='reload'&&P.noIntroReload)return;           /* the viewer chose "Never show on reload" */

  var css=document.createElement('style');
  css.textContent='.sk-intro{position:fixed;left:0;top:0;right:0;bottom:0;width:100vw;height:100vh;height:100dvh;z-index:2147483647;background:#000;opacity:0;pointer-events:none;display:grid;place-items:center;touch-action:manipulation;-webkit-user-select:none;user-select:none;cursor:none;transition:opacity 3.6s cubic-bezier(.4,0,.2,1)}'+
    '.sk-intro.on{opacity:1;pointer-events:auto}.sk-intro.out{transition-duration:1.2s;pointer-events:none}'+
    '.sk-hint{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;color:rgba(255,255,255,.6);font:500 13px/1.3 system-ui,sans-serif;opacity:0;transition:opacity .8s;pointer-events:none}.sk-hint.show{opacity:1}'+
    '.sk-intro.mv{cursor:default}'+
    '.sk-pill{position:absolute;left:50%;bottom:max(28px,calc(env(safe-area-inset-bottom) + 10px));transform:translate(-50%,14px);display:flex;flex-wrap:wrap;justify-content:center;gap:14px;width:max-content;max-width:94vw;opacity:0;pointer-events:none;transition:opacity .9s ease,transform .9s ease;font:600 13px/1.3 Poppins,system-ui,sans-serif}'+
    '.sk-pill.show{opacity:1;transform:translate(-50%,0);pointer-events:auto;transition-duration:.25s}'+
    '.sk-pill>*{margin:0;border:0;background:none;padding:2px 6px;color:rgba(255,255,255,.85);font:inherit;letter-spacing:.1px;text-shadow:0 1px 6px rgba(0,0,0,.6)}'+
    '.sk-never{cursor:pointer;text-decoration:underline;text-underline-offset:3px;transition:color .2s}.sk-never:hover{color:#fff}'+
    '.sk-intro video{width:100%;height:100%;object-fit:contain;background:#000;opacity:0;transition:opacity .8s ease;pointer-events:none}'+
    '.sk-intro video.show{opacity:1}.sk-intro.out video{transition-duration:.4s;opacity:0}'+
    'html.sk-introing,html.sk-introing body{overflow:hidden!important}html.sk-introing *,html.sk-introing *::before,html.sk-introing *::after{animation-play-state:paused!important}.sk-intro,.sk-intro *{animation-play-state:running!important}';
  document.head.appendChild(css);

  function run(S){
    var ov=document.createElement('div'),v=document.createElement('video'),done=false,started=false,taps=0,tapT=0;
    ov.className='sk-intro';ov.setAttribute('role','presentation');ov.setAttribute('aria-hidden','true');
    var stamp='?v='+Math.floor(Date.now()/3600000),last=null,ready=false,blobUrl='';
    v.preload='auto';v.playsInline=true;v.setAttribute('playsinline','');v.controls=false;v.disablePictureInPicture=true;
    v.setAttribute('controlslist','nodownload noplaybackrate noremoteplayback');v.setAttribute('disableremoteplayback','');v.addEventListener('dragstart',function(e){e.preventDefault()});
    /* People who have watched the intro before see how to skip it and do not have to click to start; new people only see "continue" and must click. */
    var touch=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches),seen=false;try{seen=localStorage.getItem('sk_intro_seen')==='1'}catch(e){}
    var hint=document.createElement('div');hint.className='sk-hint';
    hint.textContent=touch?('Tap to continue'+(seen?' · tap 3 times to skip':'')):('Click to continue'+(seen?' · press X to skip':''));
    var pill=document.createElement('div');pill.className='sk-pill';
    pill.innerHTML='<span>'+(touch?'Tap 3 times to skip':'Press X to skip')+'</span><button type="button" class="sk-never">Never show on reload</button>';
    ov.appendChild(v);ov.appendChild(hint);if(seen){ov.appendChild(pill);try{var fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Poppins:wght@700&display=swap';document.head.appendChild(fl)}catch(e){}}document.documentElement.appendChild(ov);   /* on <html>, so nothing on the page can crop it */document.documentElement.classList.add('sk-introing');
    function end(){
      if(done)return;done=true;
      document.body.style.visibility='';document.documentElement.classList.remove('sk-introing');
      document.removeEventListener('pointerdown',early1,true);document.removeEventListener('keydown',early1,true);
      ov.classList.add('out');ov.classList.remove('on');
      try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();else if(document.webkitFullscreenElement&&document.webkitExitFullscreen)document.webkitExitFullscreen()}catch(e){}
      document.removeEventListener('keydown',key,true);
      setTimeout(function(){try{v.pause()}catch(e){}if(blobUrl)try{URL.revokeObjectURL(blobUrl)}catch(e){}ov.remove();document.documentElement.classList.remove('sk-introing')},1400);
    }
    function key(e){
      if(e.key==='x'||e.key==='X'){e.preventDefault();end();return}
      if(!waiting)engage();
      /* nothing else works while the video plays (space, arrows, tab...) */
      if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key!=='F5'&&e.key!=='F11'&&e.key!=='F12'&&e.key!=='r'&&e.key!=='R')e.preventDefault();
    }
    document.addEventListener('keydown',key,true);
    /* Browsers only allow sound and real full screen after a click, tap or key press, so the first one does both. */
    var gest=false,waiting=false,early=false;
    function early1(){early=true}
    document.addEventListener('pointerdown',early1,true);document.addEventListener('keydown',early1,true);
    function engage(){
      var first=!gest;
      if(first){gest=true;hint.classList.remove('show');v.muted=false}
      if(waiting){waiting=false;play()}   /* a new viewer: the video starts with the click (sound on) */
      /* full screen goes LAST: asking for it uses up the click, and then the browser would refuse the sound */
      if(first){var fs=ov.requestFullscreen||ov.webkitRequestFullscreen;if(fs)try{var r=fs.call(ov);if(r&&r.catch)r.catch(function(){})}catch(e){}}
    }
    ov.addEventListener('pointerdown',function(e){
      e.preventDefault();var was=waiting;engage();if(touch)showPill();
      if(was){taps=0;return}
      if(!touch||!started)return;                 /* on a PC, clicking never stops the video (only X does) */
      var t=Date.now();taps=(t-tapT<1300)?taps+1:1;tapT=t;if(taps>=3)end();
    });
    ov.addEventListener('contextmenu',function(e){e.preventDefault()});
    ov.addEventListener('dblclick',function(e){e.preventDefault()});
    v.addEventListener('pause',function(){if(!done&&!v.ended&&started)v.play().catch(function(){})});
    v.addEventListener('ended',end);v.addEventListener('error',function(e){if(e.target===v||e.target===last)end()},true);
    function play(){
      if(done||started)return;started=true;v.classList.add('show');try{localStorage.setItem('sk_intro_seen','1')}catch(e){}
      v.muted=false;var p=v.play();
      if(p&&p.catch)p.catch(function(){v.muted=true;v.play().catch(end)});
    }
    setTimeout(function(){if(done)return;ov.classList.add('on')},1500);          /* 1.5 s after the page shows, the black starts to come in */
    /* ---- the pill: appears the moment a watcher moves the mouse, fades again when it is still ---- */
    var pillT=0,never=pill.querySelector('.sk-never');
    function showPill(){
      if(!seen||done)return;hint.classList.remove('show');ov.classList.add('mv');pill.classList.add('show');clearTimeout(pillT);
      pillT=setTimeout(function(){pill.classList.remove('show');ov.classList.remove('mv')},2600);
    }
    ov.addEventListener('pointermove',function(e){if(e.pointerType!=='touch')showPill()});
    pill.addEventListener('pointerdown',function(e){e.stopPropagation()});
    pill.addEventListener('pointermove',function(e){e.stopPropagation();showPill()});
    never.addEventListener('click',function(e){
      e.stopPropagation();
      try{var q={};try{q=JSON.parse(localStorage.getItem('sk_prefs')||'{}')||{}}catch(x){}q.noIntroReload=true;localStorage.setItem('sk_prefs',JSON.stringify(q))}catch(x){}
      never.textContent='Done. It will not show on reload';never.disabled=true;clearTimeout(pillT);pillT=setTimeout(function(){pill.classList.remove('show');ov.classList.remove('mv')},2600);
    });

    /* ---- getting the video: scrambled files are read into memory and played from a private blob address, so download tools never see a video file ---- */
    function protectedUrl(u){
      return fetch(u).then(function(r){if(!r.ok)throw new Error('no file');return r.arrayBuffer()}).then(function(buf){
        var d=unscramble(buf);blobUrl=URL.createObjectURL(new Blob([d],{type:mimeOf(d)}));return blobUrl});
    }
    function plainSources(){EXT.forEach(function(x){var s=document.createElement('source');s.src='intro.'+x+stamp;v.appendChild(s);last=s})}
    var loaded=(S.url?protectedUrl(S.url):protectedUrl('intro.skv'+stamp).catch(function(){return null}));
    loaded.then(function(bu){
      if(done)return;
      if(bu){v.src=bu}else if(S.url){end();return}else plainSources();
      ready=true;maybeCover();
    },function(){end()});

    setTimeout(function(){if(done)return;ov.classList.add('on')},1500);          /* 1.5 s after the page shows, the black starts to come in */
    var covered=false,black=false;
    function cover(){
      if(covered)return;covered=true;if(done)return;
      /* while the video plays the website underneath is hidden and its animations are paused, so nothing competes with the video (this removes the stutter) */
      document.documentElement.classList.add('sk-introing');document.body.style.visibility='hidden';
      if(seen){hint.classList.add('show');setTimeout(function(){hint.classList.remove('show')},9000);play()}   /* watched before: it starts by itself */
      else if(early||gest){gest=gest||false;play()}                                  /* new, but already clicked while it loaded: start now (the next click makes it full screen) */
      else{hint.classList.add('show');waiting=true}                                  /* new: black screen and the message stay until a click */
    }
    function maybeCover(){if(black&&ready)cover()}                                  /* the message waits until the video is loaded too */
    ov.addEventListener('transitionend',function(e){if(e.target===ov&&ov.classList.contains('on')){black=true;maybeCover()}});
    setTimeout(function(){black=true;maybeCover()},1500+3800);                       /* safety: in case the transition event is missed */
    setTimeout(function(){if(!ready)end()},30000);                                   /* the video never arrived: give the page back */
  }
  /* settings from the admin page (Live control > Intro video). Without them: play on reload, sign-in and sign-up. */
  function settings(){
    var base={on:true,reload:true,signin:true,signup:true,url:''},L=window.SK_LIVE_READY;
    if(!L||!L.then)return Promise.resolve(base);
    return Promise.race([L,new Promise(function(r){setTimeout(function(){r(null)},2000)})]).then(function(d){var r=Object.assign(base,(d&&d.intro)||{});r.down=!!(d&&window.skShutdownActive&&window.skShutdownActive(d));return r},function(){return base});
  }
  function go(){settings().then(function(S){if(S.down||S.on===false||S[kind]===false)return;run(S)})}  /* no intro while the website is shut down */
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
