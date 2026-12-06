/* NY 2027 — holiday skin for FilmForYou */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var N = window.innerWidth < 600 ? 16 : 24, D = document.createDocumentFragment();
  for (var i = 0; i < N; i++){
    var s = document.createElement('i');
    s.className = 'snow';
    var z = 2 + Math.random()*3;
    s.style.cssText = 'left:'+(Math.random()*100)+'vw;width:'+z+'px;height:'+z+'px;'+
      'opacity:'+(0.35+Math.random()*0.5)+';'+
      '--dx:'+(Math.random()*80-40)+'px;'+
        'animation-duration:'+(7+Math.random()*10)+'s;'
        'animation-delay:-'+(Math.random()*12)+'s';
    D.appendChild(s);
  }
  document.body.appendChild(D);
})();
