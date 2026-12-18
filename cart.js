/* Shopping cart: keeps the ids of the projects (Uploads cards) a visitor wants to buy. Stored only in this browser. */
(function(){
  var K='sk_cart';
  function read(){try{var a=JSON.parse(localStorage.getItem(K)||'[]');return Array.isArray(a)?a.filter(function(x){return typeof x==='string'}).slice(0,20):[]}catch(e){return[]}}
  function write(a){try{localStorage.setItem(K,JSON.stringify(a))}catch(e){}window.dispatchEvent(new Event('sk-cart'))}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function safeUrl(u){u=String(u||'').trim();return /^(https:\/\/|\/|[\w.\-\/]+$)/.test(u)?u:''}
  function pkr(n){n=Math.round(+n||0);return window.SKM&&SKM.fmt?SKM.fmt(n):'PKR '+n.toLocaleString('en-US')}
  var C={
    ids:read,
    has:function(id){return read().indexOf(id)>-1},
    count:function(){return read().length},
    add:function(id){var a=read();if(a.indexOf(id)<0&&a.length<20){a.push(id);write(a)}},
    remove:function(id){write(read().filter(function(x){return x!==id}))},
    toggle:function(id){if(C.has(id))C.remove(id);else C.add(id);return C.has(id)},
    clear:function(){write([])},
    icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.4l2.3 10.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
    tick:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    /* the projects that can be bought, from the live settings */
    slots:function(){var r=window.SK_LIVE_READY;return(r&&r.then?r:Promise.resolve(null)).then(function(d){return((d&&d.uploads&&d.uploads.slots)||[]).filter(function(s){return s&&s.id&&s.on!==false&&s.buyOn&&+s.price>0})},function(){return[]})},
    /* the cart items as slots; removes ids that are no longer for sale */
    items:function(){return C.slots().then(function(all){var ids=read(),out=ids.map(function(i){return all.filter(function(s){return s.id===i})[0]}).filter(Boolean);if(all.length&&out.length!==ids.length)write(out.map(function(s){return s.id}));return out})},
    /* one item with an expanding window: picture, text, tags and the long details */
    itemHTML:function(s,rm){
      var img=safeUrl(s.img),t=String(s.tags||'').split(',').map(function(x){return x.trim()}).filter(Boolean).slice(0,6);
      var more=String(s.more||'').split('\n').filter(function(l){return l.trim()}).map(function(l){return '<p>'+esc(l.replace(/^#{1,6}\s+/,''))+'</p>'}).join('');
      return '<details class="ct-it" data-id="'+esc(s.id)+'"><summary><span class="ct-th"'+(s.bg&&!img?' style="background:'+esc(s.bg).replace(/;/g,'')+'"':'')+'>'+(img?'<img src="'+esc(img)+'" alt="">':'')+'</span><span class="ct-n"><b>'+esc(s.title)+'</b><small>Tap to see details</small></span><span class="ct-p">'+esc(pkr(s.price))+'</span>'+(rm?'<button type="button" class="ct-rm" data-rm="'+esc(s.id)+'" aria-label="Remove '+esc(s.title)+' from the cart">&times;</button>':'')+'<svg class="ct-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>'+
        '<div class="ct-bd">'+(img?'<img class="ct-big" src="'+esc(img)+'" alt="'+esc(s.title)+'">':'')+(s.text?'<p>'+esc(s.text)+'</p>':'')+(t.length?'<ul class="chips">'+t.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>':'')+more+(s.year?'<p class="ct-y">'+esc(s.year)+'</p>':'')+'</div></details>';
    }
  };
  window.SKCART=C;
})();
