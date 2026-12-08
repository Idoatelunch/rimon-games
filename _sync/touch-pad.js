/* Rimon Games on-screen controls: touch buttons -> keyboard events. No network, no tracking.
   Usage: <script src="/rimon-games/_sync/touch-pad.js" data-keys="left,right,jump"></script>
   keys: left, right, up, down, jump (ArrowUp+Space), action (Enter), confirm (Space, tap) */
(function () {
  function touchUI() {
    if ('ontouchstart' in window) return true;
    if (navigator.maxTouchPoints > 0) return true;
    try {
      if (window.matchMedia && matchMedia('(pointer: coarse)').matches) return true;
    } catch (_) {}
    return false;
  }
  if (!touchUI()) return;

  var KC = {
    left: [37, 'ArrowLeft'],
    right: [39, 'ArrowRight'],
    up: [38, 'ArrowUp'],
    down: [40, 'ArrowDown'],
    space: [32, ' '],
    enter: [13, 'Enter'],
  };

  function mkEvent(type, name) {
    var k = KC[name];
    if (!k) return null;
    var e = new KeyboardEvent(type, {
      key: k[1],
      code: name === 'space' ? 'Space' : k[1],
      keyCode: k[0],
      which: k[0],
      bubbles: true,
      cancelable: true,
    });
    try {
      Object.defineProperty(e, 'keyCode', { get: function () { return k[0]; } });
      Object.defineProperty(e, 'which', { get: function () { return k[0]; } });
    } catch (_) {}
    return e;
  }

  function send(type, name) {
    var e = mkEvent(type, name);
    if (!e) return;
    document.dispatchEvent(e);
    var c = document.querySelector('canvas');
    if (c) {
      var e2 = mkEvent(type, name);
      if (e2) c.dispatchEvent(e2);
    }
  }

  function pulse(name, holdMs) {
    send('keydown', name);
    setTimeout(function () { send('keyup', name); }, holdMs || 80);
  }

  var cfg = (document.currentScript && document.currentScript.getAttribute('data-keys') || 'left,right,jump').split(',');
  var BTN = {
    left: { t: '◀', k: ['left'], side: 'L', pos: 0 },
    right: { t: '▶', k: ['right'], side: 'L', pos: 1 },
    up: { t: '▲', k: ['up'], side: 'R', pos: 1 },
    down: { t: '▼', k: ['down'], side: 'R', pos: 0 },
    jump: { t: '⤒', k: ['up', 'space'], side: 'R', pos: 0 },
    action: { t: '●', k: ['enter'], side: 'R', pos: 1 },
    confirm: { t: '⏎', k: ['space'], side: 'R', pos: 2, pulse: true },
  };

  var css = document.createElement('style');
  css.textContent =
    '.rp{position:fixed;bottom:max(14px,env(safe-area-inset-bottom));z-index:99999;display:flex;gap:14px;touch-action:none;-webkit-user-select:none;user-select:none;pointer-events:auto}' +
    '.rp.L{left:max(14px,env(safe-area-inset-left))}.rp.R{right:max(14px,env(safe-area-inset-right))}' +
    '.rp b{width:min(18vw,84px);height:min(18vw,84px);border-radius:50%;background:rgba(255,255,255,.22);border:2px solid rgba(255,255,255,.55);color:#fff;font:700 28px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}' +
    '.rp b.on{background:rgba(255,255,255,.5)}' +
    '.rp b.pulse{width:min(14vw,64px);height:min(14vw,64px);font-size:22px}';
  document.head.appendChild(css);

  var L = document.createElement('div');
  L.className = 'rp L';
  var R = document.createElement('div');
  R.className = 'rp R';

  cfg.forEach(function (n) {
    n = n.replace(/^\s+|\s+$/g, '');
    var d = BTN[n];
    if (!d) return;
    var b = document.createElement('b');
    b.textContent = d.t;
    b.style.order = d.pos;
    if (d.pulse) b.className = 'pulse';
    (d.side === 'L' ? L : R).appendChild(b);
    var held = 0;
    function down(e) {
      e.preventDefault();
      e.stopPropagation();
      if (d.pulse) {
        b.classList.add('on');
        d.k.forEach(function (k) { pulse(k, 100); });
        setTimeout(function () { b.classList.remove('on'); }, 120);
        return;
      }
      if (held) return;
      held = 1;
      b.classList.add('on');
      d.k.forEach(function (k) { send('keydown', k); });
    }
    function up(e) {
      e.preventDefault();
      e.stopPropagation();
      if (d.pulse) return;
      if (!held) return;
      held = 0;
      b.classList.remove('on');
      d.k.forEach(function (k) { send('keyup', k); });
    }
    b.addEventListener('touchstart', down, { passive: false });
    b.addEventListener('touchend', up, { passive: false });
    b.addEventListener('touchcancel', up, { passive: false });
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  function add() {
    if (L.children.length) document.body.appendChild(L);
    if (R.children.length) document.body.appendChild(R);
  }
  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();