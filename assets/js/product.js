/* Product page: ?id=<range>-<n> */
(function () {
  'use strict';
  var d = document, w = window;
  d.addEventListener('bam:ready', function () {
    var B = w.BAM, $ = B.$, $$ = B.$$, CAT = B.CAT, R = B.R, gsap = w.gsap;
    var id = new URLSearchParams(location.search).get('id'), p = B.P[id];
    if (!p) { location.replace('products.html'); return; }
    var r = R[p.r];
    d.title = p.n + ' | Bait Al Maqdis';
    $('.pd__rlink').textContent = r.name; $('.pd__rlink').href = 'products.html?r=' + r.id;
    $('.pd__eyebrow').innerHTML = B.esc(r.name) + (r.secs[p.s] && r.secs.length > 1 ? ' &middot; ' + B.esc(r.secs[p.s]) : '');
    $('.pd__name').textContent = p.n;
    $('.pd__sub').textContent = p.rows.length > 1 ? p.rows.length + ' sizes. Tick the ones you need and set the quantity.' : 'Set the quantity and add it to your quote list.';
    $('.pd__rbtn').href = 'products.html?r=' + r.id;
    $('.pd__more-h').textContent = 'More ' + r.name;

    // images
    var imgs = [p.img].concat(p.spec || []).filter(Boolean), main = $('.pd__main'), lens = $('.pd__lens'), box = $('.pd__img');
    function show(src) { main.src = src || 'assets/img/icon-512.png'; main.alt = p.n; lens.style.backgroundImage = 'url("' + main.src + '")'; }
    show(imgs[0]);
    if (imgs.length > 1) {
      $('.pd__thumbs').innerHTML = imgs.map(function (s, i) { return '<button type="button"' + (i ? '' : ' class="is-on"') + ' data-src="' + s + '" aria-label="' + (i ? 'Size chart ' + i : 'Product photo') + '"><img src="' + s.replace('/img/p/', '/img/t/') + '" alt=""></button>'; }).join('');
      $('.pd__thumbs').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        $$('.pd__thumbs button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        if (gsap && !B.reduce) gsap.fromTo(main, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .5, ease: 'expo.out' });
        show(b.getAttribute('data-src'));
      });
    }
    if (B.fine) box.addEventListener('mousemove', function (e) {
      var b = box.getBoundingClientRect();
      lens.style.backgroundPosition = ((e.clientX - b.left) / b.width * 100) + '% ' + ((e.clientY - b.top) / b.height * 100) + '%';
    });

    // sizes table
    var rowsEl = $('.pd__rows');
    rowsEl.innerHTML = p.rows.map(function (row, i) {
      return '<label class="pd__row' + (p.rows.length === 1 ? ' is-on' : '') + '"><span><input type="checkbox" data-i="' + i + '"' + (p.rows.length === 1 ? ' checked' : '') + '></span>' +
        '<code>' + B.esc(row[0] || '-') + '</code><span class="sz">' + B.esc(row[1] || 'Standard') + '</span>' +
        '<span class="qty" onclick="event.preventDefault()"><button type="button" data-d="-1" aria-label="Less">&minus;</button><input type="number" min="1" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" data-d="1" aria-label="More">+</button></span></label>';
    }).join('');
    rowsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.qty button'); if (!b) return;
      var inp = $('input', b.parentNode); inp.value = Math.max(1, (+inp.value || 1) + +b.getAttribute('data-d'));
      var cb = $('input[type=checkbox]', b.closest('.pd__row')); if (!cb.checked) { cb.checked = true; sync(); }
    });
    rowsEl.addEventListener('focusin', function (e) { if (e.target.type === 'number') { var cb = $('input[type=checkbox]', e.target.closest('.pd__row')); if (!cb.checked) { cb.checked = true; sync(); } } });
    rowsEl.addEventListener('change', sync);
    var all = $('.pd__all');
    all.addEventListener('change', function () { $$('input[type=checkbox]', rowsEl).forEach(function (c) { c.checked = all.checked; }); sync(); });
    function sync() {
      var cbs = $$('input[type=checkbox]', rowsEl), n = 0;
      cbs.forEach(function (c) { c.closest('.pd__row').classList.toggle('is-on', c.checked); if (c.checked) n++; });
      all.checked = n === cbs.length; all.indeterminate = n > 0 && n < cbs.length;
      $('.pd__add').textContent = n > 1 ? 'Add ' + n + ' sizes to quote list' : (n === 1 ? 'Add to quote list' : 'Add (size to confirm)');
    }
    sync();
    $('.pd__add').addEventListener('click', function () {
      var picked = $$('.pd__row', rowsEl).filter(function (row) { return $('input[type=checkbox]', row).checked; });
      if (!picked.length) B.Q.add(p.id, null, null, 1);
      picked.forEach(function (row) {
        var i = +$('input[type=checkbox]', row).getAttribute('data-i'), q = Math.max(1, +$('input[type=number]', row).value || 1);
        B.Q.add(p.id, p.rows[i][0], p.rows[i][1], q);
      });
      B.Q.save();
      var btn = $('.pd__add'); btn.textContent = 'Added \u2713';
      setTimeout(sync, 1600);
      B.toast((picked.length || 1) + (picked.length > 1 ? ' sizes' : ' item') + ' added to your quote list <a href="#" data-quote-open>View list</a>');
    });
    $('.pd__wa').href = B.waLink('Hello Bait Al Maqdis, please send me a price for:\n' + p.n + (p.rows.length === 1 && p.rows[0][0] ? ' (Part no. ' + p.rows[0][0] + ')' : '') + '\n' + location.href);

    // related
    var same = CAT.products.filter(function (x) { return x.r === p.r && x.id !== p.id; });
    same.sort(function (a, b) { return Math.abs(a.s - p.s) - Math.abs(b.s - p.s); });
    $('.rail--related .rail__inner').innerHTML = same.slice(0, 14).map(function (x) { return B.card(x); }).join('');

    if (gsap && !B.reduce) {
      gsap.from('.pd__img', { clipPath: 'inset(12% 12% 12% 12% round 26px)', duration: 1.4, ease: 'expo.out', delay: .2 });
      gsap.from(main, { scale: 1.2, duration: 1.6, ease: 'expo.out', delay: .2 });
      gsap.from(['.pd .crumbs', '.pd__eyebrow', '.pd__name', '.pd__sub', '.pd__table', '.pd__actions', '.pd__note'], { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .06, delay: .3 });
      gsap.from($$('.pd__row', rowsEl).slice(0, 10), { x: 30, opacity: 0, duration: .8, ease: 'expo.out', stagger: .04, delay: .6 });
    }
  });
})();
