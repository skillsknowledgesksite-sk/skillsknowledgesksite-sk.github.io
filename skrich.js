/* Shows the block message you write in the admin page. Only bold, italic, underline, colours, line breaks, a heading and links
   (https or mailto) get through. Everything else is removed, so nobody can put scripts or odd code in a message. */
(function(){
  'use strict';
  var TAGS={B:'b',STRONG:'b',I:'i',EM:'i',U:'u',BR:'br',P:'p',H4:'h4',H3:'h4',H2:'h4',H1:'h4',DIV:'p',SPAN:'span',A:'a'};
  var COL=/^#[0-9a-f]{3,8}$/i,RGB=/^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i;
  function walk(src,dst,doc){
    for(var n=src.firstChild;n;n=n.nextSibling){
      if(n.nodeType===3){dst.appendChild(doc.createTextNode(n.nodeValue));continue}
      if(n.nodeType!==1)continue;
      var t=TAGS[n.tagName];
      if(!t){if(!/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE)$/.test(n.tagName))walk(n,dst,doc);continue}
      var e=doc.createElement(t);
      if(t==='a'){
        var h=(n.getAttribute('href')||'').trim();
        if(!/^(https:\/\/[^\s"'<>]+|mailto:[^\s"'<>]+)$/i.test(h)){walk(n,dst,doc);continue}
        e.setAttribute('href',h);e.setAttribute('target','_blank');e.setAttribute('rel','noopener noreferrer');
      }
      if(t==='span'){
        var c=(n.style&&n.style.color)||n.getAttribute('data-c')||'';
        if(COL.test(c)||RGB.test(c))e.style.color=c;
        else{walk(n,dst,doc);continue}
      }
      if(t!=='br')walk(n,e,doc);
      dst.appendChild(e);
    }
  }
  function clean(html){
    var d=new DOMParser().parseFromString('<body>'+String(html||'')+'</body>','text/html'),box=document.createElement('div');
    walk(d.body,box,document);return box;
  }
  window.skRich=function(html){return clean(html).innerHTML};
  window.skPlain=function(html){return (clean(html).textContent||'').replace(/\s+/g,' ').trim()};
})();
