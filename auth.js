/* Login and sign-up page. No database is connected yet.
   To make it real, define window.skAuth before this file loads, for example with Supabase or Firebase:
   window.skAuth={
     login:function(email,password,remember){return Promise},
     signup:function(name,email,password){return Promise},
     social:function(provider){return Promise},
     reset:function(email){return Promise}
   };
   Each function should resolve on success or reject with an Error whose message is shown to the user. */
(function(){
  var forms={login:document.getElementById('f-login')};
  var suF=document.getElementById('f-signup'),evF=document.getElementById('f-email-verify');
  if(suF)forms.signup=suF;
  if(evF)forms.emailVerify=evF;
  var rsF=document.getElementById('f-reset');if(rsF)forms.reset=rsF;
  if(!forms.login)return;
  var evEmail='';
  function ok(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)}
  function show(v){
    for(var k in forms){
      if(!forms[k])continue;
      forms[k].hidden=k!==v;clear(forms[k]);
      /* the hidden form's fields are switched off so the browser only offers autofill for the form you can see */
      [].forEach.call(forms[k].querySelectorAll('input,button'),function(el){el.disabled=forms[k]!==forms[v]});
    }
    document.title=v==='login'?'SK Login':(v==='emailVerify'?'Verify Email — SK':(v==='reset'?'Reset password — SK':'SK Create account'));
    var f=forms[v]&&forms[v].querySelector('input');if(f)f.focus();
  }
  function clear(f){
    var a=f.querySelector('.aalert');if(a){a.hidden=true;a.textContent='';a.className='aalert'}
    [].forEach.call(f.querySelectorAll('.ae'),function(e){e.textContent=''});
    [].forEach.call(f.querySelectorAll('.af'),function(e){e.classList.remove('bad')});
  }
  function fieldErr(f,id,msg){
    var e=f.querySelector('.ae[data-for="'+id+'"]');if(e)e.textContent=msg;
    var i=document.getElementById(id),w=i&&i.closest('.af');if(w)w.classList.add('bad');
  }
  function alertBox(f,msg,good){var a=f.querySelector('.aalert');if(!a)return;a.textContent=msg;a.className='aalert'+(good?' ok':'');a.hidden=false}
  function call(name,args,f,okMsg){
    var api=window.skAuth&&window.skAuth[name];
    if(!api){alertBox(f,'The database is not connected yet, so nothing was sent or saved.');return}
    alertBox(f,'One moment...',true);
    api.apply(null,args).then(function(r){alertBox(f,typeof r==='string'?r:okMsg,true)},function(err){if(err&&err.message==='')clear(f);else alertBox(f,(err&&err.message)||'Something went wrong. Please try again.')});
  }
  [].forEach.call(document.querySelectorAll('[data-view-to]'),function(a){a.addEventListener('click',function(e){e.preventDefault();var v=a.dataset.viewTo;if(forms[v]){history.replaceState(null,'','#'+v);show(v)}})});
  [].forEach.call(document.querySelectorAll('[data-eye]'),function(b){b.addEventListener('click',function(){var i=b.parentNode.querySelector('input'),s=i.type==='password';i.type=s?'text':'password';b.setAttribute('aria-label',s?'Hide password':'Show password')})});
  [].forEach.call(document.querySelectorAll('[data-provider]'),function(b){b.addEventListener('click',function(){
    var f=b.closest('form');clear(f);
    if(!(window.skAuth&&window.skAuth.social)){call('social',[b.dataset.provider],f,'Signed in.');return}
    if(!window.skSx){call('social',[b.dataset.provider],f,'Signed in.');return}
    var p=b.dataset.provider,nm=p==='azure'?'Microsoft':'Google',ic=b.querySelector('svg');
    var go=function(){var r=window.skSx.run({name:nm,icon:ic?ic.outerHTML:'',from:b,steps:['Authenticating','Establishing a secure connection','Trusted connection','Connecting to '+nm],trustAt:2});
    r.done.then(function(){window.skAuth.social(p)})};
    if(window.skAuth.precheck)window.skAuth.precheck().then(go,function(){});else go();
  })});
  var forgot=document.querySelector('[data-forgot]'),rsEmail='',rsWait=0;
  function rsStep(n){var s1=document.getElementById('rs-s1'),s2=document.getElementById('rs-s2');s1.hidden=n!==1;s2.hidden=n!==2;
    [].forEach.call(s1.querySelectorAll('input,button'),function(el){el.disabled=n!==1});[].forEach.call(s2.querySelectorAll('input,button'),function(el){el.disabled=n!==2});
    document.getElementById('rs-sub').textContent=n===1?'Enter the 6-digit code sent to '+rsEmail+'.':'Identity confirmed. Choose your new password.';
    var f=(n===1?document.querySelector('#rs-otp input'):document.getElementById('rs-pw'));if(f){f.focus();if(n===1)[].forEach.call(document.querySelectorAll('#rs-otp input'),function(x){x.value=''})}}
  function rsCode(){return [].map.call(document.querySelectorAll('#rs-otp input'),function(x){return x.value}).join('')}
  function rsSend(f,again){
    var fn=window.skAuth&&window.skAuth.resetSend;if(!fn){alertBox(f,'The database is not connected yet, so nothing was sent or saved.');return}
    if(again&&Date.now()<rsWait){alertBox(forms.reset,'Please wait a few seconds before asking for another code.');return}
    rsWait=Date.now()+30000;
    if(!again){show('reset');rsStep(1)}else clear(forms.reset);
    fn(rsEmail).then(function(){if(again)alertBox(forms.reset,'A new code was sent to '+rsEmail+'.',true)},function(err){rsWait=0;alertBox(forms.reset,(err&&err.message)||'Could not send the code. Please try again.')});
  }
  if(forgot)forgot.addEventListener('click',function(e){
    e.preventDefault();var f=forms.login;clear(f);var em=document.getElementById('li-email').value.trim();
    if(!em){fieldErr(f,'li-email','Please enter your email address first.');return}
    if(!ok(em)){fieldErr(f,'li-email','To reset your password, enter the email address of your account.');return}
    rsEmail=em.toLowerCase();rsSend(f,false);
  });
  if(forms.reset){
    var rsr=document.getElementById('rs-resend'),rsb=document.getElementById('rs-back');
    if(rsr)rsr.addEventListener('click',function(e){e.preventDefault();rsSend(forms.reset,true)});
    var ins=[].slice.call(document.querySelectorAll('#rs-otp input'));
    ins.forEach(function(el,i){
      el.addEventListener('input',function(){el.value=el.value.replace(/\D/g,'').slice(-1);if(el.value&&ins[i+1])ins[i+1].focus();if(rsCode().length===6)forms.reset.requestSubmit?forms.reset.requestSubmit():0});
      el.addEventListener('keydown',function(e){if(e.key==='Backspace'&&!el.value&&ins[i-1]){ins[i-1].focus();ins[i-1].value=''}});
      el.addEventListener('paste',function(e){var d=((e.clipboardData||window.clipboardData).getData('text')||'').replace(/\D/g,'').slice(0,6);if(!d)return;e.preventDefault();d.split('').forEach(function(ch,k){if(ins[k])ins[k].value=ch});(ins[Math.min(d.length,5)]).focus();if(d.length===6&&forms.reset.requestSubmit)forms.reset.requestSubmit()})});
    if(rsb)rsb.addEventListener('click',function(e){e.preventDefault();show('login')});
    forms.reset.addEventListener('submit',function(e){
      e.preventDefault();var f=forms.reset;clear(f);var s1=!document.getElementById('rs-s1').hidden;
      if(s1){
        var code=rsCode();
        if(code.length<6){fieldErr(f,'rs-code','Type the 6-digit code from your email.');return}
        alertBox(f,'Checking the code…',true);
        window.skAuth.resetVerify(rsEmail,code).then(function(){clear(f);rsStep(2)},function(err){clear(f);fieldErr(f,'rs-code',(err&&err.message)||'That code is wrong or has expired.')});
        return}
      var p1=document.getElementById('rs-pw').value,p2=document.getElementById('rs-pw2').value,bad=false;
      if(p1.length<8){fieldErr(f,'rs-pw','Use at least 8 characters.');bad=true}
      if(p2!==p1){fieldErr(f,'rs-pw2','The two passwords do not match.');bad=true}
      if(bad)return;
      alertBox(f,'Saving…',true);
      window.skAuth.resetSave(p1).then(function(){
        show('login');var li=document.getElementById('li-email');if(li)li.value=rsEmail;var pw=document.getElementById('li-pw');if(pw)pw.value='';
        alertBox(forms.login,'Your password was changed. Log in with your new password.',true)},function(err){clear(f);alertBox(f,(err&&err.message)||'Could not save the password. Please try again.')});
    });
  }
  forms.login.addEventListener('submit',function(e){
    e.preventDefault();var f=forms.login;clear(f);
    var em=document.getElementById('li-email').value.trim(),pw=document.getElementById('li-pw').value;
    if(!em&&!pw){alertBox(f,'Please fill in the required fields.');fieldErr(f,'li-email','This is required.');fieldErr(f,'li-pw','Password is required.');return}
    var bad=false;
    if(!em){fieldErr(f,'li-email','Please enter your email, username or phone.');bad=true}
    if(!pw){fieldErr(f,'li-pw','Please enter your password.');bad=true}
    if(bad)return;
    call('login',[em,pw,f.elements.remember.checked],f,'Welcome back.');
  });
  if(forms.signup)forms.signup.addEventListener('submit',function(e){
    e.preventDefault();var f=forms.signup;clear(f);
    var un=document.getElementById('su-user').value.trim(),ph=document.getElementById('su-phone').value.trim(),n=document.getElementById('su-name').value.trim(),em=document.getElementById('su-email').value.trim(),pw=document.getElementById('su-pw').value,p2=document.getElementById('su-pw2').value,t=document.getElementById('su-terms').checked;
    if(!n&&!un&&!em&&!pw&&!p2){fieldErr(f,'su-user','Username is required.');alertBox(f,'Please fill in the required fields.');fieldErr(f,'su-name','Name is required.');fieldErr(f,'su-email','Email is required.');fieldErr(f,'su-pw','Password is required.');fieldErr(f,'su-pw2','Confirm your password.');return}
    var bad=false;
    if(!n){fieldErr(f,'su-name','Please enter your name.');bad=true}
    if(!un){fieldErr(f,'su-user','Please choose a username.');bad=true}
    else if(!/^[a-z0-9_.]{3,20}$/i.test(un)){fieldErr(f,'su-user','3-20 letters, numbers, . or _ only.');bad=true}
    if(ph&&!/^\+?[0-9 ()-]{7,18}$/.test(ph)){fieldErr(f,'su-phone','Enter a valid phone number.');bad=true}
    if(!em){fieldErr(f,'su-email','Please enter your email.');bad=true}
    else if(!ok(em)){fieldErr(f,'su-email','Please enter a valid email address.');bad=true}
    if(!pw){fieldErr(f,'su-pw','Please enter a password.');bad=true}
    else if(pw.length<8){fieldErr(f,'su-pw','Password must be at least 8 characters.');bad=true}
    if(!p2){fieldErr(f,'su-pw2','Confirm your password.');bad=true}
    else if(pw&&p2!==pw){fieldErr(f,'su-pw2','Does not match.');bad=true}
    if(!t){fieldErr(f,'su-terms','Please accept the terms to continue.');bad=true}
    if(bad)return;
    call('signup',[n,em,pw,un,ph],f,'Account created.');
  });
  if(forms.emailVerify){
    var evCodeIn=document.getElementById('ev-code'),evRes=document.getElementById('ev-resend'),evBack=document.getElementById('ev-back');
    if(evCodeIn)evCodeIn.addEventListener('input',function(){this.value=this.value.replace(/\D/g,'')});
    if(evBack)evBack.addEventListener('click',function(e){e.preventDefault();try{history.replaceState(null,'',location.pathname)}catch(er){}show('login')});
    if(evRes)evRes.addEventListener('click',function(e){
      e.preventDefault();if(!evEmail)return;
      var fn=window.skAuth&&window.skAuth.resendEmailChange;if(!fn)return;
      alertBox(forms.emailVerify,'Sending new code…',true);
      fn(evEmail).then(function(){alertBox(forms.emailVerify,'A new 6-digit code is on its way to '+evEmail+'.',true)},function(err){alertBox(forms.emailVerify,(err&&err.message)||'Could not resend code.')});
    });
    forms.emailVerify.addEventListener('submit',function(e){
      e.preventDefault();var f=forms.emailVerify;clear(f);
      var code=(evCodeIn&&evCodeIn.value||'').trim();
      if(code.length<6){fieldErr(f,'ev-code','Type the 6-digit code from your email.');return}
      var fn=window.skAuth&&window.skAuth.verifyEmailChange;
      if(!fn){alertBox(f,'The database is not connected yet.');return}
      var btn=f.querySelector('.abtn');if(btn){btn.disabled=true;btn.textContent='Verifying…'}
      fn(evEmail,code).then(function(){
        if(btn){btn.disabled=false;btn.textContent='Verify email'}
        try{history.replaceState(null,'',location.pathname)}catch(er){}
        show('login');
        var liEm=document.getElementById('li-email'),liPw=document.getElementById('li-pw');
        if(liEm)liEm.value=evEmail;
        alertBox(forms.login,'Email updated! Please log in with your new email and password.',true);
        if(liPw)liPw.focus();
      },function(err){
        if(btn){btn.disabled=false;btn.textContent='Verify email'}
        fieldErr(f,'ev-code',(err&&err.message)||'That code is wrong or has expired.');
      });
    });
  }

  /* when the browser (or the user) fills a field, drop that field's error straight away */
  [].forEach.call(document.querySelectorAll('.af input,.pwrap input'),function(i){
    function fill(){
      if(!i.value)return;
      var w=i.closest('.af');if(w)w.classList.remove('bad');
      var e=w&&w.querySelector('.ae');if(e)e.textContent='';
    }
    ['input','change','animationstart'].forEach(function(ev){i.addEventListener(ev,fill)});
  });
  var q=new URLSearchParams(location.search);
  if(q.get('email_change')==='1'&&q.get('email')&&forms.emailVerify){
    evEmail=q.get('email').trim().toLowerCase();
    var sub=document.getElementById('ev-sub');
    if(sub)sub.textContent='We sent a 6-digit verification code to '+evEmail+'. Enter the code below, then log in again with your new email.';
    show('emailVerify');
  }else{
    show(location.hash==='#signup'&&forms.signup?'signup':'login');
    var pre=q.get('prefill');
    if(pre){var li=document.getElementById('li-email');if(li)li.value=pre;var lp=document.getElementById('li-pw');if(lp)lp.focus()}
    if(q.get('pw_changed')==='1'&&forms.login)alertBox(forms.login,'Your password was changed. Please log in again with your new password.',true);
  }
})();
