/* Appeal page: sends the appeal to Supabase (submit_appeal2). The X goes back to the login page.
   The answer is always the same, so nobody can use this form to find out who is registered. */
(function(){
  var $=function(s){return document.querySelector(s)};
  var f=$('#ap-form');if(!f)return;
  function say(t,bad){var e=$('#ap-st');e.textContent=t;e.className='ap-st'+(bad?' bad':'')}
  function sess(){try{return JSON.parse(localStorage.getItem('sk_sess')||'null')}catch(e){return null}}
  /* the block message sends people here with the details filled in */
  (function(){
    var q=new URLSearchParams(location.search),k=q.get('k'),i=q.get('i'),c=q.get('c');
    if(k&&/^(account|points|orders|email)$/.test(k))$('#ap-kind').value=k;
    if(i)$('#ap-id').value=i.slice(0,120);
    if(c)$('#ap-code').value=c.replace(/[^A-Za-z0-9-]/g,'').slice(0,20).toUpperCase();
    if(!i){try{var u=JSON.parse(localStorage.getItem('sk_user')||'null');if(u&&u.email&&k==='points')$('#ap-id').value=u.email}catch(e){}}
  })();
  f.addEventListener('submit',function(e){e.preventDefault();
    var C=window.SK_CFG||{},id=$('#ap-id').value.trim(),m=$('#ap-msg').value.trim(),k=$('#ap-kind').value,cd=$('#ap-code').value.trim();
    if(!id){say('Enter the email, username or phone of the account.',1);return}
    if(m.length<5){say('Please explain what happened.',1);return}
    var full=(cd?'Ticket/code from the user: '+cd.slice(0,20)+'\n':'')+m;full=full.slice(0,1000);
    if(!(C.url&&C.anon)){say('Sending is not set up yet.',1);return}
    var b=$('#ap-go'),s=sess(),tok=s&&s.exp>Date.now()?s.access:C.anon;b.disabled=true;say('Sending…');
    fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/submit_appeal2',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({p_kind:k,p_identifier:id,p_message:full})})
      .then(function(r){return r.json().catch(function(){return null})})
      .then(function(r){b.disabled=false;
        if(r==='ok'){f.hidden=true;$('#ap-done').hidden=false;window.scrollTo(0,0)}
        else say(r==='short'?'Please write a little more.':'Could not send. Please try again.',1)},
        function(){b.disabled=false;say('Could not send. Please try again.',1)});
  });
})();
