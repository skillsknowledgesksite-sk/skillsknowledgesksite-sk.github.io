/* The cart page: lists the projects with expanding details, remove, total and the checkout button. */
(function(){
  var root=document.getElementById('ct-root');if(!root)return;
  function pkr(n){n=Math.round(+n||0);return window.SKM&&SKM.fmt?SKM.fmt(n):'PKR '+n.toLocaleString('en-US')}
  function paint(){
    SKCART.items().then(function(items){
      if(!items.length){root.innerHTML='<div class="ct-empty"><h2>Your cart is empty</h2><p>Tap the cart icon on a project to add it here.</p><a class="btn btn-solid" href="index.html#work">See projects</a></div>';return}
      var tot=items.reduce(function(a,s){return a+Math.round(+s.price)},0);
      root.innerHTML='<div class="ct-wrap"><div class="ct-list">'+items.map(function(s){return SKCART.itemHTML(s,true)}).join('')+'</div>'+
        '<aside class="ct-sum" aria-label="Cart total"><div class="row"><span>Projects</span><b>'+items.length+'</b></div><div class="row tot"><span>Total</span><b>'+pkr(tot)+'</b></div>'+
        '<a class="btn btn-solid" href="checkout.html?item=cart">Checkout</a><button type="button" class="ct-clear" id="ct-clear">Empty the cart</button></aside></div>';
    });
  }
  root.addEventListener('click',function(e){
    var r=e.target.closest('[data-rm]');if(r){e.preventDefault();SKCART.remove(r.getAttribute('data-rm'));return}
    if(e.target.closest('#ct-clear')){SKCART.clear()}
  });
  window.addEventListener('sk-cart',paint);window.addEventListener('sk-rates',paint);
  paint();
  var tf=document.getElementById('tk-f');
  if(tf)tf.addEventListener('submit',function(e){
    e.preventDefault();var k=document.getElementById('tk-k').value.trim(),r=document.getElementById('tk-r'),C=window.SK_CFG||{};
    if(!/^\d{10}$/.test(k)){r.textContent='The Order Key has 10 digits.';return}
    if(!(C.url&&C.anon)){r.textContent='Tracking is not available right now.';return}
    r.textContent='Checking…';
    fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/track_order',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+C.anon,'Content-Type':'application/json'},body:JSON.stringify({p_key:k})})
      .then(function(x){return x.ok?x.json():null}).then(function(j){
        if(!j){r.textContent='No order found with this key.';return}
        var S={pending:'Waiting (payment is being checked)',paid:'Paid and in progress / completed',cancelled:'Cancelled'};
        r.textContent=(j.plan||'Order')+': '+(S[j.status]||j.status)+' ('+pkr(j.amount)+')';
      },function(){r.textContent='Could not check right now.'});
  });
})();
