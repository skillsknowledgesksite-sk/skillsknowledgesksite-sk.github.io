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
  var REASONS=['I changed my mind','I ordered by mistake','I found another option','The price is too high','Other'];
  /* cancel (until In processing is pressed) and rating (after Delivered) */
  function extra(o){
    var h='';
    if(o.status==='cancelled'){
      h+='<div class="tr-act"><button type="button" class="tr-cx off" disabled>Cancelled</button><span class="tr-i" tabindex="0" aria-label="Reason">i<span class="tr-tip">'+esc(o.cancel_reason||'No reason was given.')+'</span></span></div>';
    }else if(o.can_cancel){
      h+='<div class="tr-act"><button type="button" class="tr-cx" data-cx="'+o.id+'">Cancel order</button></div><form class="tr-cxf" hidden><label>Why do you want to cancel?<select>'+REASONS.map(function(r){return '<option>'+esc(r)+'</option>'}).join('')+'</select></label><label>Note (optional)<input maxlength="200" autocomplete="off"></label><div><button class="btn btn-solid btn-sm" type="submit">Cancel this order</button> <button class="ct-clear" type="button" data-cxno>Keep it</button></div><p class="tr-msg" role="alert"></p></form>';
    }
    if(o.delivered&&o.status!=='cancelled'){
      if(o.my_rating){h+='<div class="tr-rated"><span>Your rating</span>'+(window.SKRATE?SKRATE.html(o.my_rating,20):'')+'<b>'+o.my_rating+'</b></div>'}
      else h+='<form class="tr-rate" data-rid="'+o.id+'"><b>How was your order?</b><p>Your order is delivered. Please rate your experience.</p><div class="tr-rin"></div><textarea maxlength="300" rows="2" placeholder="Add a comment (optional)"></textarea><div><button class="btn btn-solid btn-sm" type="submit">Send rating</button></div><p class="tr-msg" role="alert"></p></form>';
    }
    return h;
  }
  function card(o){
    var st=(o.steps||[]).map(function(s){return '<li><i></i><span><b>'+esc(s.label)+'</b><small>'+esc(fmt(s.at))+'</small></span></li>'}).join('');
    return '<article class="tr-card" data-id="'+o.id+'"><header><div><b>'+esc(o.plan)+'</b><small>'+esc(o.item)+' · #'+o.id+' · '+esc(fmt(o.created_at))+'</small></div><span class="tr-amt">'+esc(pkr(o.amount))+'</span></header>'+
      (o.has_key?'<div class="tr-key"><span>Order Key</span><code data-k>&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;</code><button type="button" class="tr-show" data-show="'+o.id+'">Show</button></div><form class="tr-pw" hidden>'+(prov()!=='password'?'<p class="tr-hint">You sign in with '+esc(prov())+'. Set a password first in <a href="account">Profile and settings</a>, then use it here.</p>':'')+'<label>Type your account password to show the key<input type="password" autocomplete="current-password" required></label><div><button class="btn btn-solid btn-sm" type="submit">Show key</button> <button class="ct-clear" type="button" data-cancel>Cancel</button></div><p class="tr-msg" role="alert"></p></form>':'')+
      (st?'<ol class="tr-steps">'+st+'</ol>':'<p class="tr-wait">We have your order. Each step will appear here as soon as it is done.</p>')+extra(o)+'</article>';
  }
  function load(){
    if(!token()){root.innerHTML='<div class="ct-empty"><h2>Please log in</h2><p>Log in to see your orders.</p><a class="btn btn-solid" href="login.html">Log in</a></div>';return}
    if(!(C.url&&C.anon)){root.innerHTML='<p class="ct-sub">Tracking is not available right now.</p>';return}
    rpc('my_orders',{},token()).then(function(l){
      root.innerHTML=(l&&l.length)?'<div class="tr-list">'+l.map(card).join('')+'</div>':'<div class="ct-empty"><h2>No orders yet</h2><p>Your orders will appear here.</p><a class="btn btn-solid" href="index.html#work">See projects</a></div>';
        [].forEach.call(root.querySelectorAll('.tr-rate'),function(f){var w=SKRATE&&SKRATE.input(f.querySelector('.tr-rin'),{onchange:function(v){f._v=v}});f._w=w});
        rpc('my_downloads',{},token()).then(function(dl){(dl||[]).forEach(function(d){var c=root.querySelector('.tr-card[data-id="'+d.id+'"]');if(c&&!c.querySelector('.tr-dl'))c.insertAdjacentHTML('beforeend','<div class="tr-act"><a class="btn btn-solid btn-sm tr-dl" href="download.html?k='+encodeURIComponent(d.key)+'">Download your files</a></div>')})},function(){});
    },function(){root.innerHTML='<p class="ct-sub">Could not load your orders. Please try again later.</p>'});
  }
  root.addEventListener('click',function(e){
    var s=e.target.closest('[data-show]');
    if(s){var c=s.closest('.tr-card');c.querySelector('.tr-pw').hidden=false;s.hidden=true;c.querySelector('input').focus();return}
    var cx=e.target.closest('[data-cx]');if(cx){var cf=cx.closest('.tr-card').querySelector('.tr-cxf');cf.hidden=false;cx.hidden=true;return}
    if(e.target.closest('[data-cxno]')){var c3=e.target.closest('.tr-card');c3.querySelector('.tr-cxf').hidden=true;c3.querySelector('[data-cx]').hidden=false;return}
    if(e.target.closest('[data-cancel]')){var c2=e.target.closest('.tr-card');c2.querySelector('.tr-pw').hidden=true;c2.querySelector('.tr-show').hidden=false;c2.querySelector('input').value=''}
  });
  root.addEventListener('submit',function(e){
    var cf=e.target.closest('.tr-cxf');
    if(cf){e.preventDefault();var cd=cf.closest('.tr-card'),why=cf.querySelector('select').value,nt=cf.querySelector('input').value.trim(),mm=cf.querySelector('.tr-msg'),bb=cf.querySelector('button[type=submit]');bb.disabled=true;mm.textContent='';
      rpc('cancel_my_order',{p_order:+cd.getAttribute('data-id'),p_reason:(why+(nt?': '+nt:'')).slice(0,240)},token()).then(load,function(x){bb.disabled=false;mm.textContent=/started|processing/i.test(x.message||'')?'This order is already in processing, so it cannot be cancelled now.':'Could not cancel. Please try again.'});return}
    var rf=e.target.closest('.tr-rate');
    if(rf){e.preventDefault();var rm=rf.querySelector('.tr-msg'),rb=rf.querySelector('button[type=submit]');if(!rf._v){rm.textContent='Please choose a star rating.';return}rb.disabled=true;
      rpc('rate_order',{p_order:+rf.getAttribute('data-rid'),p_rating:rf._v,p_comment:rf.querySelector('textarea').value.trim()},token()).then(load,function(x){rb.disabled=false;rm.textContent='Could not send your rating. Please try again.'});return}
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
