/* Rimon Games - Tomb of the Mask touch bridge: swipe -> arrow key (held ~70ms so Unity's per-frame polling sees it).
   No network, no tracking. */
(function () {
  var K = { L: [37, 'ArrowLeft'], U: [38, 'ArrowUp'], R: [39, 'ArrowRight'], D: [40, 'ArrowDown'] };
  function ev(type, k) {
    var e = new KeyboardEvent(type, { key: k[1], code: k[1], keyCode: k[0], which: k[0], bubbles: true, cancelable: true });
    try {
      Object.defineProperty(e, 'keyCode', { get: function () { return k[0]; } });
      Object.defineProperty(e, 'which', { get: function () { return k[0]; } });
    } catch (_) {}
    return e;
  }
  function press(k) {
    var t = document.querySelector('canvas') || document;
    t.dispatchEvent(ev('keydown', k));
    setTimeout(function () { t.dispatchEvent(ev('keyup', k)); }, 70);
  }
  var sx = null;
  var sy = null;
  var TH = 24;
  function pt(e) { return (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]); }
  document.addEventListener('touchstart', function (e) { var t = pt(e); if (t) { sx = t.clientX; sy = t.clientY; } }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (sx == null) return;
    var t = pt(e);
    if (!t) return;
    var dx = t.clientX - sx;
    var dy = t.clientY - sy;
    if (Math.abs(dx) >= TH || Math.abs(dy) >= TH) {
      press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? K.R : K.L) : (dy > 0 ? K.D : K.U));
      sx = t.clientX;
      sy = t.clientY;
    }
    e.preventDefault();
  }, { passive: false });
  document.addEventListener('touchend', function () { sx = null; }, { passive: true });
  document.addEventListener('touchcancel', function () { sx = null; }, { passive: true });
})();