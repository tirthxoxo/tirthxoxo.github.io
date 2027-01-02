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
ctx.strokeStyle=k%2?"rgba(110,207,197,.20)":"rgba(185,241,47,.28)";ctx.lineWidth=1.4*devicePixelRatio;ctx.stroke()}
pts.forEach(function(p){p.y-=p.v;if(p.y<0)p.y=1;var px=p.x*W,py=p.y*H,dx=px-mx*devicePixelRatio,dy=py-my*devicePixelRatio,dist=Math.hypot(dx,dy);if(dist<160*devicePixelRatio){px+=dx/dist*18;py+=dy/dist*18}ctx.beginPath();ctx.arc(px,py,p.s*devicePixelRatio,0,7);ctx.fillStyle="rgba(217,255,140,.75)";ctx.fill()});
requestAnimationFrame(draw)})()}
waves("waves");waves("waves2");
// ===== MORE WOW layer =====
// preloader intro (fast, skippable)
(function(){var pre=document.getElementById("preloader"),bar=document.getElementById("preBar"),cnt=document.getElementById("preCount");
function finish(){if(!pre||pre.classList.contains("done"))return;pre.classList.add("done");document.body.classList.remove("loading");setTimeout(function(){pre.remove()},1000)}
if(reduced){finish();return}
var start=performance.now(),dur=1150;
(function step(now){var p=Math.min(1,(now-start)/dur),e=1-Math.pow(1-p,3),v=Math.round(e*100);bar.style.width=v+"%";cnt.textContent=v+"%";if(p<1)requestAnimationFrame(step);else setTimeout(finish,140)})(start);
pre.addEventListener("click",finish);setTimeout(finish,2600)})();
// custom cursor with labels
if(matchMedia("(pointer:fine)").matches&&!reduced){var dot=document.getElementById("cursorDot"),ring=document.getElementById("cursorRing"),lab=document.getElementById("cursorLabel"),rx=mx,ry=my;
addEventListener("pointermove",function(e){dot.style.left=e.clientX+"px";dot.style.top=e.clientY+"px"});
(function loop(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;ring.style.left=rx+"px";ring.style.top=ry+"px";requestAnimationFrame(loop)})();
document.querySelectorAll("a,button,.fan,.card,.door,.hpanel").forEach(function(el){el.addEventListener("pointerenter",function(){lab.textContent=el.classList.contains("fan")?"DRAG":(el.tagName==="A"?"VIEW":"");ring.classList.add("grow")});el.addEventListener("pointerleave",function(){ring.classList.remove("grow")})});
addEventListener("pointerdown",function(){ring.style.transform="translate(-50%,-50%) scale(.8)"});
addEventListener("pointerup",function(){ring.style.transform="translate(-50%,-50%) scale(1)"})}
// hero parallax layers (mouse + scroll)
if(!reduced){var giant=document.querySelector(".giant"),glow=document.querySelector(".hero-glow"),pw=document.querySelector(".photo-wrap"),nb=document.querySelector(".notebook"),hc=document.querySelector(".hero-copy");
addEventListener("pointermove",function(e){var x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
giant.style.transform="translate("+(x*-34)+"px,"+(y*-18)+"px)";glow.style.transform="translate("+(x*60)+"px,"+(y*44)+"px)";
if(pw&&scrollY<innerHeight)pw.style.translate=(x*18)+"px "+(y*14)+"px";
if(nb)nb.style.translate=(x*-10)+"px "+(y*-8)+"px"},{passive:true});
addEventListener("scroll",function(){var s=scrollY;if(s<innerHeight*1.2){giant.style.translate="0 "+(s*.28)+"px";if(hc)hc.style.translate="0 "+(s*.12)+"px";if(pw)pw.style.opacity=1-s/(innerHeight*1.5)}},{passive:true})}
// text scramble on kickers + periodic glitch
var glyphs="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789✦#/";
function scramble(el){if(reduced||el.dataset.done)return;el.dataset.done=1;var orig=el.textContent,frame=0,total=orig.length*2+8;
var iv=setInterval(function(){frame++;el.textContent=orig.split("").map(function(c,i){if(c===" "||i<frame/2)return c;return glyphs[Math.floor(Math.random()*glyphs.length)]}).join("");if(frame>=total){el.textContent=orig;clearInterval(iv)}},32)}
var kio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("scramble");scramble(e.target);kio.unobserve(e.target)}})},{threshold:.4});
document.querySelectorAll(".kicker").forEach(function(el){kio.observe(el)});
if(!reduced)setInterval(function(){var h=document.querySelector("h1:not(.outline)");if(h&&scrollY<innerHeight){h.classList.add("glitching");setTimeout(function(){h.classList.remove("glitching")},600)}},4200);
// horizontal scroll story panels
var track=document.getElementById("htrack");
track.innerHTML='<article class="hpanel intro"><div style="position:static;background:none"><span>THE STORY</span><h3>8 projects.<br><em>One scroll.</em></h3><p style="margin:auto">Keep scrolling — every panel is a live product.</p></div></article>'+
projects.map(function(p){return '<a class="hpanel" href="'+p[3]+'" target="_blank" rel="noopener"><img src="'+p[2]+'" alt="'+p[0]+'" loading="lazy"><div><span>'+p[5]+'</span><h3>'+p[0]+'</h3><p>'+p[1]+'</p></div></a>'}).join("");
var story=document.getElementById("story"),hBar=document.getElementById("hBar");
function hScroll(){if(reduced||innerWidth<=700)return;var r=story.getBoundingClientRect(),total=story.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/total));
var max=track.scrollWidth-innerWidth+72;track.style.transform="translateX("+(-p*max)+"px)";hBar.style.width=(p*100)+"%"}
addEventListener("scroll",hScroll,{passive:true});addEventListener("resize",hScroll);hScroll();
// big outline marquee
var big="BUILD ✦ LEARN ✦ SHIP ✦ <b>FLEX</b> ✦ ";
document.getElementById("bigMarquee").innerHTML="<span>"+big.repeat(2)+"</span><span>"+big.repeat(2)+"</span>";
// 3D dotted globe with orbit rings
(function(){var cv=document.getElementById("globe");if(!cv)return;var ctx=cv.getContext("2d"),S=640,cx=S/2,cy=S/2,R=190,rot=0,tilt=.42,pts=[];
for(var lat=-75;lat<=75;lat+=9)for(var lon=0;lon<360;lon+=9){var la=lat*Math.PI/180,lo=lon*Math.PI/180;pts.push([Math.cos(la)*Math.cos(lo),Math.sin(la),Math.cos(la)*Math.sin(lo)])}
function draw(){ctx.clearRect(0,0,S,S);rot+=reduced?0:.005;
var grd=ctx.createRadialGradient(cx-60,cy-70,20,cx,cy,R+40);grd.addColorStop(0,"rgba(185,241,47,.20)");grd.addColorStop(1,"rgba(185,241,47,0)");ctx.fillStyle=grd;ctx.beginPath();ctx.arc(cx,cy,R+42,0,7);ctx.fill();
ctx.strokeStyle="rgba(185,241,47,.35)";ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();
pts.forEach(function(p){var x=p[0]*Math.cos(rot)-p[2]*Math.sin(rot),z=p[0]*Math.sin(rot)+p[2]*Math.cos(rot),y=p[1]*Math.cos(tilt)-z*Math.sin(tilt),z2=p[1]*Math.sin(tilt)+z*Math.cos(tilt);
if(z2<-.15)return;var a=.18+Math.max(0,z2)*.75;ctx.beginPath();ctx.arc(cx+x*R,cy+y*R,1.4+Math.max(0,z2)*1.7,0,7);ctx.fillStyle="rgba(217,255,140,"+a+")";ctx.fill()});
[1.28,1.5].forEach(function(k,ri){ctx.save();ctx.translate(cx,cy);ctx.rotate(ri?-.5:.32);ctx.scale(1,.34);ctx.strokeStyle=ri?"rgba(110,207,197,.55)":"rgba(185,241,47,.5)";ctx.setLineDash([6,8]);ctx.beginPath();ctx.arc(0,0,R*k,0,7);ctx.stroke();ctx.setLineDash([]);
var a=rot*(ri?-2.2:3)+ri*2;ctx.beginPath();ctx.arc(Math.cos(a)*R*k,Math.sin(a)*R*k,7,0,7);ctx.fillStyle=ri?"#6ECFC5":"#B9F12F";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=18;ctx.fill();ctx.restore()});
if(!reduced)requestAnimationFrame(draw)}
draw()})();
// click burst + button ripple (sound-free delight)
if(!reduced)addEventListener("pointerdown",function(e){for(var i=0;i<12;i++){var s=document.createElement("span");s.className="burst";s.style.background=i%3?"#B9F12F":"#6ECFC5";s.style.left=e.clientX+"px";s.style.top=e.clientY+"px";document.body.appendChild(s);
var ang=Math.random()*Math.PI*2,dist=44+Math.random()*70;s.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+(Math.cos(ang)*dist)+"px,"+(Math.sin(ang)*dist+26)+"px) scale(0)",opacity:0}],{duration:620,easing:"cubic-bezier(.2,.9,.3,1)"}).onfinish=(function(el){return function(){el.remove()}})(s)}});
document.querySelectorAll(".btn").forEach(function(b){b.addEventListener("click",function(e){var r=b.getBoundingClientRect(),s=document.createElement("span");s.className="ripple";s.style.left=(e.clientX-r.left)+"px";s.style.top=(e.clientY-r.top)+"px";b.appendChild(s);setTimeout(function(){s.remove()},700)})});
// scroll velocity skew on marquee
if(!reduced){var lastY=scrollY,mq=document.querySelector(".marquee");
addEventListener("scroll",function(){var v=Math.max(-6,Math.min(6,(scrollY-lastY)*.06));lastY=scrollY;mq.style.transform="rotate(-1deg) scale(1.02) skewX("+v+"deg)"},{passive:true})}
})();
