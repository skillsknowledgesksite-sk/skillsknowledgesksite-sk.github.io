/* Checkout: package, details, payment method, then an order is saved. No card numbers are collected here.
   To go live later, replace the "pay" step of each method with the provider's hosted page (Stripe, JazzCash, Easypaisa). */
(function(){
  var UPQ=new URLSearchParams(location.search);
  /* a slot made in the admin page (Uploads): wait for the live settings, find the slot, then start the checkout with its price */
  if(UPQ.get('item')==='upload'&&!window.__ckCart){
    var rdy=window.SK_LIVE_READY;
    (rdy&&rdy.then?rdy:Promise.resolve(null)).then(function(d){
      var sl=((d&&d.uploads&&d.uploads.slots)||[]).filter(function(x){return x&&x.id===UPQ.get('plan')&&x.on!==false&&x.buyOn&&+x.price>0})[0];
      if(!sl){location.replace('index.html');return}
      var C0=window.SK_CFG||{},go0=function(){window.__ckCart=[sl];window.__ckSingle=1;start()};
      if(sl.keep||!(C0.url&&C0.anon)){go0();return}
      /* a ready-made project that somebody already bought is not for sale any more */
      fetch(C0.url.replace(/\/+$/,'')+'/rest/v1/rpc/sold_slots',{method:'POST',headers:{apikey:C0.anon,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():[]}).catch(function(){return []}).then(function(ids){if((ids||[]).indexOf(sl.id)>-1){alert('Sorry, this project was just bought by someone else.');location.replace('index.html');return}go0()});
    });
    return;
  }
  /* Create Custom Order (CCO): the brief comes from the form (cco.js); the price comes from the live settings, and the server checks it again */
  if(UPQ.get('item')==='cco'&&!window.__ckCco){
    var bf=null;try{bf=JSON.parse(sessionStorage.getItem('sk_cco')||'null')}catch(e){}
    if(!bf||!bf.cat){location.replace('index.html');return}
    var rdy3=window.SK_LIVE_READY;
    (rdy3&&rdy3.then?rdy3:Promise.resolve(null)).then(function(d){
      var s=d&&d.cco&&d.cco.skills&&d.cco.skills[bf.skill],arr=s?(bf.skill==='ads'?s[bf.platform||'google']:s.cats):null,c=(arr||[]).filter(function(x){return x&&x.id===bf.cat&&+x.p>0})[0];
      if(!c){location.replace('index.html');return}
      bf.price=Math.round(+c.p);bf.cname=String(c.n||bf.cat);window.__ckCco=bf;try{var _l=document.querySelector('#co-phone');if(_l&&_l.parentNode){var _o=_l.parentNode.querySelector('.opt');if(_o)_o.remove()}}catch(e){}start();
    });
    return;
  }
  /* the cart: several projects bought together as one order */
  if(UPQ.get('item')==='cart'&&!window.__ckCart){
    var rdy2=window.SK_LIVE_READY;
    (window.SKCART?SKCART.items():Promise.resolve([])).then(function(items){
      if(!items.length){location.replace('cart.html');return}
      window.__ckCart=items;start();
    });
    return;
  }
  start();
  function start(){
  var C=window.SK_CFG||{},$=function(s){return document.querySelector(s)};
  var ITEMS={
    video:{name:'Video editing',plans:[{id:'reel',n:'Reel / short',p:3000},{id:'long',n:'YouTube video',p:8000},{id:'promo',n:'Ad / promo',p:12000}]},
    graphics:{name:'Graphic design',plans:[{id:'logo',n:'Logo / identity',p:4000},{id:'poster',n:'Poster / social set',p:6000},{id:'brand',n:'Full brand pack',p:15000}]},
    code:{name:'Coding',plans:[{id:'landing',n:'Landing page',p:15000},{id:'site',n:'Multi-page website',p:40000},{id:'app',n:'Web app',p:90000}]}
  };
  var METHODS=[
    {id:'gpay',n:'Google Pay',d:'',f:[]},
    {id:'card',n:'Debit or credit card',d:'Opens the payment company\'s secure page. Your card is charged automatically.',f:[]},
    {id:'sadapay',n:'SadaPay',d:'',mark:['S','#16a085'],logo:'logo-sadapay.png',f:['Transaction ID']},
    {id:'jazzcash',n:'JazzCash',mark:['J','#d4202c'],logo:'logo-jazzcash.png',d:'Send to the JazzCash account, then enter the transaction ID',f:['Transaction ID']},
    {id:'easypaisa',n:'Easypaisa',mark:['E','#2e9e4f'],logo:'logo-easypaisa.png',d:'Send to the Easypaisa account, then enter the transaction ID',f:['Transaction ID']},
    {id:'bank',n:'Bank transfer',d:'Transfer to the bank account, then enter the reference',f:['Transfer reference']},
    {id:'cod',n:'Pay after delivery',d:'Pay when the first draft is approved',f:[]}
  ];
  var ACCOUNT={sadapay:'SadaPay: 03XX XXXXXXX (SkillsKnowledge)',jazzcash:'JazzCash: 03XX XXXXXXX (SkillsKnowledge)',easypaisa:'Easypaisa: 03XX XXXXXXX (SkillsKnowledge)',bank:'Bank: XXXX | IBAN PK00 XXXX 0000 0000 0000 0000'};
  if(window.__ckCart){var CI=window.__ckCart,tt=CI.reduce(function(s,x){return s+Math.round(+x.price)},0);ITEMS.cart={name:CI.length===1?String(CI[0].title||'Project').slice(0,60):'Cart ('+CI.length+' projects)',plans:[{id:'cart',n:CI.map(function(x){return String(x.title||'Project').slice(0,30)}).join(', ').slice(0,120),p:tt}]}}
  var SKN={graphics:'Graphics',code:'Coding',video:'Video editing',ads:'Ads'};
  if(window.__ckCco){var Cc=window.__ckCco;ITEMS.cco={name:'CCO',plans:[{id:'cco',n:(SKN[Cc.skill]||'')+(Cc.skill==='ads'&&Cc.platform?' ('+Cc.platform+')':'')+' - '+Cc.cname,p:Cc.price}]}}
  var q=new URLSearchParams(location.search),key=window.__ckCco?'cco':window.__ckCart?'cart':(ITEMS[q.get('item')]?q.get('item'):'video'),it=ITEMS[key];
  var plan=it.plans[0],method=null;
  function pkr(n){return window.SKM?SKM.fmt(n):'PKR '+n.toLocaleString('en-US')}
  var P={bal:0,rate:28,use:0,disc:0};
  function calc(){var on=$('#pt-use')&&$('#pt-use').checked,max=Math.min(P.bal,Math.floor(plan.p/P.rate)),inp=$('#pt-n');
    if(on&&inp){if(P.want==null||P.want>max)P.want=max;var v=Math.floor(+inp.value);if(document.activeElement===inp&&inp.value!==''&&v>=0)P.want=Math.min(v,max);inp.max=max;var of=$('#pt-of');if(of)of.textContent='/ '+max;if(document.activeElement!==inp)inp.value=P.want}
    P.use=on?Math.min(P.want==null?max:P.want,max):0;P.disc=Math.floor(P.use*P.rate);var w=$('#pt-nw');if(w)w.hidden=!on}
  var FEES=[];
  function feeOf(f){return f.pct?Math.round(plan.p*(+f.amount||0)/100):Math.round(+f.amount||0)}
  function feeTot(){return FEES.reduce(function(a,f){return a+feeOf(f)},0)}
  function feeHtml(){var e=document.getElementById('s-fees');if(!e)return;e.innerHTML=FEES.map(function(f){var a=feeOf(f),pr=(f.pct?esc2(f.amount)+'% · ':'')+pkr(a),pi=f.price_in||'big',hb=!!String(f.big||'').trim(),hs=!!String(f.small||'').trim();
    var onB=hb&&(pi==='big'||pi==='both'||!hs),onS=hs&&(pi==='small'||pi==='both'||!hb),ic=f.info?'<i class="co-i" tabindex="0">i<span class="co-tip"><b>'+esc2(String(f.big||'').trim()||String(f.small||'').trim())+'</b>'+esc2(f.info)+'</span></i>':'';
    return (hb?'<div class="co-line co-fee"><span>'+esc2(f.big)+ic+'</span><b>'+(onB?pr:'')+'</b></div>':'')+(hs?'<div class="co-line sm co-fee"><span>'+esc2(f.small)+(hb?'':ic)+'</span><b>'+(onS?pr:'')+'</b></div>':'')}).join('')}
  function esc2(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function sum(){calc();feeHtml();$('#s-item').textContent=it.name;$('#s-plan').textContent=plan.n;$('#s-amt').textContent=pkr(plan.p);$('#s-tot').textContent=pkr(Math.max(plan.p-P.disc,0)+feeTot());$('#s-dl').hidden=!P.use;$('#s-disc').textContent='- '+pkr(P.disc);if($('#pt-txt'))$('#pt-txt').textContent=P.use?'Using '+P.use+' point'+(P.use>1?'s':''):'Use my points';var m=METHODS.filter(function(x){return x.id===method})[0];$('#s-method').textContent=m?m.n:'Not chosen'}
  function plans(){if(window.__ckCco){var c=window.__ckCco,E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})};
      $('#co-plans').className='co-items co-cco';
      $('#co-plans').innerHTML='<details class="ct-it" open><summary><span class="ct-th co-ccoic">CCO</span><span class="ct-n"><b>'+E(c.title)+'</b><small>Create Custom Order</small></span><span class="ct-p">'+pkr(c.price)+'</span><a class="co-edit" href="'+({graphics:'graphics',code:'code',video:'video',ads:'ads'}[c.skill]||'index')+'.html?cco='+E(c.skill)+'" aria-label="Edit this order" title="Edit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></a><svg class="ct-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div class="ct-bd"><p><b>'+E(plan.n)+'</b></p><p class="cc-desc">'+E(c.desc)+'</p>'+(c.files&&c.files.length?'<ul class="co-att">'+c.files.map(function(f){return '<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg><span>'+E(f.name)+'</span></li>'}).join('')+'</ul>':'<p>No attachments.</p>')+'</div></details>';return}
    if(window.__ckCart){$('#co-plans').className='co-items';$('#co-plans').innerHTML=window.__ckCart.map(function(s){return SKCART.itemHTML(s,false)}).join('');return}
    $('#co-plans').innerHTML=it.plans.map(function(p){return '<label class="co-opt"><input type="radio" name="plan" value="'+p.id+'"'+(p===plan?' checked':'')+'><span><b>'+p.n+'</b><i>'+pkr(p.p)+'</i></span></label>'}).join('');
    [].forEach.call(document.querySelectorAll('input[name=plan]'),function(r){r.addEventListener('change',function(){plan=it.plans.filter(function(p){return p.id===r.value})[0];sum()})})}
  function list(){var pk=!window.SKM||SKM.pk();return METHODS.filter(function(m){return pk||m.id==='card'||m.id==='gpay'})}
  /* a tile shows the brand's logo picture. If the picture file is missing, the name is shown instead */
  function tile(m,cls){var logo='';
    if(m.logo&&cls==='co-w')logo='<img class="co-logo" src="'+m.logo+'" alt="'+m.n+'" data-n="'+m.n+'">';
    if(cls==='co-c')logo=(m.id==='gpay'?'<img class="co-logo" src="logo-gpay.png" alt="Google Pay" data-n="Google Pay">':'<svg class="co-cardic" viewBox="0 0 48 32" aria-hidden="true"><rect x="2" y="3" width="44" height="26" rx="4"/><path d="M2 11h44"/><path d="M8 22h12"/></svg><img class="co-sp" src="logo-safepay.jpg" alt="Safepay" width="22" height="22">');
    var text=(cls==='co-w'||cls==='co-c')?'':'<em>'+m.d+'</em>';
    return '<label class="co-opt '+cls+(cls==='co-w'?' co-'+m.id:'')+'"><input type="radio" name="method" value="'+m.id+'"><span>'+logo+((logo&&cls==='co-w')||m.id==='gpay'?'':'<b>'+m.n+'</b>')+text+'</span></label>'}
  function logoFallback(){[].forEach.call(document.querySelectorAll('#co-methods img.co-logo'),function(i){i.addEventListener('error',function(){var s=document.createElement('b');s.textContent=i.dataset.n;i.replaceWith(s)})})}
  function get(id){return METHODS.filter(function(m){return m.id===id})[0]}
  function staffCheck(){try{if(window.SK_STAFF!==undefined||!window.skUser)return;window.SK_STAFF=false;Promise.resolve(skUser.get()).then(function(u){if(u&&/^(admin|owner)$/i.test(u.role||'')){window.SK_STAFF=true;methods()}}).catch(function(){})}catch(e){}}
  function renderMethods(){staffCheck();method=null;$('#co-pay').innerHTML='';var pk=!window.SKM||SKM.pk(),h='';
    h+='<div class="co-pair">'+tile(get('gpay'),'co-c')+tile(get('card'),'co-c')+'</div>';
    if(pk)h+='<p class="co-lbl co-pknote">We detect you are from Pakistan, so you can also pay with these wallets.</p><div class="co-wallets">'+['jazzcash','easypaisa','sadapay'].map(function(i){return tile(get(i),'co-w')}).join('')+'</div>';
    if(window.SK_STAFF)h+='<div class="co-methods co-staff">'+tile(get('cod'),'')+'</div>';
    $('#co-methods').innerHTML=h;logoFallback();
    [].forEach.call(document.querySelectorAll('input[name=method]'),function(r){r.addEventListener('change',function(){method=r.value;var m=METHODS.filter(function(x){return x.id===method})[0];
      $('#co-pay').innerHTML=(ACCOUNT[method]?'<p class="co-acc">'+ACCOUNT[method]+'</p>':'')+((method==='card'||method==='gpay')?'<p class="co-acc">After you press the button you are taken to the payment company\'s own secure page to enter your card or use Google Pay. Card details are never typed on this website and we never see them.</p>':'')+m.f.map(function(f){return '<label>'+f+'<input id="co-ref" maxlength="80" autocomplete="off"></label>'}).join('');sum()})})}
  function methods(){renderMethods();var pk=!window.SKM||SKM.pk(),box=$('#co-methods'),a=document.createElement('button');a.type='button';a.className='co-cty';
    a.textContent=pk?'Paying from another country? Click here.':'Paying from Pakistan? Click here for local methods.';
    a.addEventListener('click',function(){if(window.SKM)SKM.setPk(!pk);methods()});box.appendChild(a);
    if(!pk){var r=document.querySelector('input[name=method]');if(r){r.checked=true;r.dispatchEvent(new Event('change'))}}}
  function err(t){var e=$('#co-err');e.textContent=t;e.hidden=!t;[].forEach.call(document.querySelectorAll('.co-bad'),function(x){x.classList.remove('co-bad')});[].forEach.call(document.querySelectorAll('.co-req'),function(x){x.remove()})}
  /* a missing or wrong field: red border, a short message under it, and the page scrolls to it */
  function req(el,msg){err('');if(!el)return;el.classList.add('co-bad');var m=document.createElement('small');m.className='co-req';m.textContent=msg;el.insertAdjacentElement('afterend',m);
    try{el.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}setTimeout(function(){try{el.focus({preventScroll:true})}catch(e){}},250);
    var clr=function(){el.classList.remove('co-bad');if(m.parentNode)m.remove();el.removeEventListener('input',clr)};el.addEventListener('input',clr)}
  var ETA={reel:'2 to 3',long:'4 to 6',promo:'5 to 7',logo:'3 to 5',poster:'3 to 5',brand:'7 to 10',landing:'5 to 7',site:'10 to 14',app:'25 to 35',cart:'5 to 10',cco:'3 to 7'};
  function eta(p){var d=ETA[p&&p.id]||'3 to 7';return d+' days after your payment is confirmed'+(p&&p.id==='cco'?' (final time is confirmed after we review your request)':'')}
  function flag(list){err('');list.forEach(function(p){var el=p[0];if(!el)return;el.classList.add('co-bad');var m=document.createElement('small');m.className='co-req';m.textContent=p[1];el.insertAdjacentElement('afterend',m);
    var clr=function(){el.classList.remove('co-bad');if(m.parentNode)m.remove();el.removeEventListener('input',clr)};el.addEventListener('input',clr)});
    var f=list[0]&&list[0][0];if(f){try{f.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},250)}}
  function token(){if(window.SKTok)return window.SKTok();try{var s=JSON.parse(localStorage.getItem('sk_sess')||'null');return s&&s.access||''}catch(e){return ''}}
  $('#co-form').addEventListener('submit',function(e){e.preventDefault();err('');
    var n=$('#co-name').value.trim(),em=$('#co-email').value.trim(),ph=$('#co-phone').value.trim(),note=$('#co-note').value.trim(),ref=($('#co-ref')||{}).value||'';
    var bad=[];function B(el,m){bad.push([el,m])}
    if(!n){B($('#co-name'),'Your name is required.')}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){B($('#co-email'),$('#co-email').value.trim()?'Please enter a valid email.':'Your email is required.')}
    if(window.__ckCco&&ph.replace(/\D/g,'').length<7){B($('#co-phone'),'Your phone number is required for custom orders.')}
    if(!method){B($('#co-methods'),'Please choose a payment method.')}
    if((method==='jazzcash'||method==='easypaisa'||method==='sadapay'||method==='bank')&&ref.trim().length<4){B($('#co-ref'),'The transaction ID is required.')}
    if(bad.length){flag(bad);return}
    var go=$('#co-go');go.disabled=true;go.textContent='Placing order…';
    var pw=null;if(method==='card'||method==='gpay'){try{pw=window.open('','_blank');if(pw){pw.document.title='Safepay';pw.document.body.style.cssText='font-family:system-ui,sans-serif;display:grid;place-items:center;height:100vh;margin:0;color:#334155';pw.document.body.textContent='Opening Safepay…'}}catch(e){pw=null}}
    var body={p_item:it.name,p_plan:plan.n,p_amount:plan.p,p_name:n,p_email:em,p_phone:ph,p_note:note,p_method:method==='gpay'?'card':method,p_reference:ref.trim(),p_points:P.use};
    var rpc='create_order';
    if(window.__ckCart){rpc='create_cart_order';body={p_ids:window.__ckCart.map(function(x){return x.id}),p_name:n,p_email:em,p_phone:ph,p_note:note,p_method:method==='gpay'?'card':method,p_reference:ref.trim(),p_points:P.use}}
    if(window.__ckCco){var cc=window.__ckCco;rpc='create_cco_order';body={p_skill:cc.skill,p_platform:cc.platform||'',p_cat:cc.cat,p_title:cc.title,p_desc:cc.desc,p_files:cc.files||[],p_key:cc.key||null,p_name:n,p_email:em,p_phone:ph,p_method:method==='gpay'?'card':method,p_reference:ref.trim(),p_points:P.use}}
    /* a short notice before the redirect, so people know the card page belongs to the payment company, not to this site */
    var goPay=function(url,res){
      var o=document.createElement('div');o.className='sp-ov';o.setAttribute('role','dialog');o.setAttribute('aria-live','polite');
      o.innerHTML='<div class="sp-box"><button type="button" class="sp-x" id="sp-x" aria-label="Close">\u00d7</button><img class="sp-logo" src="logo-safepay.jpg" alt="Safepay" width="64" height="64"><h2 id="sp-h">Taking you to Safepay</h2><p id="sp-p">You will pay on Safepay\u2019s own secure page, which opens in a new tab. Your card details are typed there only. This website never sees or stores them.</p><div class="sp-bar" id="sp-bar"><i></i></div><p class="sp-n" id="sp-n">Opening in <b id="sp-c">3</b> seconds\u2026</p><button type="button" class="btn btn-solid btn-sm" id="sp-go">Go now</button></div>';
      document.body.appendChild(o);
      var n=3,t=null,opened=false,open=function(){clearInterval(t);if(pw&&!pw.closed){try{pw.location.href=url}catch(e){pw=null}}if(!pw||pw.closed){var w2=window.open(url,'_blank');if(!w2){location.href=url;return}pw=w2}opened=true;
        document.getElementById('sp-h').textContent='Safepay is open in a new tab';document.getElementById('sp-p').textContent='Finish your payment there, then come back here. If the tab did not open, press the button.';document.getElementById('sp-bar').hidden=true;document.getElementById('sp-n').hidden=true;document.getElementById('sp-go').textContent='Open Safepay again'};
      t=setInterval(function(){n--;var c=document.getElementById('sp-c');if(c)c.textContent=n;if(n<=0)open()},1000);
      document.getElementById('sp-go').onclick=function(){if(opened){var w3=window.open(url,'_blank');if(!w3)location.href=url}else open()};
      var poll=setInterval(function(){if(opened&&pw&&pw.closed){clearInterval(poll);o.remove();unpaid(res)}},1000);
      document.getElementById('sp-x').onclick=function(){clearInterval(t);clearInterval(poll);if(pw&&!pw.closed)try{pw.close()}catch(e){}o.remove();unpaid(res)};
    };
    var pay;pay=function(res){if(window.__ckCco&&res&&res.key){try{localStorage.setItem('sk_last_key',res.key);sessionStorage.removeItem('sk_cco')}catch(e){}try{if(window.SKDraft)SKDraft.clear('cco',window.__ckCco.skill)}catch(e){}}if(window.__ckCart&&window.SKCART&&!window.__ckCco)window.__ckCart.forEach(function(x){SKCART.remove(x.id)});var id=res&&typeof res==='object'?res.id:res;
      if((method!=='card'&&method!=='gpay')||!id){done(res);return}
      go.textContent='Opening the secure payment page…';
      var ac=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ac)ac.abort()},25000),fail=function(w){clearTimeout(tm);try{if(pw&&!pw.closed)pw.close()}catch(e){}res.noPay=true;res.why=w;done(res)};
      fetch(C.url.replace(/\/+$/,'')+'/functions/v1/sk-pay-create',{method:'POST',signal:ac?ac.signal:undefined,headers:{apikey:C.anon,Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify({order_id:id,currency:(!window.SKM||SKM.pk())?'PKR':'USD'})})
        .then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}return{ok:r.ok,st:r.status,j:j,t:t}})}).then(function(x){clearTimeout(tm);if(x.ok&&x.j&&x.j.url){goPay(x.j.url,res)}else{fail('Payment page error ('+x.st+'): '+((x.j&&(x.j.error||x.j.message))||x.t||'no reply').toString().slice(0,200))}},function(e){fail(e&&e.name==='AbortError'?'The payment page did not answer in 25 seconds.':'Could not reach the payment service: '+(e&&e.message||'network error'))})};
    var unpaid=function(res){var id=res&&res.id,bx=$('#co-done'),h=bx.querySelector('h1'),t=$('#co-done-t');$('.co-grid').hidden=true;$('#co-steps').hidden=true;bx.hidden=false;
      h.textContent='Checking your payment\u2026';t.textContent='Please wait a moment.';
      var show=function(){h.textContent='Payment not completed';t.textContent='No payment was received for order #'+id+'. Nothing was charged by this website. If you already paid, it will show as paid in Track orders within a minute. Otherwise you can try again.';
        if(!bx.querySelector('.co-retry')){var b=document.createElement('button');b.type='button';b.className='btn btn-solid co-retry';b.textContent='Try payment again';b.onclick=function(){try{pw=window.open('','_blank');if(pw){pw.document.title='Safepay';pw.document.body.textContent='Opening Safepay\u2026'}}catch(e){pw=null}bx.hidden=true;$('.co-grid').hidden=false;pay(res)};t.after(b)}};
      setTimeout(function(){fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/my_orders',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():[]}).then(function(a){var o=(a||[]).filter(function(x){return x&&+x.id===+id})[0],st=o&&String(o.status||'').toLowerCase();if(/paid|done|complete|deliver|process/.test(st)){h.textContent='Payment received';t.textContent='Thank you. Order #'+id+' is paid. You can follow it in Track orders.'}else show()},show)},3000)};
    var done=function(res){if(window.__ckCart&&window.SKCART&&!window.__ckCco)window.__ckCart.forEach(function(x){SKCART.remove(x.id)});var id=res&&typeof res==='object'?res.id:res,dsc=res&&res.discount||0;
      var tot=($('#s-tot')||{}).textContent||pkr(Math.max(plan.p-dsc,0)),mt=get(method),mn=method==='gpay'?'Google Pay':method==='card'?'Card (Safepay)':(mt&&mt.n)||method||'',d=new Date(),
        ds=d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+', '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
      $('.co-grid').hidden=true;$('#co-steps').hidden=true;$('#co-done').hidden=false;
      $('#co-done').querySelector('h1').textContent='Thank you'+((($('#co-name')||{}).value||'').trim()?', '+($('#co-name').value.trim().split(/\s+/)[0])+'!':'!');var oo=$('#co-done-o');if(oo)oo.textContent=id?'Order #'+id:'Order placed';
      $('#co-done-t').textContent=(res&&res.noPay?'Online card payment could not open right now, so we will contact you with another way to pay. '+(res.why?'[Reason: '+res.why+'] ':''):'')+'Your payment will be checked within 2 to 3 days'+(id?' and order <b>#'+id+'</b> will be confirmed by email':' and a confirmation will be sent')+' at '+esc2(em)+'.';
      var old=document.getElementById('co-rc');if(old)old.remove();
      var rc=document.createElement('div');rc.id='co-rc';rc.className='co-rc';
      function row(k,v){return '<div class="rc-r"><span>'+k+'</span><b>'+esc2(v)+'</b></div>'}
      var nm=(($('#co-name')||{}).value||'').trim().split(/\s+/)[0],note=(res&&res.noPay?'Online card payment could not open right now, so we will contact you with another way to pay. '+(res.why?'[Reason: '+esc2(res.why)+'] ':''):'')+'Your payment will be checked within 2 to 3 days'+(id?' and order <b>#'+id+'</b> will be confirmed by email':' and a confirmation will be sent')+' at '+esc2(em)+'.';
      rc.innerHTML='<div class="rc-hd"><svg class="rc-tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="26"/><path d="M14 27l8 8 16-17"/></svg><h1>Thank you'+(nm?', '+esc2(nm):'')+'!</h1><p>Order placed'+(id?' &middot; <b>Order ID #'+id+'</b>':'')+'</p></div><div class="rc-cut" aria-hidden="true"></div>'+
        '<div class="rc-bd"><div class="rc-top"><span>Amount</span><strong>'+esc2(tot)+'</strong></div>'+
        row('Item',it.name+' ('+plan.n+')')+row('Recipient','SkillsKnowledge')+(dsc?row('Points discount','- '+pkr(dsc)):'')+row('Payment mode',mn)+(($('#co-ref')||{}).value?row('Transaction ID',$('#co-ref').value.trim()):'')+row('Date & time',ds)+row('Estimated delivery',eta(plan))+row('Sent to',em)+
        (id?'<div class="rc-id"><span>Order ID</span><b class="rc-pill">#'+id+'</b></div>':'')+
        (res&&res.key?'<div class="rc-key"><span>Your Order Key. Keep it to track your order.</span><b class="rc-pill">'+esc2(res.key)+'</b></div>':'')+
        '<p class="rc-note">'+note+'</p>'+
        '<p class="rc-safe"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>Your payment details are safe and secure.</p></div>';
      $('#co-done').classList.add('has-rc');$('#co-done-t').after(rc);
      var cb=rc.querySelector('.rc-copy');if(cb)cb.addEventListener('click',function(){var k=cb.dataset.k,ok=function(){cb.textContent='Copied';setTimeout(function(){cb.textContent='Copy'},1600)};try{navigator.clipboard.writeText(k).then(ok,function(){var t=document.createElement('textarea');t.value=k;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){}t.remove();ok()})}catch(e){ok()}})};
    if(!(C.url&&C.anon)){done('');return}
    fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+rpc,{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+(token()||C.anon),'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j&&j.message||'failed');return j})})
      .then(function(res){
        /* tell the server which projects were bought, so the files can be packed and delivered for this order. We WAIT for it before opening the payment page. */
        var att=Promise.resolve();
        if(window.__ckCart&&!window.__ckCco&&res&&res.id){var ids=window.__ckCart.map(function(x){return x.id});
          try{att=fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/order_attach_items',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+(token()||C.anon),'Content-Type':'application/json'},body:JSON.stringify({p_order:res.id,p_ids:ids})}).then(function(r){if(!r.ok)return fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/order_attach_items',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+(token()||C.anon),'Content-Type':'application/json'},body:JSON.stringify({p_order:res.id,p_ids:ids})})}).catch(function(){})}catch(e){}}
        /* remember where the customer ordered from (shown to the admin only) */
        if(res&&res.id&&window.SKM){try{fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/order_set_origin',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+(token()||C.anon),'Content-Type':'application/json'},body:JSON.stringify({p_order:res.id,p_country:SKM.country(),p_cur:SKM.code(),p_amount:null})}).catch(function(){})}catch(e){}}
        return att.then(function(){return pay(res)})},function(x){go.disabled=false;go.textContent='Place order';try{if(pw&&!pw.closed)pw.close()}catch(e){}(function(m){var b=/ORDERS_BLOCKED\|([^|]*)\|(.*)/.exec(m||'');err(b?'Orders are blocked on your account. '+(b[2]?b[2]+' ':'')+(b[1]?'Code: '+b[1]+'. ':'')+'You can send an appeal from the log in page.':'Could not place the order. '+(m||'')+' Please try again.')})(x&&x.message)});
  });
  window.addEventListener('sk-rates',function(){try{plans();sum()}catch(e){}});
  /* only logged-in people can buy */
  if(!token()){var g=document.createElement('section');g.className='co-gate card';g.innerHTML='<h2>Please log in to buy</h2><p>You need an account to place an order, so we can keep your order and points safe.</p><a class="btn btn-solid" href="login.html">Log in or create an account</a>';var gr=document.querySelector('.co-grid');if(gr){gr.hidden=true;gr.parentNode.insertBefore(g,gr)}var cs=$('#co-steps');if(cs)cs.hidden=true;return}
  function loadPts(){var t=token();if(!t||!(C.url&&C.anon))return;
    fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/points_status',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:'{}'})
      .then(function(r){return r.ok?r.json():null}).then(function(s){if(!s||!s.balance)return;P.bal=s.balance;P.rate=s.usd_per_point*s.usd_to_pkr;$('#pt-bal').textContent=s.balance+' point'+(s.balance>1?'s':'')+' ('+pkr(Math.floor(s.balance*P.rate))+')';$('#co-pts').hidden=false;$('#pt-use').addEventListener('change',function(){P.want=null;sum()});$('#pt-n').addEventListener('input',sum);$('#pt-n').addEventListener('blur',sum);}).catch(function(){})}
  if(window.__ckCart){var lg=document.querySelector('#co-plans').closest('fieldset').querySelector('legend');if(lg)lg.textContent='1. Your items'}
  if(window.__ckCart&&!window.__ckCco){var lg=document.querySelector('#co-plans').closest('fieldset').querySelector('legend');if(lg)lg.textContent='1. Your items'}
  document.title='Checkout - '+it.name+' | SkillsKnowledge';plans();methods();sum();loadPts();
  (function(){var C=window.SK_CFG||{};if(!(C.url&&C.anon))return;fetch(C.url.replace(/\/+$/,'')+'/rest/v1/rpc/fees_get',{method:'POST',headers:{apikey:C.anon,'Content-Type':'application/json'},body:JSON.stringify({p_kind:window.__ckCco?'cco':'common'})}).then(function(r){return r.ok?r.json():[]}).then(function(l){if(Array.isArray(l)&&l.length){FEES=l;sum()}}).catch(function(){})})();
  }
})();
