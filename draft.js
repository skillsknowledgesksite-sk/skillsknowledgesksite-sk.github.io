/* Drafts: whatever a customer types or attaches in a Custom Order (CCO) or an Edit request (ECO) is saved at once, on this device,
   in ONE place per skill (it is rewritten, never copied). It stays for 24 hours and is removed when the order is done.
   Text goes to localStorage on every key press; attached files go to IndexedDB (so they survive a closed tab or a switched-off PC). */
(function(){
  var TTL=24*3600*1000,P='skd:',DB='sk_drafts',ST='f';
  function uid(){try{var s=JSON.parse(localStorage.getItem('sk_sess')||'null');if(!s||!s.access)return 'anon';var p=JSON.parse(atob(String(s.access).split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return p.sub||'anon'}catch(e){return 'anon'}}
  function k(kind,key){return P+uid()+':'+kind+':'+key}
  function idb(){return new Promise(function(ok,no){try{var r=indexedDB.open(DB,1);r.onupgradeneeded=function(){r.result.createObjectStore(ST)};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}}catch(e){no(e)}})}
  function tx(mode,fn){return idb().then(function(d){return new Promise(function(ok,no){var t=d.transaction(ST,mode),s=t.objectStore(ST),q=fn(s);t.oncomplete=function(){ok(q&&q.result);d.close()};t.onerror=t.onabort=function(){no(t.error);d.close()}})})}
  var SKDraft={
    save:function(kind,key,obj){try{obj.t=Date.now();localStorage.setItem(k(kind,key),JSON.stringify(obj))}catch(e){}},
    load:function(kind,key){try{var o=JSON.parse(localStorage.getItem(k(kind,key))||'null');if(!o)return null;if(Date.now()-(o.t||0)>TTL){SKDraft.clear(kind,key);return null}return o}catch(e){return null}},
    putFiles:function(kind,key,files){return tx('readwrite',function(s){return s.put(files.map(function(f){return {name:f.name,size:f.size,type:f.type||'',blob:f}}),k(kind,key))}).catch(function(){})},
    getFiles:function(kind,key){return tx('readonly',function(s){return s.get(k(kind,key))}).then(function(a){return (a||[]).map(function(x){try{return new File([x.blob],x.name,{type:x.type||x.blob.type||''})}catch(e){return null}}).filter(Boolean)}).catch(function(){return []})},
    clear:function(kind,key){try{localStorage.removeItem(k(kind,key))}catch(e){}return tx('readwrite',function(s){return s.delete(k(kind,key))}).catch(function(){})},
    /* remove drafts older than 24 hours (for this account) and tell the customer once */
    sweep:function(){
      var me=P+uid()+':',gone=[];
      try{for(var i=localStorage.length-1;i>=0;i--){var n=localStorage.key(i);if(n&&n.indexOf(me)===0){var o=null;try{o=JSON.parse(localStorage.getItem(n))}catch(e){}if(!o||Date.now()-(o.t||0)>TTL){var p=n.slice(me.length).split(':');gone.push(p[0]==='eco'?'edit request':(p[1]||'custom')+' order');localStorage.removeItem(n);tx('readwrite',function(s){return s.delete(n)}).catch(function(){})}}}}catch(e){}
      try{var q=JSON.parse(localStorage.getItem('sk_dr_note')||'[]');gone=q.concat(gone);if(gone.length&&document.body){localStorage.removeItem('sk_dr_note');SKDraft.toast('Your unfinished '+gone.filter(function(x,i){return gone.indexOf(x)===i}).join(' and ')+' draft was removed after 24 hours. You can start again any time.')}else if(gone.length)localStorage.setItem('sk_dr_note',JSON.stringify(gone))}catch(e){}
    },
    toast:function(t){var d=document.createElement('div');d.setAttribute('role','status');d.textContent=t;d.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;max-width:min(92vw,520px);padding:.8rem 1.1rem;border-radius:14px;background:#1c2542;color:#fff;font:600 .9rem/1.45 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.35)';document.body.appendChild(d);setTimeout(function(){d.remove()},9000)}
  };
  window.SKDraft=SKDraft;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',SKDraft.sweep);else SKDraft.sweep();
})();
