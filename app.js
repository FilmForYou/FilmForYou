
/* ===== Theme toggle ===== */
var LOGOS={light:'assets/logo-ffy-light.png',dark:'assets/logo-ffy-dark.png'};
function applyTheme(t){
  document.documentElement.setAttribute('data-theme',t);
  try{localStorage.setItem('ffy-theme',t)}catch(e){}
  var logo=document.getElementById('brandLogo');
  if(logo){logo.src=LOGOS[t==='dark'?'dark':'light'];}
}
(function(){
  var saved='light';try{saved=localStorage.getItem('ffy-theme')||'light'}catch(e){}
  if(!saved){saved=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
  applyTheme(saved);
  document.getElementById('themeToggle').addEventListener('click',function(){
    var cur=document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';
    applyTheme(cur==='dark'?'light':'dark');
  });
})();

var answers={}; var stage=0; var app=document.getElementById('app'); var seenFilms={};
var PALETTES=[["#111110","#f7f5f2","#e4e0da"],["#1a1a2e","#f7f5f2","#16213e"],["#24211f","#f2ede4","#d8cfc0"],["#0f1b1d","#eef2ef","#cfe0d8"],["#2b1d14","#f5ede0","#e0c9a8"],["#1d241b","#f0f2e9","#cfdcc5"],["#231d2b","#f2eef5","#d8cfe4"],["#12222b","#e9f0f2","#c3d6dd"]];
function hash(s){var h=0;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))>>>0}return h}
function start(){answers={};stage=0;seenFilms={};
 app.innerHTML='<div class="filmtitle" style="font-size:19px;text-align:left">Пять вопросов —<br>и мы найдём фильм,<br>который ты запомнишь.</div><div class="filmdesc" style="text-align:left;margin-top:12px;margin-left:0;max-width:none">Никакой банальщины: только кино со вкусом и характером.</div><div class="row" style="justify-content:flex-start"><button class="btn primary" onclick="next()">Начать</button></div>';}
function renderQ(){var Q=QUESTIONS[stage];
 app.innerHTML='<div class="qnum">0'+(stage+1)+' / 0'+QUESTIONS.length+'</div><div class="bar"><i style="width:'+(stage/QUESTIONS.length*100)+'%"></i></div><div class="question">'+Q.q+'</div><div class="answers">'+Q.a.map(function(t,i){return '<button class="ans" onclick="pick('+i+')">'+t+'</button>'}).join('')+'</div>';}
function pick(i){answers[QUESTIONS[stage].k]=i; stage++;
 if(stage<QUESTIONS.length){renderQ();} else {showResult();}}
function next(){renderQ();}
function score(f){var s=0;for(var j=0;j<QUESTIONS.length;j++){var k=QUESTIONS[j].k;var a=answers[k];if(a===undefined)continue;if(f.m[j]&&f.m[j].indexOf(a)>-1){s+=2;if(k==="wild")s+=3;}else if(k==="wild"&&f.m[j]&&f.m[j].length>0){s-=2;}}return s;}

function ratingBadge(label,val,cls,url){if(!val)return '';var b='<a class="rb '+cls+'"'+(url?' href="'+url+'" target="_blank" rel="noopener"':'')+'><span class="rb-s">'+label+'</span><span class="rb-v">'+val+'</span></a>';return b;}
function ratingsRow(f){var r=f.r;if(!r)return '';var h='<div class="ratings">';if(r.rI){h+=ratingBadge('IMDb',r.rI,'rb-imdb',r.iI?'https://www.imdb.com/title/'+r.iI+'/':null);}if(r.rK){h+=ratingBadge('КП',r.rK,'rb-kp',r.iK?'https://www.kinopoisk.ru/film/'+r.iK+'/':null);}h+='</div>';return h;}

function showResult(){
 var wildAns=answers["wild"];
  var scored=FILMS.map(function(f){return {f:f,s:score(f)+Math.random()*0.9}});
  if(wildAns!==undefined){
    var matching=scored.filter(function(x){
      var wt=(x.f.m[4]||[]);
      return wt.indexOf(wildAns)>-1;
    });
    if(matching.length>=6){scored=matching;}
  }
 scored.sort(function(a,b){return b.s-a.s});
 var fresh=scored.filter(function(x){return !seenFilms[x.f.t]});
 if(fresh.length===0){fresh=scored;seenFilms={};}
 var best=fresh.slice(0,6);
 var pool=Math.min(3,best.length);
 var pickF=best[Math.floor(Math.random()*pool)].f;
 seenFilms[pickF.t]=1;
 var h=hash(pickF.t); var p=PALETTES[h%PALETTES.length];
 var posterUrl=(typeof POSTERS!=='undefined')?POSTERS[pickF.t]:null;
 var posterHtml='';
 if(posterUrl){
   posterHtml='<img src="'+posterUrl+'" alt="'+pickF.t+' — постер" onerror="this.style.display=\'none\'">';
 }
 var stripes=''; for(var i=0;i<14;i++){stripes+='<div style="position:absolute;top:'+(i*26)+'px;left:0;width:100%;height:2px;background:'+p[2]+'"></div>';}
 app.innerHTML='<div class="qnum">Твой вечер</div><div class="posterwrap"><div class="film" id="fm"><div class="poster" style="background:'+p[0]+';color:'+p[1]+'">'+posterHtml+'<div class="stripes" style="background:'+p[2]+'"></div><div><div class="pt">'+pickF.t+'</div><div class="pu">'+pickF.y+'</div></div><div class="mark">@KULEBAN</div></div><div class="filmtitle">'+pickF.t+'</div><div class="filmyear">'+pickF.y+' · '+pickF.g+'</div>'+ratingsRow(pickF)+'<div class="filmdesc">'+pickF.d+'</div><div class="filmwhy">Подобрано под твои ответы: настроение, темп и компания. Кнопка ниже — ещё вариант.</div><div class="row"><button class="btn primary" onclick="showResult()">Другой вариант</button><button class="btn ghost" onclick="start()">Сначала</button></div></div></div>';
 setTimeout(function(){document.getElementById('fm').classList.add('show')},80);}
(function(){if(typeof POSTERS!=='undefined'){for(var k in POSTERS){var im=new Image();im.src=POSTERS[k];}}})();
start();