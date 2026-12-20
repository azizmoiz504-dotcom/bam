/* About page: what we supply, grouped */
(function () {
  'use strict';
  var d = document, w = window;
  d.addEventListener('bam:ready', function () {
    var B = w.BAM, $ = B.$, CAT = B.CAT;
    var groups = ['Tools', 'Hardware', 'Site supplies', 'Safety'];
    $('.ab-groups').innerHTML = groups.map(function (g) {
      var rs = CAT.ranges.filter(function (r) { return r.group === g; });
      var n = rs.reduce(function (s, r) { return s + r.count; }, 0);
      return '<article class="abg"><b>' + n + '</b><h3>' + g + '</h3><ul>' + rs.map(function (r) { return '<li><a href="products.html?r=' + r.id + '">' + B.esc(r.name) + '</a></li>'; }).join('') + '</ul></article>';
    }).join('');
    if (w.gsap && !B.reduce) {
      w.gsap.from('.val', { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.vals', start: 'top 85%' } });
      w.gsap.from('.abg', { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.ab-groups', start: 'top 85%' } });
    }
  });
})();
