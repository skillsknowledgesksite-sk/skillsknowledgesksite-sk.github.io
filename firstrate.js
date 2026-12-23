/* The first-order rating window. A customer who has never rated must rate once (stars required) before going on.
   SKFirstRate.open({order:{id,plan,amount,created_at,delivered_at,key}, token:fn, onDone:fn}) */
(function(){
  var C=window.SK_CFG||{};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function fmt(d){try{return d?new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'-'}catch(e){return '-'}}
  function pkr(n){n=Math.round(+n||0);return window.SKM&&SKM.fmt?SKM.fmt(n):'PKR '+n.toLocaleString('en-US')}
  var css=document.createElement('style');
  css.textContent='.fr-bg{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;padding:16px;overflow:auto;background:rgba(14,20,45,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}'+
  '.fr-card{width:min(94vw,560px);display:grid;gap:1rem;padding:clamp(1.6rem,4vw,2.4rem);border-radius:26px;background:var(--s-surface,#fff);color:var(--s-ink,#1c2542);box-shadow:0 24px 70px rgba(10,20,60,.35);text-align:center}'+
  '.fr-card h2{margin:0;font:800 1.55rem/1.2 var(--f-display,inherit);color:var(--s-head,#141c38)}.fr-card>p{margin:0;color:var(--muted,#5b6488);line-height:1.55;font-size:.95rem}'+
  '.fr-det{display:grid;gap:.45rem;padding:.9rem 1rem;border-radius:16px;background:rgba(79,110,247,.08);text-align:left}.fr-det div{display:flex;justify-content:space-between;gap:1rem;font-size:.88rem}.fr-det span{color:var(--muted,#5b6488)}.fr-det b{text-align:right;min-width:0;overflow-wrap:anywhere}'+
  '.fr-st{display:flex;justify-content:center;align-items:center;padding:.3rem 0;font-size:40px;--rt-s:40px}.fr-st .rt-in{font-size:40px}'+
  '.fr-card textarea{width:100%;box-sizing:border-box;border-radius:14px;border:1px solid rgba(79,110,247,.25);background:var(--s-soft,#eef3fe);color:inherit;padding:.7rem .9rem;font:500 .92rem var(--f-body,inherit);resize:vertical;min-height:70px}'+
  '.fr-msg{min-height:1.2em;margin:0;font:600 .85rem var(--f-body,inherit);color:#e8821c}.fr-card .btn{justify-self:center;min-width:180px}';
  document.head.appendChild(css);
  window.SKFirstRate={open:function(o){
    if(document.querySelector('.fr-bg'))return;
    var d=o.order||{},v=0,bg=document.createElement('div');bg.className='fr-bg';bg.setAttribute('role','dialog');bg.setAttribute('aria-modal','true');
    bg.innerHTML='<div class="fr-card"><h2>How was your first order?</h2><p>Your order is delivered. Your first rating helps us and other customers. It takes ten seconds, and you only have to do this once.</p>'+
      '<div class="fr-det"><div><span>Order</span><b>#'+esc(d.id)+'</b></div><div><span>What you ordered</span><b>'+esc(d.plan||'')+'</b></div>'+(d.amount?'<div><span>Total</span><b>'+esc(pkr(d.amount))+'</b></div>':'')+'<div><span>Ordered on</span><b>'+esc(fmt(d.created_at))+'</b></div><div><span>Delivered on</span><b>'+esc(fmt(d.delivered_at))+'</b></div></div>'+
      '<div class="fr-st"></div><textarea maxlength="300" placeholder="Tell us more (optional)"></textarea><p class="fr-msg" role="alert"></p><button class="btn btn-solid" type="button">Send my rating</button></div>';
    document.body.appendChild(bg);document.documentElement.style.overflow='hidden';
    var msg=bg.querySelector('.fr-msg'),btn=bg.querySelector('button'),ta=bg.querySelector('textarea');
    if(window.SKRATE)SKRATE.input(bg.querySelector('.fr-st'),{onchange:function(x){v=x;msg.textContent=''}});
    btn.addEventListener('click',function(){
      if(!v){msg.textContent='Please choose your stars first.';return}
      btn.disabled=true;msg.textContent='';
      fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/rate_order',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+o.token(),'Content-Type':'application/json'},body:JSON.stringify({p_order:+d.id,p_rating:v,p_comment:ta.value.trim()})})
        .then(function(r){if(r.ok){bg.remove();document.documentElement.style.overflow='';o.onDone&&o.onDone();return}
          return r.json().catch(function(){return {}}).then(function(j){var m=String(j.message||j.error||'').replace(/^.*?:\s*/,'');
            if(r.status===404||/could not find the function/i.test(String(j.message||'')))m='The rating part is not installed on the server yet (run the V2 update 1 SQL).';
            btn.disabled=false;msg.textContent='Could not send your rating. '+(m||('Error '+r.status))+' Please try again.'})})
        .catch(function(){btn.disabled=false;msg.textContent='Could not reach the server. Check your connection and try again.'});
    });
  }};
})();
