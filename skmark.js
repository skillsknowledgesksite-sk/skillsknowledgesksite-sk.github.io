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
    box.innerHTML='<div class="sm-ring"></div>'+Array.apply(null,Array(4)).map(function(){return '<i class="sm-dot"></i>'}).join('')+SK.map(function(s){return '<div class="sm-chip">'+svg(s[0])+'</div>'}).join('')+
      '<div class="sm-row">'+LOGO+'<span class="sm-word"><span class="sm-wi">SkillsKnowledge</span></span></div><div class="sm-cap">5 Skills</div>';
    run()
  }
  var T=15,SL=1.4,raf=0,vis=true,t0=0,LITE=document.documentElement.classList.contains('perf-lite'),lastF=0;
  window.addEventListener('sk-perf',function(){LITE=true});
  function ease(x){x=x<0?0:x>1?1:x;return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function soft(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
  function lerp(a,b,k){return a+(b-a)*k}
  function run(){
    var row=box.querySelector('.sm-row'),logo=row.querySelector('.sm-logo'),word=box.querySelector('.sm-word'),wi=box.querySelector('.sm-wi'),ring=box.querySelector('.sm-ring'),cap=box.querySelector('.sm-cap'),
        chips=[].slice.call(box.querySelectorAll('.sm-chip')),dots=[].slice.call(box.querySelectorAll('.sm-dot')),tw=0,mm=0;
    function measure(){word.style.width='auto';tw=wi.offsetWidth+6;word.style.width=tw+'px'}
    measure();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
    function frame(now){
      if(!vis){raf=0;return}
      if(LITE&&now-lastF<33){raf=requestAnimationFrame(frame);return}lastF=now;
      var t=((now-t0)/1000/SL)%T,W=box.clientWidth||520;
      if(t<.3&&!mm){measure();mm=1}else if(t>.6)mm=0;
      /* 1 SK appears in the centre. 2 the name writes out, SK slides left.
         3 the name slides left, crosses SK and fades out far away while SK moves to the centre.
         4 dots revolve around SK and turn into the five logos while SK turns into "5 Skills". 5 all fold together and vanish. */
      var rowS=1,rowO=1,wp=0,hk=0;
      wp=1;
      if(t>=2.6&&t<13.4)hk=soft((t-2.6)/1.2);else if(t>=13.4)hk=1-soft((t-13.4)/1.2);
      var lw=logo.getBoundingClientRect().width/(rowS||1)||60,gap=11;
      word.style.overflow='visible';
      word.style.width=(tw*wp)+'px';
      wi.style.transform='translateX('+(-hk*(tw+lw*1.2+120))+'px)';
      word.style.opacity=1-soft((hk-.1)/.75);
      var shift=hk*((tw+lw+gap)/2-lw/2);
      row.style.transform='translate(-50%,-50%) translateX('+shift+'px) scale('+rowS+')';
      /* Slow sequence: many dots stream in from all four edges (zigzag), all vanish except the five, the five orbit on a tilted ellipse,
         turn into the five skill logos while the centre reads "5 Skills", everything folds together, then SK comes back and stays. */
      var cl=function(x){return x<0?0:x>1?1:x},pop=1;
      row.style.transform='translate(-50%,-50%) translateX('+shift+'px) scale('+(rowS*pop)+')';
      row.style.opacity=1;
      var R0=Math.min(W*.3,125)*1.35,RX=R0,RY=R0*.42,TH=-16*Math.PI/180,cT=Math.cos(TH),sT=Math.sin(TH),
          col=soft((t-11)/.95),ck=soft((t-8.4)/.8),oa=t>7.3?(t-7.3)*2.1:0;
      ring.style.width=(2*RX*(1-col))+'px';ring.style.height=(2*RY*(1-col))+'px';ring.style.transform='translate(-50%,-50%) rotate(-16deg)';
      ring.style.opacity=Math.max(0,soft((t-7.4)/.8)*.7*(1-col));
      cap.style.opacity=Math.max(0,soft((t-8.7)/.6)*(1-soft((t-10.6)/.5)));
      var hr=hero?hero.getBoundingClientRect():null,br=box.getBoundingClientRect(),cx=br.left+br.width/2,cy=br.top+br.height*.54,
          hw=hr?hr.width:W*2,hh=hr?hr.height:W,L=hr?hr.left:cx-hw/2,Tp=hr?hr.top:cy-hh/2;
      function edge(e,r){var x,y;if(e===0){x=L+hw*r;y=Tp-30}else if(e===1){x=L+hw+30;y=Tp+hh*r}else if(e===2){x=L+hw*r;y=Tp+hh+30}else{x=L-30;y=Tp+hh*r}return [x-cx,y-cy]}
      function rnd(n){var v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}
      function fly(sp,tg,k,amp,ph){var dx=tg[0]-sp[0],dy=tg[1]-sp[1],ln=Math.sqrt(dx*dx+dy*dy)||1,zz=Math.sin(k*Math.PI*3+ph)*amp*(1-k);return [lerp(sp[0],tg[0],k)+(-dy/ln)*zz,lerp(sp[1],tg[1],k)+(dx/ln)*zz]}
      /* the many extra dots */
      dots.forEach(function(d,i){
        if(t<3.3||t>=12.2||LITE){d.style.opacity=0;return}
        var sp=edge(i%4,.08+.84*rnd(i+3)),a=rnd(i+40)*6.283,rr=Math.sqrt(rnd(i+80)),tg=[Math.cos(a)*RX*1.7*rr,Math.sin(a)*RY*2.6*rr],
            k=soft(cl((t-3.3-rnd(i+9)*1.9)/2)),pt=fly(sp,tg,k,55+30*rnd(i+5),rnd(i)*6),
            fl=0,out=soft((t-11-rnd(i+17)*.5)/.8),dxm=Math.cos(t*.85+i*1.7)*20*k,dym=Math.sin(t*.65+i*2.3)*15*k;
        d.style.opacity=(1-out)*Math.min(1,k*5);
        d.style.transform='translate('+(pt[0]+dxm)+'px,'+(pt[1]+dym)+'px) scale('+(1-.8*out)+')'
      });
      var START=[edge(0,.3),edge(1,.3),edge(2,.62),edge(3,.68),edge(0,.86)];
      chips.forEach(function(c,i){
        if(t<3.4||t>=12.2){c.style.opacity=0;return}
        var a0=i*2*Math.PI/5,a=a0+oa,ex=RX*(1-col),ey=RY*(1-col),
            ox=ex*Math.cos(a),oy=ey*Math.sin(a),X=ox*cT-oy*sT,Y=ox*sT+oy*cT,
            fr=(Math.sin(a)+1)/2,sc,o=1,k=soft(cl((t-3.4-i*.2)/2.4));
        if(t<7.3){
          var tx=RX*Math.cos(a0),ty=RY*Math.sin(a0),tg=[tx*cT-ty*sT,tx*sT+ty*cT],pt=fly(START[i],tg,k,70,i*1.3);
          X=pt[0]+(k>=1?Math.sin(t*1.7+i*2)*3:0);Y=pt[1];sc=.35;o=Math.min(1,k*6)
        }else{sc=lerp(.35,.72+.4*fr,ck)*(1-.7*col);o=1-Math.max(0,(col-.8)/.2)}
        if(ck<.5){c.style.background='#3b6bff';c.style.borderColor='#3b6bff';c.style.boxShadow='0 0 12px 3px rgba(59,107,255,.5)'}
        else{c.style.background='#fff';c.style.borderColor='#4f6bff';c.style.boxShadow='0 8px 18px rgba(47,107,255,.18)'}
        c.firstChild.style.opacity=ck<.5?0:(ck-.5)*2;
        c.style.zIndex=3+Math.round(fr*4);c.style.opacity=o;
        c.style.transform='translate('+X+'px,'+Y+'px) scale('+sc+')'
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
