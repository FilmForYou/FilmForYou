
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
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

/* ===== Favorites (localStorage + Supabase sync) ===== */
var FAV_KEY='ffy-favorites';
function getFavs(){try{return JSON.parse(localStorage.getItem(FAV_KEY))||[]}catch(e){return[]}}
function saveFavs(list){try{localStorage.setItem(FAV_KEY,JSON.stringify(list))}catch(e){}}
function isFav(t){return getFavs().some(function(x){return x.t===t})}
function addFav(f){var l=getFavs();if(!l.some(function(x){return x.t===f.t})){l.unshift({t:f.t,y:f.y,g:f.g,iI:f.r&&f.r.iI,iIv:f.r&&f.r.rI,iK:f.r&&f.r.iK,iKv:f.r&&f.r.rK});saveFavs(l);SB.pushFav(l[0]);}}
function removeFav(t){saveFavs(getFavs().filter(function(x){return x.t!==t}));SB.pushFav();}

function toast(msg){
  var t=document.createElement('div');
  t.className='ffy-toast';
  t.textContent=msg;
  document.body.appendChild(t);
  setTimeout(function(){t.classList.add('show')},10);
  setTimeout(function(){t.classList.remove('show');setTimeout(function(){t.remove()},300)},2600);
}

/* ===== Catalog ===== */
var CAT={q:'',g:''};
function allGenres(){
  var s={};
  FILMS.forEach(function(f){String(f.g||'').split(',').forEach(function(x){x=x.trim();if(x)s[x]=1;});});
  return Object.keys(s).sort();
}
function catFiltered(){
  var q=CAT.q.trim().toLowerCase(), g=CAT.g;
  return FILMS.filter(function(f){
    var okG=!g||String(f.g||'').toLowerCase().indexOf(g.toLowerCase())>-1;
    var okQ=!q||f.t.toLowerCase().indexOf(q)>-1||String(f.d||'').toLowerCase().indexOf(q)>-1;
    return okG&&okQ;
  });
}
function showCatalog(){
  SCREEN='catalog';CAT.q='';CAT.g='';
  renderCatalog();
}
function renderCatalog(){
  var genres=allGenres();
  var chips=genres.map(function(x){return '<button class="chip'+(CAT.g===x?' on':'')+'" onclick="setCatGenre(\''+x.replace(/'/g,"\\'")+'\')">'+x+'</button>';}).join('');
  var list=catFiltered();
  var h='<div class="qnum">Каталог<span class="cat-count">'+list.length+' из '+FILMS.length+'</span></div>';
  h+='<div class="cat-search"><input id="catQ" class="auth-input" type="search" placeholder="Поиск по названию или описанию…" value="'+esc(CAT.q)+'" oninput="setCatQ(this.value)"></div>';
  h+='<div class="chips">'+chips+'<button class="chip'+(CAT.g?'':' on')+'" onclick="setCatGenre(\'\')">Все жанры</button></div>';
  if(list.length===0){
    h+='<div class="fav-empty"><div class="fav-empty-ico">🔎</div><div class="fav-empty-title">Ничего не нашлось</div><div class="fav-empty-text">Попробуй изменить запрос или сбросить фильтр.</div><div class="row"><button class="btn" onclick="catClear()">Очистить поиск</button><button class="btn ghost" onclick="catClearAll()">Сбросить всё</button></div></div>';
  } else {
    h+='<div class="cat-grid">';
    list.forEach(function(f){
      var p=(typeof POSTERS!=='undefined')?POSTERS[f.t]:null;
      h+='<div class="cat-card" onclick="showFilm(\''+f.t.replace(/'/g,"\\'")+'\')">';
      h+=p?'<img class="cat-poster" src="'+p+'" alt="'+esc(f.t)+'" loading="lazy">':'<div class="cat-poster cat-poster-empty">🎬</div>';
      h+='<div class="cat-info"><div class="cat-title">'+esc(f.t)+'</div><div class="cat-meta">'+f.y+' · '+esc(f.g)+'</div></div></div>';
    });
    h+='</div>';
  }
  h+='<div class="row" style="margin-top:14px"><button class="btn ghost" onclick="goStart()">На главную</button></div>';
  app.innerHTML=h;
  var inp=document.getElementById('catQ');
  if(inp&&CAT.q===''){try{inp.focus()}catch(e){}}
}
function setCatQ(v){CAT.q=v;var el=document.activeElement;renderCatalog();var inp=document.getElementById('catQ');if(inp&&el&&el.id==='catQ'){inp.focus();try{inp.setSelectionRange(inp.value.length,inp.value.length)}catch(e){}}}
function setCatGenre(g){CAT.g=(CAT.g===g?'':g);renderCatalog();}
function catClear(){CAT.q='';renderCatalog();}
function catClearAll(){CAT.q='';CAT.g='';renderCatalog();}
function showFilm(title){
  var f=null;
  for(var i=0;i<FILMS.length;i++){if(FILMS[i].t===title){f=FILMS[i];break;}}
  if(!f){return;}
  SCREEN='film';
  var p=(typeof POSTERS!=='undefined')?POSTERS[f.t]:null;
  var h='<div class="qnum"><button class="qback" aria-label="Назад" onclick="showCatalog()">←</button>Фильм</div>';
  h+='<div class="film-card">';
  if(p){h+='<img class="film-poster" src="'+p+'" alt="'+esc(f.t)+' — постер">';}
  h+='<div class="film-body"><div class="filmtitle">'+esc(f.t)+'</div>';
  h+='<div class="film-meta">'+f.y+' · '+esc(f.g)+'</div>';
  h+=ratingsRow(f);
  h+='<div class="filmdesc">'+esc(f.d)+'</div>';
  h+='<div class="row"><button class="btn '+(isFav(f.t)?'':'primary')+'" onclick="toggleFavFromFilm(\''+f.t.replace(/'/g,"\\'")+'\')">'+(isFav(f.t)?'💔 Убрать из избранного':'❤️ В избранное')+'</button></div>';
  h+='</div></div>';
  h+='<div class="row" style="margin-top:14px"><button class="btn ghost" onclick="showCatalog()">← К каталогу</button></div>';
  app.innerHTML=h;
}
function toggleFavFromFilm(title){
  var f=null;
  for(var i=0;i<FILMS.length;i++){if(FILMS[i].t===title){f=FILMS[i];break;}}
  if(!f){return;}
  if(isFav(f.t)){removeFav(f.t);toast('Убрано из избранного');}
  else{addFav(f);toast('Добавлено в избранное');}
  showFilm(f.t);
}

/* ===== Supabase auth + sync ===== */
var SB=(function(){
  var URL='https://ftzgxahowhjatqoubmqe.supabase.co', KEY='sb_publishable_3xTxE797BzF8TAT3KCMAxw_Lzd4DZG-';
  var user=null, ready=false, q=[];
  function api(path,opts){return fetch(URL+path,Object.assign({},opts,{headers:Object.assign({'apikey':KEY,'Content-Type':'application/json'},opts.headers||{})}))}
  function init(){
    try{
      var s=localStorage.getItem('sb-user');
      if(s){user=JSON.parse(s);}
    }catch(e){}
    if(user&&user.access_token){
      ready=true;pullFavs();
    }
  }
  function signedIn(u){
    user=u;try{localStorage.setItem('sb-user',JSON.stringify(u))}catch(e){}
    ready=true;pullFavs();
    var b=document.getElementById('authBtn');
    if(b){b.textContent='Выйти';b.onclick=doLogout;}
    toast('Вход выполнен — избранное синхронизировано');
  }
  function doLogout(){
    user=null;try{localStorage.removeItem('sb-user')}catch(e){}
    ready=false;
    var b=document.getElementById('authBtn');
    if(b){b.textContent='Войти';b.onclick=showAuth;}
    toast('Вы вышли из аккаунта');
  }
  function showAuth(){
    var h='<div class="qnum">Вход</div><div class="auth-box"><div class="auth-text">Войди — и избранное будет доступно на всех твоих устройствах.</div><input id="authEmail" class="auth-input" type="email" placeholder="Email" autocomplete="email"><input id="authPass" class="auth-input" type="password" placeholder="Пароль" autocomplete="current-password"><div id="authErr" class="auth-err"></div><div class="row"><button class="btn" onclick="SB.signup()">Создать аккаунт</button><button class="btn ghost" onclick="SB.login()">Войти</button></div></div>';
    app.innerHTML=h;
  }
  function signup(){
    var e=(document.getElementById('authEmail')||{}).value||'',p=(document.getElementById('authPass')||{}).value||'';
    api('/auth/v1/signup',{method:'POST',body:JSON.stringify({email:e,password:p})}).then(function(r){return r.json()}).then(function(d){
      if(d.user){toast('Аккаунт создан! Проверь почту — мы отправили ссылку подтверждения');}
      else{err(d)}
    }).catch(function(){err(null)});
  }
  function login(){
    var e=(document.getElementById('authEmail')||{}).value||'',p=(document.getElementById('authPass')||{}).value||'';
    api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:e,password:p})}).then(function(r){return r.json()}).then(function(d){
      if(d.access_token){signedIn(d);goStart();}
      else{err(d)}
    }).catch(function(){err(null)});
  }
  function err(d){var el=document.getElementById('authErr');if(el){el.textContent=(d&&(d.msg||d.error_description||d.error))||'Не получилось. Проверь email и пароль.'}}
  function pullFavs(){
    if(!user||!user.access_token)return;
    api('/rest/v1/favorites?select=items',{headers:{'Authorization':'Bearer '+user.access_token}}).then(function(r){return r.json()}).then(function(d){
      if(Array.isArray(d)&&d.length&&Array.isArray(d[0].items)){
        var local=getFavs(),remote=d[0].items;
        var merged=remote.slice();
        local.forEach(function(x){if(!merged.some(function(y){return y.t===x.t}))merged.push(x)});
        saveFavs(merged);
        api('/rest/v1/favorites?user_id=eq.'+user.user.id,{method:'PATCH',headers:{'Authorization':'Bearer '+user.access_token},body:JSON.stringify({items:merged})});
        if(SCREEN==='fav')showFavScreen();
      } else if(Array.isArray(d)&&d.length===0){
        var l=getFavs();
        if(l.length){api('/rest/v1/favorites',{method:'POST',headers:{'Authorization':'Bearer '+user.access_token},body:JSON.stringify({user_id:user.user.id,items:l})});}
      }
    }).catch(function(){});
  }
  function pushFav(f){
    if(!user||!user.access_token)return;
    var l=getFavs();
    api('/rest/v1/favorites?user_id=eq.'+user.user.id,{method:'PATCH',headers:{'Authorization':'Bearer '+user.access_token},body:JSON.stringify({items:l})}).catch(function(){});
  }
  init();
  return {showAuth:showAuth,login:login,signup:signup,logout:doLogout,pullFavs:pullFavs,pushFav:pushFav,get user(){return user}};
})();
document.addEventListener('DOMContentLoaded',function(){var b=document.getElementById('authBtn');if(b&&SB.user){b.textContent='Выйти';b.onclick=SB.logout;}setTimeout(SB.pullFavs,1500);});

/* screens */
var SCREEN='start';
function goStart(){SCREEN='start';answers={};stage=0;seenFilms={};
 app.innerHTML='<div class="filmtitle" style="font-size:19px;text-align:left">Пять вопросов —<br>и мы найдём фильм,<br>который ты запомнишь.</div><div class="filmdesc" style="text-align:left;margin-top:12px;margin-left:0;max-width:none">Никакой банальщины: только кино со вкусом и характером.</div><div class="row" style="justify-content:flex-start"><button class="btn primary" onclick="goStart2()">Начать</button><button class="btn ghost" onclick="showFavScreen()">Избранное</button><button class="btn ghost" onclick="showCatalog()">Каталог</button><button class="btn ny-btn" onclick="showNyRoulette()">🎄 Новогодняя рулетка</button></div>';}
function goStart2(){answers={};stage=0;renderQ();}
function renderQ(){var Q=QUESTIONS[stage];var back_btn=(stage>0?'<button class="qback" aria-label="Назад" onclick="goBack()">&#8592;</button>':'');
 app.innerHTML='<div class="qnum">0'+(stage+1)+' / 05'+back_btn+'</div><div class="bar"><i style="width:'+(stage/QUESTIONS.length*100)+'%"></i></div><div class="question">'+Q.q+'</div><div class="answers">'+Q.a.map(function(t,i){return '<button class="ans" onclick="pick('+i+')">'+t+'</button>'}).join('')+'</div>';}
function pick(i){answers[QUESTIONS[stage].k]=i; stage++;
 if(stage<QUESTIONS.length){renderQ();} else {showResult();}}
function goBack(){if(stage>0){stage--;delete answers[QUESTIONS[stage].k];renderQ();}}
function next(){renderQ();}
function score(f){var s=0;if(!f.m)return s;for(var j=0;j<QUESTIONS.length;j++){var k=QUESTIONS[j].k;var a=answers[k];if(a===undefined)continue;if(f.m[j]&&f.m[j].indexOf(a)>-1){s+=2;if(k==="wild")s+=3;}else if(k==="wild"&&f.m[j]&&f.m[j].length>0){s-=2;}}return s;}

function ratingBadge(label,val,cls,url){if(!val)return '';var b='<a class="rb '+cls+'"'+(url?' href="'+url+'" target="_blank" rel="noopener"':'')+'><span class="rb-s">'+label+'</span><span class="rb-v">'+val+'</span></a>';return b;}
function ratingsRow(f){var r=f.r;if(!r)return '';var h='<div class="ratings">';if(r.rI){h+=ratingBadge('IMDb',r.rI,'rb-imdb',r.iI?'https://www.imdb.com/title/'+r.iI+'/':null);}if(r.rK){h+=ratingBadge('КП',r.rK,'rb-kp',r.iK?'https://www.kinopoisk.ru/film/'+r.iK+'/':null);}h+='</div>';return h;}

/* ===== Result with heart ===== */
function showResult(){
 var wildAns=answers["wild"];
  var scored=FILMS.map(function(f){return {f:f,s:score(f)+Math.random()*0.9}});
  if(wildAns!==undefined){
    var matching=scored.filter(function(x){
      var wt=(x.f.m&&x.f.m[4])||[];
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
   posterHtml='<img src="'+posterUrl+'" alt="'+esc(pickF.t)+' — постер" onerror="this.style.display=\'none\'">';
 }
 var fav=isFav(pickF.t);
 app.innerHTML='<div class="qnum">Твой вечер</div><div class="posterwrap"><div class="film" id="fm"><div class="poster" style="background:'+p[0]+';color:'+p[1]+'">'+posterHtml+'<div class="stripes" style="background:'+p[2]+'"></div><div><div class="pt">'+esc(pickF.t)+'</div><div class="pu">'+pickF.y+'</div></div><div class="mark">@KULEBAN</div><button class="fav-btn'+(fav?' favd':'')+'" id="favBtn" onclick="toggleFav(this)" data-t="'+esc(pickF.t)+'" aria-label="В Избранное"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 21s-7.5-4.7-10-9.3C.6 8 2.4 4.6 5.8 4.2c2-.2 3.9.8 4.9 2.4h2.6c1-1.6 2.9-2.6 4.9-2.4 3.4.4 5.2 3.8 3.8 7.5C19.5 16.3 12 21 12 21z" fill="currentColor" opacity=".25"/><path d="M12 21s-7.5-4.7-10-9.3C.6 8 2.4 4.6 5.8 4.2c2-.2 3.9.8 4.9 2.4h2.6c1-1.6 2.9-2.6 4.9-2.4 3.4.4 5.2 3.8 3.8 7.5C19.5 16.3 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button></div><div class="filmtitle">'+esc(pickF.t)+'</div><div class="filmyear">'+pickF.y+' · '+esc(pickF.g)+'</div>'+ratingsRow(pickF)+'<div class="filmdesc">'+esc(pickF.d)+'</div><div class="filmwhy">Подобрано под твои ответы: настроение, темп и компания. Кнопка ниже — ещё вариант.</div><div class="row"><button class="btn primary" onclick="showResult()">Другой вариант</button><button class="btn ghost" onclick="goStart()">Сначала</button></div></div></div>';
 setTimeout(function(){document.getElementById('fm').classList.add('show')},80);}

function toggleFav(btn){
  var t=btn.getAttribute('data-t');
  if(isFav(t)){removeFav(t);btn.classList.remove('favd');}
  else{
    var f=FILMS.find(function(x){return x.t===t});
    if(f)addFav(f);
    btn.classList.add('favd');
    btn.classList.add('pop');
    setTimeout(function(){btn.classList.remove('pop')},400);
  }
}

/* ===== Favorites screen ===== */
function showFavScreen(){
  SCREEN='fav';
  var favs=getFavs();
  var h='<div class="qnum">Избранное</div>';
  if(favs.length===0){
    h+='<div class="fav-empty"><div class="fav-empty-ico">🍿</div><div class="fav-empty-title">Здесь пока пусто</div><div class="fav-empty-text">Нажми на сердечко на карточке фильма — и он сохранится здесь. Список не пропадёт: он остаётся между запусками.</div><button class="btn primary" onclick="goStart()">К подборке</button></div>';
    app.innerHTML=h;return;
  }
  h+='<div class="fav-list">';
  favs.forEach(function(x){
    var posterUrl=(typeof POSTERS!=='undefined')?POSTERS[x.t]:null;
    var ph=posterUrl?'<img src="'+posterUrl+'" alt="'+esc(x.t)+'" onerror="this.style.display=\'none\'">':'<div class="fav-poster-ph"></div>';
    var rat='';
    if(x.iIv){rat+=ratingBadge('IMDb',x.iIv,'rb-imdb',x.iI?'https://www.imdb.com/title/'+x.iI+'/':null);}
    if(x.iKv){rat+=ratingBadge('КП',x.iKv,'rb-kp',x.iK?'https://www.kinopoisk.ru/film/'+x.iK+'/':null);}
    if(rat){rat='<div class="ratings">'+rat+'</div>';}
    h+='<div class="fav-item" data-t="'+esc(x.t)+'"><div class="fav-poster">'+ph+'</div><div class="fav-info"><div class="fav-t">'+esc(x.t)+'</div><div class="fav-y">'+x.y+' · '+esc(x.g)+'</div>'+rat+'<div class="fav-actions"><button class="btn ghost sm" onclick="unfav(this)" data-t="'+esc(x.t)+'">Убрать</button></div></div></div>';
  });
  h+='</div><div class="row" style="margin-top:18px"><button class="btn ghost" onclick="goStart()">К подборке</button></div>';
  app.innerHTML=h;
}
function unfav(btn){
  var t=btn.getAttribute('data-t');
  var item=btn.closest('.fav-item');
  removeFav(t);
  if(item){
    item.classList.add('removing');
    setTimeout(function(){if(getFavs().length===0){showFavScreen();}else{item.remove();updateFavCount();}},280);
  }
}
function updateFavCount(){}

/* swipe-to-delete on fav items */
(function(){
  document.addEventListener('touchstart',function(e){
    var it=e.target.closest?e.target.closest('.fav-item'):null;if(!it)return;
    it._sx=e.touches[0].clientX;it._sy=e.touches[0].clientY;
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    var it=e.target.closest?e.target.closest('.fav-item'):null;if(!it||it._sx===undefined)return;
    var dx=e.touches[0].clientX-it._sx,dy=e.touches[0].clientY-it._sy;
    if(Math.abs(dx)>Math.abs(dy)){it._swipe=dx;}
  },{passive:true});
  document.addEventListener('touchend',function(e){
    var it=e.target.closest?e.target.closest('.fav-item'):null;if(!it)return;
    if(it._swipe<-70){unfavItem(it);}it._swipe=0;it._sx=undefined;
  },{passive:true});
})();
function unfavItem(it){var t=it.getAttribute('data-t');removeFav(t);it.classList.add('removing');setTimeout(function(){if(getFavs().length===0){showFavScreen();}else{it.remove();}},280);}

goStart();

/* === NY roulette === */
function showNyRoulette(){SCREEN='ny';
 var pool=FILMS.filter(function(f){return f.ny}).sort(function(){return Math.random()-.5});
 var h='<div class="ny-hero"><div class="ny-tree">🎄</div><div class="qnum">Новогодняя рулетка</div><div class="ny-sub">Подберём фильм для новогоднего настроения — '+pool.length+' праздничных историй под ёлку</div><div class="ny-roulette"><div class="ny-pointer">▼</div><div class="ny-track" id="nyTrack">'+nyTrackHTML(pool)+'</div></div><div class="row"><button class="btn primary ny-btn" id="nySpin" onclick="nySpin()">🎄 Крутить</button><button class="btn ghost" onclick="goStart()">Сначала</button></div></div>';
 app.innerHTML=h;
 NYPOOL=pool;
}
function nyTrackHTML(pool){
 var seq=[];for(var r=0;r<6;r++)seq=seq.concat(pool);
 return seq.map(function(f){var u=POSTERS[f.t]||'';return '<div class="ny-cell"><img src="'+u+'" alt="'+esc(f.t)+'" loading="lazy"></div>'}).join('');
}
var NYPOOL=[];
function nySpin(){
 var track=document.getElementById('nyTrack');var btn=document.getElementById('nySpin');
 if(!track||!btn)return;
 btn.disabled=true;btn.style.opacity=.5;
 var pool=NYPOOL;var n=pool.length;
 var winner=Math.floor(Math.random()*n);
 var loops=4+Math.floor(Math.random()*2);
 var target=loops*n+winner;
 var cellW=track.children[0]?track.children[0].getBoundingClientRect().width+8:104;
 var center=track.parentElement.getBoundingClientRect().width/2;
 var dest=target*cellW+cellW/2-center;
 track.style.transition='none';track.style.transform='translateX(0)';
 requestAnimationFrame(function(){
  track.style.transition='transform 5.5s cubic-bezier(.12,.72,.06,1)';
  track.style.transform='translateX('+(-dest)+'px)';
 });
 setTimeout(function(){
  nyShow(pool[winner%n]);
  btn.disabled=false;btn.style.opacity=1;
 },5700);
}
function nyShow(f){var p=PALETTES[hash(f.t)%PALETTES.length];
 var u=POSTERS[f.t]||null;var ph=u?'<img src="'+u+'" alt="'+esc(f.t)+' — постер">':'';
 var fav=isFav(f.t);
 app.innerHTML='<div class="ny-hero"><div class="ny-tree">🎄</div><div class="qnum">Твой новогодний вечер</div><div class="posterwrap"><div class="film" id="fm"><div class="poster" style="background:'+p[0]+';color:'+p[1]+'">'+ph+'<div class="stripes" style="background:'+p[2]+'"></div><div><div class="pt">'+esc(f.t)+'</div><div class="pu">'+f.y+'</div></div><div class="mark">@KULEBAN</div><button class="fav-btn'+(fav?' favd':'')+'" id="favBtn" onclick="toggleFav(this)" data-t="'+esc(f.t)+'" aria-label="В Избранное"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 21s-7.5-4.7-10-9.3C.6 8 2.4 4.6 5.8 4.2c2-.2 3.9.8 4.9 2.4h2.6c1-1.6 2.9-2.6 4.9-2.4 3.4.4 5.2 3.8 3.8 7.5C19.5 16.3 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button></div><div class="filmtitle">'+esc(f.t)+'</div><div class="filmyear">'+f.y+' · '+esc(f.g)+'</div>'+ratingsRow(f)+'<div class="filmdesc">'+esc(f.d)+'</div><div class="filmwhy">Выпало из новогодней рулетки — под ёлку, мандаринки и плед.</div><div class="row"><button class="btn primary ny-btn" onclick="nySpinBack()">🎄 Ещё раз</button><button class="btn ghost" onclick="goStart()">Сначала</button></div></div></div></div>';
 setTimeout(function(){document.getElementById('fm').classList.add('show')},80);
}
function nySpinBack(){showNyRoulette();setTimeout(nySpin,500);}
