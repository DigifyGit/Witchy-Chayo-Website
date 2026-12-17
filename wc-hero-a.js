/* Hero A (V4): load-in sequence + light interaction.
   Order: night sky settles -> portrait is unveiled from the bottom edge -> warm halo blooms ->
   title letters spring out of their masks while the letter-spacing closes in -> label, buttons, scroll cue.
   After that: scroll drifts title and portrait apart, mouse (desktop only) nudges them. Reduced motion: nothing moves. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer:fine)').matches && window.innerWidth >= 1024;
  var q = function (s) { return document.querySelector(s); };

  function split() {
    var name = q('.artist-hero-v2 .wc-name');
    if (!name || name.getAttribute('data-wc-split')) return [];
    name.setAttribute('data-wc-split', '1');
    name.setAttribute('aria-label', 'Witchy Chayo');
    var chars = [];
    Array.prototype.forEach.call(name.children, function (d) {
      var t = d.textContent; d.textContent = '';
      d.setAttribute('aria-hidden', 'true'); d.classList.add('wc-line');
      t.split('').forEach(function (c) {
        var s = document.createElement('span'); s.className = 'wc-ch'; s.textContent = c; d.appendChild(s); chars.push(s);
      });
    });
    return chars;
  }

  function init() {
    var chars = split();
    if (!chars.length) { root.classList.add('wc-split'); return; }
    var warm = q('.wc-warm'), blobs = warm ? warm.querySelectorAll('i') : [];
    var box = q('.wc-portrait-wrap > div'), pic = q('[data-main-image]'), stage = q('.wc-stage');
    var name = q('.artist-hero-v2 .wc-name'), lines = name.children;
    var eyebrow = q('.hero-eyebrow'), cta = document.querySelectorAll('.wc-cta .btn, .wc-cta .wc-ghost'), hint = q('.wc-hint--hero');
    var ready = false, scroller = q('.wrapper');

    if (reduce || !window.gsap) {
      root.classList.add('wc-split');
      if (warm) { warm.style.opacity = 1; warm.style.transform = 'none'; }
      return;
    }

    function onScroll() {
      if (!ready) return;
      var y = (scroller && scroller.scrollTop) || window.scrollY || 0;
      var p = Math.max(0, Math.min(1, y / window.innerHeight));
      gsap.set(name, { y: -p * 56 });
      if (pic) gsap.set(pic, { y: p * 48, scale: 1 + p * 0.05 });
      if (warm) gsap.set(warm, { opacity: 1 - p * 0.85 });
    }

    /* starting states */
    gsap.set(chars, { yPercent: 120, skewY: 10, rotate: 6, opacity: 0, filter: 'blur(16px)' });
    gsap.set(lines, { letterSpacing: '.22em' });
    if (pic) gsap.set(pic, { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 7, scale: 1.1, filter: 'blur(12px)', transformOrigin: '50% 100%' });
    if (stage) gsap.set(stage, { opacity: 0, scale: 1.12 });
    root.classList.add('wc-split');

    var tl = gsap.timeline({ delay: 0.25, onComplete: function () { ready = true; onScroll(); } });
    if (stage) tl.to(stage, { opacity: 1, scale: 1, duration: 2.2, ease: 'power2.out', clearProps: 'opacity,scale' }, 0);
    if (pic) tl.to(pic, { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, scale: 1, filter: 'blur(0px)', duration: 2, ease: 'expo.out',
                          clearProps: 'clipPath,filter,transform' }, 0.25);
    if (warm) tl.to(warm, { opacity: 1, scale: 1, duration: 2.8, ease: 'power2.out' }, 0.7);
    tl.to(chars, { yPercent: 0, skewY: 0, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 1.5, ease: 'expo.out',
                   stagger: { each: 0.06, from: 'start' }, clearProps: 'filter,transform' }, 0.7);
    tl.to(lines, { letterSpacing: '.015em', duration: 2.4, ease: 'power3.out', stagger: 0.12, clearProps: 'letterSpacing' }, 0.6);
    var lineWrap = q('.hero-line-wrap');
    if (lineWrap) { gsap.set(lineWrap, { opacity: 0, y: 18 }); tl.to(lineWrap, { opacity: 1, y: 0, duration: 1.3, ease: 'power3.out', clearProps: 'opacity,transform' }, 1.4); }
    if (eyebrow) tl.from(eyebrow, { letterSpacing: '.9em', opacity: 0, duration: 1.6, ease: 'power3.out', clearProps: 'letterSpacing,opacity' }, 1.5);
    if (cta.length) tl.from(cta, { y: 30, opacity: 0, scale: 0.92, duration: 1, ease: 'back.out(1.6)', stagger: 0.14, clearProps: 'transform,opacity' }, 2.0);
    if (hint) tl.from(hint, { opacity: 0, duration: 1.2, ease: 'power2.out', clearProps: 'opacity' }, 2.6);

    /* the halo keeps breathing once it has bloomed */
    if (warm) {
      tl.add(function () {
        gsap.to(warm, { scale: 1.07, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        blobs.forEach(function (b, i) {
          gsap.to(b, { x: (i ? -1 : 1) * 26, y: (i === 2 ? -22 : 18), opacity: i ? 0.7 : 1, duration: 7 + i * 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        });
      }, 2.4);
    }

    /* after the intro: scroll drifts title up and portrait down a little, halo fades out */
    window.addEventListener('scroll', onScroll, { passive: true });
    if (scroller) scroller.addEventListener('scroll', onScroll, { passive: true });

    /* mouse (desktop only): portrait and title slide against each other */
    if (fine && box) {
      var hero = q('#home');
      var bx = gsap.quickTo(box, 'x', { duration: 1.2, ease: 'power3' }), by = gsap.quickTo(box, 'y', { duration: 1.2, ease: 'power3' });
      var nx = gsap.quickTo(name, 'x', { duration: 1.5, ease: 'power3' });
      hero.addEventListener('mousemove', function (e) {
        if (!ready) return;
        var r = hero.getBoundingClientRect();
        var kx = (e.clientX - r.left) / r.width - 0.5, ky = (e.clientY - r.top) / r.height - 0.5;
        bx(-kx * 22); by(-ky * 12); nx(kx * 16);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
