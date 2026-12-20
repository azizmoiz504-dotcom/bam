/* Home: loader, the 3D aisle hero, ranges rail, house brands, part-number board, steps, product rail. */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  d.addEventListener('bam:ready', init);

  function init() {
    var B = w.BAM, $ = B.$, $$ = B.$$, gsap = w.gsap, ST = w.ScrollTrigger, CAT = B.CAT, R = B.R;
    var motion = !!(gsap && ST) && !B.reduce;

    /* ---------- pick products per aisle ---------- */
    var AISLES = [
      { name: 'Kapusi Hand Tools', ranges: ['kapusi'] },
      { name: 'SGS Tools', ranges: ['sgs', 'hammers', 'paint'] },
      { name: 'Castors & Hardware', ranges: ['castor', 'nails-fasteners', 'gifittings', 'gichain', 'formwork', 'handequipment'] },
      { name: 'Site Supplies & Safety', ranges: ['safety', 'hoses', 'shovels', 'meshes', 'tarpaulin', 'shednet', 'ropes', 'bindingwire', 'packing', 'tile-leveling-items'] }
    ];
    function pick(ids, n) {
      var pool = CAT.products.filter(function (p) { return ids.indexOf(p.r) > -1 && p.img; });
      // interleave ranges so each aisle mixes its ranges
      var by = ids.map(function (id) { return pool.filter(function (p) { return p.r === id; }); });
      var out = [], i = 0;
      while (out.length < n && by.some(function (a) { return a.length; })) {
        var a = by[i % by.length]; i++;
        if (a.length) out.push(a.splice(Math.floor(a.length * ((i * 0.618) % 1)), 1)[0]);
      }
      while (out.length < n && pool.length) out.push(pool[out.length % pool.length]);
      return out;
    }

    /* ---------- the aisle ---------- */
    var stage = $('.aisle__stage'), view = $('.aisle__view'), world = $('.aisle__world');
    var A = { cam: 0, mx: 0, my: 0, tmx: 0, tmy: 0, items: [], L: 0, P: 900, end: 0, built: false, intro: 0 };
    var can3d = motion && CSS.supports('transform-style', 'preserve-3d');
    if (!can3d) root.classList.add('no-3d');

    function geom() {
      var vw = innerWidth, vh = innerHeight, tall = vh > vw * 1.05, small = vw < 760;
      var g = {};
      g.P = tall ? 560 : 820;
      g.HW = tall ? Math.max(300, vw * 0.85) : Math.min(640, Math.max(480, vw * 0.4));
      g.FH = tall ? 520 : 360; g.CH = tall ? 640 : 430;
      g.CW = tall ? 150 : 190; g.SP = g.CW + (tall ? 34 : 48);
      g.rows = tall ? [-250, -50, 150, 350] : [-230, -10, 210];
      g.cols = small ? 16 : 20;
      g.seg = g.cols * g.SP / AISLES.length;
      g.start = 380;
      g.L = g.start + g.cols * g.SP + 300;
      g.tilt = tall ? 62 : 68;
      return g;
    }
    var G;

    function build() {
      G = geom(); A.P = G.P; A.L = G.L;
      view.style.setProperty('--persp', G.P + 'px');
      world.style.setProperty('--cw', G.CW + 'px');
      var html = [], items = [];
      function add(cls, x, y, z, rot, style, inner) {
        items.push({ x: x, y: y, z: z, rot: rot });
        html.push('<div class="' + cls + '" style="' + (style || '') + '">' + (inner || '') + '</div>');
      }
      var perAisle = Math.ceil(G.cols / AISLES.length) * G.rows.length * 2;
      var picks = AISLES.map(function (a) { return pick(a.ranges, perAisle); });
      var count = [0, 0, 0, 0];
      for (var c = 0; c < G.cols; c++) {
        var z = -(G.start + c * G.SP), ai = Math.min(AISLES.length - 1, Math.floor(c / (G.cols / AISLES.length)));
        [-1, 1].forEach(function (side) {
          G.rows.forEach(function (y) {
            var p = picks[ai][count[ai]++ % picks[ai].length];
            var code = p.rows[0] && p.rows[0][0] || '';
            add('a-card', side * (G.HW - G.CW * 0.42), y, z, 'rotateY(' + (-side * G.tilt) + 'deg)', '',
              '<img src="' + B.thumb(p) + '" alt="" decoding="async" ' + (c < 6 ? '' : 'loading="lazy"') + '><b>' + B.esc(code) + '</b>');
          });
        });
      }
      // shelf beams + uprights (pallet racking: blue posts, yellow beams)
      var rackTop = G.rows[0] - G.CW / 2 - 30, rackLen = G.cols * G.SP + 120, rackMid = -(G.start + (G.cols - 1) * G.SP / 2);
      [-1, 1].forEach(function (side) {
        G.rows.forEach(function (y) {
          add('a-beam', side * G.HW, y + G.CW / 2 + 10, rackMid, 'rotateY(90deg)', 'width:' + rackLen + 'px;height:14px;margin:-7px 0 0 ' + (-rackLen / 2) + 'px');
        });
        for (var k = 0; k <= G.cols; k += 4) {
          var pz = -(G.start + k * G.SP - G.SP / 2), ph = G.FH - rackTop;
          add('a-post', side * G.HW, rackTop + ph / 2, pz, 'rotateY(90deg)', 'width:18px;height:' + ph + 'px;margin:' + (-ph / 2) + 'px 0 0 -9px');
        }
      });
      // floor and ceiling
      var fl = G.L + 1600;
      add('a-floor', 0, G.FH, -fl / 2 + 600, 'rotateX(90deg)', 'width:' + (G.HW * 2 + 400) + 'px;height:' + fl + 'px;margin:' + (-fl / 2) + 'px 0 0 ' + (-(G.HW + 200)) + 'px');
      add('a-ceil', 0, -G.CH, -fl / 2 + 600, 'rotateX(-90deg)', 'width:' + (G.HW * 2 + 400) + 'px;height:' + fl + 'px;margin:' + (-fl / 2) + 'px 0 0 ' + (-(G.HW + 200)) + 'px');
      // hanging aisle signs
      AISLES.forEach(function (a, i) {
        var z = -(G.start + i * G.seg + G.SP * 0.4), n = a.ranges.reduce(function (s, id) { return s + (R[id] ? R[id].count : 0); }, 0);
        a.z = z;
        add('a-sign', 0, -G.CH + 150, z, '', 'transform-origin:50% 0',
          '<b>' + B.pad(i + 1) + '</b><span><i>Aisle ' + B.pad(i + 1) + ' &middot; ' + n + ' products</i><strong>' + a.name + '</strong></span>');
      });
      // end wall: the showroom
      var ew = G.HW * 2, eh = G.FH + G.CH;
      A.endZ = -(G.L + 200);
      add('a-end', 0, (G.FH - G.CH) / 2, A.endZ, '', 'width:' + ew + 'px;height:' + eh + 'px;margin:' + (-eh / 2) + 'px 0 0 ' + (-ew / 2) + 'px',
        '<div><img src="assets/img/bam-tower-mark-white.webp" alt=""><p>Showroom<br>No. 06</p><small>Jurf Industrial Zone 1 &middot; Ajman</small></div>');
      world.innerHTML = html.join('');
      var els = world.children;
      A.items = items.map(function (it, i) { it.el = els[i]; it.base = 'translate3d(' + it.x + 'px,' + it.y + 'px,' + it.z + 'px) ' + it.rot; it.el.style.transform = it.base; return it; });
      // camera end: stop when the end wall just overfills the screen
      var fill = Math.max(ew / innerWidth, eh / innerHeight);
      A.end = -A.endZ + G.P - G.P * fill * 0.8;
      A.built = true;
      render();
    }

    var hud = { a: $('.hud__aisle'), r: $('.hud__range'), m: $('.hud__m'), bar: $('.hud__bar i') }, lastA = -1;
    function render() {
      if (!A.built) return;
      A.mx += (A.tmx - A.mx) * 0.06; A.my += (A.tmy - A.my) * 0.06;
      var cam = A.cam + A.intro, bob = Math.sin(cam / 140) * 3;
      world.style.transform = 'translate3d(0,' + bob + 'px,' + cam + 'px) rotateY(' + (A.mx * 3) + 'deg) rotateX(' + (-A.my * 2) + 'deg)';
      for (var i = 0; i < A.items.length; i++) {
        var it = A.items[i], z = it.z + cam;
        if (it.el.className === 'a-floor' || it.el.className === 'a-ceil' || it.el.className === 'a-beam' || it.el.className === 'a-end') continue;
        var vis = z < A.P - 60 && z > -4200;
        if (vis !== it.vis) { it.el.style.visibility = vis ? 'visible' : 'hidden'; it.vis = vis; }
        if (vis) { var o = z < -2600 ? Math.max(0.15, 1 - (-z - 2600) / 1600) : 1; if (o !== it.o) { it.el.style.opacity = o; it.o = o; } }
      }
      // HUD
      var ai = 0; AISLES.forEach(function (a, k) { if (-a.z - cam < G.P * 0.9 + G.seg * 0.6) ai = k; });
      if (ai !== lastA && hud.a) { lastA = ai; hud.a.textContent = B.pad(ai + 1) + ' / ' + B.pad(AISLES.length); hud.r.textContent = AISLES[ai].name; }
      if (hud.m) hud.m.textContent = (Math.max(0, A.cam) / 100).toFixed(1);
      if (hud.bar) hud.bar.style.transform = 'scaleX(' + Math.min(1, A.cam / A.end) + ')';
    }

    if (can3d) {
      build();
      var title = $('.aisle__title'), hudEl = $('.aisle__hud'), hint = $('.aisle__scroll');
      ST.create({
        trigger: '.aisle', start: 'top top', end: 'bottom bottom', scrub: 0.6,
        onUpdate: function (s) {
          var p = s.progress;
          A.cam = p * A.end;
          var t = Math.min(1, p / 0.12);
          title.style.opacity = 1 - t; title.style.transform = 'translate3d(0,' + (-60 * t) + 'px,0) scale(' + (1 + t * 0.12) + ')';
          title.style.visibility = t >= 1 ? 'hidden' : 'visible';
          hint.style.opacity = 1 - Math.min(1, p / 0.03);
          var h = Math.min(1, Math.max(0, (p - 0.06) / 0.05)) * (1 - Math.min(1, Math.max(0, (p - 0.9) / 0.06)));
          hudEl.style.opacity = h; hudEl.style.transform = 'translateY(' + (20 - 20 * h) + 'px)';
          stage.style.setProperty('--end', Math.max(0, (p - 0.9) / 0.1));
          render();
        }
      });
      if (B.fine) stage.addEventListener('mousemove', function (e) { A.tmx = e.clientX / innerWidth - 0.5; A.tmy = e.clientY / innerHeight - 0.5; });
      gsap.ticker.add(function () { if (Math.abs(A.tmx - A.mx) > 0.001 || Math.abs(A.tmy - A.my) > 0.001) render(); });
      var rw = innerWidth, rh = innerHeight;
      w.addEventListener('resize', function () {
        if (Math.abs(innerWidth - rw) < 2 && Math.abs(innerHeight - rh) < 120) return; // ignore phone url-bar jiggle
        rw = innerWidth; rh = innerHeight; build(); ST.refresh();
      });
    }

    /* ---------- loader + hero intro ---------- */
    var loader = $('.loader');
    function heroIn() {
      if (!motion) return;
      var tl = gsap.timeline();
      tl.from('.aisle__title .line>span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: .1 })
        .fromTo('.mega-h em', { '--u': 0 }, { '--u': 1, duration: 1, ease: 'expo.inOut' }, '-=.7')
        .from(['.aisle__title .eyebrow', '.aisle__lede', '.aisle__ctas'], { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08 }, '-=1.1')
        .from('.aisle__scroll', { opacity: 0, y: 10, duration: .8 }, '-=.6');
      if (can3d) { A.intro = -900; tl.to(A, { intro: 0, duration: 2.6, ease: 'expo.out', onUpdate: render }, 0); }
    }
    var entering = root.classList.contains('is-entering');
    if (!motion || !loader) { if (loader) loader.remove(); B.enter(); }
    else if (entering) { loader.remove(); B.enter().then(heroIn); }
    else {
      if (B.lenis) B.lenis.stop();
      w.scrollTo(0, 0);
      var n = $('.loader__n'), o = { v: 0 }, total = CAT.products.length;
      var tl = gsap.timeline({ onComplete: function () { if (B.lenis) B.lenis.start(); loader.remove(); } });
      var loaded = new Promise(function (res) { if (d.readyState === 'complete') res(); else w.addEventListener('load', res); setTimeout(res, 2600); });
      tl.to('.loader__tower img', { clipPath: 'inset(0% 0 0 0)', duration: 1.7, ease: 'power2.inOut' }, 0)
        .to('.loader__scan', { bottom: '100%', duration: 1.7, ease: 'power2.inOut' }, 0)
        .to(o, { v: total, duration: 1.7, ease: 'power2.inOut', onUpdate: function () { n.textContent = String(Math.round(o.v)).padStart(3, '0'); } }, 0)
        .to('.loader__scan', { opacity: 0, duration: .3 })
        .add(function () { tl.pause(); loaded.then(function () { tl.resume(); }); })
        .to('.loader__tower', { scale: .9, opacity: 0, duration: .5, ease: 'power2.in' }, '+=.1')
        .to('.loader__meta', { opacity: 0, duration: .3 }, '<')
        .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=.1')
        .add(heroIn, '-=.6');
    }

    /* ---------- ranges rail ---------- */
    var track = $('.ranges__track');
    var cards = CAT.ranges.map(function (r, i) {
      return '<a class="rc' + (i % 6 === 2 ? ' rc--blue' : '') + '" href="products.html?r=' + r.id + '" data-cursor="Open">' +
        '<span class="rc__n">' + B.pad(i + 1) + '</span><span class="rc__c">' + r.count + ' products</span>' +
        '<span class="rc__img"><img src="' + (r.cover || '') + '" alt="" loading="lazy"></span>' +
        '<h3>' + B.esc(r.name) + '</h3><p>' + B.esc(r.lede) + '</p>' +
        '<span class="rc__go" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></span></a>';
    }).join('') + '<a class="rc rc--end" href="products.html"><span class="rc__n">All</span><h3>All ' + CAT.products.length + '<br>products</h3><p>Every range, every size, every part number.</p><span class="btn btn--yellow">Browse all</span></a>';
    track.innerHTML = cards;
    var idx = $('.ranges__idx'), rbar = $('.ranges__bar i');
    if (motion && innerWidth > 760) {
      var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
      var tween = gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: '.ranges', pin: '.ranges__pin', start: 'top top', end: function () { return '+=' + dist(); }, scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: function (s) { idx.textContent = B.pad(Math.min(CAT.ranges.length, 1 + Math.floor(s.progress * CAT.ranges.length))); rbar.style.transform = 'scaleX(' + Math.max(.05, s.progress) + ')'; } }
      });
      $$('.rc', track).forEach(function (c) {
        var im = $('.rc__img', c); if (!im) return;
        gsap.fromTo(im, { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      });
      gsap.from($$('.rc', track).slice(0, 4), { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.ranges', start: 'top 70%' } });
    } else if (track) {
      track.addEventListener('scroll', function () {
        var p = track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth);
        idx.textContent = B.pad(Math.min(CAT.ranges.length, 1 + Math.floor(p * CAT.ranges.length))); rbar.style.transform = 'scaleX(' + Math.max(.05, p) + ')';
      }, { passive: true });
    }

    /* ---------- house brands ---------- */
    $$('[data-strip]').forEach(function (el) {
      var id = el.getAttribute('data-strip'), ps = CAT.products.filter(function (p) { return p.r === id && p.img; });
      var sel = []; for (var i = 0; i < 12 && ps.length; i++) sel.push(ps[Math.floor(i * ps.length / 12)]);
      var h = sel.map(function (p) { return '<span><img src="' + B.thumb(p) + '" alt="" loading="lazy"></span>'; }).join('');
      el.innerHTML = h + h;
    });
    $$('[data-house]').forEach(function (el) { var r = R[el.getAttribute('data-house')]; if (r) el.textContent = r.count + ' products'; });
    if (motion) gsap.from('.house', { y: 120, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.houses__row', start: 'top 85%' } });

    /* ---------- part-number flap board ---------- */
    var rows = $('.flap__rows');
    if (rows) {
      var pool = [];
      CAT.products.forEach(function (p) { p.rows.forEach(function (r) { if (r[0] && r[1] && r[0].length <= 10) pool.push([r[0], p.n, r[1]]); }); });
      var small = innerWidth < 760, W = [small ? 8 : 9, small ? 12 : 22, small ? 5 : 7], NR = 8;
      var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/."';
      function fit(s, n) { s = String(s).toUpperCase().replace(/\s+/g, ' '); return (s.length > n ? s.slice(0, n - 1) + '.' : s + ' '.repeat(n - s.length)); }
      var cells = [];
      for (var i = 0; i < NR; i++) {
        var row = d.createElement('div'); row.className = 'flap__row'; var rc = [];
        W.forEach(function (n) {
          var cell = d.createElement('div'); cell.className = 'flap__cell'; var chs = [];
          for (var k = 0; k < n; k++) { var s = d.createElement('span'); s.className = 'flap__ch'; s.textContent = ' '; cell.appendChild(s); chs.push(s); }
          row.appendChild(cell); rc.push(chs);
        });
        rows.appendChild(row); cells.push(rc);
      }
      function setRow(i, data) {
        cells[i].forEach(function (chs, c) {
          var txt = fit(data[c], W[c]);
          chs.forEach(function (s, k) {
            var target = txt[k] || ' ';
            if (s.textContent === target) return;
            var flips = B.reduce ? 0 : 2 + Math.floor(Math.random() * 4), step = 0;
            (function flip() {
              s.classList.remove('is-f'); void s.offsetWidth; s.classList.add('is-f');
              s.textContent = step < flips ? CH[Math.floor(Math.random() * CH.length)] : target;
              if (step++ < flips) setTimeout(flip, 70);
            })();
          });
        });
      }
      function rnd() { return pool[Math.floor(Math.random() * pool.length)]; }
      var started = false, timer;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !started) { started = true; for (var i = 0; i < NR; i++) (function (i) { setTimeout(function () { setRow(i, rnd()); }, i * 140); })(i); timer = setInterval(function () { setRow(Math.floor(Math.random() * NR), rnd()); }, 1600); }
          else if (!e.isIntersecting && started) { clearInterval(timer); started = false; }
        });
      }, { threshold: .2 }).observe(rows);
    }

    /* ---------- steps ---------- */
    var path = $('.steps__line path');
    if (path) {
      var len = path.getTotalLength(); path.style.setProperty('--len', len);
      if (motion) {
        gsap.to(path, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.steps__grid', start: 'top 80%', end: 'bottom 60%', scrub: true } });
        gsap.from('.step', { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.steps__grid', start: 'top 80%' } });
      } else path.style.strokeDashoffset = 0;
    }

    /* ---------- product rail ---------- */
    var inner = $('#featured .rail__inner');
    if (inner) {
      var feat = [];
      CAT.ranges.forEach(function (r) {
        var ps = CAT.products.filter(function (p) { return p.r === r.id && p.img; });
        var n = r.count > 100 ? 3 : r.count > 10 ? 2 : 1;
        for (var i = 0; i < n && i < ps.length; i++) feat.push(ps[Math.floor((i + 0.5) * ps.length / n)]);
      });
      inner.innerHTML = feat.map(function (p) { return B.card(p); }).join('');
      if (motion) gsap.from($$('.pc', inner).slice(0, 6), { x: 120, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: '#featured', start: 'top 75%' } });
    }

    /* ---------- visit ---------- */
    if (motion) {
      gsap.fromTo('.visit__tower', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', ease: 'none', scrollTrigger: { trigger: '.visit__map', start: 'top 80%', end: 'center 50%', scrub: true } });
      gsap.from('.visit__map', { scale: .9, borderRadius: 60, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.visit__map', start: 'top 85%' } });
    }
  }
})();
