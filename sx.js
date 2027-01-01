/* Google / Microsoft sign-in screen: the pressed button turns into a circle at the top, the SK logo and name appear,
   then green ticks come one by one. Shared by the log in page (before going to Google / Microsoft) and by social.js (after coming back). */
(function(){
  'use strict';
  var SK='<svg class="sx-logo" viewBox="1.1 1.5 131.8 97.0" aria-hidden="true"><polyline pathLength="1" points="60.4,8 24.4,8 16.6,47 52.6,47 43.6,92 7.6,92"/><polyline pathLength="1" points="84.4,8 67.6,92"/><polyline pathLength="1" points="126.4,8 87.8,41"/><polyline pathLength="1" points="76.8,51 107.6,92"/></svg>';
  var TICK='<i class="sx-tk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg></i>';
  var SHIELD='<svg class="sx-sh" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/></svg>';
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  function wait(ms){return new Promise(function(r){setTimeout(r,reduce?0:ms)})}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  var live=null;
  /* o: {name, icon, from (the pressed button, optional), steps:[text...], hold (a promise the LAST tick waits for, optional), label} */
  function run(o){
    if(live)return live;
    var ov=document.createElement('div');ov.className='so sx';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',o.label||('Signing in with '+o.name));
    ov.innerHTML='<div class="sx-col"><div class="sx-brand">'+SK+'<span class="sx-name">SkillsKnowledge</span></div><div class="sx-slot"></div><ul class="sx-steps" aria-live="polite"></ul></div>';
    document.body.appendChild(ov);document.body.style.overflow='hidden';
    var slot=ov.querySelector('.sx-slot'),list=ov.querySelector('.sx-steps'),orb=document.createElement('div'),badge=document.createElement('span');
    orb.className='sx-orb';orb.innerHTML='<span class="sx-ic">'+o.icon+'</span><span class="sx-lb">'+esc(o.name)+'</span>';
    badge.className='sx-badge';badge.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg>';
    ov.appendChild(orb);ov.appendChild(badge);
    function put(r,rad){orb.style.left=r.left+'px';orb.style.top=r.top+'px';orb.style.width=r.width+'px';orb.style.height=r.height+'px';orb.style.borderRadius=rad}
    function toSlot(){var r=slot.getBoundingClientRect();put(r,'50%');badge.style.left=(r.left+r.width-24)+'px';badge.style.top=(r.top+r.height-24)+'px'}
    var from=o.from||null;
    if(from){
      var fr=from.getBoundingClientRect();put(fr,getComputedStyle(from).borderRadius||'999px');from.style.visibility='hidden';
      orb.style.transition='none';void orb.offsetWidth;orb.style.transition='';
      requestAnimationFrame(function(){requestAnimationFrame(function(){orb.classList.add('go');toSlot()})});
    }else{toSlot();orb.classList.add('go','pop')}
    var onR=function(){orb.style.transition='none';toSlot();void orb.offsetWidth;orb.style.transition=''};
    window.addEventListener('resize',onR);
    var ctl={ov:ov,orb:orb,from:from};
    function cleanup(){window.removeEventListener('resize',onR);window.removeEventListener('pageshow',back);if(live===ctl)live=null}
    /* back button from Google: the page comes back as it was, so close this screen */
    function back(e){if(e.persisted){ctl.close()}}
    window.addEventListener('pageshow',back);
    ctl.close=function(){cleanup();if(from)from.style.visibility='';badge.remove();orb.remove();ov.remove();document.body.style.overflow=''};
    ctl.keep=function(){cleanup();badge.remove();orb.remove()};   /* hand the screen over (for the password card): leave only the overlay */
    ctl.done=(async function(){
      await wait(from?250:150);ov.classList.add('b1');
      await wait(650);ov.classList.add('b2');
      await wait(from?650:350);
      var steps=o.steps||[];
      if(!steps.length){if(o.hold)await o.hold;orb.classList.add('ok');badge.classList.add('on');await wait(350);return}
      for(var i=0;i<steps.length;i++){
        var li=document.createElement('li'),last=i===steps.length-1,tr=(o.trustAt==null?steps.length-1:o.trustAt)===i;
        li.className=tr?'trust':'';
        li.innerHTML=TICK+'<span>'+esc(steps[i])+'</span>'+(tr?SHIELD:'');
        list.appendChild(li);void li.offsetWidth;li.classList.add('in');
        await wait(420);
        if(last&&o.hold)await o.hold;
        li.classList.add('done');
        if(last){orb.classList.add('ok');badge.classList.add('on')}
        await wait(last?600:480);
      }
    })();
    live=ctl;return ctl;
  }
  /* something went wrong: show the message instead of the ticks */
  function fail(ctl,title,msg,btn,onBack){
    var col=ctl.ov.querySelector('.sx-col');
    var e=document.createElement('div');e.className='sx-err';
    e.innerHTML='<b>'+esc(title)+'</b><p>'+esc(msg||'Please try again.')+'</p>';
    var b=document.createElement('button');b.type='button';b.className='btn btn-solid';b.textContent=btn||'Back to log in';b.onclick=function(){ctl.close();if(onBack)onBack()};
    e.appendChild(b);var l=col.querySelector('.sx-steps');if(l)l.remove();col.appendChild(e);
    ctl.orb.classList.remove('ok');
  }
  window.skSx={run:run,fail:fail};
})();
