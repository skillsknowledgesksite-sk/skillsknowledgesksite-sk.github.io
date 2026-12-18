/* Top skills animation (timeline driven, one loop = 13 seconds). The old one is kept in <template id="mark-5c">; live setting bars.mark = "5c" brings it back. */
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
    box.innerHTML='<div class="sm-ring"></div>'+SK.map(function(s){return '<div class="sm-chip">'+svg(s[0])+'<span class="sm-lab">'+s[1]+'</span></div>'}).join('')+
      '<div class="sm-row">'+LOGO+'<span class="sm-word">SkillsKnowledge</span></div><div class="sm-cap">my five skills</div>';
    run()
  }
  var T=13,raf=0,vis=true,t0=0;
  function ease(x){x=x<0?0:x>1?1:x;return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function lerp(a,b,k){return a+(b-a)*k}
  function run(){
    var row=box.querySelector('.sm-row'),word=box.querySelector('.sm-word'),ring=box.querySelector('.sm-ring'),cap=box.querySelector('.sm-cap'),
        chips=[].slice.call(box.querySelectorAll('.sm-chip')),tw=0,mm=0;
    function measure(){word.style.width='auto';tw=word.scrollWidth+10;word.style.width='0px'}
    measure();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
    function frame(now){
      if(!vis){raf=0;return}
      var t=((now-t0)/1000)%T,W=box.clientWidth||520,H=box.clientHeight||430;
      if(t<.3&&!mm){measure();mm=1}else if(t>.6)mm=0;
      /* 1 SK appears in the centre; 2 the full name writes out and SK slides to the left and stays there; 3 name and SK fade */
      var rowS=1,rowO=1,wp=0,wo=1;
      if(t<1){var p=ease(t/1);rowO=p;rowS=.35+.65*p}
      if(t>=12.2)rowO=0;
      if(t>=1&&t<3.4)wp=ease((t-1)/1);
      if(t>=3.4){wp=1;wo=1-ease((t-3.4)/.6);rowO=1-ease((t-3.8)/.7)}
      if(t>=4.5)rowO=0;
      row.style.opacity=rowO;word.style.width=(tw*wp)+'px';word.style.opacity=wo;
      row.style.transform='translate(-50%,-50%) scale('+rowS+')';
      /* 4 five dots come out of the name; 5 they turn into the five skills and circle on a tilted ring; 6 all five fold together and disappear */
      var dk=ease((t-3.9)/.6),ck=ease((t-5.3)/.9),rk=ease((t-5.2)/1.2),ek=ease((t-10.8)/1.3),ang=(t-5.2)*.9;
      var R=Math.min(W*.37,195)*rk*(1-ek),B=R*.42,rot=-16*Math.PI/180,cs=Math.cos(rot),sn=Math.sin(rot);
      ring.style.width=(2*R)+'px';ring.style.height=(2*B)+'px';ring.style.opacity=Math.max(0,rk*.9*(1-ek*1.4));
      cap.style.opacity=Math.min(ease((t-6)/.6),1-ease((t-10.4)/.5));cap.style.transform='translate(-50%,-50%) scale('+(.9+.1*ease((t-6)/.6))+')';
      var span=Math.min(tw,W*.55);
      chips.forEach(function(c,i){
        var o=0,X,Y,sc,dep=.5;
        if(t>=3.9&&t<12.3){
          var a=ang+i*2*Math.PI/5,ox=R*Math.cos(a),oy=B*Math.sin(a),px,py;
          dep=(Math.sin(a)+1)/2;
          /* dot position: spread along where the name was, drifting a little */
          var bx=(i-2)*span/4.2,dr=7*Math.sin(t*2.2+i*1.7);
          px=bx+dr;py=dr*.7*Math.cos(t*1.9+i);
          var ox2=ox*cs-oy*sn,oy2=ox*sn+oy*cs;
          X=lerp(px,ox2,rk);Y=lerp(py,oy2,rk);
          sc=lerp(.2,.7+.5*dep,ck);o=dk;
          if(ek>0){sc*=(1-.8*ek);o*=1-Math.max(0,(ek-.7)/.3)}
          if(ck<.5){c.style.background='#3b6bff';c.style.borderColor='#3b6bff';c.style.boxShadow='0 0 14px 4px rgba(59,107,255,.55)'}
          else{c.style.background='#fff';c.style.borderColor='#4f6bff';c.style.boxShadow='0 8px 18px rgba(47,107,255,.18)'}
          c.firstChild.style.opacity=ck<.5?0:(ck-.5)*2;
          c.lastChild.style.opacity=ck>.8?((ck-.8)*5)*(.3+.7*dep)*(1-ek):0;
          c.style.zIndex=Math.round(dep*10)+1;
          c.style.opacity=o*(ck<.5?1:(.5+.5*dep));
          c.style.transform='translate('+X+'px,'+Y+'px) scale('+sc+')'
        }else{c.style.opacity=0}
      });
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
