/*! R3PLEX ecosystem JS v2.0.0-rc (Rev.03, pending approval). No dependencies. Every feature degrades to static content without JS. */
(function () {
  var doc = document.documentElement; doc.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu: .menu-toggle[aria-controls] toggles .open on the list; Escape closes and returns focus. */
  document.querySelectorAll('.menu-toggle').forEach(function (btn) {
    var list = document.getElementById(btn.getAttribute('aria-controls'));
    if (!list) return;
    function set(open) { list.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); }
    btn.addEventListener('click', function () { set(!list.classList.contains('open')); });
    list.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && list.classList.contains('open')) { set(false); btn.focus(); } });
  });

  /* Tabs: [role=tablist] with [role=tab][aria-controls]; arrow keys move between tabs. */
  document.querySelectorAll('[role=tablist]').forEach(function (tl) {
    var tabs = Array.prototype.slice.call(tl.querySelectorAll('[role=tab]'));
    function select(t) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (d) { e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n); }
      });
    });
  });

  /* Scroll story: [data-story] containing [data-step] items; sets data-active on the story root. */
  document.querySelectorAll('[data-story]').forEach(function (root) {
    var steps = root.querySelectorAll('[data-step]');
    if (!('IntersectionObserver' in window) || !steps.length) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { root.setAttribute('data-active', en.target.getAttribute('data-step')); steps.forEach(function (s) { s.classList.toggle('is-active', s === en.target); }); } });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
    root.setAttribute('data-active', steps[0].getAttribute('data-step'));
  });

  /* One-time draw: [data-draw] gets .drawn when it first enters the viewport (used for line drawings only). */
  var draws = document.querySelectorAll('[data-draw]');
  if (reduce || !('IntersectionObserver' in window)) draws.forEach(function (d) { d.classList.add('drawn'); });
  else { var dio = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('drawn'); dio.unobserve(en.target); } }); }, { threshold: .25 }); draws.forEach(function (d) { dio.observe(d); }); }
})();
