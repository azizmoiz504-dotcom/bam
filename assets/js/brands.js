/* Brands page: product counts + fanned product stacks */
(function () {
  'use strict';
  var d = document, w = window;
  d.addEventListener('bam:ready', function () {
    var B = w.BAM, $$ = B.$$, CAT = B.CAT, R = B.R;
    $$('[data-bn]').forEach(function (el) { var r = R[el.getAttribute('data-bn')]; if (r) el.textContent = r.count + ' products · ' + r.sizes + ' sizes · ' + r.secs.length + ' sections'; });
    $$('[data-stack]').forEach(function (el) {
      var ps = CAT.products.filter(function (p) { return p.r === el.getAttribute('data-stack') && p.img; });
      el.innerHTML = [0.15, 0.5, 0.8].map(function (f) { var p = ps[Math.floor(f * ps.length)]; return '<a href="product.html?id=' + p.id + '" data-cursor="View"><img src="' + p.img + '" alt="' + B.esc(p.n) + '" loading="lazy"></a>'; }).join('');
    });
    if (w.gsap && !B.reduce) {
      $$('.bl__row').forEach(function (row) {
        w.gsap.from(row, { y: 100, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 88%' } });
        w.gsap.from(row.querySelectorAll('.bl__stack a'), { y: 120, rotate: 0, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: row, start: 'top 75%' } });
      });
    }
  });
})();
