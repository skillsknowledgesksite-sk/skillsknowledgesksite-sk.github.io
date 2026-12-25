/* Blue dots drift into the whole hero from the top, bottom, left and right edges, toward the skills mark, and fade out. */
(function(){
  var hero=document.querySelector('.hero');if(!hero||!hero.animate)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(getComputedStyle(hero).position==='static')hero.style.position='relative';
  var layer=document.createElement('div');layer.className='hd-layer';layer.setAttribute('aria-hidden','true');hero.insertBefore(layer,hero.firstChild);
  var live=0,MAX=16,vis=true;
  document.addEventListener('visibilitychange',function(){vis=!document.hidden});
  function rnd(a,b){return a+Math.random()*(b-a)}
  function spawn(){
    if(!vis||live>=MAX)return;
    var W=hero.clientWidth,H=hero.clientHeight;if(!W||!H)return;
    var side=Math.floor(Math.random()*4),x,y,pad=14;
    if(side===0){x=rnd(0,W);y=-pad}else if(side===1){x=W+pad;y=rnd(0,H)}else if(side===2){x=rnd(0,W);y=H+pad}else{x=-pad;y=rnd(0,H)}
    var tx=W*rnd(.5,.8),ty=H*rnd(.3,.7),sz=rnd(5,11),d=document.createElement('i');
    d.className='hd-dot';d.style.width=d.style.height=sz+'px';d.style.left=x+'px';d.style.top=y+'px';
    d.style.boxShadow='0 0 '+Math.round(sz*1.8)+'px '+Math.round(sz*.5)+'px rgba(59,107,255,.45)';
    layer.appendChild(d);live++;
    var dur=rnd(5200,8800),dx=tx-x,dy=ty-y;
    var a=d.animate([{transform:'translate(0,0) scale(.4)',opacity:0},{opacity:.95,offset:.18},{transform:'translate('+dx*.8+'px,'+dy*.8+'px) scale(1)',opacity:.9,offset:.8},{transform:'translate('+dx+'px,'+dy+'px) scale(.3)',opacity:0}],{duration:dur,easing:'cubic-bezier(.4,.1,.3,1)'});
    a.onfinish=function(){d.remove();live--};
  }
  for(var k=0;k<7;k++)setTimeout(spawn,k*260);
  setInterval(spawn,520);
})();
