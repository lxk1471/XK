(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero audit card: step selector
  const steps = [...document.querySelectorAll('.audit-step')];
  const note = document.getElementById('audit-note');
  if (steps.length && note) {
    const select = (btn) => {
      steps.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      note.innerHTML = btn.dataset.note || '';
    };
    steps.forEach((btn) => btn.addEventListener('click', () => select(btn)));
    if (!reduced) {
      let i = 0, timer = null;
      const cycle = () => { i = (i + 1) % steps.length; select(steps[i]); };
      const start = () => { if (!timer) timer = setInterval(cycle, 3400); };
      const stop = () => { clearInterval(timer); timer = null; };
      const card = document.querySelector('.audit-card');
      card.addEventListener('pointerenter', stop);
      card.addEventListener('focusin', stop);
      card.addEventListener('pointerleave', start);
      document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
      start();
    }
  }

  // Scroll reveals
  const targets = document.querySelectorAll(
    '.section-heading,.project,.impact-grid article,.fairy-evidence,.service-card,.case-card,.game-card,.award-group,.timeline article,.process-flow,.proof-item'
  );
  targets.forEach((el, idx) => {
    el.setAttribute('data-reveal', '');
    el.style.transitionDelay = `${(idx % 3) * 70}ms`;
  });
  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in'));
  } else {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((el) => io.observe(el));
  }

  // Proof number count-up (once, subtle)
  const nums = document.querySelectorAll('[data-count]');
  const format = (v, dec) => dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
  const animate = (el) => {
    const end = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.querySelector('small') ? el.querySelector('small').outerHTML : '';
    if (reduced) { el.innerHTML = prefix + format(end, dec) + suffix; return; }
    const t0 = performance.now(), dur = 1100;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.innerHTML = prefix + format(end * eased, dec) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduced) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { animate(e.target); io2.unobserve(e.target); } });
    }, { threshold: 0.4 });
    nums.forEach((el) => io2.observe(el));
  } else {
    nums.forEach(animate);
  }
})();
