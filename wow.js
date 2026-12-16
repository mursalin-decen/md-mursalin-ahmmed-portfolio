/* WOW LAYER JS — particles, counters, tilt, magnetic, nav spy, timeline draw */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* hero entrance trigger */
  window.addEventListener('load', function () {
    setTimeout(function () { document.body.classList.add('loaded'); }, 500);
  });
  setTimeout(function () { document.body.classList.add('loaded'); }, 2500); /* fallback */

  /* scroll progress */
  var bar = document.querySelector('.scroll-progress');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    drawTimeline();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* particle canvas in hero */
  var canvas = document.getElementById('particleCanvas');
  if (canvas && !reduced) {
    var ctx = canvas.getContext('2d'), dots = [], W = 0, H = 0, running = true;
    function resize() {
      var hero = canvas.parentElement;
      W = canvas.width = hero.offsetWidth;
      H = canvas.height = hero.offsetHeight;
    }
    function makeDots() {
      var n = Math.min(70, Math.floor(W / 18));
      dots = [];
      for (var i = 0; i < n; i++) dots.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.8 + .4,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        hue: Math.random() > .5 ? '105,227,238' : '173,145,255',
        a: Math.random() * .55 + .2
      });
    }
    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > W) d.vx *= -1;
        if (d.y < 0 || d.y > H) d.vy *= -1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + d.hue + ',' + d.a + ')';
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    resize(); makeDots(); tick();
    window.addEventListener('resize', function () { resize(); makeDots(); });
    new IntersectionObserver(function (e) {
      var vis = e[0].isIntersecting;
      if (vis && !running) { running = true; tick(); }
      running = vis;
    }).observe(canvas);
  }

  /* reveal stagger: delay siblings within grids */
  document.querySelectorAll('.project-grid,.skill-grid,.about-grid,.stats-strip').forEach(function (grid) {
    Array.prototype.forEach.call(grid.children, function (child, i) {
      if (child.classList.contains('reveal')) child.style.transitionDelay = (i % 3) * 0.04 + 's';
    });
  });

  /* animated counters */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        cObs.unobserve(entry.target);
        var el = entry.target, target = parseFloat(el.dataset.count),
            suffix = el.dataset.suffix || '', start = null, dur = reduced ? 0 : 1500;
        function step(ts) {
          if (!start) start = ts;
          var p = dur ? Math.min((ts - start) / dur, 1) : 1;
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: .4 });
    counters.forEach(function (el) { cObs.observe(el); });
  }

  /* 3D tilt + glare (desktop only) */
  if (finePointer && !reduced) {
    document.querySelectorAll('.project-card,.skill-card').forEach(function (card) {
      var glare = document.createElement('span');
      glare.className = 'card-glare';
      card.appendChild(glare);
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 7) + 'deg) rotateY(' + ((px - 0.5) * 9) + 'deg) translateY(-4px)';
        card.style.setProperty('--gx', px * 100 + '%');
        card.style.setProperty('--gy', py * 100 + '%');
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });

    /* magnetic buttons */
    document.querySelectorAll('.button,.nav-cta').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = 'translate(' + dx * .18 + 'px,' + dy * .28 + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });

    /* hero parallax: portrait + chips */
    var hero = document.querySelector('.hero'),
        portrait = document.querySelector('.portrait-frame'),
        chips = document.querySelectorAll('.float-chip');
    if (hero && portrait) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        portrait.style.transform = 'translate(' + px * 14 + 'px,' + py * 10 + 'px)';
        chips.forEach(function (chip, i) {
          var f = i === 0 ? -22 : -30;
          chip.style.transform = 'translate(' + px * f + 'px,' + py * f + 'px)';
        });
      });
    }

    /* cursor ring follower */
    var ring = document.createElement('div');
    ring.className = 'cursor-ring';
    document.body.appendChild(ring);
    var mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY; ring.style.opacity = '1';
    });
    (function follow() {
      rx += (mx - rx) * .16; ry += (my - ry) * .16;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      requestAnimationFrame(follow);
    })();
    document.querySelectorAll('a,button,.filter').forEach(function (el) {
      el.addEventListener('pointerenter', function () { ring.classList.add('grow'); });
      el.addEventListener('pointerleave', function () { ring.classList.remove('grow'); });
    });
  }

  /* nav active section spy */
  var navMap = {};
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(function (a) {
    navMap[a.getAttribute('href').slice(1)] = a;
  });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && navMap[entry.target.id]) {
        Object.values(navMap).forEach(function (a) { a.classList.remove('active'); });
        navMap[entry.target.id].classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  ['about', 'skills', 'work', 'journey', 'contact'].forEach(function (id) {
    var s = document.getElementById(id);
    if (s) spy.observe(s);
  });

  /* timeline progress draw */
  var journey = document.querySelector('.journey-main'),
      tProg = document.querySelector('.timeline-progress');
  function drawTimeline() {
    if (!journey || !tProg) return;
    var r = journey.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = Math.min(Math.max((vh * .75 - r.top) / r.height, 0), 1);
    tProg.style.height = p * 100 + '%';
  }
  onScroll();
})();

/* ===== Portal intro: binary rain + code snippets + name scramble ===== */
(function () {
  var intro = document.getElementById('portalIntro');
  if (!intro || document.documentElement.classList.contains('no-portal')) {
    if (intro) intro.remove();
    return;
  }
  var finished = false, raf = null;
  function finish() {
    if (finished) return; finished = true;
    intro.classList.add('done');
    setTimeout(function () { if (raf) cancelAnimationFrame(raf); intro.remove(); }, 520);
  }
  intro.addEventListener('click', finish);
  window.addEventListener('keydown', finish, { once: true });
  setTimeout(finish, 2050);

  /* binary rain (texture layer, canvas-drawn, no assets) */
  var canvas = document.getElementById('portalCanvas');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var W = canvas.width = window.innerWidth, H = canvas.height = window.innerHeight;
    var colW = 22, cols = Math.ceil(W / colW), drops = [];
    for (var i = 0; i < cols; i++) drops.push(Math.random() * -40);
    ctx.font = '13px monospace';
    var last = 0, t0 = null;
    function rain(ts) {
      if (!t0) t0 = ts;
      if (finished) return;
      raf = requestAnimationFrame(rain);
      var ramp = Math.min((ts - t0) / 900, 1), interval = 90 - 45 * (1 - Math.pow(1 - ramp, 2));
      if (ts - last < interval) return; last = ts;
      ctx.fillStyle = 'rgba(8,9,16,0.16)'; ctx.fillRect(0, 0, W, H);
      for (var c = 0; c < cols; c++) {
        var ch = Math.random() > 0.5 ? '1' : '0';
        ctx.fillStyle = Math.random() > 0.92 ? '#dc8cff' : '#69e3ee';
        ctx.fillText(ch, c * colW, drops[c] * 18);
        if (drops[c] * 18 > H && Math.random() > 0.94) drops[c] = 0;
        drops[c]++;
      }
    }
    raf = requestAnimationFrame(rain);
  }

  /* name resolves from binary scramble */
  var nameEl = document.getElementById('portalName');
  if (nameEl) {
    var target = 'MD. MURSALIN', start = null;
    function scramble(ts) {
      if (finished) return;
      if (!start) start = ts;
      var raw = Math.min((ts - start) / 1250, 1), p = 1 - Math.pow(1 - raw, 2);
      var solved = Math.floor(p * target.length), out = '';
      for (var i = 0; i < target.length; i++) {
        out += i < solved || target[i] === ' ' || target[i] === '.'
          ? target[i] : (Math.random() > 0.5 ? '1' : '0');
      }
      nameEl.textContent = out;
      if (raw < 1) requestAnimationFrame(scramble); else nameEl.textContent = target;
    }
    requestAnimationFrame(scramble);
  }
})();
