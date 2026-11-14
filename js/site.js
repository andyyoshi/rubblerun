/* Navigation state, scroll progress, reveals, counters, lightbox, parallax. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* --------------------------------------------------- nav + progress */
  var nav = document.querySelector('.nav');
  var bar = document.querySelector('.progress');
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav nav a'));

  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('solid', y > 30);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
    spy(y);
    if (!reduce) parallax(y);
  }

  /* ------------------------------------------------------ scrollspy */
  var sections = links.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  function spy(y) {
    var best = null;
    sections.forEach(function (s) {
      if (s.offsetTop - 120 <= y) best = s;
    });
    links.forEach(function (a) {
      a.classList.toggle('active', !!(best && a.getAttribute('href') === '#' + best.id));
    });
  }

  /* ------------------------------------------------------- parallax */
  var heroImg = document.querySelector('.hero-photo img');
  function parallax(y) {
    if (!heroImg || y > window.innerHeight) return;
    heroImg.style.transform = 'translate3d(0,' + (y * 0.06) + 'px,0) scale(1.01)';
  }

  /* --------------------------------------------------- reveal on enter */
  var reveals = document.querySelectorAll('.reveal');
  function onScreen(el) {
    var r = el.getBoundingClientRect();
    return r.top < window.innerHeight * 0.92 && r.bottom > 0;
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(reveals, function (el) {
      if (onScreen(el)) el.classList.add('in'); else io.observe(el);
    });
  } else {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('in'); });
  }

  /* ---------------------------------------------------------- counters */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseFloat(el.dataset.count);
    var dec = parseInt(el.dataset.dec || '0', 10);
    var suffix = el.dataset.suffix || '';
    var prefix = el.dataset.prefix || '';
    if (reduce) {
      el.innerHTML = prefix + target.toFixed(dec) + suffix;
      return;
    }
    var start = performance.now(), dur = 1400;
    function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.innerHTML = prefix + (target * e).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); io2.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(counters, function (el) {
      el.innerHTML = (el.dataset.prefix || '') + '0' + (el.dataset.suffix || '');
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9 && r.bottom > 0) runCounter(el);
      else io2.observe(el);
    });
  } else {
    Array.prototype.forEach.call(counters, runCounter);
  }

  /* --------------------------------------------------------- lightbox */
  var lb = document.querySelector('.lightbox');
  var lbImg = lb && lb.querySelector('img');
  document.querySelectorAll('.shot').forEach(function (shot) {
    shot.addEventListener('click', function () {
      var img = shot.querySelector('img');
      if (!lb || !lbImg || !img) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });
  if (lb) {
    lb.addEventListener('click', function () {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { lb.classList.remove('open'); document.body.style.overflow = ''; }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
