/* Bait Al Maqdis prototype: shared behaviour for every page. */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var CAT = w.CAT || { ranges: [], products: [] };
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var WA = '971521123260', EMAIL = 'info@bambmt.com';
  var gsap = w.gsap, ST = w.ScrollTrigger;
  if (gsap && ST) gsap.registerPlugin(ST);

  var R = {}, P = {};
  CAT.ranges.forEach(function (r, i) { r.i = i; R[r.id] = r; });
  CAT.products.forEach(function (p) { P[p.id] = p; });

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function thumb(p) { return p && p.img ? p.img.replace('/img/p/', '/img/t/') : 'assets/img/icon-512.png'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- quote list (kept in this browser) ---------- */
  var KEY = 'bam-quote-v1';
  var Q = {
    items: [],
    load: function () { try { Q.items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { Q.items = []; } },
    save: function () { try { localStorage.setItem(KEY, JSON.stringify(Q.items)); } catch (e) {} Q.paint(); d.dispatchEvent(new CustomEvent('quote:change')); },
    key: function (id, code, size) { return id + '|' + (code || '') + '|' + (size || ''); },
    add: function (id, code, size, qty) {
      var k = Q.key(id, code, size), f = Q.items.filter(function (x) { return x.k === k; })[0];
      if (f) f.qty += qty || 1; else Q.items.push({ k: k, id: id, code: code || null, size: size || null, qty: qty || 1 });
    },
    remove: function (k) { Q.items = Q.items.filter(function (x) { return x.k !== k; }); Q.save(); },
    setQty: function (k, q) { Q.items.forEach(function (x) { if (x.k === k) x.qty = Math.max(1, q | 0); }); Q.save(); },
    has: function (id) { return Q.items.some(function (x) { return x.id === id; }); },
    count: function () { return Q.items.length; },
    paint: function () {
      var n = Q.count();
      $$('[data-qcount]').forEach(function (el) { if (el.textContent !== String(n)) { el.textContent = n; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });
      var list = $('.qd__list'); if (!list) return;
      $('.qd').classList.toggle('is-empty', !n);
      list.innerHTML = Q.items.map(function (x) {
        var p = P[x.id]; if (!p) return '';
        return '<li><img src="' + thumb(p) + '" alt="" loading="lazy"><div><b>' + esc(p.n) + '</b><small>' + esc([x.code, x.size || 'Size to confirm'].filter(Boolean).join(' · ')) + ' &times; ' + x.qty + '</small></div><button type="button" data-rm="' + esc(x.k) + '">Remove</button></li>';
      }).join('');
    },
    text: function (extra) {
      var lines = ['Quote request - Bait Al Maqdis website', ''];
      Q.items.forEach(function (x, i) {
        var p = P[x.id]; if (!p) return;
        lines.push((i + 1) + '. ' + p.n);
        lines.push('   ' + [x.code ? 'Part no. ' + x.code : null, 'Size: ' + (x.size || 'to confirm'), 'Qty: ' + x.qty].filter(Boolean).join(' | '));
      });
      if (extra) { lines.push(''); extra.forEach(function (l) { if (l) lines.push(l); }); }
      return lines.join('\n');
    }
  };
  Q.load();

  function waLink(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  function mailLink(subject, body) { return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body); }

  /* ---------- toast ---------- */
  var toastT;
  function toast(html) {
    var t = $('.toast'); if (!t) return;
    t.innerHTML = html; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 3600);
  }

  /* ---------- product card ---------- */
  function card(p, opts) {
    var r = R[p.r] || {};
    var n = p.rows.length;
    return '<a class="pc" href="product.html?id=' + p.id + '" data-cursor="View">' +
      '<span class="pc__img"><img src="' + thumb(p) + '" alt="' + esc(p.n) + '" loading="lazy" decoding="async" width="320" height="320"></span>' +
      '<span class="pc__b"><span class="pc__r">' + esc(r.name) + '</span><span class="pc__n">' + esc(p.n) + '</span>' +
      '<span class="pc__m"><span>' + n + (n === 1 ? ' size' : ' sizes') + '</span><span>' + esc(p.rows[0] && p.rows[0][0] || '') + '</span></span></span>' +
      '<button class="pc__add' + (Q.has(p.id) ? ' is-in' : '') + '" type="button" data-add="' + p.id + '" aria-label="Add ' + esc(p.n) + ' to quote list">' + (Q.has(p.id) ? '&#10003;' : '+') + '</button></a>';
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (b) {
      e.preventDefault(); e.stopPropagation();
      var p = P[b.getAttribute('data-add')]; if (!p) return;
      if (p.rows.length === 1) Q.add(p.id, p.rows[0][0], p.rows[0][1], 1); else Q.add(p.id, null, null, 1);
      Q.save(); b.classList.add('is-in'); b.innerHTML = '&#10003;';
      toast('Added ' + esc(p.n) + (p.rows.length > 1 ? ' (size to confirm)' : '') + ' <a href="#" data-quote-open>View list</a>');
      return;
    }
    var rm = e.target.closest('[data-rm]');
    if (rm) { Q.remove(rm.getAttribute('data-rm')); }
  });

  /* ---------- quote drawer ---------- */
  function drawer(open) {
    var q = $('.qd'); if (!q) return;
    q.classList.toggle('is-open', open); q.setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  d.addEventListener('click', function (e) {
    if (e.target.closest('[data-quote-open]')) { e.preventDefault(); drawer(true); }
    else if (e.target.closest('[data-quote-close]')) drawer(false);
  });

  /* ---------- search ---------- */
  var IDX = CAT.products.map(function (p) {
    return { p: p, t: (p.n + ' ' + (R[p.r] || {}).name + ' ' + p.rows.map(function (r) { return (r[0] || '') + ' ' + (r[1] || ''); }).join(' ')).toLowerCase() };
  });
  function find(q, limit) {
    q = q.trim().toLowerCase(); if (!q) return [];
    var words = q.split(/\s+/), out = [];
    IDX.forEach(function (x) {
      var ok = words.every(function (wd) { return x.t.indexOf(wd) > -1; });
      if (!ok) return;
      var s = 0, nm = x.p.n.toLowerCase();
      if (nm.indexOf(q) === 0) s += 6; else if (nm.indexOf(q) > -1) s += 4;
      x.p.rows.forEach(function (r) { if (r[0] && r[0].toLowerCase() === q) s += 10; });
      out.push({ p: x.p, s: s });
    });
    out.sort(function (a, b) { return b.s - a.s; });
    return limit ? out.slice(0, limit) : out;
  }
  function hi(text, q) {
    var t = esc(text); if (!q) return t;
    q.trim().split(/\s+/).forEach(function (wd) {
      if (wd.length < 2) return;
      t = t.replace(new RegExp('(' + wd.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
    });
    return t;
  }
  var S = $('.search'), sIn = S && $('input', S), sRes = S && $('.search__res', S), sOn = -1;
  function searchOpen() {
    if (!S) return; S.hidden = false; sIn.value = ''; sRes.innerHTML = ''; setTimeout(function () { sIn.focus(); }, 30);
    if (lenis) lenis.stop();
  }
  function searchClose() { if (!S) return; S.hidden = true; if (lenis) lenis.start(); }
  function searchRun() {
    var q = sIn.value, res = find(q, 8), all = find(q).length; sOn = -1;
    sRes.innerHTML = res.map(function (x) {
      var p = x.p, codes = p.rows.map(function (r) { return r[0]; }).filter(Boolean);
      var code = codes.filter(function (c) { return c.toLowerCase().indexOf(q.trim().toLowerCase()) > -1; })[0] || codes[0] || '';
      return '<li><a href="product.html?id=' + p.id + '"><img src="' + thumb(p) + '" alt=""><span><em>' + esc(R[p.r].name) + '</em><b>' + hi(p.n, q) + '</b><small>' + hi(code, q) + (p.rows.length > 1 ? ' · ' + p.rows.length + ' sizes' : '') + '</small></span><span aria-hidden="true">&rarr;</span></a></li>';
    }).join('') + (q.trim() ? (res.length ? '<li class="search__more"><a href="products.html?q=' + encodeURIComponent(q.trim()) + '">See all ' + all + ' results &rarr;</a></li>' : '<li class="search__more">Nothing found. <a href="contact.html">Ask us</a>: we may still have it.</li>') : '');
  }
  if (S) {
    sIn.addEventListener('input', searchRun);
    S.addEventListener('click', function (e) {
      if (e.target === S || e.target.closest('[data-search-close]')) searchClose();
      var h = e.target.closest('.search__hint button'); if (h) { sIn.value = h.textContent; searchRun(); sIn.focus(); }
    });
    sIn.addEventListener('keydown', function (e) {
      var links = $$('a', sRes);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); sOn = Math.max(0, Math.min(links.length - 1, sOn + (e.key === 'ArrowDown' ? 1 : -1)));
        links.forEach(function (a, i) { a.classList.toggle('is-on', i === sOn); }); if (links[sOn]) links[sOn].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault(); var a = links[sOn] || (sIn.value.trim() && { href: 'products.html?q=' + encodeURIComponent(sIn.value.trim()) });
        if (a) go(a.href);
      }
    });
  }
  d.addEventListener('click', function (e) { if (e.target.closest('[data-search]')) { e.preventDefault(); searchOpen(); } });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { searchClose(); drawer(false); menu(false); }
    if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && !/INPUT|TEXTAREA/.test(d.activeElement.tagName)) { e.preventDefault(); searchOpen(); }
  });

  /* ---------- phone menu ---------- */
  function menu(open) {
    if (open === undefined) open = !root.classList.contains('menu-open');
    root.classList.toggle('menu-open', open);
    var b = $('[data-menu]'); if (b) b.setAttribute('aria-expanded', open);
    var m = $('.menu'); if (m) m.setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  d.addEventListener('click', function (e) { if (e.target.closest('[data-menu]')) menu(); });

  /* ---------- page transitions ---------- */
  function go(href) {
    if (reduce || !gsap) { location.href = href; return; }
    root.classList.add('is-leaving');
    var tl = gsap.timeline({ onComplete: function () { location.href = href; } });
    tl.fromTo('.curtain__panel', { yPercent: 100 }, { yPercent: 0, duration: .55, ease: 'power3.inOut', stagger: .07 })
      .to('.curtain__panel--n img', { opacity: 1, duration: .2 }, '-=.15');
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'); if (!a || e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|https?:|javascript)/i.test(href)) {
      if (href && href.charAt(0) === '#' && href.length > 1) {
        var t = href === '#top' ? 0 : $(href); if (t !== null) { e.preventDefault(); if (lenis) lenis.scrollTo(t); else w.scrollTo({ top: t ? t.getBoundingClientRect().top + scrollY : 0, behavior: 'smooth' }); }
      }
      return;
    }
    if (/\.pdf$/i.test(href)) return;
    e.preventDefault(); menu(false); go(a.href);
  });
  w.addEventListener('pageshow', function (e) { if (e.persisted) { root.classList.remove('is-leaving'); if (gsap) gsap.set('.curtain__panel', { yPercent: 100 }); } });
  function enter() {
    if (!gsap || reduce || !root.classList.contains('is-entering')) { root.classList.remove('is-entering'); return Promise.resolve(); }
    return new Promise(function (res) {
      gsap.set('.curtain__panel', { yPercent: 0 });
      root.classList.remove('is-entering');
      gsap.timeline({ onComplete: res })
        .to('.curtain__panel--n img', { opacity: 0, duration: .2 })
        .to(['.curtain__panel--n', '.curtain__panel--b', '.curtain__panel--y'], { yPercent: -100, duration: .7, ease: 'power3.inOut', stagger: .07 }, '<.05')
        .set('.curtain__panel', { yPercent: 100 });
    });
  }

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (w.Lenis && fine && !reduce && w.BAM_SMOOTH !== false) {
    lenis = new w.Lenis({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true });
    if (ST) lenis.on('scroll', ST.update);
    if (gsap) { gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
    else { (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(); }
  }

  /* ---------- header ---------- */
  var hd = $('.hd'), lastY = 0, bar = $('.progress i');
  function onScroll() {
    var y = w.scrollY, max = d.documentElement.scrollHeight - innerHeight;
    if (hd) {
      hd.classList.toggle('is-solid', y > 30);
      var hide = y > lastY && y > 400 && !root.classList.contains('menu-open') && !hd.matches(':hover') && !hd.matches(':focus-within');
      if (Math.abs(y - lastY) > 6) { hd.classList.toggle('is-hidden', hide); lastY = y; }
    }
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
  }
  w.addEventListener('scroll', onScroll, { passive: true });
  var page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  var navMap = { index: 'home', '': 'home', product: 'products' };
  $$('[data-nav]').forEach(function (a) { if (a.getAttribute('data-nav') === (navMap[page] || page)) a.classList.add('is-on'); });

  // mega-menu peek image follows the hovered range
  $$('.mega__col a').forEach(function (a) {
    a.addEventListener('mouseenter', function () { var c = a.getAttribute('data-cover'), im = $('.mega__peek img'); if (c && im) im.src = c; });
  });

  /* ---------- cursor ---------- */
  if (fine && !reduce) {
    var cur = $('.cursor'), cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    root.classList.add('has-cursor');
    w.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() { cx += (tx - cx) * .22; cy += (ty - cy) * .22; cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); })();
    d.addEventListener('mouseover', function (e) {
      var l = e.target.closest('[data-cursor]'), a = e.target.closest('a,button,input,label,textarea');
      cur.classList.toggle('is-label', !!l); cur.classList.toggle('is-link', !l && !!a);
      if (l) $('span', cur).textContent = l.getAttribute('data-cursor');
    });
  }

  /* ---------- text effects ---------- */
  function split(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    var html = el.innerHTML.split(/<br\s*\/?>/i).map(function (line) {
      var tmp = d.createElement('div'); tmp.innerHTML = line;
      return tmp.textContent.trim().split(/\s+/).map(function (wd) { return '<span class="w"><span>' + esc(wd) + '</span></span>'; }).join(' ');
    }).join('<br>');
    el.innerHTML = html;
  }
  function words(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    el.innerHTML = el.textContent.trim().split(/\s+/).map(function (wd) { return '<span class="wd">' + esc(wd) + '</span>'; }).join(' ');
  }
  function fx() {
    if (!gsap || !ST || reduce) {
      $$('[data-count]').forEach(function (el) { el.textContent = fmt(+String(el.dataset.count).replace(/,/g, ''), el.hasAttribute('data-plain')); });
      $$('[data-words] .wd').forEach(function (s) { s.style.opacity = 1; });
      return;
    }
    $$('[data-split]').forEach(function (el) {
      split(el);
      gsap.from($$('.w>span', el), { yPercent: 110, rotate: 4, duration: 1.1, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    $$('[data-words]').forEach(function (el) {
      words(el);
      gsap.to($$('.wd', el), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    });
    $$('[data-count]').forEach(function (el) {
      var o = { v: 0 }, n = +String(el.dataset.count).replace(/,/g, ''), plain = el.hasAttribute('data-plain');
      if (plain) o.v = n - 60;
      gsap.to(o, { v: n, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: function () { el.textContent = fmt(Math.round(o.v), plain); } });
    });
    $$('[data-reveal]').forEach(function (el) {
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    // page hero titles
    var h = $$('.phero__h .line>span, .ab-hero .line>span');
    if (h.length) gsap.from(h, { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: .08, delay: .15 });
    var ld = $$('.phero__lede, .phero .crumbs, .ab-hero .eyebrow, .ab-hero .crumbs');
    if (ld.length) gsap.from(ld, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: .06, delay: .35 });
    var yr = $('.ab-hero__tower');
    if (yr) gsap.fromTo(yr, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 2, ease: 'expo.inOut', delay: .3 });
    // footer giant word slides with scroll
    var fw = $('.ft__word span');
    if (fw) gsap.fromTo(fw, { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.ft', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }
  function fmt(n, plain) { return plain ? String(n) : n.toLocaleString('en-US'); }

  /* ---------- drag-to-scroll rails ---------- */
  function dragRail(track) {
    if (!track || track.dataset.drag) return; track.dataset.drag = 1;
    var down = false, sx = 0, sl = 0, moved = 0, v = 0, lx = 0, raf;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = lx = e.clientX; sl = track.scrollLeft; cancelAnimationFrame(raf); });
    w.addEventListener('pointermove', function (e) {
      if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); v = e.clientX - lx; lx = e.clientX;
      track.scrollLeft = sl - dx; if (moved > 6) track.classList.add('is-drag');
    });
    w.addEventListener('pointerup', function () {
      if (!down) return; down = false; setTimeout(function () { track.classList.remove('is-drag'); }, 0);
      (function glide() { if (Math.abs(v) < .5) return; track.scrollLeft -= v; v *= .93; raf = requestAnimationFrame(glide); })();
    });
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  /* ---------- boot ---------- */
  function boot() {
    Q.paint(); onScroll();
    $$('.rail__track').forEach(dragRail);
    d.dispatchEvent(new CustomEvent('bam:ready'));
    fx();
    if (ST) setTimeout(function () { ST.refresh(); }, 300);
  }

  w.BAM = { CAT: CAT, R: R, P: P, Q: Q, $: $, $$: $$, esc: esc, thumb: thumb, pad: pad, card: card, toast: toast, find: find,
    waLink: waLink, mailLink: mailLink, drawer: drawer, go: go, dragRail: dragRail, split: split, words: words,
    get lenis() { return lenis; }, reduce: reduce, fine: fine, enter: enter };

  // the curtain covers the page while it loads when we arrived via a link
  if (d.readyState === 'complete') boot(); else d.addEventListener('DOMContentLoaded', boot);
  if (!d.body.classList.contains('page-home')) setTimeout(enter, 60);
  w.addEventListener('load', function () { if (ST) ST.refresh(); });
})();
