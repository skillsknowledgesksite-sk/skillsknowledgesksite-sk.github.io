/* Top skills animation (timeline driven, one loop = 9.6 seconds). The old one is kept in <template id="mark-5c">; live setting bars.mark = "5c" brings it back. */
(function(){
  var box=document.getElementById('skmark');if(!box)return;
  var hero=box.closest('.hero');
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
    box.innerHTML='<div class="sm-ring"></div>'+Array.apply(null,Array(16)).map(function(){return '<i class="sm-dot"></i>'}).join('')+SK.map(function(s){return '<div class="sm-chip">'+svg(s[0])+'</div>'}).join('')+
      '<div class="sm-row">'+LOGO+'<span class="sm-word"><span class="sm-wi">SkillsKnowledge</span></span></div><div class="sm-cap">5 Skills</div>';
    run()
  }
  var T=9.6,raf=0,vis=true,t0=0;
  function ease(x){x=x<0?0:x>1?1:x;return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function soft(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
  function lerp(a,b,k){return a+(b-a)*k}
  function run(){
    var row=box.querySelector('.sm-row'),logo=row.querySelector('.sm-logo'),word=box.querySelector('.sm-word'),wi=box.querySelector('.sm-wi'),ring=box.querySelector('.sm-ring'),cap=box.querySelector('.sm-cap'),
        chips=[].slice.call(box.querySelectorAll('.sm-chip')),dots=[].slice.call(box.querySelectorAll('.sm-dot')),tw=0,mm=0;
    function measure(){word.style.width='auto';tw=wi.offsetWidth+6;word.style.width='0px'}
    measure();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
    function frame(now){
      if(!vis){raf=0;return}
      var t=((now-t0)/1000)%T,W=box.clientWidth||520;
      if(t<.3&&!mm){measure();mm=1}else if(t>.6)mm=0;
      /* 1 SK appears in the centre. 2 the name writes out, SK slides left.
         3 the name slides left, crosses SK and fades out far away while SK moves to the centre.
         4 dots revolve around SK and turn into the five logos while SK turns into "5 Skills". 5 all fold together and vanish. */
      var rowS=1,rowO=1,wp=0,hk=0;
      if(t<.8){var p=soft(t/.8);rowO=p;rowS=.4+.6*p}
      if(t>=.8&&t<1.8)wp=soft((t-.8)/1);else if(t>=1.8)wp=1;
      if(t>=2.6)hk=soft((t-2.6)/1.2);
      var lw=logo.getBoundingClientRect().width/(rowS||1)||60,gap=11;
      word.style.overflow=t<2.6?'hidden':'visible';
      word.style.width=(tw*wp)+'px';
      wi.style.transform='translateX('+(-hk*(tw+lw*1.2+120))+'px)';
      word.style.opacity=1-soft((hk-.1)/.75);
      var shift=hk*((tw+lw+gap)/2-lw/2);
      row.style.transform='translate(-50%,-50%) translateX('+shift+'px) scale('+rowS+')';
      /* 4 five dots fly in from the edges of the hero in zigzags, 5 meet in the middle and circle, 6 collide into SK, which pops and stays. */
      var cl=function(x){return x<0?0:x>1?1:x},pop=1+.16*Math.sin(Math.PI*cl((t-7.75)/.7));
      row.style.transform='translate(-50%,-50%) translateX('+shift+'px) scale('+(rowS*pop)+')';
      row.style.opacity=t<3.6?rowO:(t<9.2?1:1-soft((t-9.2)/.4));
      var ck=soft((t-5.1)/.7),R0=Math.min(W*.3,125),col=soft((t-7.2)/.65),R=R0*(1-col),spin=(t-5.2)*3.4;
      ring.style.width=(2*R0)+'px';ring.style.height=(2*R0)+'px';ring.style.transform='translate(-50%,-50%)';
      ring.style.opacity=Math.max(0,soft((t-5.2)/.6)*.6*(1-col));
      cap.style.opacity=0;
      var hr=hero?hero.getBoundingClientRect():null,br=box.getBoundingClientRect(),cx=br.left+br.width/2,cy=br.top+br.height*.54,
          hw=hr?hr.width:W*2,hh=hr?hr.height:W,L=hr?hr.left:cx-hw/2,Tp=hr?hr.top:cy-hh/2;
      var START=[[L+hw*.3-cx,Tp-cy-30],[L+hw-cx+30,Tp+hh*.3-cy],[L+hw*.62-cx,Tp+hh-cy+30],[L-cx-30,Tp+hh*.68-cy],[L+hw*.86-cx,Tp-cy-30]];
      /* extra dots: same zigzag entry as the five, then they keep drifting around until the five collide, and fade away */
      function rnd(n){var v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}
      function edge(e,r){var x,y;if(e===0){x=L+hw*r;y=Tp-30}else if(e===1){x=L+hw+30;y=Tp+hh*r}else if(e===2){x=L+hw*r;y=Tp+hh+30}else{x=L-30;y=Tp+hh*r}return [x-cx,y-cy]}
      dots.forEach(function(d,i){
        if(t<3.3||t>=8.3){d.style.opacity=0;return}
        var sp=edge(i%4,.08+.84*rnd(i+3)),a=rnd(i+40)*6.283,rr=.35+.65*Math.sqrt(rnd(i+80)),tg=[Math.cos(a)*R0*1.8*rr,Math.sin(a)*R0*1.1*rr],
            k=soft(cl((t-3.3-rnd(i+9)*1.4)/1.7)),dx=tg[0]-sp[0],dy=tg[1]-sp[1],ln=Math.sqrt(dx*dx+dy*dy)||1,zz=Math.sin(k*Math.PI*4+rnd(i)*6)*70*(1-k),
            dr=k>=1?1:k,wx=Math.sin(t*(1.3+rnd(i+2))+i*2)*26*dr,wy=Math.cos(t*(1.1+rnd(i+6))+i)*20*dr,
            X=lerp(sp[0],tg[0],k)+(-dy/ln)*zz+wx,Y=lerp(sp[1],tg[1],k)+(dx/ln)*zz+wy,out=soft((t-7.3-rnd(i+17)*.5)/.7);
        d.style.opacity=(1-out)*Math.min(1,k*6);
        d.style.transform='translate('+X+'px,'+Y+'px) scale('+(.5*(1-.7*out))+')'
      });
      chips.forEach(function(c,i){
        if(t<3.7||t>=8.2){c.style.opacity=0;return}
        var a=i*2*Math.PI/5+(t>5.2?spin:0),tx=R0*Math.cos(i*2*Math.PI/5),ty=R0*Math.sin(i*2*Math.PI/5),sp=START[i],
            k=soft(cl((t-3.7-i*.14)/1.7)),X,Y,sc,o;
        if(t<5.2){
          var dx=tx-sp[0],dy=ty-sp[1],ln=Math.sqrt(dx*dx+dy*dy)||1,zz=Math.sin(k*Math.PI*4)*80*(1-k);
          X=lerp(sp[0],tx,k)+(-dy/ln)*zz;Y=lerp(sp[1],ty,k)+(dx/ln)*zz;sc=.55;o=Math.min(1,k*6)
        }else{X=R*Math.cos(a);Y=R*Math.sin(a);sc=lerp(.55,1,ck)*(1-.7*col);o=1-Math.max(0,(col-.8)/.2)}
        if(ck<.5){c.style.background='#3b6bff';c.style.borderColor='#3b6bff';c.style.boxShadow='0 0 12px 3px rgba(59,107,255,.5)'}
        else{c.style.background='#fff';c.style.borderColor='#4f6bff';c.style.boxShadow='0 8px 18px rgba(47,107,255,.18)'}
        c.firstChild.style.opacity=ck<.5?0:(ck-.5)*2;
        c.style.zIndex=5;c.style.opacity=o;
        c.style.transform='translate('+X+'px,'+Y+'px) scale('+(sc*(t<5.2?.35:1))+')'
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
