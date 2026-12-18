/*! Homiejee concept twin (illustrative, fictional home, sample content). [data-twin] root: data-mode, [data-mode-btn] buttons,
    .hs hotspots with data-in="energy contractors wellness", [data-bubble] text from data-say-<mode> on the root.
    If the twin sits inside [data-story], the story's data-active (a mode name) drives it. */
(function () {
  document.querySelectorAll('[data-twin]').forEach(function (t) {
    var bubble = t.querySelector('[data-bubble]');
    function set(m) {
      t.setAttribute('data-mode', m);
      t.querySelectorAll('[data-mode-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.modeBtn === m)); });
      t.querySelectorAll('.hs').forEach(function (h) { var on = (h.dataset.in || '').split(' ').indexOf(m) > -1; h.hidden = !on; h.setAttribute('aria-expanded', 'false'); });
      if (bubble) bubble.textContent = t.getAttribute('data-say-' + m) || '';
    }
    var held = 0;
    t.querySelectorAll('[data-mode-btn]').forEach(function (b) { b.addEventListener('click', function () { held = Date.now(); set(b.dataset.modeBtn); }); });
    t.querySelectorAll('.hs').forEach(function (h) {
      h.addEventListener('click', function () { var open = h.getAttribute('aria-expanded') === 'true'; t.querySelectorAll('.hs').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); }); h.setAttribute('aria-expanded', String(!open)); if (bubble && !open) bubble.textContent = h.dataset.say || bubble.textContent; });
    });
    var story = t.closest('[data-story]');
    if (story && 'MutationObserver' in window) new MutationObserver(function () { var a = story.getAttribute('data-active'); if (a && Date.now() - held > 1200) set(a); }).observe(story, { attributes: true, attributeFilter: ['data-active'] });
    set(t.getAttribute('data-mode') || 'energy');
  });
})();
