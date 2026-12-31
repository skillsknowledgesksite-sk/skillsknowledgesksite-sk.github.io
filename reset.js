/* Forgot password: the same full-screen card used to create an account.
   email -> 6-digit code from the email -> new password -> done.
   Needs config.js (Supabase) and auth.css. In Supabase > Authentication > Emails > "Reset Password" the message
   must carry {{ .Token }} so the email contains the 6-digit code. */
(function(){
  'use strict';
  var C=window.SK_CFG||{},url=(C.url||'').replace(/\/+$/,''),ready=!!(C.url&&C.anon),web=/^https?:$/.test(location.protocol);
  var EYE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var el=null,email='',tok='',coolT=0,cool=0,opt={};

  function $(s){return el.querySelector(s)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function nice(m){
    if(/rate limit|too many|security purposes|seconds/i.test(m))return 'Too many tries. Please wait a minute and try again.';
    if(/expired|invalid|otp|token/i.test(m))return 'That code is wrong or has expired.';
    if(/valid email|invalid format/i.test(m))return 'Enter a real email address.';
    if(/should be different|same/i.test(m))return 'Choose a password you have not used before.';
    if(/password should|weak|least/i.test(m))return 'Please choose a stronger password.';
    return m||'Something went wrong. Please try again.';
  }
  function api(path,body,token,method){
    var h={apikey:C.anon,'Content-Type':'application/json'};if(token)h.Authorization='Bearer '+token;
    return fetch(url+path,{method:method||'POST',headers:h,body:body?JSON.stringify(body):undefined}).then(function(r){
      return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}
        if(!r.ok){throw new Error(nice((j&&(j.msg||j.error_description||j.message||j.error))||''))}return j})},
      function(){throw new Error('Cannot reach the server. Check your connection.')});
  }
  function say(id,t,c){var m=$('#'+id);if(m){m.textContent=t||'';m.className='su-msg'+(c?' '+c:'')}}
  function busy(b,on,label){b.disabled=on;if(label)b.textContent=label}
  function show(n){
    [].forEach.call(el.querySelectorAll('.su-step'),function(s){s.hidden=+s.dataset.s!==n});
    var bar=$('#rs-bar');if(bar)bar.style.width=[25,55,85,100][n]+'%';
    var f=el.querySelector('.su-step:not([hidden]) input');if(f)setTimeout(function(){f.focus()},40);
  }
  function close(){if(!el)return;clearInterval(coolT);var gone=el;gone.classList.add('out');setTimeout(function(){gone.remove()},220);el=null;tok='';document.body.style.overflow=''}

  function startCool(){
    cool=60;clearInterval(coolT);var b=$('#rs-resend');b.disabled=true;b.textContent='Send a new code (60)';
    coolT=setInterval(function(){cool--;if(!el){clearInterval(coolT);return}
      if(cool<=0){clearInterval(coolT);b.disabled=false;b.textContent='Send a new code'}else b.textContent='Send a new code ('+cool+')'},1000);
  }
  function send(again){
    if(!ready){say(again?'rs-m1':'rs-m0','The database is not connected yet, so nothing was sent.','bad');return Promise.reject()}
    return api('/auth/v1/recover',{email:email}).then(function(){
      if(again)say('rs-m1','A new code is on its way.','ok')},function(er){say(again?'rs-m1':'rs-m0',er.message,'bad');throw er});
  }
  function stepEmail(){
    var v=$('#rs-em').value.trim().toLowerCase(),b=$('#rs-em').closest('form').querySelector('.btn');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){say('rs-m0','Enter the email address of your account.','bad');return}
    email=v;busy(b,true,'Sending code…');say('rs-m0','');
    send(false).then(function(){
      busy(b,false,'Next');
      $('#rs-sent').textContent='We sent a 6-digit code to '+email+'. Open your email, copy the code and type it here. It may take a minute. Check Spam if you do not see it.';
      $('#rs-code').value='';say('rs-m1','');startCool();show(1)},function(){busy(b,false,'Next')});
  }
  function stepCode(){
    var c=$('#rs-code').value.trim(),b=$('#rs-code').closest('form').querySelector('.btn');
    if(c.length<6){say('rs-m1','Type the 6-digit code from your email.','bad');return}
    busy(b,true,'Checking…');say('rs-m1','');
    api('/auth/v1/verify',{type:'recovery',email:email,token:c}).then(function(j){
      busy(b,false,'Verify');
      if(!j||!j.access_token){say('rs-m1','That code is wrong or has expired.','bad');return}
      tok=j.access_token;show(2)},function(er){busy(b,false,'Verify');say('rs-m1',er.message,'bad')});
  }
  function stepPw(){
    var p=$('#rs-pw').value,p2=$('#rs-pw2').value,b=$('#rs-pw').closest('form').querySelector('.btn');
    if(p.length<8||!/[a-z]/i.test(p)||!/[0-9]/.test(p)){say('rs-m2','Use at least 8 characters with a letter and a number.','bad');return}
    if(p!==p2){say('rs-m2','The two passwords are not the same.','bad');return}
    busy(b,true,'Saving…');say('rs-m2','');
    api('/auth/v1/user',{password:p,data:{pw_changed_at:new Date().toISOString()}},tok,'PUT').then(function(){
      return api('/auth/v1/logout',null,tok).catch(function(){})}).then(function(){
      try{localStorage.removeItem('sk_sess');sessionStorage.removeItem('sk_sess')}catch(e){}
      tok='';show(3);
      setTimeout(function(){
        if(opt.onDone){var em=email;close();opt.onDone(em)}
        else location.href=(web?'login':'login.html')+'?pwdone=1'},1600);
    },function(er){busy(b,false,'Save password');say('rs-m2',er.message,'bad')});
  }
  function field(id,label,type,extra){return '<div class="af"><label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" placeholder=" " '+(extra||'')+'></div>'}

  function open(prefill,o){
    if(el)return;opt=o||{};email=prefill||'';
    el=document.createElement('div');el.className='su';el.style.zIndex='300';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','rs-h');
    el.innerHTML='<div class="su-load" aria-hidden="true" style="z-index:301"><i id="rs-bar"></i></div><div class="su-card">'+
      '<div class="su-top"><span class="su-logo"><img src="skaiya-logo.svg?v=2" alt=""><b>Skaiya</b></span></div>'+
      '<form class="su-step" data-s="0" novalidate><h2 id="rs-h">What is your email?</h2><p class="su-sub">Enter the email of your SkillsKnowledge account. We will send a 6-digit code to it.</p>'+
        field('rs-em','Email','email','autocomplete="email" autocapitalize="off" spellcheck="false" value="'+esc(email)+'"')+'<p class="su-msg" id="rs-m0" role="alert"></p>'+
        '<div class="su-row"><button class="su-link" type="button" id="rs-x">Back to log in</button><button class="btn btn-solid" type="submit">Next</button></div></form>'+
      '<form class="su-step" data-s="1" hidden novalidate><h2>Check your email</h2><p class="su-sub" id="rs-sent"></p>'+
        '<div class="af su-code"><label for="rs-code">Code</label><input id="rs-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder=" "></div><p class="su-msg" id="rs-m1" role="alert"></p>'+
        '<div class="su-row"><button class="su-link" type="button" id="rs-resend">Send a new code</button><button class="btn btn-solid" type="submit">Verify</button></div></form>'+
      '<form class="su-step" data-s="2" hidden novalidate><h2>Create a new password</h2><p class="su-sub">At least 8 characters, with a letter and a number.</p>'+
        '<div class="af"><label for="rs-pw">New password</label><div class="pwrap"><input id="rs-pw" type="password" placeholder=" " autocomplete="new-password"><button class="eye" type="button" aria-label="Show password" data-eye>'+EYE+'</button></div></div>'+
        '<div class="af"><label for="rs-pw2">Confirm new password</label><div class="pwrap"><input id="rs-pw2" type="password" placeholder=" " autocomplete="new-password"></div></div><p class="su-msg" id="rs-m2" role="alert"></p>'+
        '<div class="su-row"><span></span><button class="btn btn-solid" type="submit">Save password</button></div></form>'+
      '<div class="su-step su-done" data-s="3" hidden><svg class="su-tick" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="46"/><path d="M28 50l14 14 27-30"/></svg><h2>Password changed</h2><p class="su-sub">Now log in with your new password.</p></div>'+
    '</div>';
    document.body.appendChild(el);document.body.style.overflow='hidden';
    el.addEventListener('submit',function(e){e.preventDefault();[stepEmail,stepCode,stepPw][+e.target.dataset.s]()});
    $('#rs-x').addEventListener('click',close);
    $('#rs-resend').addEventListener('click',function(){startCool();send(true).catch(function(){})});
    $('#rs-code').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'')});
    $('[data-eye]').addEventListener('click',function(){var i=$('#rs-pw'),s=i.type==='password';i.type=s?'text':'password';$('#rs-pw2').type=i.type;this.setAttribute('aria-label',s?'Hide password':'Show password')});
    document.addEventListener('keydown',function k(e){if(!el){document.removeEventListener('keydown',k);return}if(e.key==='Escape')close()});
    show(0);
  }
  window.skReset={open:open};
})();
