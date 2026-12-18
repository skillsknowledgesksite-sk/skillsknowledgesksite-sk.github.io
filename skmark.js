/* Top skills animation (timeline driven, one loop = 17 seconds). The old one is kept in <template id="mark-5c">; live setting bars.mark = "5c" brings it back. */
(function(){
  var box=document.getElementById('skmark');if(!box)return;
  var tpl=document.getElementById('mark-5c');
  var LOGO='<svg class="sm-logo" viewBox="1.1 1.5 131.8 97.0" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"><polyline points="60.4,8 24.4,8 16.6,47 52.6,47 43.6,92 7.6,92"/><polyline points="84.4,8 67.6,92"/><polyline points="126.4,8 87.8,41"/><polyline points="76.8,51 107.6,92"/></g></svg>';
  var IC={
    video:'<rect x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="M10 9.4v5.2l4.6-2.6z"/>',
    graphics:'<path d="M12 3a9 9 0 100 18c1.4 0 2-1 1.6-2-.5-1.2.2-2.4 1.6-2.4H17a4 4 0 004-4c0-5-4-9.600-9-9.600z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10.500" cy="7" r="1"/><circle cx="15.500" cy="7.500" r="1"/>',
    coding:'<path d="M8.500 8l-4 4 4 4M15.500 8l4 4-4 4M13.500 5.500l-3 13"/>',
    ads:'<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.500 9.500a4 4 0 010 5M18.500 7a7.500 7.500 0 010 10"/>',
    soon:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'};
  var SK=[['video','Video editing','Tight cuts, steady pacing, captions and colour.'],['graphics','Graphics design','Logos, posters, social posts and thumbnails.'],['coding','Coding','Fast, tidy websites and web apps.'],['ads','Ads and promotion','Banner and social ads with one clear message.'],['soon','Coming soon','A new skill is on its way.']];
  var svg=function(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>'};
  function still(){box.innerHTML='<div class="sm-row" style="top:50%">'+LOGO+'<span class="sm-word" style="width:auto">SkillsKnowledge</span></div>'}
  function build(){
    box.innerHTML='<div class="sm-ring"></div>'+SK.map(function(s){return '<div class="sm-chip">'+svg(s[0])+'</div>'}).join('')+
      '<div class="sm-row">'+LOGO+'<span class="sm-word">SkillsKnowledge</span></div>'+
      '<div class="sm-one"><div class="sm-big"></div><h4></h4><p></p></div>'+
      '<div class="sm-dots">'+SK.map(function(){return '<i></i>'}).join('')+'</div>';
    run()
  }
  var T=17,raf=0,vis=true,t0=0;
  function ease(x){x=x<0?0:x>1?1:x;return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function run(){
    var row=box.querySelector('.sm-row'),word=box.querySelector('.sm-word'),ring=box.querySelector('.sm-ring'),
        chips=[].slice.call(box.querySelectorAll('.sm-chip')),one=box.querySelector('.sm-one'),big=one.querySelector('.sm-big'),h4=one.querySelector('h4'),pp=one.querySelector('p'),
        dots=box.querySelector('.sm-dots'),dd=[].slice.call(dots.children),tw=0,shown=-1,mm=0;
    function measure(){word.style.width='auto';tw=word.scrollWidth+10;word.style.width='0px'}
    measure();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
    function frame(now){
      if(!vis){raf=0;return}
      var t=((now-t0)/1000)%T,rowS=1,rowY=0,rowO=1,wp=0,wo=1,rk=0,dk=0,ok=0,idx=-1,loc=0;
      if(t<.3&&!mm){measure();mm=1}else if(t>.6)mm=0;
      if(t<1.2){var p=ease(t/1.2);rowO=p;rowS=.6+.4*p}
      if(t>=1.2&&t<3.9){wp=ease((t-1.2)/1.0);if(t>3.2){var q=ease((t-3.2)/.7);wp=1-q;wo=1-ease((t-3.2)/.5)}}
      if(t>=3.6&&t<9.6){rk=t<4.6?ease((t-3.6)/1.0):t>8.6?1-ease((t-8.6)/1.0):1}
      if(t>=9.6&&t<15.6){dk=t<10.1?ease((t-9.6)/.5):t>15.1?1-ease((t-15.1)/.5):1;idx=Math.min(4,Math.floor((t-9.6)/1.1));loc=(t-9.6)-idx*1.1;ok=Math.min(ease(loc/.3),1-ease((loc-.8)/.3));if(idx===4&&t>14.6)ok=Math.min(ok,1-ease((t-14.6)/.4))}
      if(t>=15.6&&t<16.4){dk=1-ease((t-15.6)/.6)} 
      if(t>=16.4){rowO=1-ease((t-16.4)/.6)}
      var sc=rowS*(1-.22*rk)*(1-.46*dk);
      row.style.opacity=rowO;word.style.width=(tw*wp)+'px';word.style.opacity=wo;
      row.style.transform='translate(-50%,-50%) translateY('+(-92*dk)+'px) scale('+sc+')';
      /* tilted ring */
      var W=box.clientWidth||520,R=Math.min(W*.36,190)*rk,B=R*.4,rot=-16*Math.PI/180,cs=Math.cos(rot),sn=Math.sin(rot),ang=(t-3.6)*.95;
      ring.style.width=(2*R)+'px';ring.style.height=(2*B)+'px';ring.style.opacity=rk*.9;
      chips.forEach(function(c,i){
        var a=ang+i*2*Math.PI/5,x=R*Math.cos(a),y=B*Math.sin(a),dep=(Math.sin(a)+1)/2,
            X=x*cs-y*sn,Y=x*sn+y*cs,s=(.7+.5*dep)*(.4+.6*rk);
        c.style.transform='translate('+X+'px,'+Y+'px) scale('+s+')';c.style.opacity=rk*(.45+.55*dep);c.style.zIndex=Math.round(dep*10)+1
      });
      /* one skill at a time */
      if(idx>=0&&idx!==shown){shown=idx;var s=SK[idx];big.innerHTML=svg(s[0]);h4.textContent=s[1];pp.textContent=s[2];dd.forEach(function(d,i){d.className=i===idx?'on':''})}
      one.style.opacity=ok;one.style.transform='translate(-50%,-50%) translateY('+(8*(1-ok))+'px) scale('+(.7+.3*ok)+')';
      dots.style.opacity=dk;
      raf=requestAnimationFrame(frame)
    }
    t0=performance.now();raf=requestAnimationFrame(frame)
  }
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function start(mode){
    cancelAnimationFrame(raf);raf=0;
    if(mode==='5c'&&tpl){box.classList.remove('sm');box.innerHTML=tpl.innerHTML;return}
    box.classList.add('sm');
    if(reduce){still();return}
    build()
  }
  start(window.SK_BARS&&window.SK_BARS.mark);
  window.addEventListener('sk-bars',function(){var m=window.SK_BARS&&window.SK_BARS.mark;if((m==='5c')!==!box.classList.contains('sm'))start(m)});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf&&box.classList.contains('sm')&&!reduce){start(window.SK_BARS&&window.SK_BARS.mark)}}).observe(box);
})();
