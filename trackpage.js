/* My orders: shows only the steps that were done (set in the admin page). The Order Key stays hidden until the account password is typed. */
(function(){
  var root=document.getElementById('tr-root');if(!root)return;
  var C=window.SK_CFG||{};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function pkr(n){n=Math.round(+n||0);return window.SKM&&SKM.fmt?SKM.fmt(n):'PKR '+n.toLocaleString('en-US')}
  function token(){try{var s=JSON.parse(localStorage.getItem('sk_sess')||'null');return s&&s.access||''}catch(e){return ''}}
  function email(){try{var u=JSON.parse(localStorage.getItem('sk_user')||'null');return u&&u.email||''}catch(e){return ''}}
  function prov(){try{var s=JSON.parse(localStorage.getItem('sk_sess')||'null');return s&&s.provider||'password'}catch(e){return 'password'}}
  function base(){return C.url.replace(/\/+$/,'')}
  function fmt(d){try{return new Date(d).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
  function rpc(fn,body,tok){return fetch(base()+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify(body||{})}).then(function(r){return r.json().catch(function(){return null}).then(function(j){if(!r.ok)throw new Error(j&&j.message||'failed');return j})})}
  function card(o){
    var st=(o.steps||[]).map(function(s){return '<li><i></i><span><b>'+esc(s.label)+'</b><small>'+esc(fmt(s.at))+'</small></span></li>'}).join('');
    return '<article class="tr-card" data-id="'+o.id+'"><header><div><b>'+esc(o.plan)+'</b><small>'+esc(o.item)+' · #'+o.id+' · '+esc(fmt(o.created_at))+'</small></div><span class="tr-amt">'+esc(pkr(o.amount))+'</span></header>'+
      (o.has_key?'<div class="tr-key"><span>Order Key</span><code data-k>&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;</code><button type="button" class="tr-show" data-show="'+o.id+'">Show</button></div><form class="tr-pw" hidden>'+(prov()!=='password'?'<p class="tr-hint">You sign in with '+esc(prov())+'. Set a password first in <a href="account">Profile and settings</a>, then use it here.</p>':'')+'<label>Type your account password to show the key<input type="password" autocomplete="current-password" required></label><div><button class="btn btn-solid btn-sm" type="submit">Show key</button> <button class="ct-clear" type="button" data-cancel>Cancel</button></div><p class="tr-msg" role="alert"></p></form>':'')+
      (st?'<ol class="tr-steps">'+st+'</ol>':'<p class="tr-wait">We have your order. Each step will appear here as soon as it is done.</p>')+'</article>';
  }
  function load(){
    if(!token()){root.innerHTML='<div class="ct-empty"><h2>Please log in</h2><p>Log in to see your orders.</p><a class="btn btn-solid" href="login.html">Log in</a></div>';return}
    if(!(C.url&&C.anon)){root.innerHTML='<p class="ct-sub">Tracking is not available right now.</p>';return}
    rpc('my_orders',{},token()).then(function(l){
      root.innerHTML=(l&&l.length)?'<div class="tr-list">'+l.map(card).join('')+'</div>':'<div class="ct-empty"><h2>No orders yet</h2><p>Your orders will appear here.</p><a class="btn btn-solid" href="index.html#work">See projects</a></div>';
    },function(){root.innerHTML='<p class="ct-sub">Could not load your orders. Please try again later.</p>'});
  }
  root.addEventListener('click',function(e){
    var s=e.target.closest('[data-show]');
    if(s){var c=s.closest('.tr-card');c.querySelector('.tr-pw').hidden=false;s.hidden=true;c.querySelector('input').focus();return}
    if(e.target.closest('[data-cancel]')){var c2=e.target.closest('.tr-card');c2.querySelector('.tr-pw').hidden=true;c2.querySelector('.tr-show').hidden=false;c2.querySelector('input').value=''}
  });
  root.addEventListener('submit',function(e){
    var f=e.target.closest('.tr-pw');if(!f)return;e.preventDefault();
    var c=f.closest('.tr-card'),id=+c.getAttribute('data-id'),pw=f.querySelector('input').value,m=f.querySelector('.tr-msg'),b=f.querySelector('button[type=submit]');
    m.textContent='';if(!pw)return;b.disabled=true;
    /* signing in again with the password makes a brand-new token; only that fresh token can read the key (the server checks it) */
    fetch(base()+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:C.anon,'Content-Type':'application/json'},body:JSON.stringify({email:email(),password:pw})})
      .then(function(r){return r.json().then(function(j){if(!r.ok||!j.access_token)throw new Error('pw');return j.access_token})})
      .then(function(t){return rpc('my_order_key',{p_id:id},t)})
      .then(function(k){
        f.querySelector('input').value='';f.hidden=true;var code=c.querySelector('[data-k]'),sb=c.querySelector('.tr-show');
        code.textContent=k||'-';sb.hidden=true;
        setTimeout(function(){code.textContent='\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022';sb.hidden=false},30000);
      },function(x){m.textContent=x&&x.message==='pw'?'That password is not right. If you sign in with Google, set a password first in Profile and settings.':'Could not show the key. Please try again.'})
      .then(function(){b.disabled=false});
  });
  load();
})();
