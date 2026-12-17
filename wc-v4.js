/* wc-v4: round 5 effects (GSAP + ScrollTrigger, bundled locally) */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { console.warn('[wc-fx]', e); } }

  function boot() {
    var sc = document.getElementById('top');
    if (!window.gsap || !window.ScrollTrigger || !sc) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.defaults({ scroller: sc });

    safe(function () { headerState(sc); });
    safe(function () { progress(sc); });
    if (reduce) return;
    safe(heroParallax);
    safe(statementWords);
    safe(reveals);
    safe(mediaParallax);
    if (fine) { safe(heroPointer); safe(magnetic); }

    window.addEventListener('load', function () { setTimeout(function () { ScrollTrigger.refresh(); }, 700); });
    setTimeout(function () { ScrollTrigger.refresh(); }, 2200);
  }

  function headerState(sc) {
    var h = $('header'); if (!h) return;
    var on = function () { h.classList.toggle('wc-solid', sc.scrollTop > 80); };
    sc.addEventListener('scroll', on, { passive: true }); on();
  }

  function progress(sc) {
    var bar = document.createElement('div'); bar.className = 'wc-progress'; document.body.appendChild(bar);
    var on = function () {
      var max = sc.scrollHeight - sc.clientHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, sc.scrollTop / max) : 0) + ')';
    };
    sc.addEventListener('scroll', on, { passive: true }); on();
  }

  /* scroll parallax: only touches wrappers the template does not animate */
  function heroParallax() {
    var hero = $('#home'); if (!hero) return;
    var tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=75%', scrub: 0.7 } });
    var stars = $('.wc-stars'), glow = $('.wc-glow'), ms = $$('.wc-m'), dust = $('.wc-dust');
    var wrap = $('.wc-portrait-wrap'), name = $('.wc-name'), line = $('.hero-line-wrap'), cta = $('.wc-cta'), next = $('.wc-next');
    if (stars) tl.to(stars, { y: 90, ease: 'none' }, 0);
    if (glow) tl.to(glow, { y: 40, scale: 1.45, opacity: 0.5, ease: 'none' }, 0);
    ms.forEach(function (m, i) { tl.to(m, { y: 50 - i * 22, ease: 'none' }, 0); });
    if (dust) tl.to(dust, { y: -40, ease: 'none' }, 0);
    if (wrap) tl.to(wrap, { y: -50, scale: 1.05, ease: 'none' }, 0);
    if (name) tl.to(name, { yPercent: -35, opacity: 0.15, ease: 'none' }, 0);
    if (line) tl.to(line, { y: -30, opacity: 0, ease: 'none' }, 0);
    if (cta) tl.to(cta, { y: -20, opacity: 0, ease: 'none' }, 0);
    if (next) tl.to(next, { y: -30, opacity: 0, ease: 'none' }, 0);
  }

  /* mouse depth in the hero */
  function heroPointer() {
    var hero = $('#home'), stage = $('.wc-stage'); if (!hero || !stage) return;
    var spot = document.createElement('div'); spot.className = 'wc-spot'; stage.appendChild(spot);
    var sx = gsap.quickTo(spot, 'x', { duration: 0.9, ease: 'power3' }), sy = gsap.quickTo(spot, 'y', { duration: 0.9, ease: 'power3' });
    var layers = [
      { el: $('.wc-glow'), k: 34 }, { el: $('.wc-stars'), k: 14 }, { el: $('.wc-portrait-wrap'), k: -16 }
    ].filter(function (l) { return l.el; }).map(function (l) {
      return { qx: gsap.quickTo(l.el, 'x', { duration: 1.1, ease: 'power3' }), k: l.k };
    });
    hero.addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect();
      sx(e.clientX - r.left); sy(e.clientY - r.top); spot.style.opacity = 1;
      var nx = e.clientX / window.innerWidth - 0.5;
      layers.forEach(function (l) { l.qx(nx * l.k); });
    });
    hero.addEventListener('mouseleave', function () { spot.style.opacity = 0; layers.forEach(function (l) { l.qx(0); }); });
  }

  function statementWords() {
    var el = $('[data-wc-words]'); if (!el) return;
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = ''; el.classList.add('js-words');
    words.forEach(function (w) {
      var s = document.createElement('span'); s.className = 'wc-w'; s.textContent = w;
      el.appendChild(s); el.appendChild(document.createTextNode(' '));
    });
    gsap.to($$('.wc-w', el), { opacity: 1, stagger: 0.12, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true } });
    var aur = $$('.wc-aurora i');
    if (aur.length) gsap.to(aur, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  function marquee() {
    var track = $('.wc-marquee-track'); if (!track || !track.animate) return;
    var anim = track.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration: 44000, iterations: Infinity, easing: 'linear' });
    ScrollTrigger.create({
      trigger: '.wc-marquee', start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) {
        var v = Math.min(Math.abs(self.getVelocity()) / 260, 9);
        anim.playbackRate = 1 + v;
        gsap.to(anim, { playbackRate: 1, duration: 1.3, ease: 'power2.out', overwrite: true });
      }
    });
    gsap.fromTo('.wc-marquee', { rotation: -3 }, { rotation: -1.4, ease: 'none',
      scrollTrigger: { trigger: '.wc-marquee', start: 'top bottom', end: 'top 40%', scrub: true } });
  }

  function reveals() {
    var groups = [
      ['.wc-listen-head > *', 0.1], ['.wc-player', 0], ['.wc-ways-head > *', 0.12], ['.wc-pan', 0.09],
      ['.wc-filters', 0], ['.wc-ev', 0.1], ['.wc-stats > *', 0.12], ['.wc-form-wrap, #booking form', 0]
    ];
    groups.forEach(function (g) {
      var els = $$(g[0]); if (!els.length) return;
      gsap.from(els, { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: g[1], clearProps: 'transform,opacity',
        scrollTrigger: { trigger: els[0], start: 'top 88%', once: true } });
    });
  }

  function mediaParallax() {
    $$('.media-grid-v2 figure').forEach(function (f) {
      var im = $('img', f); if (!im) return;
      gsap.fromTo(im, { yPercent: -7, scale: 1.14 }, { yPercent: 7, scale: 1.14, ease: 'none',
        scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  function magnetic() {
    $$('.wc-cta a, header .btn, .wc-pan-body .btn').forEach(function (b) {
      var qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.22); qy((e.clientY - (r.top + r.height / 2)) * 0.3);
      });
      b.addEventListener('mouseleave', function () { qx(0); qy(0); });
    });
  }

  /* fog under the portrait on small screens: match the stage gradient at that height */
  function fogSync() {
    var wrap = $('.wc-portrait-wrap'), stage = $('.wc-stage'); if (!wrap || !stage) return;
    if (window.innerWidth >= 1024) { wrap.style.removeProperty('--wc-fog-rgb'); return; }
    var y = wrap.getBoundingClientRect().bottom - stage.getBoundingClientRect().top;
    var t = Math.max(0, Math.min(100, y / stage.offsetHeight * 100));
    var stops = [[0, 5, 3, 15], [40, 15, 8, 54], [74, 43, 21, 96], [100, 74, 36, 104]];
    var c = stops[3];
    for (var i = 0; i < stops.length - 1; i++) {
      var a = stops[i], b = stops[i + 1];
      if (t >= a[0] && t <= b[0]) { var k = (t - a[0]) / (b[0] - a[0]); c = [0, Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k), Math.round(a[3] + (b[3] - a[3]) * k)]; break; }
    }
    /* the stage also darkens over its last 30%: mix that in so the fog edge disappears */
    var f = (t - 70) / 30, fa = 0;
    if (f > 0) { fa = f < 0.45 ? 0.5 * (f / 0.45) : (f < 0.8 ? 0.5 + 0.4 * ((f - 0.45) / 0.35) : 0.9 + 0.1 * ((f - 0.8) / 0.2)); }
    var dark = [10, 5, 33];
    var r = Math.round(c[1] * (1 - fa) + dark[0] * fa), g = Math.round(c[2] * (1 - fa) + dark[1] * fa), bl = Math.round(c[3] * (1 - fa) + dark[2] * fa);
    wrap.style.setProperty('--wc-fog-rgb', r + ',' + g + ',' + bl);
  }
  window.addEventListener('resize', fogSync);
  window.addEventListener('load', function () { fogSync(); setTimeout(fogSync, 800); setTimeout(fogSync, 2500); });
  if (document.readyState !== 'loading') fogSync(); else document.addEventListener('DOMContentLoaded', fogSync);

  /* GSAP is injected only after the template bundle has started, because the bundle breaks if a global gsap exists first */
  function loadScript(src, cb) {
    var s = document.createElement('script'); s.src = src; s.onload = cb; s.onerror = function () { console.warn('[wc-fx] failed to load', src); };
    document.head.appendChild(s);
  }
  function start() {
    loadScript('assets/js/vendor/gsap.min.js', function () {
      loadScript('assets/js/vendor/ScrollTrigger.min.js', boot);
    });
  }
  if (document.readyState === 'complete') setTimeout(start, 400);
  else window.addEventListener('load', function () { setTimeout(start, 400); });
})();
