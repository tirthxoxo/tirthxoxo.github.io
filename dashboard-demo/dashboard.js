const projects=[
{n:"Orbit AI",d:"11-tool AI agent: photo generation, voice talk EN/HI/GU, scam shield, SOS, khata and more. Python API + TypeScript.",t:["AI Agent","Python","TypeScript","Kotlin"],img:"../screenshots/orbit-ai.svg",live:"../orbit/",gh:"https://github.com/tirthxoxo/orbit-ai"},
{n:"API Explorer",d:"Live weather + GitHub profile explorer with charts, Python caching proxy and TypeScript types.",t:["REST API","Python","TypeScript"],img:"../screenshots/api-explorer.svg",live:"../api/",gh:"https://github.com/tirthxoxo/api-explorer"},
{n:"Bhootu Pet",d:"Original ghost desktop pet that wanders, dances, sleeps and talks. Android overlay + Windows app.",t:["Kotlin","Electron","Python"],img:"../screenshots/bhootu-pet.svg",live:"../bhootu/",gh:"https://github.com/tirthxoxo/bhootu-pet"},
{n:"Expense Tracker",d:"Full-stack expense tracker with JWT auth, live balance, category breakdown and Python analytics.",t:["Node.js","Express","SQL"],img:"../screenshots/expense-tracker.svg",live:"../demos/",gh:"https://github.com/tirthxoxo/expense-tracker-fullstack"},
{n:"Android Notes",d:"Kotlin Jetpack Compose notes app with Material 3, search and pin. Claymorphism UI.",t:["Kotlin","Compose","Material 3"],img:"../screenshots/android-notes.svg",live:"../demos/",gh:"https://github.com/tirthxoxo/android-notes-app"},
{n:"DSA Solutions",d:"11 problems solved in Java with Python and C++ mirrors: arrays, strings, trees, DP.",t:["Java","Python","C++"],img:"../screenshots/dsa-solutions.svg",live:"../demos/",gh:"https://github.com/tirthxoxo/dsa-solutions"},
{n:"Batcave Portfolio",d:"Batman-themed React + TypeScript portfolio with Batcomputer dashboard and mission files.",t:["React","TypeScript","Vite"],img:"../screenshots/batcave.svg",live:"../batcave/",gh:"https://github.com/tirthxoxo/BatcavePortfolio"},
{n:"Professional Portfolio",d:"8-project portfolio with case studies, dark mode, GitHub stats, SEO and liquid-glass nav.",t:["JavaScript","CSS","Python"],img:"../screenshots/portfolio.svg",live:"../",gh:"https://github.com/tirthxoxo/tirthxoxo.github.io"}];
const grid=document.getElementById('projectGrid');
function render(list){grid.innerHTML=list.map(p=>`<article class="project"><img src="${p.img}" alt="${p.n} screenshot" loading="lazy"><div class="pbody"><div class="ptop"><h3>${p.n}</h3><span class="status">● Live</span></div><p>${p.d}</p><div class="ptags">${p.t.map(t=>`<span>${t}</span>`).join('')}</div><div class="plinks"><a href="${p.live}">Live →</a><a href="${p.gh}" target="_blank" rel="noopener">GitHub</a></div></div></article>`).join('');
document.getElementById('empty').hidden=list.length>0;
document.getElementById('projCount').textContent=list.length+' projects';}
render(projects);
document.getElementById('search').addEventListener('input',e=>{const q=e.target.value.toLowerCase();
render(projects.filter(p=>(p.n+' '+p.d+' '+p.t.join(' ')).toLowerCase().includes(q)));
if(q)document.getElementById('projects').scrollIntoView({behavior:'smooth'});});
const root=document.documentElement;
if(localStorage.getItem('dash-theme'))root.dataset.theme=localStorage.getItem('dash-theme');
document.getElementById('themeBtn').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';localStorage.setItem('dash-theme',root.dataset.theme);drawCharts();};
const sb=document.getElementById('sidebar'),sc=document.getElementById('scrim');
document.getElementById('menuBtn').onclick=()=>{sb.classList.add('open');sc.classList.add('on')};
sc.onclick=()=>{sb.classList.remove('open');sc.classList.remove('on')};
sb.querySelectorAll('a').forEach(a=>a.onclick=()=>{sb.classList.remove('open');sc.classList.remove('on');
sb.querySelectorAll('nav a').forEach(x=>x.classList.remove('active'));a.classList.add('active')});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
document.querySelectorAll('[data-count]').forEach(el=>{const end=+el.dataset.count;let v=0;
const step=()=>{v++;el.textContent=v;if(v<end)setTimeout(step,90)};setTimeout(step,250)});

// Charts (canvas, animated)
function setup(id){const c=document.getElementById(id),dpr=devicePixelRatio||1;
const w=c.clientWidth||c.parentElement.clientWidth-44,h=+c.getAttribute('height')||210;
c.width=w*dpr;c.height=h*dpr;c.style.height=h+'px';const x=c.getContext('2d');x.scale(dpr,dpr);return[x,w,h]}
function drawCharts(){
const dark=root.dataset.theme==='dark',mut=dark?'#98a2c3':'#6b7490',line=dark?'#242c4a':'#e6e9f4';
// bar
let[x,w,h]=setup('barChart');
const skills=[['Frontend',92,'#7c5cff'],['Backend',84,'#00c2a8'],['Android',80,'#ff8a3d'],['AI Products',88,'#ff5c8a'],['DSA / Java',86,'#3d9bff']];
let p=0;const barAnim=()=>{p=Math.min(1,p+.035);x.clearRect(0,0,w,h);
const bw=(w-40)/skills.length;
skills.forEach((s,i)=>{const bh=(h-55)*s[1]/100*p,bx=20+i*bw+bw*.22,by=h-32-bh;
x.fillStyle=line;x.beginPath();x.roundRect(bx,28,bw*.56,h-60,9);x.fill();
x.fillStyle=s[2];x.beginPath();x.roundRect(bx,by,bw*.56,bh,9);x.fill();
x.fillStyle=mut;x.font='600 11px Inter';x.textAlign='center';x.fillText(s[0],bx+bw*.28,h-10);
x.fillStyle=dark?'#fff':'#141a2e';x.font='800 12px Inter';x.fillText(Math.round(s[1]*p)+'%',bx+bw*.28,by-7)});
if(p<1)requestAnimationFrame(barAnim)};barAnim();
// donut
const dc=document.getElementById('donut'),dx=dc.getContext('2d');
let q=0;const parts=[4,3,3,1],cols=['#7c5cff','#00c2a8','#ff8a3d','#ff5c8a'],tot=11;
const dAnim=()=>{q=Math.min(1,q+.03);dx.clearRect(0,0,210,210);let a=-Math.PI/2;
parts.forEach((v,i)=>{const sw=v/tot*Math.PI*2*q;dx.beginPath();dx.strokeStyle=cols[i];dx.lineWidth=27;
dx.arc(105,105,78,a,a+sw-.04);dx.stroke();a+=v/tot*Math.PI*2});
dx.fillStyle=dark?'#fff':'#141a2e';dx.font='900 34px Inter';dx.textAlign='center';dx.fillText('8',105,104);
dx.fillStyle=mut;dx.font='600 12px Inter';dx.fillText('Projects',105,126);
if(q<1)requestAnimationFrame(dAnim)};dAnim();
// line
[x,w,h]=setup('lineChart');
const pts=[1,2,3,5,6,8],labels=['Start','Tier 1','Batcave','Orbit','API','Now'];
let r=0;const lAnim=()=>{r=Math.min(1,r+.03);x.clearRect(0,0,w,h);
x.strokeStyle=line;x.lineWidth=1;for(let i=0;i<4;i++){const y=18+i*(h-55)/3;x.beginPath();x.moveTo(34,y);x.lineTo(w-14,y);x.stroke()}
const px=i=>40+i*(w-70)/(pts.length-1),py=v=>h-36-(v/9)*(h-62);
const grad=x.createLinearGradient(0,0,0,h);grad.addColorStop(0,'rgba(124,92,255,.35)');grad.addColorStop(1,'rgba(0,194,168,0)');
x.beginPath();pts.forEach((v,i)=>{const X=px(i),Y=py(v*r);i?x.lineTo(X,Y):x.moveTo(X,Y)});
x.lineTo(px(pts.length-1),h-36);x.lineTo(px(0),h-36);x.closePath();x.fillStyle=grad;x.fill();
x.beginPath();pts.forEach((v,i)=>{const X=px(i),Y=py(v*r);i?x.lineTo(X,Y):x.moveTo(X,Y)});
x.strokeStyle='#7c5cff';x.lineWidth=3;x.lineJoin='round';x.stroke();
pts.forEach((v,i)=>{x.beginPath();x.fillStyle='#00c2a8';x.arc(px(i),py(v*r),5,0,7);x.fill();
x.strokeStyle='#fff';x.lineWidth=2;x.stroke();
x.fillStyle=mut;x.font='600 11px Inter';x.textAlign='center';x.fillText(labels[i],px(i),h-12)});
if(r<1)requestAnimationFrame(lAnim)};lAnim();
}
drawCharts();let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(drawCharts,220)});

// Dotted rotating globe (original canvas art)
const g=document.getElementById('globe'),gx=g.getContext('2d');
const dots=[];for(let lat=-75;lat<=75;lat+=7.5)for(let lon=0;lon<360;lon+=7.5)dots.push([lat*Math.PI/180,lon*Math.PI/180]);
let rot=0;
(function globe(){rot+=.0045;gx.clearRect(0,0,340,340);const cx=170,cy=165,R=128;
const halo=gx.createRadialGradient(cx,cy,R*.4,cx,cy,R*1.25);
halo.addColorStop(0,'rgba(124,92,255,.28)');halo.addColorStop(1,'rgba(0,194,168,0)');
gx.fillStyle=halo;gx.beginPath();gx.arc(cx,cy,R*1.25,0,7);gx.fill();
gx.strokeStyle='rgba(150,165,255,.35)';gx.lineWidth=1;gx.beginPath();gx.arc(cx,cy,R,0,7);gx.stroke();
dots.forEach(([la,lo])=>{const L=lo+rot,X=Math.cos(la)*Math.sin(L),Y=Math.sin(la),Z=Math.cos(la)*Math.cos(L);
if(Z<-.15)return;const s=.72+Z*.28;gx.fillStyle=Z>0.55?'rgba(46,229,200,.95)':'rgba(150,165,255,'+(.25+Z*.55)+')';
gx.beginPath();gx.arc(cx+X*R,cy-Y*R,1.7*s,0,7);gx.fill()});
// orbit ring + satellite
gx.strokeStyle='rgba(255,138,61,.65)';gx.lineWidth=1.6;gx.beginPath();
gx.ellipse(cx,cy,R*1.22,R*.42,-.42,0,7);gx.stroke();
const t=Date.now()/1400,sx=cx+Math.cos(t)*R*1.22*Math.cos(-.42)-Math.sin(t)*R*.42*Math.sin(-.42),
sy=cy+Math.cos(t)*R*1.22*Math.sin(-.42)+Math.sin(t)*R*.42*Math.cos(-.42);
gx.fillStyle='#ff8a3d';gx.beginPath();gx.arc(sx,sy,5,0,7);gx.fill();
gx.fillStyle='rgba(255,138,61,.25)';gx.beginPath();gx.arc(sx,sy,11,0,7);gx.fill();
requestAnimationFrame(globe)})();
