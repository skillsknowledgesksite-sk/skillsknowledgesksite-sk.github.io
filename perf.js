/* Adaptive performance: the page checks how strong the device is and switches to a lighter look by itself. */
(function(){
  var h=document.documentElement,KEY='sk_perf',lite=false;
  function set(on,save){if(on===lite)return;lite=on;if(on){h.classList.add('perf-lite');try{window.dispatchEvent(new Event('sk-perf'))}catch(e){}}
    if(save){try{localStorage.setItem(KEY,JSON.stringify({l:on,t:Date.now()}))}catch(e){}}}
  var n=navigator,weak=false;
  try{weak=(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2)||(n.connection&&n.connection.saveData)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){}
  var old=null;try{old=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  if(weak){set(true,false);return}
  if(old&&Date.now()-old.t<6048e5&&old.l){set(true,false)}
  /* measure real speed after the page has loaded: 90 frames */
  function measure(){
    var ds=[],last=0,miss=0;
    function f(t){if(last){ds.push(t-last);}last=t;
      if(document.hidden){last=0;ds=[];requestAnimationFrame(f);return}
      if(ds.length<90){requestAnimationFrame(f);return}
      ds.sort(function(a,b){return a-b});var med=ds[Math.floor(ds.length/2)],p90=ds[Math.floor(ds.length*.9)];
      if(med>30||p90>60)set(true,true);else if(old&&old.l&&med<20&&p90<28)set(false,true)}
    requestAnimationFrame(f)}
  if(document.readyState==='complete')setTimeout(measure,1200);else window.addEventListener('load',function(){setTimeout(measure,1200)});
  /* later slowdowns: three long frames in a row while scrolling or animating */
  var slow=0,prev=0;(function m(t){if(prev&&!document.hidden){slow=(t-prev>70)?slow+1:Math.max(0,slow-1);if(slow>=8&&!lite)set(true,true)}prev=t;requestAnimationFrame(m)})(0);
})();
