(() => {
  'use strict';
  // Respect Do Not Track: load nothing, send nothing.
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

  var ENDPOINT = 'https://lxk1471.goatcounter.com/count';
  var script = document.createElement('script');
  script.async = true;
  script.src = '//gc.zgo.at/count.js';
  script.setAttribute('data-goatcounter', ENDPOINT);
  document.head.appendChild(script);

  var queue = [];
  function send(name) {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({ path: name, event: true });
    } else {
      queue.push(name);
    }
  }
  var flushTimer = setInterval(function () {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      queue.splice(0).forEach(function (name) {
        window.goatcounter.count({ path: name, event: true });
      });
      clearInterval(flushTimer);
    }
  }, 500);
  setTimeout(function () { clearInterval(flushTimer); queue.length = 0; }, 15000);

  // Dwell-time buckets: visible time only, no identifiers stored.
  var thresholds = [30, 60, 180];
  var visibleSeconds = 0;
  setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    visibleSeconds += 1;
    thresholds = thresholds.filter(function (t) {
      if (visibleSeconds >= t) { send('dwell-' + t + 's'); return false; }
      return true;
    });
  }, 1000);

  // CTA clicks (aggregate events only).
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('mailto:eris-zoe@muse.ai') === 0 || href === '#service') {
      send('cta-service');
    } else if (href.indexOf('mailto:') === 0 || href === '#contact') {
      send('cta-contact');
    }
  });
})();
