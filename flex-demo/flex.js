// Flex portfolio demo — Tirth Darji
(function () {
  "use strict";

  // Live IST clock
  var clock = document.getElementById("clock");
  function tick() {
    try {
      clock.textContent = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
      }).format(new Date()) + " IST";
    } catch (e) { clock.textContent = "Gandhinagar, India"; }
  }
  tick(); setInterval(tick, 1000);

  // Rotating notebook role
  var roles = ["AI Builder", "Web Developer", "App Developer"];
  var roleEl = document.getElementById("role");
  var countEl = document.getElementById("roleCount");
  var ri = 0;
  setInterval(function () {
    ri = (ri + 1) % roles.length;
    roleEl.classList.remove("flip"); void roleEl.offsetWidth;
    roleEl.textContent = roles[ri];
    countEl.textContent = "0" + (ri + 1) + " / 03";
    roleEl.classList.add("flip");
  }, 2600);

  // Marquee
  var words = ["Orbit AI", "11 Tools", "API Explorer", "Bhootu Pet", "Batcave", "CodeForge AI", "8 Live Projects", "Open to Internship 2027"];
  var track = document.getElementById("marquee");
  var html = words.map(function (w) { return "<span>" + w + " <em>✦</em></span>"; }).join("");
  track.innerHTML = html + html;

  // All 8 projects — real screenshots, live + code
  var projects = [
    ["Orbit AI", "Multi-task AI agent — 11 tools, photo generation, voice talk.", "../screenshots/orbit-ai.svg", "https://tirthxoxo.github.io/orbit/", "https://github.com/tirthxoxo/orbit-ai"],
    ["API Explorer", "Live weather + GitHub explorer on free public APIs.", "../screenshots/api-explorer.svg", "https://tirthxoxo.github.io/api/", "https://github.com/tirthxoxo/api-explorer"],
    ["Bhootu Pet", "Original ghost desktop pet for phone, Android overlay and Windows.", "../screenshots/bhootu-pet.svg", "https://tirthxoxo.github.io/bhootu/", "https://github.com/tirthxoxo/bhootu-pet"],
    ["Batcave", "Batman-themed portfolio — React + TypeScript dashboard.", "../screenshots/batcave.svg", "https://tirthxoxo.github.io/batcave/", "https://github.com/tirthxoxo/BatcavePortfolio"],
    ["Expense Tracker", "Full-stack tracker — JWT auth, live balance, category breakdown.", "../screenshots/expense-tracker.svg", "https://tirthxoxo.github.io/demos/", "https://github.com/tirthxoxo/expense-tracker-fullstack"],
    ["Android Notes", "Kotlin, Jetpack Compose, Material 3 — search and pin.", "../screenshots/android-notes.svg", "https://tirthxoxo.github.io/demos/", "https://github.com/tirthxoxo/android-notes-app"],
    ["DSA Solutions", "Java, Python and C++ — arrays, strings, trees, DP.", "../screenshots/dsa-solutions.svg", "https://tirthxoxo.github.io/demos/", "https://github.com/tirthxoxo/dsa-solutions"],
    ["This Portfolio", "Premium editorial portfolio — 8 projects, case studies, live demos.", "../screenshots/portfolio.svg", "https://tirthxoxo.github.io/", "https://github.com/tirthxoxo/tirthxoxo.github.io"]
  ];
  document.getElementById("projectGrid").innerHTML = projects.map(function (p) {
    return '<article class="card hud reveal"><img src="' + p[2] + '" alt="' + p[0] + ' screenshot" loading="lazy">' +
      '<div class="card-body"><h3>' + p[0] + "</h3><p>" + p[1] + "</p>" +
      '<div class="card-links"><a href="' + p[3] + '" target="_blank" rel="noopener">Live ↗</a>' +
      '<a href="' + p[4] + '" target="_blank" rel="noopener">Code ↗</a></div></div></article>';
  }).join("");

  // Stack chips
  var stack = ["Java", "Python", "JavaScript", "TypeScript", "Kotlin", "C++", "SQL", "React", "Node.js", "Express", "Jetpack Compose", "HTML", "CSS", "Git & GitHub"];
  document.getElementById("chips").innerHTML = stack.map(function (s) { return "<li>" + s + "</li>"; }).join("");

  // Count-up stats
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = +el.dataset.count, n = 0;
    var iv = setInterval(function () { n++; el.textContent = n; if (n >= target) clearInterval(iv); }, 90);
  });

  // Copy email
  var copyBtn = document.getElementById("copyEmail");
  copyBtn.addEventListener("click", function () {
    var done = function () { copyBtn.textContent = "Copied ✓"; setTimeout(function () { copyBtn.textContent = "Copy email"; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText("darjitirth947@gmail.com").then(done).catch(done);
    } else { done(); }
  });

  // Scroll reveal
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  // Neon: scroll progress bar
  var bar = document.getElementById("progress");
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Neon: pointer tilt on doors/cards/photo (fine pointers only, respects reduced motion)
  var fine = matchMedia("(pointer:fine)").matches;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (fine && !reduced) {
    document.querySelectorAll(".door,.card,.hero-photo").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateY(" + (x * 7) + "deg) rotateX(" + (-y * 7) + "deg) translateY(-6px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }
})();
