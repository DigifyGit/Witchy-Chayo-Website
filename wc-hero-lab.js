/* Hero LAB helpers. Only active on hero-lab.html. Variant D: orbit ring + name counter-parallax. */
(function () {
  var hv = document.documentElement.getAttribute('data-hv');
  if (hv !== 'd') return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ring() {
    var host = document.querySelector('.wc-portrait-wrap > div');
    if (!host || host.querySelector('.wc-ring')) return !!host;
    /* words taken from the marquee already on the page */
    var words = ['Zampo\u00f1a', 'Charango', 'Quena', 'Cajon', 'Bombo', 'Singing circles', 'Andean songs'];
    var txt = words.join(' \u00b7 ') + ' \u00b7 ';
    host.insertAdjacentHTML('afterbegin',
      '<div class="wc-ring-hair" aria-hidden="true"></div>' +
      '<svg class="wc-ring" viewBox="0 0 600 600" aria-hidden="true"><defs>' +
      '<path id="wcRingP" d="M300,300 m-250,0 a250,250 0 1,1 500,0 a250,250 0 1,1 -500,0"/></defs>' +
      '<text><textPath href="#wcRingP" textLength="1565" lengthAdjust="spacing">' + txt + '</textPath></text></svg>');
    return true;
  }

  function pointer() {
    if (reduce || !window.gsap) return;
    var hero = document.querySelector('#home');
    var a = document.querySelector('.wc-name > div:first-child');
    var b = document.querySelector('.wc-name > div:last-child');
    if (!hero || !a || !b) return;
    var ax = gsap.quickTo(a, 'x', { duration: 1.1, ease: 'power3' });
    var bx = gsap.quickTo(b, 'x', { duration: 1.3, ease: 'power3' });
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var k = (e.clientX - r.left) / r.width - 0.5;
      ax(k * 26); bx(k * 44);
    });
  }

  function init() { ring(); pointer(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('load', function () { setTimeout(ring, 400); });
})();
