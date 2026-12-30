/* ECO (Edit Custom Order). A customer whose order is delivered can send an edit request: title, details and files (500 MB).
   Free for 5 days after delivery, afterwards a paid ECO is needed. He can edit his ECO until it is closed. */
(function(){
  var C=window.SK_CFG||{},LIMIT=500*1024*1024;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function dt(d){try{return new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
  function sz(n){n=+n||0;return n>=1048576?(n/1048576).toFixed(n>=10485760?0:1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
  function tok(){var S=window.skUser;if(S&&S.token)return S.token();try{var x=JSON.parse(localStorage.getItem('sk_sess')||'null');return Promise.resolve(x&&x.access)}catch(e){return Promise.resolve(null)}}
  function base(){return String(C.url||'').replace(/\/+$/,'')}
  function rpc(fn,body){return tok().then(function(t){if(!t)throw new Error('Please log in again.');return fetch(base()+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body||{})})}).then(function(r){return r.json().catch(function(){return null}).then(function(j){if(!r.ok)throw new Error(String((j&&(j.message||j.error))||('Error '+r.status)).replace(/^.*?:\s*/,''));return j})})}
  function fn(body){return tok().then(function(t){return fetch(base()+'/functions/v1/sk-eco',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body)})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw new Error(j.error||('Error '+r.status));return j})})}
  function put(url,file,on){return new Promise(function(ok,no){var x=new XMLHttpRequest();x.open('PUT',url);x.upload.onprogress=function(e){if(e.lengthComputable)on(Math.round(e.loaded/e.total*100))};x.onload=function(){x.status<300?ok():no(new Error('Upload failed ('+x.status+').'))};x.onerror=function(){no(new Error('Upload blocked. Please try again.'))};x.send(file)})}
  var css=document.createElement('style');
  css.textContent='.eco-bg{position:fixed;inset:0;z-index:1900;display:grid;place-items:center;padding:14px;overflow:auto;background:rgba(14,20,45,.55);backdrop-filter:blur(6px)}'+
  '.eco-card{width:min(96vw,640px);display:grid;gap:.9rem;padding:clamp(1.3rem,3.5vw,2rem);border-radius:24px;background:var(--s-surface,#fff);color:var(--s-ink,#1c2542);box-shadow:0 24px 70px rgba(10,20,60,.35);position:relative}'+
  '.eco-card h2{margin:0;font:800 1.4rem var(--f-display,inherit)}.eco-card p{margin:0;font-size:.9rem;line-height:1.5;color:var(--muted,#5b6488)}'+
  '.eco-x{position:absolute;top:10px;right:14px;border:0;background:none;font-size:1.7rem;cursor:pointer;color:inherit;line-height:1}'+
  '.eco-pill{display:inline-block;padding:.3rem .7rem;border-radius:99px;background:rgba(79,110,247,.1);font:700 .78rem inherit;color:#3b57e8;width:fit-content}.eco-pill.late{background:rgba(240,160,32,.16);color:#a96a00}'+
  '.eco-card label{display:grid;gap:.3rem;font:700 .85rem inherit}.eco-card input[type=text],.eco-card textarea{width:100%;box-sizing:border-box;border-radius:12px;border:1px solid rgba(79,110,247,.25);background:var(--s-soft,#eef3fe);color:inherit;padding:.65rem .85rem;font:500 .92rem var(--f-body,inherit)}.eco-card textarea{min-height:110px;resize:vertical}'+
  '.eco-fl{list-style:none;margin:0;padding:0;display:grid;gap:.35rem}.eco-fl li{display:flex;align-items:center;gap:.6rem;padding:.45rem .7rem;border-radius:10px;background:rgba(127,127,127,.09);font-size:.85rem}.eco-fl li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eco-fl small{opacity:.65}.eco-fl button{border:0;background:none;color:#c0392b;cursor:pointer;font:700 .8rem inherit}'+
  '.eco-bar{height:6px;border-radius:99px;background:rgba(127,127,127,.18);overflow:hidden}.eco-bar i{display:block;height:100%;width:0;background:#4f6ef7;transition:width .2s}'+
  '.eco-msg{min-height:1.2em;font-size:.85rem;color:#c0392b}.eco-msg.ok{color:#1a8f5a}.eco-row{display:flex;gap:.6rem;flex-wrap:wrap;justify-content:flex-end;align-items:center}'+
  '.eco-card.eco-card .btn[disabled]{opacity:.55}';
  document.head.appendChild(css);

  function open(orderId,plan){
    if(document.querySelector('.eco-bg'))return;
    var bg=document.createElement('div');bg.className='eco-bg';bg.innerHTML='<div class="eco-card" role="dialog" aria-modal="true"><button class="eco-x" type="button" aria-label="Close">&times;</button><p>Loading…</p></div>';
    document.body.appendChild(bg);var card=bg.firstChild;
    function close(){bg.remove()}
    card.querySelector('.eco-x').addEventListener('click',close);bg.addEventListener('mousedown',function(e){if(e.target===bg)close()});
    rpc('my_eco_state',{p_order:orderId}).then(function(s){draw(s)},function(e){card.innerHTML='<button class="eco-x" type="button">&times;</button><h2>ECO</h2><p>'+esc(e.message||'Could not load.')+'</p>';card.querySelector('.eco-x').onclick=close});

    function draw(s){
      if(!s||!s.ok){card.innerHTML='<button class="eco-x" type="button">&times;</button><h2>Edit my order</h2><p>'+(s&&s.reason==='notdelivered'?'You can send an edit request once your order is delivered.':'This order is not available.')+'</p>';card.querySelector('.eco-x').onclick=close;return}
      var batchN=0,o=s.open,files=(o&&o.files||[]).map(function(f){return {name:f.name,size:f.size,path:f.path,old:1}}),removed=[],busy=false;
      var inw=s.in_window,pay=s.needs_pay;
      function total(){return files.reduce(function(a,f){return a+(+f.size||0)},0)}
      function render(){
        card.innerHTML='<button class="eco-x" type="button" aria-label="Close">&times;</button><h2>'+(o?'Your ECO '+o.seq:'Edit my order (ECO)')+'</h2><p>'+esc(plan||s.plan||'')+'</p>'+
          '<span class="eco-pill'+(inw?'':' late')+'">'+(inw?'Free until '+esc(dt(s.window_ends)):(o?'You can still change this ECO':'The 5 free days ended on '+esc(dt(s.window_ends))))+'</span>'+
          '<p>'+(o?'You can change this request as often as you like until we close it. Only one ECO can be open at a time. ECOs for this order so far: <b>'+s.total+'</b>.':'Tell us what should be changed. ECOs for this order so far: <b>'+s.total+'</b>.')+'</p>'+
          (pay?'':'<label>Title<input type="text" id="eco-t" maxlength="120" placeholder="For example: Change the colour of the logo" value="'+esc(o?o.title:'')+'"></label><label>Details<textarea id="eco-d" maxlength="4000" placeholder="Describe exactly what you need changed">'+esc(o?o.details:'')+'</textarea></label>'+
          '<div><b style="font-size:.85rem">Files</b> <small id="eco-tot"></small><div class="eco-bar"><i id="eco-b"></i></div><ul class="eco-fl" id="eco-fl"></ul><label class="btn btn-ghost btn-sm" style="width:fit-content;margin-top:.5rem;cursor:pointer">Add files<input type="file" id="eco-f" multiple hidden></label></div>')+
          '<p class="eco-msg" id="eco-m" role="alert"></p>'+
          '<div class="eco-row">'+
          (pay?'<button class="btn btn-solid" type="button" id="eco-pay">Pay '+esc(window.SKM&&SKM.eur?SKM.eur(+s.price_eur||1):'EUR '+(s.price_eur||1))+' for an ECO</button>':'<button class="btn btn-solid" type="button" id="eco-go">'+(o?'Save my changes':'Send ECO')+'</button>')+'</div>';
        card.querySelector('.eco-x').onclick=close;
        if(pay){var pb=card.querySelector('#eco-pay');pb.onclick=function(){var m=card.querySelector('#eco-m');m.className='eco-msg';m.textContent='';pb.disabled=true;pb.textContent='Opening the payment page…';
          var pkr=window.SKM&&SKM.eurPkr?SKM.eurPkr(+s.price_eur||1):0;
          rpc('eco_pay_order',{p_order:orderId,p_amount:pkr}).then(function(id){
            return tok().then(function(t){return fetch(base()+'/functions/v1/sk-pay-create',{method:'POST',headers:{apikey:C.anon,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({order_id:id,currency:(!window.SKM||SKM.pk())?'PKR':'USD'})})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok||!j.url)throw new Error('The payment page could not be opened. Please try again in a moment.');location.href=j.url})})
          }).catch(function(er){pb.disabled=false;pb.textContent='Pay '+(window.SKM&&SKM.eur?SKM.eur(+s.price_eur||1):'EUR '+(s.price_eur||1))+' for an ECO';m.textContent=er.message||'Could not start the payment.'})};return}
        var dr=window.SKDraft&&SKDraft.load('eco',String(orderId));
        if(dr){var te=card.querySelector('#eco-t'),de=card.querySelector('#eco-d');if(te&&dr.title!=null)te.value=dr.title;if(de&&dr.details!=null)de.value=dr.details;
          (dr.files||[]).forEach(function(f){if(f&&f.path&&!files.some(function(g){return g.path===f.path}))files.push({name:f.name,size:f.size,path:f.path})})}
        list();
        var sv=function(){if(!window.SKDraft)return;var te=card.querySelector('#eco-t'),de=card.querySelector('#eco-d');if(!te||!de)return;SKDraft.save('eco',String(orderId),{title:te.value,details:de.value,files:files.filter(function(f){return !f.old&&f.path&&!f.up}).map(function(f){return {name:f.name,size:f.size,path:f.path}})})};
        card._sv=sv;card.addEventListener('input',sv);
        card.querySelector('#eco-f').onchange=function(e){addFiles([].slice.call(e.target.files));e.target.value=''};
        card.querySelector('#eco-go').onclick=save;
      }
      function list(){
        var ul=card.querySelector('#eco-fl');ul.innerHTML=files.map(function(f,i){return '<li><span>'+esc(f.name)+'</span><small>'+sz(f.size)+(f.up?' · uploading…':'')+'</small>'+(f.up?'':'<button type="button" data-rm="'+i+'">Remove</button>')+'</li>'}).join('')||'<li><small>No files yet (optional).</small></li>';
        card.querySelector('#eco-tot').textContent=sz(total())+' of 500 MB';if(card._sv)card._sv();
        [].forEach.call(ul.querySelectorAll('[data-rm]'),function(b){b.onclick=function(){var f=files.splice(+b.dataset.rm,1)[0];if(f&&f.old)removed.push(f.path);else if(f&&f.path)removed.push(f.path);list()}});
      }
      function msg(t,ok){var m=card.querySelector('#eco-m');if(m){m.textContent=t||'';m.className='eco-msg'+(ok?' ok':'')}}
      function addFiles(arr){
        if(busy)return;var tot=total();
        for(var i=0;i<arr.length;i++){if(tot+arr[i].size>LIMIT){msg('The files can be 500 MB in total.');return}tot+=arr[i].size}
        if(!batchN)batchN=arr.length;
        busy=true;var go=card.querySelector('#eco-go');go.disabled=true;var bar=card.querySelector('#eco-b');
        (function next(i){
          if(i>=arr.length){busy=false;go.disabled=false;bar.style.width='0';msg('');return}
          var f=arr[i],row={name:f.name,size:f.size,up:1};files.push(row);list();msg('Uploading '+f.name+'…');
          fn({a:'put',order:orderId,name:f.name,size:f.size,count:batchN}).then(function(r){return put(r.put_url,f,function(p){bar.style.width=p+'%'}).then(function(){row.path=r.path;delete row.up;list();next(i+1)})})
            .catch(function(er){files.splice(files.indexOf(row),1);list();busy=false;go.disabled=false;bar.style.width='0';msg(er.message||'Upload failed.')});
        })(0);
      }
      function req(el,m){msg('');if(!el)return;el.classList.add('rq-bad');var x=document.createElement('small');x.className='rq-msg';x.textContent=m;el.insertAdjacentElement('afterend',x);
        try{el.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}setTimeout(function(){try{el.focus({preventScroll:true})}catch(e){}},250);
        var clr=function(){el.classList.remove('rq-bad');if(x.parentNode)x.remove();el.removeEventListener('input',clr)};el.addEventListener('input',clr)}
      function save(){
        [].forEach.call(card.querySelectorAll('.rq-msg'),function(x){x.remove()});[].forEach.call(card.querySelectorAll('.rq-bad'),function(x){x.classList.remove('rq-bad')});
        var t=card.querySelector('#eco-t').value.trim(),d=card.querySelector('#eco-d').value.trim();
        if(!t){req(card.querySelector('#eco-t'),'The title is required.');return}
        if(files.some(function(f){return f.up})||busy){msg('Please wait until the files are uploaded.');return}
        var go=card.querySelector('#eco-go');go.disabled=true;msg('');
        rpc('eco_save',{p_order:orderId,p_title:t,p_details:d,p_files:files.map(function(f){return {name:f.name,size:f.size,path:f.path}})}).then(function(ns){
          removed.forEach(function(p){fn({a:'del',order:orderId,path:p}).catch(function(){})});removed=[];
          if(window.SKDraft)SKDraft.clear('eco',String(orderId));s=ns;o=ns.open;files=(o&&o.files||[]).map(function(f){return {name:f.name,size:f.size,path:f.path,old:1}});render();msg('Saved. We will look at it soon. You can still change it.',true);
        },function(er){go.disabled=false;msg(er.message||'Could not save.')});
      }
      render();
    }
  }
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-eco]');if(b){e.preventDefault();open(+b.getAttribute('data-eco'),b.getAttribute('data-plan')||'')}});
  window.SKECO={open:open};
})();
