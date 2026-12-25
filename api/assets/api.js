
(function(){
"use strict";
var $ = function(id){ return document.getElementById(id); };
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function fmt(n){ return Number(n||0).toLocaleString("en-IN"); }

/* tabs */
var tabs=[["tab-weather","panel-weather"],["tab-github","panel-github"]];
tabs.forEach(function(pair){
  $(pair[0]).addEventListener("click",function(){
    tabs.forEach(function(p){
      $(p[0]).setAttribute("aria-selected", p[0]===pair[0] ? "true":"false");
      $(p[1]).classList.toggle("active", p[0]===pair[0]);
    });
  });
});

/* history (this session only) */
function renderHistory(el, items, onPick){
  if(!items.length){ el.innerHTML=""; return; }
  el.innerHTML='<span class="hlabel">Recent</span>'+items.map(function(it,i){
    return '<button type="button" class="chip" data-i="'+i+'">'+esc(it.label)+'</button>';
  }).join("");
  Array.prototype.forEach.call(el.querySelectorAll(".chip"),function(btn){
    btn.addEventListener("click",function(){ onPick(items[Number(btn.getAttribute("data-i"))]); });
  });
}
function pushHistory(items,item){
  var key=item.label.toLowerCase();
  for(var i=items.length-1;i>=0;i--){ if(items[i].label.toLowerCase()===key) items.splice(i,1); }
  items.unshift(item); if(items.length>6) items.length=6;
}
function showStatus(el, html, isError){
  el.className="status show"+(isError?" error":""); el.innerHTML=html;
}
function hideStatus(el){ el.className="status"; el.innerHTML=""; }
function loading(el,label){
  showStatus(el,'<div class="loader"><div class="big" style="margin:0">'+esc(label)+'</div><div class="bar"><i></i></div></div>',false);
}

/* ================= WEATHER ================= */
var WMO={0:"Clear sky",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",45:"Fog",48:"Rime fog",51:"Light drizzle",53:"Drizzle",55:"Dense drizzle",56:"Freezing drizzle",57:"Freezing drizzle",61:"Light rain",63:"Rain",65:"Heavy rain",66:"Freezing rain",67:"Freezing rain",71:"Light snow",73:"Snow",75:"Heavy snow",77:"Snow grains",80:"Light showers",81:"Showers",82:"Violent showers",85:"Snow showers",86:"Snow showers",95:"Thunderstorm",96:"Thunderstorm, hail",99:"Thunderstorm, hail"};
function cond(code){ return WMO[code]||"Unknown"; }
var wxHistory=[];
var wxStatus=$("wx-status"), wxResult=$("wx-result"), wxInput=$("wx-input"), wxSuggest=$("wx-suggest");

function hourChart(times, temps){
  var w=1040,h=240,padL=44,padR=14,padT=26,padB=34;
  var min=Math.min.apply(null,temps), max=Math.max.apply(null,temps);
  if(max-min<2){ max+=1; min-=1; }
  var iw=w-padL-padR, ih=h-padT-padB;
  function X(i){ return padL+iw*i/(temps.length-1); }
  function Y(t){ return padT+ih*(1-(t-min)/(max-min)); }
  var pts=temps.map(function(t,i){ return X(i).toFixed(1)+","+Y(t).toFixed(1); }).join(" ");
  var area=padL+","+(padT+ih)+" "+pts+" "+(padL+iw)+","+(padT+ih);
  var out='<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Hourly temperature chart, from '+Math.round(min)+' to '+Math.round(max)+' degrees">';
  [min,(min+max)/2,max].forEach(function(t){
    out+='<line x1="'+padL+'" x2="'+(padL+iw)+'" y1="'+Y(t)+'" y2="'+Y(t)+'" stroke="var(--hair)" stroke-width="1"/>';
    out+='<text x="'+(padL-8)+'" y="'+(Y(t)+4)+'" text-anchor="end" font-size="13" fill="var(--muted)" font-family="IBM Plex Mono,monospace">'+Math.round(t)+'°</text>';
  });
  out+='<polygon points="'+area+'" fill="var(--red)" opacity="0.10"/>';
  out+='<polyline points="'+pts+'" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  var maxI=temps.indexOf(Math.max.apply(null,temps)), minI=temps.indexOf(Math.min.apply(null,temps));
  [maxI,minI].forEach(function(i){
    out+='<circle cx="'+X(i)+'" cy="'+Y(temps[i])+'" r="5" fill="var(--paper)" stroke="var(--red)" stroke-width="3"/>';
    out+='<text x="'+X(i)+'" y="'+(Y(temps[i])-12)+'" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">'+Math.round(temps[i])+'°</text>';
  });
  for(var i=0;i<times.length;i+=4){
    var hh=times[i].slice(11,16);
    out+='<text x="'+X(i)+'" y="'+(h-10)+'" text-anchor="middle" font-size="12" fill="var(--muted)" font-family="IBM Plex Mono,monospace">'+hh+'</text>';
  }
  return out+"</svg>";
}

function renderWeather(place, data, isSample){
  var cur=data.current, daily=data.daily, hourly=data.hourly;
  var nowIdx=0;
  for(var i=0;i<hourly.time.length;i++){ if(hourly.time[i]<=cur.time) nowIdx=i; }
  var hTimes=hourly.time.slice(nowIdx,nowIdx+24), hTemps=hourly.temperature_2m.slice(nowIdx,nowIdx+24);
  var weekMin=Math.min.apply(null,daily.temperature_2m_min), weekMax=Math.max.apply(null,daily.temperature_2m_max);
  var span=Math.max(weekMax-weekMin,1);
  var daysHtml=daily.time.map(function(d,i){
    var date=new Date(d+"T12:00:00");
    var name=i===0?"Today":date.toLocaleDateString("en-GB",{weekday:"short"});
    var lo=daily.temperature_2m_min[i], hi=daily.temperature_2m_max[i];
    var left=((lo-weekMin)/span*100).toFixed(1), width=Math.max((hi-lo)/span*100,3).toFixed(1);
    var rain=daily.precipitation_probability_max?daily.precipitation_probability_max[i]:null;
    return '<div class="day"><div class="dname">'+name+'</div><div class="dcond">'+esc(cond(daily.weather_code[i]))+'</div>'
      +'<div class="rain">'+(rain==null?"—":"Rain "+rain+"%")+'</div>'
      +'<div class="range"><span>'+Math.round(lo)+'°</span><span class="track"><span class="fill" style="left:'+left+'%;width:'+width+'%"></span></span><span>'+Math.round(hi)+'°</span></div></div>';
  }).join("");
  var localTime=cur.time.replace("T"," · ");
  wxResult.innerHTML=
    '<div class="wx-head"><div><div class="wx-place">'+esc(place.name)+'</div><div class="wx-where">'
    +esc([place.admin1,place.country].filter(Boolean).join(", "))
    +' &nbsp;·&nbsp; '+Number(place.latitude).toFixed(2)+'°, '+Number(place.longitude).toFixed(2)+'°</div></div>'
    +'<div class="wx-time"><span class="live"></span>'+(isSample?"Offline sample":"Live · Open-Meteo")+'<br>'+esc(localTime)+' local</div></div>'
    +'<div class="wx-main"><div class="wx-temp">'+Math.round(cur.temperature_2m)+'<sup>°C</sup></div>'
    +'<div><div class="wx-cond">'+esc(cond(cur.weather_code))+'</div>'
    +'<div class="wx-feels">Feels like '+Math.round(cur.apparent_temperature)+'°C · '
    +(cur.is_day?"Daytime":"Night")+' in '+esc(place.name)+'.<br>Today: '+Math.round(daily.temperature_2m_min[0])+'° to '+Math.round(daily.temperature_2m_max[0])+'°C.</div></div></div>'
    +'<div class="stats">'
    +'<div class="stat"><div class="k">Humidity</div><div class="v">'+Math.round(cur.relative_humidity_2m)+'<span class="u"> %</span></div></div>'
    +'<div class="stat"><div class="k">Wind</div><div class="v">'+Math.round(cur.wind_speed_10m)+'<span class="u"> km/h</span></div></div>'
    +'<div class="stat"><div class="k">Sunrise</div><div class="v">'+esc((daily.sunrise[0]||"").slice(11,16))+'</div></div>'
    +'<div class="stat"><div class="k">Sunset</div><div class="v">'+esc((daily.sunset[0]||"").slice(11,16))+'</div></div>'
    +'</div>'
    +'<div class="sec-head"><h2>Next 24 hours</h2><span>Temperature °C</span></div>'
    +hourChart(hTimes,hTemps)
    +'<div class="sec-head"><h2>7-day forecast</h2><span>Low — high °C</span></div>'
    +'<div class="days">'+daysHtml+'</div>';
}

function wxSample(){
  var now=new Date(); now.setMinutes(0,0,0);
  function iso(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")+"T"+String(d.getHours()).padStart(2,"0")+":00"; }
  var times=[],temps=[];
  for(var i=-2;i<30;i++){ var d=new Date(now.getTime()+i*3600000); times.push(iso(d)); temps.push(29+6*Math.sin((d.getHours()-9)/24*2*Math.PI)); }
  var dtimes=[],codes=[1,0,2,1,61,2,0],maxs=[36,37,35,36,32,34,36],mins=[24,24,23,24,23,23,24],rain=[0,0,10,0,60,20,0],sr=[],ss=[];
  for(var j=0;j<7;j++){ var dd=new Date(now.getTime()+j*86400000); var ds=iso(dd).slice(0,10); dtimes.push(ds); sr.push(ds+"T06:58"); ss.push(ds+"T18:12"); }
  return { place:{name:"Gandhinagar",admin1:"Gujarat",country:"India",latitude:23.22,longitude:72.65},
    data:{ current:{time:iso(now),temperature_2m:33,relative_humidity_2m:41,apparent_temperature:35,is_day:1,weather_code:1,wind_speed_10m:11},
      hourly:{time:times,temperature_2m:temps},
      daily:{time:dtimes,weather_code:codes,temperature_2m_max:maxs,temperature_2m_min:mins,precipitation_probability_max:rain,sunrise:sr,sunset:ss} } };
}

function fetchWeather(place){
  loading(wxStatus,"Fetching weather");
  $("wx-endpoint").innerHTML='<b>GET</b> api.open-meteo.com/v1/forecast?latitude='+place.latitude+'&amp;longitude='+place.longitude+'&amp;current=…&amp;daily=…&amp;hourly=…';
  var url="https://api.open-meteo.com/v1/forecast?latitude="+place.latitude+"&longitude="+place.longitude
    +"&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m"
    +"&hourly=temperature_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto";
  fetch(url).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
  .then(function(data){
    hideStatus(wxStatus); renderWeather(place,data,false);
    pushHistory(wxHistory,{label:place.name,place:place});
    renderHistory($("wx-history"),wxHistory,function(it){ wxInput.value=it.label; fetchWeather(it.place); });
  })
  .catch(function(){
    var s=wxSample();
    showStatus(wxStatus,'<div class="big">Could not reach Open-Meteo</div>Showing a labelled offline sample for Gandhinagar instead. Check your connection and search again for live data.',true);
    renderWeather(s.place,s.data,true);
  });
}

function geocode(name){
  loading(wxStatus,"Searching cities");
  $("wx-endpoint").innerHTML='<b>GET</b> geocoding-api.open-meteo.com/v1/search?name='+esc(encodeURIComponent(name))+'&amp;count=5';
  return fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(name)+"&count=5&language=en&format=json")
    .then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
    .then(function(j){ return j.results||[]; });
}

var suggestTimer=null;
wxInput.addEventListener("input",function(){
  clearTimeout(suggestTimer);
  var q=wxInput.value.trim();
  if(q.length<2){ wxSuggest.className="suggest"; wxSuggest.innerHTML=""; return; }
  suggestTimer=setTimeout(function(){
    fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(q)+"&count=5&language=en&format=json")
    .then(function(r){ return r.json(); })
    .then(function(j){
      var res=j.results||[];
      if(!res.length || wxInput.value.trim()!==q){ wxSuggest.className="suggest"; return; }
      wxSuggest.innerHTML=res.map(function(p,i){
        return '<button type="button" data-i="'+i+'"><span><b>'+esc(p.name)+'</b></span><span class="where">'+esc([p.admin1,p.country].filter(Boolean).join(", "))+'</span></button>';
      }).join("");
      wxSuggest.className="suggest open";
      Array.prototype.forEach.call(wxSuggest.querySelectorAll("button"),function(btn){
        btn.addEventListener("click",function(){
          var p=res[Number(btn.getAttribute("data-i"))];
          wxInput.value=p.name; wxSuggest.className="suggest"; fetchWeather(p);
        });
      });
    }).catch(function(){ wxSuggest.className="suggest"; });
  },320);
});
document.addEventListener("click",function(e){ if(!wxSuggest.contains(e.target) && e.target!==wxInput) wxSuggest.className="suggest"; });

$("wx-form").addEventListener("submit",function(e){
  e.preventDefault();
  var q=wxInput.value.trim(); if(!q) return;
  wxSuggest.className="suggest";
  geocode(q).then(function(res){
    if(!res.length){
      showStatus(wxStatus,'<div class="big">No city found</div>Nothing matched “'+esc(q)+'”. Check the spelling, or try a larger nearby city.',true);
      return;
    }
    fetchWeather(res[0]);
  }).catch(function(){
    var s=wxSample();
    showStatus(wxStatus,'<div class="big">Could not reach Open-Meteo</div>Showing a labelled offline sample for Gandhinagar instead. Check your connection and search again for live data.',true);
    renderWeather(s.place,s.data,true);
  });
});

/* ================= GITHUB ================= */
var LANG_COLORS={JavaScript:"#f1e05a",TypeScript:"#3178c6",Python:"#3572A5",Java:"#b07219",HTML:"#e34c26",CSS:"#563d7c",Kotlin:"#A97BFF",C:"#555555","C++":"#f34b7d","C#":"#178600",Go:"#00ADD8",Rust:"#dea584",PHP:"#4F5D95",Ruby:"#701516",Swift:"#F05138",Shell:"#89e051",Dart:"#00B4AB",Vue:"#41b883"};
var ghHistory=[];
var ghStatus=$("gh-status"), ghResult=$("gh-result"), ghInput=$("gh-input");

function renderGithub(user,repos,isSample){
  var top=repos.slice().sort(function(a,b){ return b.stargazers_count-a.stargazers_count; }).slice(0,6);
  var langCount={},langTotal=0;
  repos.forEach(function(r){ if(r.language){ langCount[r.language]=(langCount[r.language]||0)+1; langTotal++; } });
  var langs=Object.keys(langCount).map(function(k){ return {name:k,n:langCount[k]}; })
    .sort(function(a,b){ return b.n-a.n; }).slice(0,6);
  var joined=user.created_at?new Date(user.created_at).toLocaleDateString("en-GB",{month:"short",year:"numeric"}):"—";
  var totalStars=repos.reduce(function(s,r){ return s+(r.stargazers_count||0); },0);

  var facts="";
  if(user.location) facts+='<span>Location <b>'+esc(user.location)+'</b></span>';
  if(user.company) facts+='<span>Company <b>'+esc(user.company)+'</b></span>';
  facts+='<span>Joined <b>'+esc(joined)+'</b></span>';
  if(user.blog) facts+='<a href="'+esc(/^https?:\/\//.test(user.blog)?user.blog:"https://"+user.blog)+'" target="_blank" rel="noopener">'+esc(user.blog)+' ↗</a>';
  facts+='<a href="'+esc(user.html_url)+'" target="_blank" rel="noopener">github.com/'+esc(user.login)+' ↗</a>';

  var reposHtml=top.length? '<div class="repos">'+top.map(function(r){
      var updated=new Date(r.updated_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
      return '<div class="repo"><a class="rname" href="'+esc(r.html_url)+'" target="_blank" rel="noopener">'+esc(r.name)+'</a>'
        +'<p>'+esc(r.description||"No description provided.")+'</p>'
        +'<div class="rmeta">'
        +(r.language?'<span><span class="langdot" style="background:'+(LANG_COLORS[r.language]||"#999")+'"></span>'+esc(r.language)+'</span>':"")
        +'<span>Stars <b>'+fmt(r.stargazers_count)+'</b></span><span>Forks <b>'+fmt(r.forks_count)+'</b></span>'
        +'<span>Updated <b>'+esc(updated)+'</b></span></div></div>';
    }).join("")+'</div>'
    : '<div class="empty">This account has no public repositories yet.</div>';

  var langsHtml=langs.length? langs.map(function(l){
      var pct=Math.round(l.n/langTotal*100);
      return '<div class="langrow"><div class="lname"><span class="langdot" style="background:'+(LANG_COLORS[l.name]||"#999")+'"></span>'+esc(l.name)+'</div>'
        +'<div class="ltrack"><div class="lfill" style="width:'+pct+'%"></div></div><div class="lpct">'+pct+'%</div></div>';
    }).join("")
    : '<div class="empty">No language data — no public repositories with a detected language.</div>';

  ghResult.innerHTML=
    '<div class="gh-head"><img src="'+esc(user.avatar_url)+'" alt="GitHub avatar of '+esc(user.login)+'" width="132" height="132">'
    +'<div class="gh-id"><div class="gh-name">'+esc(user.name||user.login)+'</div>'
    +'<div class="gh-login">@'+esc(user.login)+(isSample?' · offline sample':"")+'</div>'
    +(user.bio?'<p class="gh-bio">'+esc(user.bio)+'</p>':"")
    +'<div class="gh-facts">'+facts+'</div></div></div>'
    +'<div class="stats">'
    +'<div class="stat"><div class="k">Repositories</div><div class="v">'+fmt(user.public_repos)+'</div></div>'
    +'<div class="stat"><div class="k">Followers</div><div class="v">'+fmt(user.followers)+'</div></div>'
    +'<div class="stat"><div class="k">Following</div><div class="v">'+fmt(user.following)+'</div></div>'
    +'<div class="stat"><div class="k">Stars earned</div><div class="v">'+fmt(totalStars)+'</div></div>'
    +'</div>'
    +'<div class="sec-head"><h2>Top repositories</h2><span>By stars · '+repos.length+' public</span></div>'
    +reposHtml
    +'<div class="sec-head"><h2>Languages</h2><span>Share of repositories</span></div>'
    +langsHtml;
}

function ghSample(){
  var now=new Date().toISOString();
  return { user:{login:"tirthxoxo",name:"Tirth Darji",avatar_url:"https://github.com/tirthxoxo.png",html_url:"https://github.com/tirthxoxo",
      bio:"Offline sample profile — search again when connected for live GitHub data.",location:"Gandhinagar, Gujarat",company:"",blog:"tirthxoxo.github.io",
      public_repos:0,followers:0,following:0,created_at:now},
    repos:[{name:"sample-repository",html_url:"https://github.com/tirthxoxo",description:"Placeholder shown only when api.github.com cannot be reached.",language:"JavaScript",stargazers_count:0,forks_count:0,updated_at:now}] };
}

function fetchGithub(username){
  loading(ghStatus,"Fetching profile");
  $("gh-endpoint").innerHTML='<b>GET</b> api.github.com/users/'+esc(encodeURIComponent(username))+' · /users/'+esc(encodeURIComponent(username))+'/repos?per_page=100';
  var u="https://api.github.com/users/"+encodeURIComponent(username);
  fetch(u).then(function(r){
    if(r.status===404) throw new Error("notfound");
    if(r.status===403) throw new Error("ratelimit");
    if(!r.ok) throw new Error("HTTP "+r.status);
    return r.json();
  }).then(function(user){
    return fetch(u+"/repos?per_page=100&sort=updated").then(function(r){ return r.ok?r.json():[]; })
      .then(function(repos){ return {user:user,repos:Array.isArray(repos)?repos:[]}; });
  }).then(function(out){
    hideStatus(ghStatus); renderGithub(out.user,out.repos,false);
    pushHistory(ghHistory,{label:"@"+out.user.login,username:out.user.login});
    renderHistory($("gh-history"),ghHistory,function(it){ ghInput.value=it.username; fetchGithub(it.username); });
  }).catch(function(err){
    if(err && err.message==="notfound"){
      showStatus(ghStatus,'<div class="big">User not found</div>No GitHub account named “'+esc(username)+'”. Check the spelling — usernames have no spaces.',true);
      return;
    }
    if(err && err.message==="ratelimit"){
      showStatus(ghStatus,'<div class="big">Rate limit reached</div>GitHub allows 60 unauthenticated requests per hour per network. Wait a little and try again.',true);
      return;
    }
    var s=ghSample();
    showStatus(ghStatus,'<div class="big">Could not reach GitHub</div>Showing a labelled offline sample instead. Check your connection and search again for live data.',true);
    renderGithub(s.user,s.repos,true);
  });
}

$("gh-form").addEventListener("submit",function(e){
  e.preventDefault();
  var q=ghInput.value.trim().replace(/^@/,""); if(!q) return;
  fetchGithub(q);
});

/* first load: home city + own profile */
wxInput.value="Gandhinagar";
geocode("Gandhinagar").then(function(res){
  if(res.length) fetchWeather(res[0]);
  else fetchWeather({name:"Gandhinagar",admin1:"Gujarat",country:"India",latitude:23.2232,longitude:72.6497});
}).catch(function(){
  var s=wxSample();
  showStatus(wxStatus,'<div class="big">Could not reach Open-Meteo</div>Showing a labelled offline sample for Gandhinagar instead. Check your connection and search again for live data.',true);
  renderWeather(s.place,s.data,true);
});
ghInput.value="tirthxoxo";
fetchGithub("tirthxoxo");
})();
