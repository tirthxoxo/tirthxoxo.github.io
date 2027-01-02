(function(){"use strict";
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
var clock=document.getElementById("clock");
function tick(){try{var n=new Date();clock.textContent=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",minute:"2-digit",hour12:true}).format(n)+" · "+new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"long",year:"numeric"}).format(n)}catch(e){clock.textContent="India"}}tick();setInterval(tick,1000);
// split headline
document.querySelectorAll(".split").forEach(function(el,li){var t=el.textContent;el.textContent="";t.split("").forEach(function(c,i){var s=document.createElement("span");s.className="ch";s.textContent=c===" "?"\u00a0":c;s.style.animationDelay=(li*.35+i*.045)+"s";el.appendChild(s)})});
// roles
var roles=["AI Builder","Web Developer","App Developer"],ri=0,role=document.getElementById("role"),rc=document.getElementById("roleCount");
setInterval(function(){ri=(ri+1)%3;role.classList.remove("flip");void role.offsetWidth;role.textContent=roles[ri];rc.textContent="0"+(ri+1)+" / 03";role.classList.add("flip")},2600);
// marquee
var items="ORBIT AI ✦ 11 TOOLS ✦ API EXPLORER ✦ BHOOTU ✦ BATCAVE ✦ CODEFORGE AI ✦ 8 LIVE PROJECTS ✦ ";
document.getElementById("marquee").innerHTML="<span>"+items.repeat(2)+"</span><span>"+items.repeat(2)+"</span>";
var projects=[
["Orbit AI","11 tools in one orbit — document agent, photo studio, scam shield, voice talk.","../screenshots/orbit-ai.svg","https://tirthxoxo.github.io/orbit/","https://github.com/tirthxoxo/orbit-ai","01 · AI Agent"],
["API Explorer","Live weather + GitHub explorer on free public APIs. No keys needed.","../screenshots/api-explorer.svg","https://tirthxoxo.github.io/api/","https://github.com/tirthxoxo/api-explorer","02 · Live APIs"],
["Bhootu Pet","Original ghost desktop pet — wanders, dances, sleeps, talks.","../screenshots/bhootu-pet.svg","https://tirthxoxo.github.io/bhootu/","https://github.com/tirthxoxo/bhootu-pet","03 · Desktop Pet"],
["Batcave","Batman-themed portfolio — React + TypeScript Batcomputer dashboard.","../screenshots/batcave.svg","https://tirthxoxo.github.io/batcave/","https://github.com/tirthxoxo/BatcavePortfolio","04 · React"],
["Expense Tracker","Full-stack tracker — JWT auth, live balance, category breakdown.","../screenshots/expense-tracker.svg","https://tirthxoxo.github.io/demos/","https://github.com/tirthxoxo/expense-tracker-fullstack","05 · Full-stack"],
["Android Notes","Kotlin, Jetpack Compose, Material 3 — search and pin.","../screenshots/android-notes.svg","https://tirthxoxo.github.io/demos/","https://github.com/tirthxoxo/android-notes-app","06 · Android"],
["DSA Solutions","Java, Python and C++ — arrays, strings, trees, DP.","../screenshots/dsa-solutions.svg","https://tirthxoxo.github.io/demos/","https://github.com/tirthxoxo/dsa-solutions","07 · Algorithms"],
["This Portfolio","Premium portfolio — 8 projects, case studies, live demos.","../screenshots/portfolio.svg","https://tirthxoxo.github.io/","https://github.com/tirthxoxo/tirthxoxo.github.io","08 · Portfolio"]];
// fan (draggable 3D)
var fan=document.getElementById("fanStage"),offset=0;
fan.innerHTML=projects.slice(0,5).map(function(p){return '<a class="fan-card" href="'+p[3]+'" target="_blank" rel="noopener"><img src="'+p[2]+'" alt="'+p[0]+'"><div><h3>'+p[0]+'</h3><p>'+p[5]+' · Open live ↗</p></div></a>'}).join("");
var cards=[].slice.call(fan.children);
function layout(){cards.forEach(function(c,i){var d=i-offset;c.style.transform="translateX(calc(-50% + "+(d*150)+"px)) rotate("+(d*9)+"deg) translateY("+(Math.abs(d)*26)+"px) scale("+(1-Math.abs(d)*.07)+")";c.style.zIndex=10-Math.abs(d);c.style.opacity=Math.abs(d)>2?.35:1})}
offset=2;layout();
var dragX=null;
fan.addEventListener("pointerdown",function(e){dragX=e.clientX;fan.setPointerCapture(e.pointerId)});
fan.addEventListener("pointerup",function(e){if(dragX===null)return;var dx=e.clientX-dragX;if(Math.abs(dx)>40){offset=Math.max(0,Math.min(4,offset+(dx<0?1:-1)));layout();e.preventDefault()}dragX=null});
fan.addEventListener("click",function(e){if(Math.abs(e.clientX-(dragX||e.clientX))>40)e.preventDefault()},true);
// doors
document.getElementById("doors").innerHTML=projects.slice(0,4).map(function(p){return '<a class="door reveal tilt" href="'+p[3]+'" target="_blank" rel="noopener"><div><span class="door-num">'+p[5]+'</span><h3>'+p[0]+'</h3><p>'+p[1]+'</p><span class="door-go">Open live ↗</span></div><span class="phone"><img src="'+p[2]+'" alt="'+p[0]+' screenshot" loading="lazy"></span></a>'}).join("");
document.getElementById("projectGrid").innerHTML=projects.map(function(p){return '<article class="card reveal"><img src="'+p[2]+'" alt="'+p[0]+' screenshot" loading="lazy"><div class="card-body"><h3>'+p[0]+'</h3><p>'+p[1]+'</p><div class="card-links"><a href="'+p[3]+'" target="_blank" rel="noopener">Live ↗</a><a href="'+p[4]+'" target="_blank" rel="noopener">Code ↗</a></div></div></article>'}).join("");
document.getElementById("chips").innerHTML=["Java","Python","JavaScript","TypeScript","Kotlin","C++","SQL","React","Node.js","Express","Jetpack Compose","HTML","CSS","Git & GitHub"].map(function(s){return "<li>"+s+"</li>"}).join("");
// counters
document.querySelectorAll("[data-count]").forEach(function(el){var t=+el.dataset.count,n=0,iv=setInterval(function(){n++;el.textContent=n;if(n>=t)clearInterval(iv)},90)});
// copy
var cb=document.getElementById("copyEmail");cb.addEventListener("click",function(){var d=function(){cb.textContent="Copied ✓";setTimeout(function(){cb.textContent="Copy email"},2000)};if(navigator.clipboard)navigator.clipboard.writeText("darjitirth947@gmail.com").then(d).catch(d);else d()});
// reveal
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.1});
document.querySelectorAll(".reveal").forEach(function(el){io.observe(el)});
// spotlight, progress, magnetic, tilt
var spot=document.getElementById("spotlight"),mx=innerWidth/2,my=innerHeight/3;
addEventListener("pointermove",function(e){mx=e.clientX;my=e.clientY;spot.style.left=mx+"px";spot.style.top=my+"px"});
addEventListener("scroll",function(){var h=document.documentElement;document.getElementById("progress").style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+"%"},{passive:true});
if(matchMedia("(pointer:fine)").matches&&!reduced){
document.querySelectorAll(".magnetic").forEach(function(el){el.addEventListener("pointermove",function(e){var r=el.getBoundingClientRect();el.style.transform="translate("+((e.clientX-r.left-r.width/2)*.25)+"px,"+((e.clientY-r.top-r.height/2)*.35)+"px)"});el.addEventListener("pointerleave",function(){el.style.transform=""})});
document.querySelectorAll(".tilt").forEach(function(el){el.addEventListener("pointermove",function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;el.style.setProperty("--mx",x*100+"%");el.style.setProperty("--my",y*100+"%");el.style.transform="perspective(900px) rotateY("+((x-.5)*7)+"deg) rotateX("+((.5-y)*7)+"deg)"});el.addEventListener("pointerleave",function(){el.style.transform=""})});
var ph=document.getElementById("photo");ph.addEventListener("pointermove",function(e){var r=ph.getBoundingClientRect();ph.style.transform="perspective(800px) rotateY("+(((e.clientX-r.left)/r.width-.5)*10)+"deg) rotateX("+((.5-(e.clientY-r.top)/r.height)*8)+"deg) scale(1.02)"});ph.addEventListener("pointerleave",function(){ph.style.transform=""});
}
// canvas gradient waves + particles reacting to mouse
function waves(id){var cv=document.getElementById(id);if(!cv||reduced)return;var ctx=cv.getContext("2d"),W,H,t=0,pts=[];
function size(){W=cv.width=cv.offsetWidth*devicePixelRatio;H=cv.height=cv.offsetHeight*devicePixelRatio}size();addEventListener("resize",size);
for(var i=0;i<70;i++)pts.push({x:Math.random(),y:Math.random(),s:Math.random()*2+0.6,v:Math.random()*.0006+.0002});
(function draw(){t+=.008;ctx.clearRect(0,0,W,H);
for(var k=0;k<5;k++){ctx.beginPath();for(var x=0;x<=W;x+=14){var y=H*(.62+k*.075)+Math.sin(x/W*6+t*2+k)*34*devicePixelRatio+Math.sin(x/W*13-t*3+k*2)*14*devicePixelRatio;var d=Math.abs(x-mx*devicePixelRatio)/W;y-=Math.max(0,1-d*2.4)*46*devicePixelRatio;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}
ctx.strokeStyle=k%2?"rgba(215,182,108,.20)":"rgba(0,230,140,.28)";ctx.lineWidth=1.4*devicePixelRatio;ctx.stroke()}
pts.forEach(function(p){p.y-=p.v;if(p.y<0)p.y=1;var px=p.x*W,py=p.y*H,dx=px-mx*devicePixelRatio,dy=py-my*devicePixelRatio,dist=Math.hypot(dx,dy);if(dist<160*devicePixelRatio){px+=dx/dist*18;py+=dy/dist*18}ctx.beginPath();ctx.arc(px,py,p.s*devicePixelRatio,0,7);ctx.fillStyle="rgba(143,255,201,.75)";ctx.fill()});
requestAnimationFrame(draw)})()}
waves("waves");waves("waves2");
})();
