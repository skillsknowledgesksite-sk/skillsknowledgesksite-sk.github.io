/* My orders: shows only the steps that were done (set in the admin page). The Order Key stays hidden until the account password is typed. */
(function(){
  var root=document.getElementById('tr-root');if(!root)return;
  var C=window.SK_CFG||{};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function pkr(n){n=Math.round(+n||0);return window.SKM&&SKM.fmt?SKM.fmt(n):'PKR '+n.toLocaleString('en-US')}
  function token(){if(window.SKTok)return window.SKTok();try{var s=JSON.parse(localStorage.getItem('sk_sess')||'null');return s&&s.access||''}catch(e){return ''}}
  function email(){try{var u=JSON.parse(localStorage.getItem('sk_user')||'null');return u&&u.email||''}catch(e){return ''}}
  function jwtU(){try{var s=JSON.parse(localStorage.getItem('sk_sess')||'null'),p=JSON.parse(atob(String(s.access).split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return p}catch(e){return null}}
  function hasPw(){var p=jwtU();if(!p)return false;try{if(localStorage.getItem('sk_haspw')===p.sub)return true}catch(e){}var m=p.user_metadata||{},a=p.app_metadata||{};return !!m.pw_changed_at||a.provider==='email'}
  function prov(){try{var s=JSON.parse(localStorage.getItem('sk_sess')||'null');return s&&s.provider||'password'}catch(e){return 'password'}}
  function base(){return C.url.replace(/\/+$/,'')}
  function fmtD(d){try{return new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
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
      else h+='<details class="tr-rt"><summary><span>Set Rate</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><form class="tr-rate" data-rid="'+o.id+'"><div class="tr-rin"></div><textarea maxlength="300" rows="2" placeholder="Add a comment (optional)"></textarea><div><button class="btn btn-solid btn-sm" type="submit">Send rating</button></div><p class="tr-msg" role="alert"></p></form></details>';
    }
    return h;
  }
  function card(o){
    if(o.archived)return '<article class="tr-card tr-old" data-id="'+o.id+'"><header><div><b>'+esc(o.plan||o.item||'Order')+'</b><small>Order code '+esc(o.key||('#'+o.id))+' · received '+esc(fmt(o.created_at))+'</small></div>'+(o.my_rating&&window.SKRATE?'<span class="tr-amt">'+SKRATE.html(o.my_rating,16)+'</span>':'')+'</header><div class="tr-act"><span class="tr-oldnote">Older than 30 days. Only the short entry is kept.</span><button type="button" class="tr-cx" data-hide="'+o.id+'">Remove from my list</button></div></article>';
    var st=(o.steps||[]).map(function(s){return '<li><i></i><span><b>'+esc(s.label)+'</b><small>'+esc(fmt(s.at))+'</small></span></li>'}).join('');
    var last=(o.steps||[]).length?o.steps[o.steps.length-1].label:'Order received',stl=o.status==='cancelled'?'Cancelled':(o.delivered?'Delivered':last),
      dv=(o.steps||[]).filter(function(s){return /^(delivered|files sent)$/i.test(String(s.label).trim())}).pop();
    var meta='<div class="tr-meta"><div><i class="tr-ic a"></i><span><small>Status</small><b>'+esc(stl)+'</b></span></div><div><i class="tr-ic b"></i><span><small>'+(o.delivered?'Delivered on':'Estimated delivery')+'</small><b>'+esc(o.status==='cancelled'?'-':o.delivered?fmtD(dv?dv.at:o.last_at):(o.est_at?fmtD(o.est_at):'To be confirmed'))+'</b></span></div><div><i class="tr-ic c"></i><span><small>Last updated</small><b>'+esc(fmt(o.last_at||o.created_at))+'</b></span></div></div>'+
      (o.chat_n>0?'<button type="button" class="tr-msgb" data-chat="'+o.id+'">Messages from us<em>'+o.chat_n+'</em>'+(o.chat_new?'<i class="tr-dot" title="New message"></i>':'')+'</button>':'');
    return '<article class="tr-card'+(o.chat_n>0?' tr-chatable':'')+'" data-id="'+o.id+'"><header><div><b>'+esc(o.plan)+(o.chat_new?'<i class="tr-dot" aria-label="New message"></i>':'')+'</b><small>'+esc(o.item)+' · #'+o.id+' · '+esc(fmt(o.created_at))+'</small></div><span class="tr-amt">'+esc(pkr(o.amount))+'</span>'+(EDITABLE.indexOf(+o.id)>-1?'<button type="button" class="tr-pen" data-cedit="'+o.id+'" aria-label="Edit this order" title="Edit this order"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>':'')+'</header>'+meta+
      (o.has_key?'<div class="tr-key"><span>Order Key</span><code data-k>&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;</code><button type="button" class="tr-show" data-show="'+o.id+'">Show</button></div><form class="tr-pw" hidden>'+(prov()!=='password'&&!hasPw()?'<p class="tr-hint">You sign in with '+esc(prov())+'. Set a password first in <a href="account">Profile and settings</a>, then use it here.</p>':'')+'<label>Type your account password to show the key<input type="password" autocomplete="current-password" required></label><div><button class="btn btn-solid btn-sm" type="submit">Show key</button> <button class="ct-clear" type="button" data-cancel>Cancel</button></div><p class="tr-msg" role="alert"></p></form>':'')+
      (st?'<ol class="tr-steps">'+st+'</ol>':'<p class="tr-wait">We have your order. Each step will appear here as soon as it is done.</p>')+extra(o)+'</article>';
  }
  var LAST=[],EDITABLE=[];
  function firstRate(){rpc('my_first_rate',{},token()).then(function(r){if(r&&r.need&&window.SKFirstRate)SKFirstRate.open({order:r,token:token,onDone:load})},function(){})}
  function load(){
    if(!token()){root.innerHTML='<div class="ct-empty"><h2>Please log in</h2><p>Log in to see your orders.</p><a class="btn btn-solid" href="login.html">Log in</a></div>';return}
    if(!(C.url&&C.anon)){root.innerHTML='<p class="ct-sub">Tracking is not available right now.</p>';return}
    rpc('cco_editable',{},token()).then(function(a){EDITABLE=(a||[]).map(Number)},function(){EDITABLE=[]}).then(function(){return rpc('my_orders',{},token())}).then(function(l){
      LAST=l||[];var hasOld=LAST.some(function(x){return x.archived});
      root.innerHTML=(l&&l.length)?(hasOld?'<div class="tr-tools"><button type="button" class="tr-cx" data-csv="1">Export old orders (CSV)</button></div>':'')+'<div class="tr-list">'+l.map(card).join('')+'</div>':'<div class="ct-empty"><h2>No orders yet</h2><p>Your orders will appear here.</p><a class="btn btn-solid" href="index.html#work">See projects</a></div>';
        [].forEach.call(root.querySelectorAll('.tr-rate'),function(f){var w=SKRATE&&SKRATE.input(f.querySelector('.tr-rin'),{onchange:function(v){f._v=v}});f._w=w});
        rpc('my_downloads',{},token()).then(function(dl){(dl||[]).forEach(function(d){var c=root.querySelector('.tr-card[data-id="'+d.id+'"]');if(c&&!c.querySelector('.tr-dl'))c.insertAdjacentHTML('beforeend','<div class="tr-act"><a class="btn btn-solid btn-sm tr-dl" href="download.html?k='+encodeURIComponent(d.key)+'">Download your files</a></div>')})},function(){});
      LAST.forEach(function(o){if(!o.archived&&o.delivered){var c=root.querySelector('.tr-card[data-id="'+o.id+'"]');if(c&&!c.querySelector('.tr-eco'))c.insertAdjacentHTML('beforeend','<div class="tr-act"><button type="button" class="btn btn-ghost btn-sm tr-eco" data-eco="'+o.id+'" data-plan="'+esc(o.plan||'')+'">ECO · Edit my order</button></div>')}});
      /* the steps of each edit request (ECO) as a second column with a black heading */
      rpc('my_eco_steps',{},token()).then(function(ec){(ec||[]).forEach(function(e){var c=root.querySelector('.tr-card[data-id="'+e.order_id+'"]');if(!c)return;var ol=c.querySelector('.tr-steps');if(!ol)return;
        var cols=ol.parentNode.classList.contains('tr-cols')?ol.parentNode:null;if(!cols){cols=document.createElement('div');cols.className='tr-cols';ol.parentNode.insertBefore(cols,ol);var mc=document.createElement('div');mc.className='tr-mainc';mc.innerHTML='<h4>Order</h4>';mc.appendChild(ol);cols.appendChild(mc)}
        var col=document.createElement('div');col.className='tr-ecoc';
        col.innerHTML='<h4>ECO '+e.seq+(e.status==='closed'?' · closed':'')+'</h4><ol class="tr-steps">'+((e.steps||[]).length?e.steps.map(function(x){return '<li><i></i><span><b>'+esc(x.label)+'</b><small>'+esc(fmt(x.at))+'</small></span></li>'}).join(''):'<li><span><b>Received</b><small>We will update the steps here.</small></span></li>')+'</ol>';
        cols.appendChild(col)})},function(){});
      firstRate();
    },function(){root.innerHTML='<p class="ct-sub">Could not load your orders. Please try again later.</p>'});
  }
  /* the order chat: the customer only reads and answers polls */
  function fnUrl(){return base()+'/functions/v1/sk-chat'}
  function fileUrl(order,path){return fetch(fnUrl(),{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify({a:'get',order:order,path:path})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'x');return j.url})})}
  function chatMsg(m,oid){
    var h='<div class="trc-m">'+(m.body?'<p>'+esc(m.body)+'</p>':'');
    if(m.files&&m.files.length)h+='<div class="trc-f">'+m.files.map(function(f){var vid=/\.(mp4|webm|mov|m4v|ogv)$/i.test(f.name||f.path||''),img=/\.(png|jpe?g|gif|webp|avif|svg)$/i.test(f.name||f.path||'');return '<div class="trc-fi" data-cp="'+esc(f.path)+'" data-k="'+(vid?'v':img?'i':'f')+'" data-n="'+esc(f.name||'file')+'"><span>'+esc(f.name||'file')+'</span></div>'}).join('')+'</div>';
    if(m.kind==='poll'){var pk=m.picks||[];h+='<form class="trc-poll" data-mid="'+m.id+'"><small>'+(m.multi?'Choose one or more':'Choose one')+'</small>'+(m.options||[]).map(function(t,i){var on=pk.indexOf(i)>-1;return '<label class="trc-o'+(on?' on':'')+'"><input type="'+(m.multi?'checkbox':'radio')+'" name="p'+m.id+'" value="'+i+'"'+(on?' checked':'')+'><span>'+(on?'<svg class="trc-tk" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M7 12.5l3.2 3.2L17 9"/></svg>':'')+esc(t)+'</span>'+(on&&m.picked_at?'<small class="trc-pt">'+esc(fmt(m.picked_at))+'</small>':'')+'</label>'}).join('')+'<div><button class="btn btn-solid btn-sm" type="submit">'+(m.picks?'Change my answer':'Send my answer')+'</button>'+(m.picks?' <small class="trc-ok">Your answer was sent.</small>':'')+'</div><p class="tr-msg" role="alert"></p></form>'}
    return h+'<small class="trc-t">'+esc(fmt(m.created_at))+'</small></div>';
  }
  function openChat(oid){
    var old=document.querySelector('.trc-bg');if(old)old.remove();
    var bg=document.createElement('div');bg.className='trc-bg';
    bg.innerHTML='<aside class="trc-panel" role="dialog" aria-label="Messages"><header><div><b>Messages from us</b><small>Automated ECO chat · order #'+esc(oid)+'</small></div><button type="button" class="trc-x" aria-label="Close">&times;</button></header><div class="trc-body"><p class="ct-sub">Loading…</p></div><footer>You cannot reply here. You can answer polls.</footer></aside>';
    document.body.appendChild(bg);document.documentElement.style.overflow='hidden';
    function close(){bg.remove();document.documentElement.style.overflow='';load()}
    bg.addEventListener('click',function(e){if(e.target===bg||e.target.closest('.trc-x'))close()});
    var body=bg.querySelector('.trc-body');
    function paint(){
      rpc('my_chat',{p_order:oid},token()).then(function(L){
        body.innerHTML=(L&&L.length)?L.map(function(m){return chatMsg(m,oid)}).join(''):'<p class="ct-sub">No messages yet.</p>';
        [].forEach.call(body.querySelectorAll('.trc-fi'),function(el){var k=el.getAttribute('data-k'),pth=el.getAttribute('data-cp');
          fileUrl(oid,pth).then(function(u){
            if(k==='i')el.innerHTML='<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(u)+'" alt="'+esc(el.getAttribute('data-n'))+'" loading="lazy"></a>';
            else if(k==='v')el.innerHTML='<video src="'+esc(u)+'" controls preload="metadata"></video>';
            else el.innerHTML='<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(el.getAttribute('data-n'))+'</a>'},function(){el.innerHTML='<span>'+esc(el.getAttribute('data-n'))+' (not available)</span>'})});
        var c=root.querySelector('.tr-card[data-id="'+oid+'"]');if(c)[].forEach.call(c.querySelectorAll('.tr-dot'),function(d){d.remove()});
      },function(){body.innerHTML='<p class="tr-msg">Could not load the messages. Please try again.</p>'});
    }
    body.addEventListener('submit',function(e){var f=e.target.closest('.trc-poll');if(!f)return;e.preventDefault();
      var picks=[].map.call(f.querySelectorAll('input:checked'),function(i){return +i.value}),mm=f.querySelector('.tr-msg');
      if(!picks.length){mm.textContent='Please choose an answer.';return}
      rpc('chat_vote',{p_msg:+f.getAttribute('data-mid'),p_picks:picks},token()).then(paint,function(x){mm.textContent='Could not send your answer. '+String((x&&x.message)||'')})});
    paint();
  }
  root.addEventListener('click',function(e){
    var ce=e.target.closest('[data-cedit]');if(ce){if(window.SKCCO)SKCCO.edit(+ce.getAttribute('data-cedit'));return}
    var ch=e.target.closest('[data-chat]');if(ch){openChat(+ch.getAttribute('data-chat'));return}
    var cc=e.target.closest('.tr-card.tr-chatable');
    if(cc&&!e.target.closest('button,a,input,select,textarea,form,details,summary,label')){openChat(+cc.getAttribute('data-id'));return}
    var hd=e.target.closest('[data-hide]');
    if(hd){if(!confirm('Remove this entry from your list? It cannot be shown again.'))return;rpc('user_hide_order',{p_order:+hd.getAttribute('data-hide')},token()).then(load,function(){alert('Could not remove it. Please try again.')});return}
    if(e.target.closest('[data-csv]')){
      var q=function(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'},rows=[['Order code','Title','Received on','Rating']].concat(LAST.filter(function(x){return x.archived}).map(function(x){return [x.key||('#'+x.id),x.plan||x.item||'',fmt(x.created_at),x.my_rating||'']}));
      var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(function(r){return r.map(q).join(',')}).join('\r\n')],{type:'text/csv'}));a.download='my-old-orders.csv';document.body.appendChild(a);a.click();a.remove();return}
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
      rpc('rate_order',{p_order:+rf.getAttribute('data-rid'),p_rating:rf._v,p_comment:rf.querySelector('textarea').value.trim()},token()).then(load,function(x){rb.disabled=false;rm.textContent='Could not send your rating. '+String((x&&x.message)||'').replace(/^.*?:\s*/,'')+' Please try again.'});return}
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
