/* Skaiya: its own sign in (email and password only). It uses the same Supabase database as SkillsKnowledge,
   but keeps its own session in this browser and never logs you in to the SkillsKnowledge website. */
(function(){
  var C=window.SK_CFG||{},url=(C.url||'').replace(/\/+$/,''),KEY='skaiya_sess';
  function rd(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
  function wr(s){try{if(s)localStorage.setItem(KEY,JSON.stringify(s));else localStorage.removeItem(KEY)}catch(e){}}
  function nice(m){
    if(/invalid login/i.test(m))return 'Wrong email or password.';
    if(/banned|blocked/i.test(m))return 'This account is blocked.';
    if(/not confirmed/i.test(m))return 'Please confirm your email first. Check your inbox.';
    if(/rate limit|too many|security purposes/i.test(m))return 'Too many tries. Please wait a minute and try again.';
    if(/password should|weak/i.test(m))return 'Please choose a stronger password (at least 8 characters).';
    if(/valid email|invalid format|unable to validate email/i.test(m))return 'Please type a valid email address.';
    return m||'Something went wrong. Please try again.';
  }
  function api(path,o){
    o=o||{};
    if(!url||!C.anon)return Promise.reject(new Error('Skaiya is not connected to its database yet.'));
    return fetch(url+path,{method:o.method||'POST',headers:{apikey:C.anon,'Content-Type':'application/json',Authorization:'Bearer '+(o.token||C.anon)},body:o.body==null?undefined:JSON.stringify(o.body)}).then(function(r){
      return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}
        if(!r.ok){var e=new Error(nice((j&&(j.msg||j.error_description||j.message||j.error))||''));e.status=r.status;throw e}return j})},
      function(){throw new Error('Cannot reach the server. Check your connection.')});
  }
  function keep(j){wr({access:j.access_token,refresh:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000})}
  function token(){
    var s=rd();if(!s)return Promise.resolve(null);
    if(s.exp>Date.now()+30000)return Promise.resolve(s.access);
    return api('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:s.refresh}}).then(function(j){keep(j);return j.access_token},function(){wr(null);return null});
  }
  function authed(path,o){return token().then(function(t){if(!t){var e=new Error('Please sign in again.');e.status=401;throw e}o=o||{};o.token=t;return api(path,o)})}
  var S=window.Skaiya={
    signedIn:function(){return !!rd()},
    login:function(em,pw){return api('/auth/v1/token?grant_type=password',{body:{email:String(em).trim().toLowerCase(),password:pw}}).then(keep)},
    signup:function(name,em,pw){var rt=/^https?:$/.test(location.protocol)?'?redirect_to='+encodeURIComponent(location.origin+'/skaiya-login'):'';return api('/auth/v1/signup'+rt,{body:{email:String(em).trim().toLowerCase(),password:pw,data:{full_name:name||'',skaiya:true}}}).then(function(j){if(j&&j.access_token){keep(j);return 'in'}return 'confirm'})},
    resend:function(em){return api('/auth/v1/resend',{body:{type:'signup',email:String(em).trim().toLowerCase()}})},
    recover:function(em){return api('/auth/v1/recover',{body:{email:String(em).trim().toLowerCase()}})},
    logout:function(){return token().then(function(t){if(t)return api('/auth/v1/logout',{token:t}).catch(function(){})}).then(function(){wr(null)})},
    state:function(){return authed('/rest/v1/rpc/skaiya_state',{body:{}})},
    save:function(n,h,b,av){return authed('/rest/v1/rpc/skaiya_save',{body:{p_name:n,p_handle:h,p_bio:b,p_avatar:av==null?null:av}})},
    password:function(pw){return authed('/auth/v1/user',{method:'PUT',body:{password:pw}})}
  };
  /* the top buttons change when someone is signed in */
  document.addEventListener('DOMContentLoaded',function(){
    if(!S.signedIn())return;
    var a=document.getElementById('sk-in'),b=document.getElementById('sk-up');
    if(a){a.textContent='Dashboard';a.href='skaiya-app.html'}
    if(b){b.textContent='Profile settings';b.href='skaiya-app.html#profile'}
  });
})();
