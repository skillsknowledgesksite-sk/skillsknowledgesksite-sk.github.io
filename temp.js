/* Temp access: headings, order and cards of some sections, edited live in the admin (Website control > Temp access).
   Reads site_live key "temp". Nothing happens for a section that was never edited, so the built-in content stays.
   Runs last (after the page scripts have built their cards) and then replaces only the sections that were edited. */
(function(){
  var PAGE=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'')||'index';if(PAGE==='index')PAGE='home';
  var HOSTS={faq:'posts',tools:'tools-grid',svc:'svc-grid',steps:'steps'};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function icon(n,keep){var I=window.ICONS;if(I&&I[n])return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>';return keep||''}
  var MK={
    faq:function(d){return '<details class="card rise faq"><summary><span class="faq-q">'+esc(d.title)+'</span><i class="faq-i" aria-hidden="true"></i></summary><p class="faq-a">'+esc(d.text)+'</p></details>'},
    tools:function(d){var v=Math.max(0,Math.min(100,+d.v||0));return '<article class="card spot tool"><h3>'+esc(d.name)+'</h3><p class="lv">'+esc(d.level)+'</p><p>'+esc(d.text)+'</p><span class="lvrow"><span class="lvbar" role="img" aria-label="'+esc(d.name)+' skill level '+v+' percent"><i style="--v:'+v+'%"></i></span><b>'+v+'%</b></span></article>'},
    svc:function(d,keep){return '<article class="card spot svc"><span class="ico">'+icon(d.icon,keep)+'</span><div><h3>'+esc(d.title)+'</h3><p>'+esc(d.text)+'</p></div></article>'},
    steps:function(d,keep,i){return '<article class="card spot step"><b>'+(i+1)+'</b><h3>'+esc(d.title)+'</h3><p>'+esc(d.text)+'</p></article>'}
  };
  function apply(cfg){
    var secs=cfg&&cfg.sections;if(!secs)return;var present=[];
    Object.keys(HOSTS).forEach(function(id){
      var c=secs[id],host=document.getElementById(HOSTS[id]);if(!c||!host)return;
      var sec=host.closest('section');if(!sec)return;present.push({id:id,sec:sec,pos:+c.pos||0});
      if(c.on===false){sec.style.display='none';return}
      var head=sec.querySelector('.sec-head'),h2=head&&head.querySelector('h2'),p=head&&head.querySelector('p');
      if(h2&&typeof c.h==='string'&&c.h.trim())h2.textContent=c.h.trim();
      if(head&&typeof c.p==='string'){if(!c.p.trim()){if(p)p.remove()}else{if(!p){p=document.createElement('p');head.appendChild(p)}p.textContent=c.p.trim()}}
      if(Array.isArray(c.items)){
        var keep=(host.querySelector('.ico')||{}).innerHTML||'';
        host.innerHTML=c.items.map(function(d,i){return MK[id](d||{},keep,i)}).join('');
        /* cards built after the page loaded must still be visible (no scroll-reveal pending) */
        [].forEach.call(host.querySelectorAll('.rise'),function(el){el.classList.add('in','show','on')});
      }
    });
    /* order: the edited sections swap places among the places they already occupy */
    var ordered=present.filter(function(x){return x.pos>0}).length?present.slice().sort(function(a,b){return (a.pos||99)-(b.pos||99)}):null;
    if(ordered&&present.length>1){
      var slots=present.slice().sort(function(a,b){return a.sec.compareDocumentPosition(b.sec)&4?-1:1}),marks=slots.map(function(x){var m=document.createComment('t');x.sec.parentNode.insertBefore(m,x.sec);return m});
      ordered.forEach(function(x,i){marks[i].parentNode.insertBefore(x.sec,marks[i].nextSibling)});marks.forEach(function(m){m.remove()});
    }
  }
  function go(){
    var r=window.SK_LIVE_READY;if(!r||!r.then)return;
    r.then(function(d){var t=d&&d.temp,c=t&&t.pages&&t.pages[PAGE];if(c)setTimeout(function(){try{apply(c)}catch(e){}},0)},function(){});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
