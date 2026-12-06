/* NY 2027 — holiday skin for FilmForYou. Fire goats in light, snow in dark. Theme-aware re-render. */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var MODE=null;
  function current(){
    var t=document.documentElement.getAttribute('data-theme');
    if(t==='dark') return 'dark';
    return 'light';
  }
  function clear(){
    var old=document.querySelectorAll('.goat, .snow');
    for(var i=0;i<old.length;i++) if(old[i].parentNode) old[i].parentNode.removeChild(old[i]);
  }
  function render(){
    clear();
    MODE=current();
    var N=window.innerWidth<600 ? 14 : 20, D=document.createDocumentFragment();
    if(MODE==='light'){
      for(var i=0;i<N;i++){
        var g=document.createElement('i');
        g.className='goat';
        g.style.cssText=
          'left:'+(Math.random()*100)+'vw;'+
          '--dx:'+(Math.random()*90-45)+'px;'+
          '--rot:'+(8+Math.random()*18)+'deg;'+
          '--sw:'+(2.8+Math.random()*1.8)+'s;'+
          '--gl:'+(2.2+Math.random()*1.6)+'s;'+
          'opacity:'+(0.5+Math.random()*0.45)+';'+
          'animation-duration:'+(9+Math.random()*11)+'s;'+
          'animation-delay:-'+(Math.random()*18)+'s;';
        D.appendChild(g);
      }
    } else {
      for(var j=0;j<N;j++){
        var s=document.createElement('i');
        s.className='snow';
        var z=2+Math.random()*3;
        s.style.cssText=
          'left:'+(Math.random()*100)+'vw;width:'+z+'px;height:'+z+'px;'+
          'opacity:'+(0.35+Math.random()*0.5)+';'+
          '--dx:'+(Math.random()*80-40)+'px;'+
          'animation-duration:'+(7+Math.random()*10)+'s;'+
          'animation-delay:-'+(Math.random()*12)+'s';
        D.appendChild(s);
      }
    }
    document.body.appendChild(D);
  }
  render();
  /* theme-aware: poll cheap; re-render only when theme actually changed */
  setInterval(function(){
    if(current()!==MODE) render();
  },300);
  /* instant reaction when possible */
  new MutationObserver(function(){
    setTimeout(function(){ if(current()!==MODE) render(); },50);
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
})();
