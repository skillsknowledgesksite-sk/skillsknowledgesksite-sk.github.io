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
})();
