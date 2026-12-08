/* Rimon Games - Tomb of the Mask loader + error overlay.
   Replaces the stock Unity splash (its images were missing, so the page was a blank dark-gray box while ~15 MB downloaded).
   Shows a Hebrew progress bar with a percentage, and a visible error box (message text only, no network, no tracking). */
(function () {
  var BG = '#231F20', ready = false, start = Date.now(), pct = 0, phase = 'dl';
  var root, txt, bar, sub, errBox, errList, errN = 0;

  function css(el, s) { el.style.cssText = s; return el; }
  function build() {
    if (root || !document.body) return;
    root = css(document.createElement('div'), 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:' + BG + ';color:#fff;font:600 18px/1.4 Arial,Helvetica,sans-serif;direction:rtl;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none');
    txt = css(document.createElement('div'), 'margin-bottom:14px');
    var track = css(document.createElement('div'), 'width:min(70vw,320px);height:14px;border-radius:7px;background:#4a4446;overflow:hidden');
    bar = css(document.createElement('div'), 'height:100%;width:0%;background:#ffe600;transition:width .25s');
    track.appendChild(bar);
    sub = css(document.createElement('div'), 'margin-top:14px;font-weight:400;font-size:13px;opacity:.75;padding:0 24px');
    root.appendChild(txt); root.appendChild(track); root.appendChild(sub);
    document.body.appendChild(root);
    render();
  }
  function render() {
    if (!root) return;
    var p = Math.max(0, Math.min(100, Math.round(pct * 100)));
    if (phase === 'dl') txt.textContent = 'טוען את המשחק… ' + p + '%';
    else txt.textContent = 'מכין את המשחק… (עוד רגע)';
    bar.style.width = (phase === 'dl' ? p : 100) + '%';
    var secs = Math.round((Date.now() - start) / 1000);
    sub.textContent = secs >= 8 ? 'הטעינה הראשונה כבדה (כ-15MB) ועלולה לקחת עד חצי דקה. בפעמים הבאות זה יהיה מהיר.' : '';
  }
  function hide() { ready = true; if (root && root.parentNode) root.parentNode.removeChild(root); }

  // ---- progress callback (Unity: 0..0.9 while downloading, 1 when decoded, "complete" when the runtime is up) ----
  window.UnityProgress = function (gameInstance, progress) {
    if (progress === 'complete') { hide(); return; }
    if (typeof progress !== 'number') return;
    build();
    pct = progress / 0.9; if (pct > 1) pct = 1;
    phase = progress >= 0.9 ? 'init' : 'dl';
    if (progress >= 1) phase = 'init';
    render();
  };
  setInterval(function () { if (!ready) render(); }, 1000);
  build();

  // ---- error overlay ----
  function errUi() {
    if (errBox || !document.body) return;
    errBox = css(document.createElement('div'), 'position:fixed;left:6px;right:6px;bottom:6px;z-index:2147483647;max-height:45%;overflow:auto;background:#7a0010;color:#fff;border:2px solid #fff;border-radius:8px;padding:8px 10px;font:12px/1.35 monospace;direction:ltr;text-align:left;white-space:pre-wrap;word-break:break-word');
    var head = css(document.createElement('div'), 'font:700 13px Arial,sans-serif;direction:rtl;text-align:right;margin-bottom:4px');
    head.textContent = 'שגיאה במשחק – אפשר לצלם מסך ולשלוח (Tomb of the Mask error)';
    var close = css(document.createElement('button'), 'float:left;margin:0 0 4px 8px;font:13px Arial;padding:2px 10px');
    close.textContent = 'סגור'; close.onclick = function () { errBox.style.display = 'none'; };
    errList = document.createElement('div');
    errBox.appendChild(close); errBox.appendChild(head); errBox.appendChild(errList);
    document.body.appendChild(errBox);
  }
  function showErr(kind, msg) {
    try {
      if (errN > 12) return; errN++;
      errUi(); if (!errBox) return;
      errBox.style.display = 'block';
      var s = String(msg == null ? '' : msg).slice(0, 400);
      var line = document.createElement('div');
      line.textContent = '[' + kind + ' @' + Math.round((Date.now() - start) / 1000) + 's] ' + s;
      errList.appendChild(line);
    } catch (e) {}
  }
  window.RimonTombError = showErr;
  // Non-error notice (amber), e.g. "IndexedDB unavailable, loading without cache"
  var infoBox;
  window.RimonTombInfo = function (msg) {
    try {
      if (!document.body) return;
      if (!infoBox) {
        infoBox = css(document.createElement('div'), 'position:fixed;left:6px;right:6px;top:6px;z-index:2147483646;background:#5a3b00;color:#fff;border:2px solid #ffb300;border-radius:8px;padding:6px 10px;font:13px/1.35 Arial,sans-serif;direction:rtl;text-align:right;pointer-events:none;opacity:.95');
        document.body.appendChild(infoBox);
      }
      infoBox.textContent = msg; infoBox.style.display = 'block';
      clearTimeout(infoBox._t); infoBox._t = setTimeout(function () { infoBox.style.display = 'none'; }, 12000);
    } catch (e) {}
  };
  function isNoise(m) { return /ResizeObserver|Script error\.?$/i.test(String(m || '')); }
  window.addEventListener('error', function (e) {
    var m = (e && e.message) || (e && e.error && e.error.message) || 'error';
    if (e && e.target && e.target !== window && (e.target.src || e.target.href)) { if (/^(SCRIPT|LINK)$/.test(e.target.tagName) && (e.target.src || e.target.href) !== location.href) showErr('load', 'failed: ' + e.target.tagName + ' ' + (e.target.src || e.target.href)); return; }
    if (!isNoise(m)) showErr('error', m + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : ''));
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason; showErr('promise', r && (r.stack || r.message) || r);
  });
  // WebGL context creation failure / loss (events do not bubble, so capture on document)
  document.addEventListener('webglcontextcreationerror', function (e) { showErr('webgl', 'context creation failed: ' + (e.statusMessage || '')); }, true);
  document.addEventListener('webglcontextlost', function () { showErr('webgl', 'context lost'); }, true);
  // Watchdog 1: no download progress at all (0%) -> reload once without IndexedDB/cache (?nocache=1)
  var noCache = /[?&]nocache=1\b/.test(location.search);
  setInterval(function () {
    if (ready || pct > 0) return;
    var secs = (Date.now() - start) / 1000;
    if (!noCache && secs > 12 && !window.__rimonReloading) {
      window.__rimonReloading = true;
      window.RimonTombInfo('אין התקדמות בטעינה (0% אחרי ' + Math.round(secs) + ' שניות) – טוען מחדש בלי מטמון…');
      setTimeout(function () {
        var u = location.href.split('#')[0]; u += (u.indexOf('?') < 0 ? '?' : '&') + 'nocache=1';
        location.replace(u);
      }, 1500);
    } else if (noCache && secs > 25) {
      showErr('timeout', 'no download progress after ' + Math.round(secs) + 's even with the cache disabled');
    }
  }, 1000);
  // Watchdog 2: still not running after 90s
  setTimeout(function () { if (!ready) showErr('timeout', 'still loading after 90s (' + Math.round(pct * 100) + '%, phase ' + phase + ')'); }, 90000);

  // Hooks used by index.html for Unity's own callbacks
  window.RimonTombUnityHooks = {
    abort: function (m) { showErr('unity-abort', m); },
    printErr: function (m) { if (/exception|abort|out of memory|failed|cannot|invalid/i.test(String(m)) && !/Failed to load resource/i.test(String(m))) showErr('unity', m); }
  };
})();
