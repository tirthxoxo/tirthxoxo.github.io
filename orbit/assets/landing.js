
(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav shadow */
  var nav = document.getElementById("nav"), progress = document.getElementById("progress");
  function onScroll(){
    nav.classList.toggle("scrolled", scrollY > 24);
    var max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = "scaleX(" + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ")";
  }
  addEventListener("scroll", onScroll, {passive:true});
  addEventListener("resize", onScroll, {passive:true});
  onScroll();
  document.getElementById("yr").textContent = new Date().getFullYear();

  /* marquee content (duplicated for loop) */
  var tools = ["AI Chat","Photo Studio","Talk Mode","Translator","Writer","Summarizer","Study Coach","Code Helper","Idea Lab","Day Planner","SOS Help"];
  var half = tools.map(function(t){ return "<span>"+t+" <i>✦</i></span>"; }).join("");
  document.getElementById("mq").innerHTML = half + half;

  /* reveal on scroll */
  if(!("IntersectionObserver" in window)){
    document.querySelectorAll(".reveal").forEach(function(el){ el.classList.add("in"); });
  }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
  }, {threshold:.08, rootMargin:"0px 0px 12% 0px"});
  document.querySelectorAll(".reveal").forEach(function(el, i){
    el.style.setProperty("--d", ((i % 4) * 70) + "ms");
    io.observe(el);
  });

  /* counters */
  document.querySelectorAll("[data-count]").forEach(function(el){
    var target = +el.getAttribute("data-count");
    if(reduced){ el.textContent = target; return; }
    var t0 = null;
    function tick(ts){
      if(!t0) t0 = ts;
      var p = Math.min((ts - t0) / 1100, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if(p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  /* demo chat typing */
  var demos = [
    {q:"Plan my study day before tomorrow's exam",
     a:"Done. 4 focused blocks: 45 min revision, 10 min break, one mock test, then light flashcards before sleep. Want me to start a timer?"},
    {q:"Write a caption for my sunset photo",
     a:"“Chasing horizons, collecting golden hours. Some evenings don't need filters.” Want a Hindi or Gujarati version too?"},
    {q:"Make a photo of a robot drinking chai",
     a:"Painting it now in Photo Studio — a tiny robot, a steaming kulhad, monsoon window behind. Ready to download in seconds."},
    {q:"Translate “See you tomorrow” to Gujarati",
     a:"“કાલે મળીએ” — tap the speaker and I'll say it aloud, or copy it straight into your chat."}
  ];
  var qEl = document.getElementById("demoQ"), aEl = document.getElementById("demoA"), caret = document.getElementById("caret");
  var typeTimer = null;
  function playDemo(i){
    clearInterval(typeTimer);
    qEl.textContent = demos[i].q;
    qEl.style.animation = "none"; void qEl.offsetWidth; qEl.style.animation = "";
    var text = demos[i].a, n = 0;
    aEl.textContent = ""; caret.style.display = "inline-block";
    if(reduced){ aEl.textContent = text; caret.style.display = "none"; return; }
    typeTimer = setInterval(function(){
      n += 2;
      aEl.textContent = text.slice(0, n);
      if(n >= text.length){ clearInterval(typeTimer); setTimeout(function(){ caret.style.display = "none"; }, 900); }
    }, 18);
  }
  var chips = document.querySelectorAll(".chip");
  chips.forEach(function(chip){
    chip.addEventListener("click", function(){
      chips.forEach(function(c){ c.classList.remove("on"); });
      chip.classList.add("on");
      playDemo(+chip.getAttribute("data-demo"));
    });
  });
  playDemo(0);

  /* mock tilt (fine pointers only) */
  var mock = document.getElementById("mock");
  if(window.matchMedia("(pointer:fine)").matches && !reduced){
    mock.addEventListener("mousemove", function(e){
      var r = mock.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      mock.style.transform = "rotateY(" + (x * 5) + "deg) rotateX(" + (-y * 5) + "deg)";
    });
    mock.addEventListener("mouseleave", function(){ mock.style.transform = ""; });
  }

  /* bento glow follows cursor */
  document.querySelectorAll(".cell").forEach(function(cell){
    cell.addEventListener("mousemove", function(e){
      var r = cell.getBoundingClientRect();
      cell.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
      cell.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
    });
  });

  /* waveform bars */
  var wave = document.getElementById("wave"), bars = "";
  for(var i = 0; i < 36; i++){
    var h = 22 + Math.round(Math.abs(Math.sin(i * .55)) * 68);
    bars += '<i style="height:' + h + '%;animation-delay:' + (i * 45) + 'ms"></i>';
  }
  wave.innerHTML = bars;

  /* language demo */
  var phrases = {
    en:"“Orbit, remind me what I planned for today.”",
    hi:"“ऑर्बिट, मुझे याद दिलाओ कि आज का मेरा प्लान क्या था।”",
    gu:"“ઓર્બિટ, મને યાદ અપાવ કે આજનો મારો પ્લાન શું હતો.”"
  };
  var phraseEl = document.getElementById("phrase");
  document.querySelectorAll(".lang-switch button").forEach(function(btn){
    btn.addEventListener("click", function(){
      document.querySelectorAll(".lang-switch button").forEach(function(b){ b.classList.remove("on"); });
      btn.classList.add("on");
      phraseEl.style.opacity = 0;
      setTimeout(function(){ phraseEl.textContent = phrases[btn.getAttribute("data-lang")]; phraseEl.style.opacity = 1; }, 160);
    });
  });
  phraseEl.style.transition = "opacity .16s";

  /* SOS demo */
  var sosMsg = document.getElementById("sosMsg"), sosCount = 0;
  document.getElementById("sosBtn").addEventListener("click", function(){
    sosCount++;
    sosMsg.textContent = sosCount === 1
      ? "Stay calm. In Orbit, SOS opens step-by-step help and emergency numbers instantly."
      : "That's the idea — one tap, no menus. Open Orbit to see the real SOS screen.";
    if(navigator.vibrate) navigator.vibrate(60);
  });

  /* FAQ: one open at a time */
  var faqs = document.querySelectorAll(".faq details");
  faqs.forEach(function(d){
    d.addEventListener("toggle", function(){
      if(d.open) faqs.forEach(function(o){ if(o !== d) o.open = false; });
    });
  });
})();
