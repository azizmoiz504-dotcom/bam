/* Quote list page */
(function () {
  'use strict';
  var d = document, w = window;
  d.addEventListener('bam:ready', function () {
    var B = w.BAM, $ = B.$, $$ = B.$$, Q = B.Q;
    var ul = $('.ql__items'), empty = $('.ql__empty'), form = $('.ql__form');
    function paint() {
      empty.hidden = !!Q.items.length; $('.ql__head').hidden = !Q.items.length;
      ul.innerHTML = Q.items.map(function (x) {
        var p = B.P[x.id]; if (!p) return '';
        return '<li data-k="' + B.esc(x.k) + '"><a class="ql__item" href="product.html?id=' + p.id + '"><img src="' + B.thumb(p) + '" alt=""><b>' + B.esc(p.n) + '</b></a>' +
          '<span class="ql__sz"><code>' + B.esc(x.code || '') + '</code><span>' + B.esc(x.size || 'Size to confirm') + '</span></span>' +
          '<span class="qty ql__q"><button type="button" data-d="-1" aria-label="Less">&minus;</button><input type="number" min="1" value="' + x.qty + '" aria-label="Quantity"><button type="button" data-d="1" aria-label="More">+</button></span>' +
          '<button class="ql__rm" type="button" aria-label="Remove">&times;</button></li>';
      }).join('');
    }
    ul.addEventListener('click', function (e) {
      var li = e.target.closest('li'); if (!li) return; var k = li.getAttribute('data-k');
      var b = e.target.closest('.qty button');
      if (b) { var inp = $('input', b.parentNode); inp.value = Math.max(1, (+inp.value || 1) + +b.getAttribute('data-d')); Q.setQty(k, +inp.value); }
      if (e.target.closest('.ql__rm')) {
        if (w.gsap && !B.reduce) w.gsap.to(li, { x: 60, opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, duration: .45, ease: 'power3.in', onComplete: function () { Q.remove(k); } });
        else Q.remove(k);
      }
    });
    ul.addEventListener('change', function (e) { if (e.target.type === 'number') Q.setQty(e.target.closest('li').getAttribute('data-k'), +e.target.value); });
    d.addEventListener('quote:change', function () { if (!ul.contains(d.activeElement)) paint(); });
    paint();
    if (w.gsap && !B.reduce) w.gsap.from($$('li', ul), { y: 30, opacity: 0, duration: .8, ease: 'expo.out', stagger: .05, delay: .3 });

    // remember the customer's details in this browser
    var KEY = 'bam-quote-me';
    try { var me = JSON.parse(localStorage.getItem(KEY)) || {}; ['name', 'company', 'phone', 'area'].forEach(function (n) { if (me[n]) form.elements[n].value = me[n]; }); } catch (e) {}
    var via = 'wa';
    $$('[data-via]', form).forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!Q.items.length) { B.toast('Your quote list is empty. <a href="products.html">Browse products</a>'); return; }
      var bad = ['name', 'phone'].filter(function (n) { var el = form.elements[n], ok = el.value.trim().length > 1; el.classList.toggle('is-bad', !ok); return !ok; });
      if (bad.length) { form.elements[bad[0]].focus(); B.toast('Please add your name and phone number.'); return; }
      var f = {}; ['name', 'company', 'phone', 'area', 'notes'].forEach(function (n) { f[n] = form.elements[n].value.trim(); });
      try { localStorage.setItem(KEY, JSON.stringify({ name: f.name, company: f.company, phone: f.phone, area: f.area })); } catch (e2) {}
      var text = Q.text(['Name: ' + f.name, f.company && 'Company: ' + f.company, 'Phone: ' + f.phone, f.area && 'Site / area: ' + f.area, f.notes && 'Notes: ' + f.notes]);
      if (via === 'mail') location.href = B.mailLink('Quote request' + (f.company ? ' - ' + f.company : ''), text);
      else w.open(B.waLink(text), '_blank', 'noopener');
    });
    $('[data-print]').addEventListener('click', function () { w.print(); });
  });
})();
