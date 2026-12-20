/* Contact page: form opens WhatsApp or email; open-now badge (Dubai/Ajman time). */
(function () {
  'use strict';
  var d = document, w = window;
  d.addEventListener('bam:ready', function () {
    var B = w.BAM, $ = B.$, $$ = B.$$, form = $('.form');
    var via = 'wa';
    $$('[data-via]', form).forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = ['name', 'phone', 'subject', 'message'].filter(function (n) { var el = form.elements[n], ok = el.value.trim().length > 1; el.classList.toggle('is-bad', !ok); return !ok; });
      if (bad.length) { form.elements[bad[0]].focus(); B.toast('Please fill in the fields marked *'); return; }
      var f = {}; ['name', 'company', 'phone', 'email', 'subject', 'message'].forEach(function (n) { f[n] = form.elements[n].value.trim(); });
      var text = [f.subject, '', f.message, '', 'Name: ' + f.name, f.company && 'Company: ' + f.company, 'Phone: ' + f.phone, f.email && 'Email: ' + f.email].filter(function (x) { return x !== undefined && x !== ''; }).join('\n');
      if (via === 'mail') location.href = B.mailLink(f.subject, text);
      else w.open(B.waLink(text), '_blank', 'noopener');
    });
    // open now? Mon-Fri 9-17 UAE time (UTC+4)
    var el = $('[data-open]');
    if (el) {
      var now = new Date(Date.now() + (new Date().getTimezoneOffset() + 240) * 60000), day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
      var open = day >= 1 && day <= 5 && h >= 9 && h < 17;
      el.textContent = open ? 'Open now' : 'Closed now';
      el.style.setProperty('--c', open ? '#3ad07a' : '#ffc21a');
    }
    if (w.gsap && !B.reduce) w.gsap.from('.ct__card', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .07, delay: .4 });
  });
})();
