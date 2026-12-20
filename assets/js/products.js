/* Products page: range chips, search, section filter, batched grid. URL: ?r=range&q=text&s=section */
(function () {
  'use strict';
  var d = document, w = window;
  d.addEventListener('bam:ready', function () {
    var B = w.BAM, $ = B.$, $$ = B.$$, CAT = B.CAT, R = B.R, gsap = w.gsap;
    var qs = new URLSearchParams(location.search);
    var st = { r: R[qs.get('r')] ? qs.get('r') : '', q: qs.get('q') || '', s: qs.has('s') ? +qs.get('s') : -1 };
    var grid = $('.pgrid'), chips = $('.chips'), input = $('.tools__search input'), count = $('.tools__count'), more = $('.pgrid__more'), none = $('.pgrid__none');
    var title = $('.phero__title'), lede = $('.phero__lede'), secs = $('.phero__secs'), bg = $('.phero__bg'), crumb = $('.crumbs__r');
    var painted = false, baseLede = lede.textContent, list = [], shown = 0, BATCH = 36;

    chips.innerHTML = '<button class="chip" type="button" data-r="">All <em>' + CAT.products.length + '</em></button>' +
      CAT.ranges.map(function (r) { return '<button class="chip" type="button" data-r="' + r.id + '">' + B.esc(r.name) + ' <em>' + r.count + '</em></button>'; }).join('');
    input.value = st.q;

    function url() {
      var p = new URLSearchParams();
      if (st.r) p.set('r', st.r); if (st.q) p.set('q', st.q); if (st.r && st.s > -1) p.set('s', st.s);
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    }
    function head() {
      var r = R[st.r];
      $$('.chip', chips).forEach(function (c) { var on = c.getAttribute('data-r') === st.r; c.classList.toggle('is-on', on); if (on) c.scrollIntoView({ inline: 'center', block: 'nearest' }); });
      title.textContent = r ? r.name : (st.q ? 'Search: ' + st.q : 'All products');
      lede.textContent = r ? (r.lede || baseLede) + ' ' + r.count + ' products, ' + r.sizes + ' sizes.' : baseLede;
      crumb.innerHTML = r ? '<span>/</span><span>' + B.esc(r.name) + '</span>' : '';
      d.title = (r ? r.name : 'All products') + ' | Bait Al Maqdis';
      if (r && r.secs.length > 1) {
        secs.hidden = false;
        secs.innerHTML = '<button type="button" data-s="-1"' + (st.s < 0 ? ' class="is-on"' : '') + '>All sections</button>' +
          r.secs.map(function (s, i) { return '<button type="button" data-s="' + i + '"' + (st.s === i ? ' class="is-on"' : '') + '>' + B.esc(s) + '</button>'; }).join('');
      } else { secs.hidden = true; secs.innerHTML = ''; }
    }
    function filter() {
      var base = st.q ? B.find(st.q).map(function (x) { return x.p; }) : CAT.products.slice();
      if (st.r) base = base.filter(function (p) { return p.r === st.r; });
      if (st.r && st.s > -1) base = base.filter(function (p) { return p.s === st.s; });
      return base;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -40px 0px' });
    function addBatch() {
      var frag = d.createElement('div'), lastR = shown ? list[shown - 1].r : null, lastS = shown ? list[shown - 1].s : null, html = '';
      list.slice(shown, shown + BATCH).forEach(function (p) {
        // group headers when browsing everything (no search)
        if (!st.q && !st.r && p.r !== lastR) { html += '<div class="rhead"><h2>' + B.esc(R[p.r].name) + '</h2><span>' + R[p.r].count + ' products</span></div>'; }
        else if (!st.q && st.r && st.s < 0 && R[st.r].secs.length > 1 && p.s !== lastS) { html += '<div class="rhead"><h2>' + B.esc(R[p.r].secs[p.s]) + '</h2></div>'; }
        lastR = p.r; lastS = p.s; html += B.card(p);
      });
      frag.innerHTML = html;
      var kids = Array.prototype.slice.call(frag.children), k = 0;
      kids.forEach(function (el) { grid.appendChild(el); if (el.classList.contains('pc')) { el.style.transitionDelay = (k++ % 6) * 0.05 + 's'; io.observe(el); } });
      shown = Math.min(list.length, shown + BATCH);
      if (w.ScrollTrigger) w.ScrollTrigger.refresh();
    }
    function paint(scroll) {
      list = filter(); shown = 0; grid.innerHTML = ''; head(); url();
      count.textContent = list.length + (list.length === 1 ? ' product' : ' products');
      none.hidden = !!list.length;
      if (list.length) addBatch();
      painted = true;
      if (scroll) { var t = $('.tools').getBoundingClientRect().top + scrollY - 70; if (scrollY > t) { if (B.lenis) B.lenis.scrollTo(t, { immediate: true }); else w.scrollTo(0, t); } }
      if (gsap && !B.reduce && painted) gsap.fromTo(title, { yPercent: 100 }, { yPercent: 0, duration: .9, ease: 'expo.out' });
    }
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && shown < list.length) addBatch(); }, { rootMargin: '900px 0px' }).observe(more);

    chips.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (!c) return; st.r = c.getAttribute('data-r'); st.s = -1; paint(true); });
    secs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.s = +b.getAttribute('data-s'); paint(true); });
    var tq;
    input.addEventListener('input', function () { clearTimeout(tq); tq = setTimeout(function () { st.q = input.value.trim(); paint(false); }, 160); });
    paint(false);
  });
})();
