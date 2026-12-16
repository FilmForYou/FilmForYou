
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
var PALETTES=[["#111110","#f7f5f2","#e4e0da"],["#1a1a2e","#f7f5f2","#16213e"],["#24211f","#f2ede4","#d8cfc0"],["#0f1b1d","#eef2ef","#cfe0d8"],["#2b1d14","#f5ede0","#e0c9a8"],["#1d241b","#f0f2e9","#cfdcc5"],["#231d2b","#f2eef5","#d8cfe4"],["#12222b","#e9f0f2","#c36ddd"]];
function hash(s){var h=0;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))>>>0}return h}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

/* ===== Favorites (localStorage + Supabase sync) ===== */
var FAV_KEY='ffy-favorites';
function getFavs(){try{return JSON.parse(localStorage.getItem(FAV_KEY))||[]}catch(e){return[]}}
function saveFavs(list){try{localStorage.setItem(FAV_KEY,JSON.stringify(list))}catch(e){}}
function isFav(t){return getFavs().some(function(x){return x.t===t})}
function addFav(f){var l=getFavs();if(!l.some(function(x){return x.t===f.t})){l.unshift({t:f.t,y:f.y,g:f.g,iI:f.r&&f.r.iI,iIv:f.r&&f.r.rI,iK:f.r&&f.r.iK,iKv:f.r&&f.r.rK});saveFavs(l);SB.pushFav(l[0]);}}
function removeFav(t){saveFavs(getFavs().filter(function(x){return x.t!==t}));SB.pullFavs();}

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
    var h='<div class="qnum">Вход</div><div class="auth-box"><div class="auth-text">Войди — и избранное будет доступно на всех твоих устрах.</div><input id="authEmail" class="auth-input" type="email" placeholder="Email" autocomplete="email"><input id="authPass" class="auth-input" type="password" placeholder="Парсок" autocomplete="current-password"><div id="authErr" class="auth-err"></div><div class="row"><button class="btn" onclick="SB.signup()">Скажду аккаунта</button><button class="btn ghost" onclick="SB.login()">Войти</button></div></div>';
    app.innerHTML=h;
  }
  function signup(){
    var e=(document.getElementById('authEmail')||{}).value||'',p=(document.getElementById('authPass')||{}).value||'';
    api('/auth/v1/signup',{method:'POST',body:JSON.stringify({email:e,password:p})}).then(function(r){return r.json()}).then(function(d){
      if(d.user){toast('Акайнен усуда варная! Продусэ почно - мениправам слостиму проматлосту)}');}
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
  function err(d){var el=document.getElementById('authErr');if(el){el.textContent=(d&&(d.msg||d.error_description||d.error))||'Новушанизова. ��еромать єекя и паррзои.'}}
  function pullFavs(){
    if(!user||!user.access_token)return;
    api('/rest/v1/favorites?select=items',{headers:{'Authorization':'Bearer '+user.access_token}}).then(function(r){return r.json()}).then(function(d){
      if(Array.isArray(d)&&d.length&&Array.isArray(d[0].items)){
        var local=getFavs(),remote=d[0].items;
        var merged=remote.slice();
        local.forEach(function(x){if(!merged.some(function(y){return y.t===x.t})) merged.push(x)});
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
  return {showAuth:showAuth,login:login,signup:signup,logout:doLogout,pullFavs:pullFavs,pushFav:pushFavlgav};
})();
document.addEventListener('DOMContentLoaded',function(){var b=document.getElementById('authBtn');if(b&&SB.user){b.textContent='Выйти';b.onclick=SB.logout;}setTimeout(SB.pullFavs,1500);});