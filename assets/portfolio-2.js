
(function(){
  "use strict";
  document.getElementById("year").textContent = new Date().getFullYear();
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Liquid Glass nav: sliding lens (spring) + expanding name pill + scroll-spy */
  var nav = document.getElementById("glassNav");
  var lens = document.getElementById("navLens");
  var navItems = Array.prototype.slice.call(nav.querySelectorAll("a.item"));
  var navById = {};
  navItems.forEach(function(a){ navById[a.getAttribute("href").slice(1)] = a; });
  var activeItem = navItems[0];
  var lensX = 0, lensW = 54, velX = 0, velW = 0, lensRaf = null, lastTs = 0;

  function lensTarget(){
    return { x: activeItem.offsetLeft, w: activeItem.offsetWidth };
  }
  function paintLens(){
    lens.style.transform = "translateX(" + lensX + "px)";
    lens.style.width = lensW + "px";
  }
  function springStep(ts){
    var dt = Math.min((ts - lastTs) / 1000, 0.032) || 0.016;
    lastTs = ts;
    var t = lensTarget();
    var stiffness = 210, damping = 21; /* slight overshoot = liquid spring */
    velX += ((t.x - lensX) * stiffness - velX * damping) * dt;
    velW += ((t.w - lensW) * stiffness - velW * damping) * dt;
    lensX += velX * dt;
    lensW += velW * dt;
    paintLens();
    if (Math.abs(t.x - lensX) > 0.4 || Math.abs(t.w - lensW) > 0.4 ||
        Math.abs(velX) > 4 || Math.abs(velW) > 4) {
      lensRaf = requestAnimationFrame(springStep);
    } else {
      lensX = t.x; lensW = t.w; velX = 0; velW = 0; paintLens(); lensRaf = null;
    }
  }
  function moveLens(snap){
    var t = lensTarget();
    if (snap || reduced) {
      lensX = t.x; lensW = t.w; velX = 0; velW = 0; paintLens();
      lens.style.opacity = "1";
      return;
    }
    lens.style.opacity = "1";
    if (!lensRaf) { lastTs = performance.now(); lensRaf = requestAnimationFrame(springStep); }
  }
  function setActive(id){
    var next = navById[id];
    if (!next || next === activeItem) { if (next) moveLens(false); return; }
    navItems.forEach(function(a){ a.classList.remove("active"); a.removeAttribute("aria-current"); });
    next.classList.add("active");
    next.setAttribute("aria-current", "true");
    activeItem = next;
    moveLens(false);
  }

  var spyLockUntil = 0;
  navItems.forEach(function(a){
    a.addEventListener("click", function(){
      spyLockUntil = Date.now() + 1000;
      setActive(a.getAttribute("href").slice(1));
    });
  });

  var spyIds = ["home", "about", "skills", "projects", "education", "contact"];
  var spyTick = false;
  function scrollSpy(){
    spyTick = false;
    if (Date.now() < spyLockUntil) return;
    var vh = window.innerHeight;
    var doc = document.documentElement;
    if (window.scrollY + vh >= doc.scrollHeight - 90) { setActive("contact"); return; }
    var stacked = window.matchMedia("(max-width: 1180px)").matches;
    var current = "home";
    spyIds.forEach(function(id){
      if (id === "contact" && !stacked) return; /* side-by-side with Education on desktop */
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= vh * 0.42) current = id;
    });
    setActive(current);
  }
  window.addEventListener("scroll", function(){
    if (!spyTick) { spyTick = true; requestAnimationFrame(scrollSpy); }
  }, { passive: true });
  window.addEventListener("resize", function(){ moveLens(true); scrollSpy(); });

  moveLens(true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ moveLens(true); });
  scrollSpy();

  function countUp(el){
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduced || !target) { el.textContent = target; return; }
    var start = null, dur = 900;
    function step(ts){
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        en.target.querySelectorAll(".num[data-count]").forEach(countUp);
        en.target.querySelectorAll(".bar .fill").forEach(function(f){ f.style.height = f.getAttribute("data-h"); });
        io.unobserve(en.target);
      });
    }, {threshold: 0.12});
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){
      el.classList.add("in");
      el.querySelectorAll(".bar .fill").forEach(function(f){ f.style.height = f.getAttribute("data-h"); });
    });
  }

  var copyNote = document.getElementById("copyNote");
  function wireCopy(btnId, text, label){
    var btn = document.getElementById(btnId);
    if (!btn) return;
    btn.addEventListener("click", function(){
    var url = text;
    function done(){ copyNote.textContent = label + " copied."; }
    function fail(){ copyNote.textContent = url; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fail);
    } else {
      var ta = document.createElement("textarea");
      ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch(e){ fail(); }
      document.body.removeChild(ta);
    }
    });
  }
  wireCopy("copyBtn", "https://github.com/tirthxoxo", "GitHub link");
  wireCopy("copyEmailBtn", "darjitirth947@gmail.com", "Email");

  /* Dark mode toggle (in-session; starts from system preference) */
  var themeBtn = document.getElementById("themeToggle");
  function syncThemeBtn(){
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeBtn.querySelector(".theme-label").textContent = dark ? "Light" : "Dark";
  }
  if (themeBtn) {
    syncThemeBtn();
    themeBtn.addEventListener("click", function(){
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      if (dark) document.documentElement.removeAttribute("data-theme");
      else document.documentElement.setAttribute("data-theme", "dark");
      syncThemeBtn();
    });
  }

  /* Live GitHub stats — public API, honest fallback */
  function esc(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function ghFail(){
    var st = document.getElementById("ghStatus");
    if (st) st.textContent = "Live stats unavailable right now";
    var l = document.getElementById("ghLangs"), r = document.getElementById("ghRecent");
    if (l) l.innerHTML = '<p class="gh-empty">Couldn\'t reach GitHub — languages are on the profile.</p>';
    if (r) r.innerHTML = '<p class="gh-empty">Couldn\'t reach GitHub — <a href="https://github.com/tirthxoxo?tab=repositories" target="_blank" rel="noopener" style="color:var(--emerald-dark);font-weight:800">browse repositories there ↗</a></p>';
  }
  if (window.fetch) {
    Promise.all([
      fetch("https://api.github.com/users/tirthxoxo").then(function(r){ if(!r.ok) throw 0; return r.json(); }),
      fetch("https://api.github.com/users/tirthxoxo/repos?per_page=100&sort=updated").then(function(r){ if(!r.ok) throw 0; return r.json(); })
    ]).then(function(res){
      var user = res[0], repos = res[1].filter(function(r){ return !r.fork; });
      document.getElementById("ghRepos").textContent = user.public_repos;
      document.getElementById("ghFollowers").textContent = user.followers;
      document.getElementById("ghFollowing").textContent = user.following;
      document.getElementById("ghStars").textContent = repos.reduce(function(a,r){ return a + (r.stargazers_count||0); }, 0);
      document.getElementById("ghStatus").textContent = "Live from api.github.com";
      var counts = {};
      repos.forEach(function(r){ if (r.language) counts[r.language] = (counts[r.language]||0) + 1; });
      var langs = Object.keys(counts).sort(function(a,b){ return counts[b]-counts[a]; }).slice(0,5);
      var max = langs.length ? counts[langs[0]] : 1;
      document.getElementById("ghLangs").innerHTML = langs.length ? langs.map(function(l){
        return '<div class="lang-row"><span>'+esc(l)+'</span><span class="lang-track"><span class="lang-fill" style="display:block;width:'+Math.round(counts[l]/max*100)+'%"></span></span><span>'+counts[l]+'</span></div>';
      }).join("") : '<p class="gh-empty">No language data yet.</p>';
      document.getElementById("ghRecent").innerHTML = repos.slice(0,4).map(function(r){
        var d = new Date(r.updated_at);
        var when = isNaN(d) ? "" : d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
        return '<div class="repo-row"><a href="'+esc(r.html_url)+'" target="_blank" rel="noopener">'+esc(r.name)+' ↗</a><span class="repo-meta">'+esc(r.language||"")+(r.stargazers_count?" · ★ "+r.stargazers_count:"")+(when?" · "+when:"")+'</span></div>';
      }).join("") || '<p class="gh-empty">No public repositories yet.</p>';
    }).catch(ghFail);
  } else { ghFail(); }

  /* Scroll progress */
  var prog = document.getElementById("progress"), progTick = false;
  function paintProgress(){
    progTick = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.width = (max > 0 ? Math.min(window.scrollY / max, 1) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", function(){
    if (!progTick) { progTick = true; requestAnimationFrame(paintProgress); }
  }, { passive: true });
  paintProgress();

})();
