/* Sign-in through Supabase (no libraries): Google, or email / username / phone with a password.
   Active only when config.js has a url and anon key. */
(function(){
  var C=window.SK_CFG||{};if(!(C.url&&C.anon))return;
  var url=C.url.replace(/\/+$/,'');
  var web=/^https?:$/.test(location.protocol);
  function home(){location.replace(web?'./':'index.html')}
  function api(path,body,method){
    return fetch(url+path,{method:method||'POST',headers:{apikey:C.anon,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}).then(function(r){
      return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}
        if(!r.ok)throw new Error(nice((j&&(j.msg||j.error_description||j.message||j.error))||''));return j})},
      function(){throw new Error('Cannot reach the server. Check your connection.')});
  }
  var BAR_TXT="You can't login right now Error code: err9042auth8821tim4409x7b2";
  function barCss(){if(document.getElementById('sk-bar-css'))return;var st=document.createElement('style');st.id='sk-bar-css';st.textContent='#sk-lockbar{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:100000;width:min(760px,calc(100vw - 24px));display:flex;align-items:center;gap:.8rem;background:#dc2626;color:#fff;border-radius:12px;padding:.85rem 1rem;box-shadow:0 12px 34px rgba(0,0,0,.35);font:600 .95rem/1.35 system-ui,sans-serif}#sk-lockbar span{flex:1;word-break:break-word}#sk-lockbar button{flex:none;width:28px;height:28px;border:0;border-radius:50%;background:rgba(255,255,255,.2);color:#fff;cursor:pointer;display:grid;place-items:center;padding:0}#sk-lockbar button:hover{background:rgba(255,255,255,.35)}#sk-lockbar svg{width:14px;height:14px;stroke:#fff;stroke-width:2.6;fill:none;stroke-linecap:round}';document.head.appendChild(st)}
  function showBar(){
    barCss();var o=document.getElementById('sk-lockbar');if(o)o.remove();
    var d=document.createElement('div');d.id='sk-lockbar';d.setAttribute('role','alert');
    d.innerHTML='<span></span><button type="button" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    d.firstChild.textContent=BAR_TXT;d.querySelector('button').onclick=function(){d.remove()};
    document.body.appendChild(d);
  }
  /* admin-set numbers: how many tries show the red bar, and how many seconds later the window shows */
  function cfg(){var c={tries:4,secs:5};try{var j=JSON.parse(localStorage.getItem('sk_authcfg')||'null');if(j&&j.tries)c=j}catch(e){}return c}
  function loadCfg(){api('/rest/v1/rpc/auth_cfg_get',{}).then(function(j){if(j&&j.tries){try{localStorage.setItem('sk_authcfg',JSON.stringify(j))}catch(e){}}},function(){})}
  loadCfg();
  function locStat(){try{var j=JSON.parse(localStorage.getItem('sk_locallock')||'null');if(j&&new Date(j.until)>new Date())return {blocked:true,until:j.until}}catch(e){}return null}
  function trip(){
    /* the red bar shows now, the window after the admin-set seconds (reload = at once) */
    showBar();
    var c=cfg();
    api('/rest/v1/rpc/auth_try_block',{p_device:devId()}).then(function(r){return r&&r.blocked?r:null},function(){return null}).then(function(r){
      if(!r){r={blocked:true,until:new Date(Date.now()+15*6e4).toISOString()};try{localStorage.setItem('sk_locallock',JSON.stringify({until:r.until}))}catch(e){}}
      setTimeout(function(){if(window.skLock)window.skLock(r)},Math.max(0,(+c.secs||0))*1000)});
  }
  function counted(){
    var now=Date.now(),a=[];try{a=JSON.parse(localStorage.getItem('sk_tries')||'[]')}catch(e){}
    a=a.filter(function(t){return now-t<3e5});a.push(now);try{localStorage.setItem('sk_tries',JSON.stringify(a))}catch(e){}
    return a.length>=(+cfg().tries||4);
  }
  function nice(m){
    if(/err\d{4}|can.?t log ?in|error code|please wait for/i.test(m)){trip();return ''}
    if(/invalid login/i.test(m))return 'Wrong details or password.';
    if(/banned|blocked/i.test(m))return 'This account has been terminated. Contact the site owner to appeal.';
    if(/not confirmed/i.test(m))return 'Please confirm your email first. Check your inbox.';
    if(/already registered|already been registered/i.test(m))return 'Could not create the account. Please check your details and try again.';
    if(/rate limit|too many|security purposes/i.test(m))return 'Too many tries. Please wait a minute and try again.';
    if(/password should|weak/i.test(m))return 'Please choose a stronger password.';
    return m||'Something went wrong. Please try again.';
  }
  function saveSession(j){try{localStorage.removeItem('sk_tries');localStorage.removeItem('sk_locallock');localStorage.setItem('sk_sess',JSON.stringify({access:j.access_token,refresh:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,provider:'email'}))}catch(e){}}
  /* coming back from Google / Microsoft: held as "pending" and checked on the log in page (SK password, or finishing sign-up) */
  if(/access_token=/.test(location.hash)){
    var p=new URLSearchParams(location.hash.slice(1));
    if(p.get('access_token')){
      var go=null;try{go=sessionStorage.getItem('sk_oauth_go');sessionStorage.removeItem('sk_oauth_go')}catch(e){}
      try{localStorage.removeItem('sk_tries')}catch(e){}var ns={access:p.get('access_token'),refresh:p.get('refresh_token'),exp:Date.now()+(+p.get('expires_in')||3600)*1000,provider:go&&go!=='link'?go:'email'};
      history.replaceState(null,'',location.pathname);
      if(p.get('type')==='recovery'){try{localStorage.setItem('sk_sess',JSON.stringify(ns));sessionStorage.setItem('sk_recovery','1')}catch(e){}home();return}
      if(go&&go!=='link'){try{sessionStorage.setItem('sk_pend',JSON.stringify(ns))}catch(e){}home();return}
      try{localStorage.setItem('sk_sess',JSON.stringify(ns));if(go==='link')sessionStorage.setItem('sk_linked','1')}catch(e){}
      home();return}
  }
  var q=new URLSearchParams(location.search);
  var err=q.get('error_description')||(/error_description=/.test(location.hash)&&new URLSearchParams(location.hash.slice(1)).get('error_description'));
  function base(){return location.origin+location.pathname.replace(/[^\/]*$/,'')}
  function fn(body){
    return fetch(url+'/functions/v1/sk-login',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+C.anon,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){
      return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}return {status:r.status,j:j}})},
      function(){return {status:0,j:null}});
  }
  function devId(){var d='';try{d=localStorage.getItem('sk_dev')||''}catch(e){}return d}
  /* a locked device never reaches the account: show the real error right in the form */
  function lockCheck(noCount){
    var ls=locStat();
    return api('/rest/v1/rpc/device_status',{p_device:devId()}).then(function(r){return r&&r.blocked?r:ls},function(){return ls}).then(function(r){
      if(r&&r.blocked){showBar();if(window.skLock)window.skLock(r);throw new Error('')}
      if(!noCount&&counted()){trip();throw new Error('')}
    })}
  window.skAuth={
    precheck:function(){return lockCheck().then(function(){window.__skPre=true})},
    social:function(provider){
      if(provider!=='google'&&provider!=='azure')return Promise.reject(new Error('That sign-in is not switched on.'));
      return lockCheck(window.__skPre).then(function(){window.__skPre=false;
      try{sessionStorage.setItem('sk_oauth',provider);sessionStorage.setItem('sk_oauth_go',provider)}catch(e){}
      location.href=url+'/auth/v1/authorize?provider='+provider+(provider==='azure'?'&scopes=email':'')+'&redirect_to='+encodeURIComponent(base());
      return new Promise(function(){})});
    },
    login:function(id,pw){
      id=String(id||'').trim();
      return lockCheck().then(function(){
      /* the server looks the username up itself, so the browser never learns anybody's email */
      return fn({action:'login',identifier:id,password:pw})}).then(function(r){
        if(!(r.j&&r.j.access_token))return lockCheck(true).then(function(){return r});return r}).then(function(r){
        if(r.status===404||r.status===0)return legacyLogin(id,pw);
        if(r.j&&r.j.access_token){saveSession(r.j);setTimeout(home,600);return}
        if(r.j&&r.j.blocked&&window.skTerminated){window.skTerminated({email:/@/.test(id)?id:'',username:/@/.test(id)?'':id,reason:r.j.reason||'',code:r.j.code||'',until:r.j.until||''});return new Promise(function(){})}
        throw new Error(nice((r.j&&(r.j.error||r.j.msg||r.j.message))||''));
      });
    },
    reset:function(id){
      var m='If that account exists, a reset link is on its way to its email.';
      id=String(id||'').trim();
      return fn({action:'reset',identifier:id,redirect_to:base()}).then(function(r){
        if(r.status===404||r.status===0)return legacyReset(id);return m},function(){return m});
    }
  };
  function legacyReset(id){
    var m='If that account exists, a reset link is on its way to its email.';
    id=String(id||'').trim();
    if(!/@/.test(id))return Promise.resolve(m);
    return api('/auth/v1/recover?redirect_to='+encodeURIComponent(base()),{email:id.toLowerCase()}).then(function(){return m},function(){return m});
  }
  function legacyLogin(id,pw){
    if(!/@/.test(id))return Promise.reject(new Error('Username and phone login requires the login service. Please use your email or try again.'));
    return api('/auth/v1/token?grant_type=password',{email:id.toLowerCase(),password:pw}).then(function(j){saveSession(j);setTimeout(home,600)},function(er){
      /* blocked? show the termination screen instead of a vague error */
      return api('/rest/v1/rpc/account_status',{identifier:id}).then(function(b){
        if(b===true&&window.skTerminated){window.skTerminated({email:id,username:''});return new Promise(function(){})}
        throw er},function(){throw er})});
  }
  window.skAuth.signup=function(name,em,pw,un,ph){
      var chk=un?api('/rest/v1/rpc/username_available',{name:un}).catch(function(){return true}):Promise.resolve(true);
      return chk.then(function(free){if(free===false)throw new Error('That username is already taken.');
      return api('/auth/v1/signup',{email:em,password:pw,data:{full_name:name,username:un||'',phone:(ph||'').replace(/[^0-9+]/g,'')}})}).then(function(j){return j}).then(function(j){
        if(j&&j.access_token){saveSession(j);setTimeout(home,600);return 'Account created.'}
        return 'Almost done. Check your email and click the link to confirm.';
      });
    };
  window.skAuth.verifyEmailChange=function(em,code){
      if(!em||!code)return Promise.reject(new Error('Enter the 6-digit code from your email.'));
      return api('/auth/v1/verify',{type:'email_change',email:String(em).trim().toLowerCase(),token:String(code).trim()}).then(function(j){
        var tok=j&&j.access_token;
        try{localStorage.removeItem('sk_sess');localStorage.removeItem('sk_user')}catch(e){}
        if(tok){
          fetch(url+'/auth/v1/logout',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+tok,'Content-Type':'application/json'}}).catch(function(){});
        }
        return true;
      },function(er){
        if(/expired|invalid|otp|token/i.test((er&&er.message)||''))throw new Error('That code is wrong or has expired.');
        throw er;
      });
    };
  window.skAuth.resendEmailChange=function(em){
      if(!em)return Promise.reject(new Error('Email address missing.'));
      return api('/auth/v1/resend',{type:'email_change',email:String(em).trim().toLowerCase()}).then(function(){return true});
    };
  if(err&&/banned|blocked|user_banned/i.test(err+location.search+location.hash)){window.addEventListener('DOMContentLoaded',function(){if(window.skTerminated)window.skTerminated(null)});err=''}
  if(err&&/already|exists|registered|linked|another/i.test(err))err='This email already has an account, so a second one was not created.';
  if(err)window.addEventListener('DOMContentLoaded',function(){var f=document.querySelector('.aform:not([hidden]) .aalert');if(f){f.textContent=err+' Log in with your email or username and password, or use the button you used before.';f.className='aalert';f.hidden=false}});
})();
