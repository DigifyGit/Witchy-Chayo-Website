/* wc-v5: round 7. no GSAP needed, so these keep working even if the animation library is slow or blocked */
(function () {
  'use strict';
  function $(s, r) { return (r || document).querySelector(s); }
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    var sc = document.getElementById('top') || document.scrollingElement;
    var hdr = $('header');

    /* navigation: slides away while scrolling, slides back once scrolling stops */
    if (hdr && sc) {
      var last = sc.scrollTop, idle = null;
      sc.addEventListener('scroll', function () {
        var y = sc.scrollTop;
        if (y < 60) { hdr.classList.remove('wc-away'); last = y; return; }
        if (Math.abs(y - last) > 3) hdr.classList.add('wc-away');
        last = y;
        clearTimeout(idle);
        idle = setTimeout(function () { hdr.classList.remove('wc-away'); }, 320);
      }, { passive: true });
    }

    /* hero hint fades as you leave the hero */
    var hint = $('.wc-hint--hero');
    if (hint && sc) {
      var fade = function () { hint.style.opacity = Math.max(0, 1 - sc.scrollTop / 220); hint.style.pointerEvents = sc.scrollTop > 160 ? 'none' : ''; };
      sc.addEventListener('scroll', fade, { passive: true }); fade();
    }

    /* marquee: always drifting (also for visitors with reduced motion, at a gentler pace), pushed along by scrolling */
    var track = $('.wc-marquee-track');
    if (track) {
      var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      var base = reduce ? 0.35 : 0.75, x = 0, boost = 0, half = 0, lastY = sc ? sc.scrollTop : 0, hovering = false;
      var measure = function () { half = track.scrollWidth / 2; };
      measure(); window.addEventListener('resize', measure); window.addEventListener('load', measure);
      if (sc) sc.addEventListener('scroll', function () {
        var y = sc.scrollTop, d = y - lastY; lastY = y;
        boost += d * 0.16; boost = Math.max(-26, Math.min(26, boost));
      }, { passive: true });
      var mq = track.parentNode;
      mq.addEventListener('mouseenter', function () { hovering = true; });
      mq.addEventListener('mouseleave', function () { hovering = false; });
      (function loop() {
        if (half > 0) {
          x -= (hovering ? base * 0.25 : base) + boost;
          boost *= 0.93;
          if (x <= -half) x += half;
          if (x > 0) x -= half;
          track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
        } else { measure(); }
        requestAnimationFrame(loop);
      })();
    }
  });
})();

/* ---------- round 8: extra GSAP effects (wait for the library, skip for reduced motion) ---------- */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var tries = 0;
  var t = setInterval(function () {
    if (++tries > 80) return clearInterval(t);
    if (!window.gsap || !window.ScrollTrigger || !document.querySelector('.wc-player')) return;
    clearInterval(t); try { go(); } catch (e) { console.warn('[wc-fx8]', e); }
  }, 250);
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function go() {
    var sc = document.getElementById('top');
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.defaults({ scroller: sc });
    /* section headings rise out of a mask */
    $$('main h2.h1, main h2.h2, .wc-listen-head h3').forEach(function (h) {
      gsap.from(h, { yPercent: 55, opacity: 0, duration: 1.2, ease: 'power4.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: h, start: 'top 90%', once: true } });
    });
    /* track list slides in one by one */
    var trks = $$('.wc-tracks li');
    if (trks.length) gsap.from(trks, { x: -50, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.wc-tracks', start: 'top 85%', once: true } });
    /* cover turns slowly as you scroll past, waveform breathes */
    gsap.to('.wc-cover', { rotation: 18, ease: 'none', scrollTrigger: { trigger: '.wc-player', start: 'top bottom', end: 'bottom top', scrub: true } });
    var bars = $$('.wc-wave i');
    if (bars.length) gsap.fromTo(bars, { scaleY: 0.35 }, { scaleY: 1, ease: 'none', stagger: { each: 0.02, from: 'center' },
      scrollTrigger: { trigger: '.wc-player', start: 'top 90%', end: 'center 45%', scrub: 0.6 } });
    /* the "everywhere" sentence lights up word by word */
    var ev = document.querySelector('.wc-everywhere');
    if (ev) {
      var words = ev.textContent.trim().split(/\s+/); ev.textContent = '';
      words.forEach(function (w) { var s = document.createElement('span'); s.className = 'wc-w'; s.textContent = w; s.style.opacity = 0.18; ev.appendChild(s); ev.appendChild(document.createTextNode(' ')); });
      gsap.to(ev.querySelectorAll('.wc-w'), { opacity: 1, stagger: 0.18, ease: 'none',
        scrollTrigger: { trigger: ev, start: 'top 85%', end: 'bottom 55%', scrub: true } });
    }
    /* ways panels: photo drifts inside its frame */
    $$('.wc-pan img').forEach(function (im) {
      gsap.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    /* contact links */
    var soc = $$('.wc-soc');
    if (soc.length) gsap.from(soc, { y: 24, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.wc-socials', start: 'top 92%', once: true } });
    setTimeout(function () { ScrollTrigger.refresh(); }, 500);
  }
})();

/* ---------- round 9: footer, counters, back to top ---------- */
(function () {
  'use strict';
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var sc = document.getElementById('top');
    var btn = document.querySelector('.wc-top');
    if (btn && sc) btn.addEventListener('click', function () { sc.scrollTo({ top: 0, behavior: 'smooth' }); });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var tries = 0, t = setInterval(function () {
      if (++tries > 80) return clearInterval(t);
      if (!window.gsap || !window.ScrollTrigger) return;
      clearInterval(t); try { go(); } catch (e) { console.warn('[wc-fx9]', e); }
    }, 250);
    function go() {
      gsap.registerPlugin(ScrollTrigger); ScrollTrigger.defaults({ scroller: sc });
      /* footer wordmark: letters rise one by one */
      var m = document.querySelector('.wc-foot-mark');
      if (m) {
        var txt = m.textContent; m.textContent = '';
        txt.split('').forEach(function (ch) { var s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = ch === ' ' ? '\u00a0' : ch; m.appendChild(s); });
        gsap.from(m.children, { yPercent: 110, opacity: 0, duration: 1.1, ease: 'power4.out', stagger: 0.045,
          scrollTrigger: { trigger: m, start: 'top 95%', once: true } });
      }
      gsap.from('.wc-foot-nav a, .wc-top', { y: 20, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.wc-foot-row', start: 'top 95%', once: true } });
      gsap.from('.wc-lede, .wc-chips--c label', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.wc-lede', start: 'top 92%', once: true } });
      /* about numbers count up */
      Array.prototype.slice.call(document.querySelectorAll('#about *')).forEach(function (el) {
        if (el.children.length || !/^\d+\+?$/.test(el.textContent.trim())) return;
        var raw = el.textContent.trim(), plus = raw.slice(-1) === '+', end = parseInt(raw, 10), o = { v: 0 };
        el.textContent = '0' + (plus ? '+' : '');
        gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v) + (plus ? '+' : ''); },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
      });
      /* booking panel: border draws in */
      var bk = document.querySelector('.wc-book');
      if (bk) gsap.from(bk, { y: 50, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: bk, start: 'top 90%', once: true } });
      ScrollTrigger.refresh();
    }
  });
})();

/* ---------- round 11 (V4 only): footer photo strip, now-playing bar ---------- */
(function () {
  'use strict';
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var sc = document.getElementById('top'); if (!sc) return;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* footer strip slides sideways as you scroll, looping seamlessly */
    var strip = document.querySelector('.wc-strip'), track = document.querySelector('.wc-strip-track');
    if (strip && track && !reduce) {
      var period = 0;
      var measure = function () { var gap = parseFloat(getComputedStyle(track).columnGap) || 0; period = (track.scrollWidth + gap) / 2; };
      var upd = function () {
        var r = strip.getBoundingClientRect();
        if (r.bottom < -50 || r.top > window.innerHeight + 50 || !period) return;
        track.style.transform = 'translate3d(' + (-((sc.scrollTop * 0.35) % period)).toFixed(1) + 'px,0,0)';
      };
      measure(); window.addEventListener('resize', function () { measure(); upd(); }); window.addEventListener('load', function () { measure(); upd(); });
      sc.addEventListener('scroll', upd, { passive: true }); upd();
    }

    /* now-playing bar: shows only while the (sample) player is playing and has scrolled out of view */
    var pl = document.querySelector('.wc-player'), np = document.querySelector('[data-np]');
    var pbtn = pl && pl.querySelector('[data-play]');
    if (pl && pbtn && np) {
      np.hidden = false;
      var ttl = np.querySelector('[data-np-title]'), tm = np.querySelector('[data-np-time]');
      var src = pl.querySelector('[data-now-title]'), time = pl.querySelector('[data-time]');
      var inView = true;
      var sync = function () {
        if (src) ttl.textContent = src.textContent;
        if (time) tm.textContent = time.textContent;
        var playing = pbtn.classList.contains('is-playing');
        np.classList.toggle('is-playing', playing);
        np.classList.toggle('is-on', playing && !inView);
      };
      new MutationObserver(sync).observe(pl, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; sync(); }).observe(pl);
      np.querySelector('[data-np-play]').addEventListener('click', function () { pbtn.click(); });
      sync();
    }
  });
})();