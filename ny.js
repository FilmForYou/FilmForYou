/* NY 2027 — holiday skin for FilmForYou. Fire goats in light, snow in dark. */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var t = null;
  try { t = localStorage.getItem('ffy-theme'); } catch(e) {}
  if (!t) t = (matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  var light = t !== 'dark';
  var N = window.innerWidth < 600 ? 14 : 20, D = document.createDocumentFragment();
  if (light) {
    for (var i = 0; i < N; i++){
      var g = document.createElement('i');
      g.className = 'goat';
      g.style.cssText =
        'left:'+(Math.random()*100)+'vw;'+
        '--dx:'+(Math.random()*90-45)+'px;'+
        '--rot:'+(Math.random()*40-20)+'deg;'+
        '--gd:'+(8+Math.random()*8)+'s;'+
        '--gd2:'+(9.5+Math.random()*9)+'s;'+
        '--gg:'+(2.4+Math.random()*1.6)+'s;'+
        '--gg2:'+(2.2+Math.random()*1.4)+'s;'+
        'opacity:'+(0.5+Math.random()*0.45)+';'+
        'animation-delay:-'+(Math.random()*14)+'s;';
      D.appendChild(g);
    }
  } else {
    for (var j = 0; j < N; j++){
      var s = document.createElement('i');
      s.className = 'snow';
      var z = 2 + Math.random()*3;
      s.style.cssText =
        'left:'+(Math.random()*100)+'vw;width:'+z+'px;height:'+z+'px;'+
        'opacity:'+(0.35+Math.random()*0.5)+';'+
        '--dx:'+(Math.random()*80-40)+'px;'+
        'animation-duration:'+(7+Math.random()*10)+'s;'+
        'animation-delay:-'+(Math.random()*12)+'s';
      D.appendChild(s);
    }
  }
  document.body.appendChild(D);
})();
