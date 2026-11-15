/*! Rimon Games save-sync bridge v1
 * Loaded as the FIRST script of every self-hosted game page (data-mode="game")
 * and by sync.html (data-mode="helper").
 * Talks ONLY to the Rimon site (allowed parent origins below) via postMessage.
 * Does nothing at all when the page is not embedded in an allowed Rimon page.
 * No network requests. No eval. Data is opaque to the parent.
 */
(function () {
  'use strict';
  if (window.__rimonSync) return;
  var VERSION = 1;
  var NS = 'rimon-sync';                    // value of data.ns on every message
  var MAX_BYTES = 512 * 1024;               // max encoded save size per game (chars)
  // Allowed Rimon parent origins: https only, default port, EXACT hostname-suffix match (never substring):
  //   preview--auspicious-rimon-play-zone.base44.app, any *.base44.app, frameroute.app and any *.frameroute.app
  var ALLOWED_SUFFIXES = ['base44.app', 'frameroute.app'];
  var ALLOWED_EXACT_HOSTS = ['preview--auspicious-rimon-play-zone.base44.app', 'frameroute.app'];
  var EXTRA_ORIGINS = [  ];   // test builds only; empty in production
  function isAllowedParent(origin) {
    if (typeof origin !== 'string') return false;
    if (EXTRA_ORIGINS.indexOf(origin) !== -1) return true;
    var u; try { u = new URL(origin); } catch (e) { return false; }
    if (u.protocol !== 'https:' || u.port !== '' || u.username || u.password || u.origin !== origin) return false;
    var h = u.hostname.toLowerCase();
    if (ALLOWED_EXACT_HOSTS.indexOf(h) !== -1) return true;
    for (var i = 0; i < ALLOWED_SUFFIXES.length; i++) {
      var suf = ALLOWED_SUFFIXES[i];
      if (h.length > suf.length + 1 && h.slice(-(suf.length + 1)) === '.' + suf) return true;   // subdomains only
    }
    return false;
  }
  var SHARED_DBS = { '/idbfs': 1, '/sandbox': 1, 'localforage': 1 };   // dbs shared by many games on this origin
  var SKIP_DBS = { 'UnityCache': 1, '/idbfs-test': 1, 'CachedXMLHttpRequest': 1, '__rimon_sync': 1 };               // never synced (asset caches / our own)
  var P = '__rimon_';                       // our own localStorage prefix, never synced or tracked

  var script = document.currentScript;
  var MODE = (script && script.getAttribute('data-mode')) || 'game';
  var MANIFEST = {"rimon-fancade/longcat":{"lsPrefix":["com.martinmagni.longcat/"]},"rimon-fancade/mekorama":{"lsPrefix":["com.martinmagni.mekorama/"]},"rimon-fancade/monster-match":{"lsPrefix":["com.martinmagni.monstermatch/"]},"rimon-fancade/pool":{"lsPrefix":["com.martinmagni.pool/"]},"rimon-fancade/recoil":{"lsPrefix":["com.martinmagni.recoil/"]},"rimon-fancade/roller":{"lsPrefix":["com.martinmagni.roller/"]},"rimon-fancade/roper":{"lsPrefix":["com.martinmagni.roper/"]},"rimon-fancade/speed-king":{"lsPrefix":["com.martinmagni.speedking/"]},"rimon-fancade/wall-of-doom":{"lsPrefix":["com.martinmagni.wallofdoom/"]},"rimon-games/12-minibattles":{"ls":["GameMakerStudio.510084074.configtwmb.ini"],"lsPrefix":["/rimon-games/12-minibattles/","{host}/rimon-games/12-minibattles/"]},"rimon-games/a-pretty-odd-bunny":{"idb":[{"db":"c3-localstorage-aeqznh5ppk7","store":"keyvaluepairs"}],"lsPrefix":["/rimon-games/a-pretty-odd-bunny/","{host}/rimon-games/a-pretty-odd-bunny/"]},"rimon-games/basketball-legends":{"lsPrefix":["/rimon-games/basketball-legends/","{host}/rimon-games/basketball-legends/"]},"rimon-games/bloxorz":{"lsPrefix":["/rimon-games/bloxorz/","{host}/rimon-games/bloxorz/"]},"rimon-games/crossy-road":{"ls":["selectedChar","rimonCR1","coins","crossyScore","currentWorld"],"lsPrefix":["/rimon-games/crossy-road/","{host}/rimon-games/crossy-road/"]},"rimon-games/drift-boss":{"ls":["mjs-drift-boss-game-v1.0.1-dailyreward","keac7u","_secure__ls__metadata"],"lsPrefix":["/rimon-games/drift-boss/","{host}/rimon-games/drift-boss/"]},"rimon-games/drift-hunters":{"lsPrefix":["/rimon-games/drift-hunters/","{host}/rimon-games/drift-hunters/"]},"rimon-games/dunkers":{"lsPrefix":["/rimon-games/dunkers/","{host}/rimon-games/dunkers/"]},"rimon-games/eggy-car":{"idb":[{"db":"localforage","prefix":["eggcar_best","eggcar_coins"],"store":"keyvaluepairs"}],"lsPrefix":["/rimon-games/eggy-car/","{host}/rimon-games/eggy-car/"]},"rimon-games/electron-dash":{"lsPrefix":["/rimon-games/electron-dash/","{host}/rimon-games/electron-dash/"]},"rimon-games/five-nights-at-freddys":{"lsPrefix":["/rimon-games/five-nights-at-freddys/","{host}/rimon-games/five-nights-at-freddys/"]},"rimon-games/flappy-bird":{"lsPrefix":["/rimon-games/flappy-bird/","{host}/rimon-games/flappy-bird/"]},"rimon-games/football-legends":{"ls":["fb21_sfx_pk","fb21_pk","fb21_sfx_pkh","fb21_pkh"],"lsPrefix":["/rimon-games/football-legends/","{host}/rimon-games/football-legends/"]},"rimon-games/g-switch-3":{"lsPrefix":["/rimon-games/g-switch-3/","{host}/rimon-games/g-switch-3/"]},"rimon-games/geometry-dash":{"lsPrefix":["/rimon-games/geometry-dash/","{host}/rimon-games/geometry-dash/"]},"rimon-games/gun-mayhem-2":{"lsPrefix":["/rimon-games/gun-mayhem-2/","{host}/rimon-games/gun-mayhem-2/"]},"rimon-games/hole-io":{"lsPrefix":["/rimon-games/hole-io/","{host}/rimon-games/hole-io/"]},"rimon-games/house-of-hazards":{"lsPrefix":["/rimon-games/house-of-hazards/","{host}/rimon-games/house-of-hazards/"]},"rimon-games/idle-digging-tycoon":{"lsPrefix":["/rimon-games/idle-digging-tycoon/","{host}/rimon-games/idle-digging-tycoon/"]},"rimon-games/infinity-loop":{"ls":["audio","hintMedia","hintBlink"],"lsPrefix":["/rimon-games/infinity-loop/","{host}/rimon-games/infinity-loop/"]},"rimon-games/moto-maniac":{"lsPrefix":["/rimon-games/moto-maniac/","{host}/rimon-games/moto-maniac/"]},"rimon-games/moto-x3m":{"ls":["mx3m_poki","mx3m_pokih"],"lsPrefix":["/rimon-games/moto-x3m/","{host}/rimon-games/moto-x3m/"]},"rimon-games/moto-x3m-pool-party":{"ls":["mx3m_5_pk","mx3m_5_pkh"],"lsPrefix":["/rimon-games/moto-x3m-pool-party/","{host}/rimon-games/moto-x3m-pool-party/"]},"rimon-games/ovo":{"idb":[{"db":"localforage","prefix":["DedraOvO"],"store":"keyvaluepairs"}],"lsPrefix":["/rimon-games/ovo/","{host}/rimon-games/ovo/"]},"rimon-games/pacman":{"lsPrefix":["/rimon-games/pacman/","{host}/rimon-games/pacman/"]},"rimon-games/paper-io-2":{"lsPrefix":["/rimon-games/paper-io-2/","{host}/rimon-games/paper-io-2/"]},"rimon-games/penalty-shooters-2":{"ls":["soundStatus"],"lsPrefix":["/rimon-games/penalty-shooters-2/","{host}/rimon-games/penalty-shooters-2/"]},"rimon-games/pop-it-master":{"idb":[{"db":"localforage","prefix":["language_key","pop_ads_key","pop_coll1","pop_coll10","pop_coll11","pop_coll12","pop_coll13","pop_coll2","pop_coll3","pop_coll4","pop_coll5","pop_coll6","pop_coll7","pop_coll8","pop_coll9","pop_score","sound_key","vibro_key"],"store":"keyvaluepairs"}],"lsPrefix":["/rimon-games/pop-it-master/","{host}/rimon-games/pop-it-master/"]},"rimon-games/rabbit-samurai":{"lsPrefix":["/rimon-games/rabbit-samurai/","{host}/rimon-games/rabbit-samurai/"]},"rimon-games/raft-wars":{"lsPrefix":["/rimon-games/raft-wars/","{host}/rimon-games/raft-wars/"]},"rimon-games/rooftop-snipers-2":{"lsPrefix":["/rimon-games/rooftop-snipers-2/","{host}/rimon-games/rooftop-snipers-2/"]},"rimon-games/run-3":{"lsPrefix":["/rimon-games/run-3/","{host}/rimon-games/run-3/"]},"rimon-games/sausage-flip":{"ls":["CurrentSkin","Skins","currentLevelDeck","lastLevelId","LevelId","FirstConncection"],"lsPrefix":["/rimon-games/sausage-flip/","{host}/rimon-games/sausage-flip/"]},"rimon-games/stick-defenders":{"ls":["stickmergedef_v1.0-music","stickmergedef_v1.0-sound"],"lsPrefix":["/rimon-games/stick-defenders/","{host}/rimon-games/stick-defenders/"]},"rimon-games/stickman-bridge-constructor":{"ls":["stickmanBridgeConstructor_POKIPRW_survival"],"lsPrefix":["/rimon-games/stickman-bridge-constructor/","{host}/rimon-games/stickman-bridge-constructor/"]},"rimon-games/stickman-climb-2":{"ls":["accounts"],"lsPrefix":["/rimon-games/stickman-climb-2/","{host}/rimon-games/stickman-climb-2/"]},"rimon-games/swingo":{"idb":[{"db":"c3-localstorage-2m2oqhlgof90t","store":"keyvaluepairs"}],"lsPrefix":["/rimon-games/swingo/","{host}/rimon-games/swingo/"]},"rimon-games/tank-trouble":{"lsPrefix":["/rimon-games/tank-trouble/","{host}/rimon-games/tank-trouble/"]},"rimon-games/the-impossible-quiz":{"lsPrefix":["/rimon-games/the-impossible-quiz/","{host}/rimon-games/the-impossible-quiz/"]},"rimon-games/the-spear-stickman":{"idb":[{"db":"localforage","prefix":["thespearstickman_variables"],"store":"keyvaluepairs"}],"lsPrefix":["/rimon-games/the-spear-stickman/","{host}/rimon-games/the-spear-stickman/"]},"rimon-games/vex-6":{"ls":["vex6_sg"],"lsPrefix":["/rimon-games/vex-6/","{host}/rimon-games/vex-6/"]},"rimon-games/vex-7":{"lsPrefix":["/rimon-games/vex-7/","{host}/rimon-games/vex-7/"]},"rimon-games/water-color-sort":{"ls":["sortWater_Player","sortWater_Setting"],"lsPrefix":["/rimon-games/water-color-sort/","{host}/rimon-games/water-color-sort/"]},"rimon-games/worlds-hardest-game-2":{"ls":["whg_coins"],"lsPrefix":["/rimon-games/worlds-hardest-game-2/","{host}/rimon-games/worlds-hardest-game-2/"]}};

  // ---------- helpers ----------
  var LS = window.localStorage;
  var _get = Storage.prototype.getItem, _set = Storage.prototype.setItem,
      _rem = Storage.prototype.removeItem, _key = Storage.prototype.key, _clear = Storage.prototype.clear;
  function lsGet(k) { try { return _get.call(LS, k); } catch (e) { return null; } }
  function lsSet(k, v) { try { _set.call(LS, k, v); return true; } catch (e) { return false; } }
  function lsRem(k) { try { _rem.call(LS, k); } catch (e) {} }
  function jget(k, d) { try { var v = lsGet(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v) { lsSet(k, JSON.stringify(v)); }
  function gameKeyFromPath(p) { var s = p.split('/').filter(Boolean); return s.length >= 2 ? s[0] + '/' + s[1] : null; }
  var GAME = MODE === 'helper' ? null : ((script && script.getAttribute('data-game')) || gameKeyFromPath(location.pathname));

  function parentOrigin() {
    if (window.parent === window) return null;
    var o = null;
    try { if (location.ancestorOrigins && location.ancestorOrigins.length) o = location.ancestorOrigins[0]; } catch (e) {}
    if (!o && document.referrer) { try { o = new URL(document.referrer).origin; } catch (e) {} }
    return o && isAllowedParent(o) ? o : null;
  }

  // ---------- key tracking (which storage belongs to which game; origin is shared by all games) ----------
  function trackKey(g) { return P + 'k:' + g; }
  var track = null, trackDirty = false, dirty = false;
  function loadTrack(g) { var t = jget(trackKey(g), null) || {}; t.ls = t.ls || {}; t.idb = t.idb || {}; return t; }
  function noteLs(k) { if (!track || k == null || String(k).indexOf(P) === 0) return; k = String(k); if (!track.ls[k]) { track.ls[k] = 1; trackDirty = true; } }
  function noteIdb(db, store, key) {
    if (!track || SKIP_DBS[db]) return;
    var id = db + '\u0001' + store;
    if (!SHARED_DBS[db]) { if (track.idb[id] !== '*') { track.idb[id] = '*'; trackDirty = true; } return; }
    var arr = track.idb[id]; if (arr === '*') return; if (!arr) arr = track.idb[id] = [];
    var ks = keyStr(key); if (ks == null) return;
    var add = [ks];
    if (db === '/idbfs') { var seg = ks.split('/'); if (seg.length >= 3) add = [seg.slice(0, 3).join('/'), seg.slice(0, 3).join('/') + '/']; } // /idbfs/<hash> and everything under it
    add.forEach(function (k) { if (arr.indexOf(k) === -1 && arr.length < 500) { arr.push(k); trackDirty = true; } });
  }
  function keyStr(k) { if (typeof k === 'string') return k; if (typeof k === 'number') return '#' + k; return null; }
  function flushTrack() { if (track && trackDirty) { trackDirty = false; jset(trackKey(GAME), track); } }
  var lastTouch = 0;
  function touch() { dirty = true; var now = Date.now(); if (now - lastTouch < 2000) return; lastTouch = now; var mk = P + 'm:' + GAME; var m = jget(mk, {}); m.modifiedAt = now; jset(mk, m); }

  function installTrackers() {
    track = loadTrack(GAME);
    Storage.prototype.getItem = function (k) { var v = _get.apply(this, arguments); if (this === LS && v !== null) noteLs(k); return v; };
    Storage.prototype.setItem = function (k, v) { var r = _set.apply(this, arguments); if (this === LS && String(k).indexOf(P) !== 0) { noteLs(k); touch(); } return r; };
    Storage.prototype.removeItem = function (k) { var r = _rem.apply(this, arguments); if (this === LS && String(k).indexOf(P) !== 0) { touch(); } return r; };
    if (window.IDBObjectStore) {
      var OS = IDBObjectStore.prototype;
      ['put', 'add', 'delete', 'get'].forEach(function (fn) {
        var orig = OS[fn]; if (!orig) return;
        OS[fn] = function (a, b) {
          try {
            var db = this.transaction.db.name, key;
            if (fn === 'delete' || fn === 'get') key = a;
            else if (b !== undefined) key = b;
            else if (this.keyPath && a && typeof this.keyPath === 'string') key = a[this.keyPath];
            if (!(fn === 'get' && (key instanceof IDBKeyRange))) noteIdb(db, this.name, key);
            if (fn !== 'get' && !SKIP_DBS[db]) touch();
          } catch (e) {}
          return orig.apply(this, arguments);
        };
      });
    }
    setInterval(flushTrack, 3000);
    addEventListener('pagehide', flushTrack);
  }

  // ---------- value encoding (JSON-safe, keeps binary / dates) ----------
  function b64(u8) { var s = '', CH = 0x8000; for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return btoa(s); }
  function unb64(s) { var bin = atob(s), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; }
  async function enc(v) {
    if (v === null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return v;
    if (v === undefined) return { $t: 'u' };
    if (v instanceof Date) return { $t: 'd', v: v.getTime() };
    if (v instanceof ArrayBuffer) return { $t: 'ab', v: b64(new Uint8Array(v)) };
    if (ArrayBuffer.isView(v)) return { $t: 'ta', c: v.constructor.name, v: b64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) };
    if (typeof Blob !== 'undefined' && v instanceof Blob) return { $t: 'blob', type: v.type, v: b64(new Uint8Array(await v.arrayBuffer())) };
    if (Array.isArray(v)) { var a = []; for (var i = 0; i < v.length; i++) a.push(await enc(v[i])); return a; }
    if (typeof v === 'object') { var o = {}; for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) o[k] = await enc(v[k]); return { $t: 'o', v: o }; }
    return null;
  }
  function dec(v) {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(dec);
    switch (v.$t) {
      case 'u': return undefined;
      case 'd': return new Date(v.v);
      case 'ab': return unb64(v.v).buffer;
      case 'ta': { var u = unb64(v.v), C = window[v.c] || Uint8Array; return new C(u.buffer, 0, u.byteLength / (C.BYTES_PER_ELEMENT || 1)); }
      case 'blob': return new Blob([unb64(v.v)], { type: v.type });
      case 'o': { var o = {}; for (var k in v.v) o[k] = dec(v.v[k]); return o; }
    }
    return v;
  }
  async function gz(str) {
    if (typeof CompressionStream === 'undefined') return 'rs0:' + b64(new TextEncoder().encode(str));
    var cs = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));
    return 'rs1:' + b64(new Uint8Array(await new Response(cs).arrayBuffer()));
  }
  async function ungz(data) {
    var tag = data.slice(0, 4), u8 = unb64(data.slice(4));
    if (tag === 'rs0:') return new TextDecoder().decode(u8);
    if (tag !== 'rs1:') throw new Error('bad format');
    var ds = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(ds).text();
  }
  async function sha256(str) {
    var h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(h)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  // ---------- which keys belong to a game: tracked keys + manifest seeds ----------
  function rulesFor(g) {
    var t = loadTrack(g), m = MANIFEST[g] || {};
    return {
      lsExact: Object.keys(t.ls).concat(m.ls || []),
      lsPrefix: (m.lsPrefix || []).map(function (x) { return x.replace('{host}', location.hostname); }),
      idb: (function () { var r = {}; for (var id in t.idb) r[id] = t.idb[id]; (m.idb || []).forEach(function (x) { var id = x.db + '\u0001' + x.store; if (x.prefix && r[id] !== '*') { r[id] = (r[id] || []).concat(x.prefix); } else r[id] = '*'; }); return r; })()
    };
  }
  function lsMatches(k, r) { if (k.indexOf(P) === 0) return false; if (r.lsExact.indexOf(k) !== -1) return true; for (var i = 0; i < r.lsPrefix.length; i++) if (k.indexOf(r.lsPrefix[i]) === 0) return true; return false; }
  var UNITY_JUNK = /^\/idbfs\/[^\/]+\/Unity(\/|$)/;   // Unity analytics/cache folder, not progress
  function idbKeyMatches(ks, list) { if (ks != null && UNITY_JUNK.test(ks)) return false; if (list === '*') return true; if (ks == null) return false; for (var i = 0; i < list.length; i++) { var p = list[i]; if (ks === p || (p.slice(-1) === '/' && ks.indexOf(p) === 0)) return true; } return false; }
  function req(r) { return new Promise(function (res, rej) { r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function openDb(name, version, upgrade) {
    return new Promise(function (res, rej) {
      var r = version ? indexedDB.open(name, version) : indexedDB.open(name);
      r.onupgradeneeded = function (e) { if (upgrade) upgrade(r.result, e); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
      r.onblocked = function () { rej(new Error('blocked')); };
    });
  }
  async function dbExists(name) { if (!indexedDB.databases) return true; var l = await indexedDB.databases(); return l.some(function (d) { return d.name === name; }); }

  // snapshot of one game's storage -> {json, empty}
  async function snapshot(g) {
    var r = rulesFor(g), snap = { v: VERSION, game: g, ls: {}, idb: [] }, n = 0;
    for (var i = 0; i < LS.length; i++) { var k = _key.call(LS, i); if (k != null && lsMatches(k, r)) { snap.ls[k] = lsGet(k); n++; } }
    var byDb = {};
    Object.keys(r.idb).forEach(function (id) { var p = id.split('\u0001'); (byDb[p[0]] = byDb[p[0]] || {})[p[1]] = r.idb[id]; });
    var names = Object.keys(byDb).sort();
    for (var d = 0; d < names.length; d++) {
      var dbn = names[d]; if (SKIP_DBS[dbn] || !(await dbExists(dbn))) continue;
      var db; try { db = await openDb(dbn); } catch (e) { continue; }
      try {
        var entry = { db: dbn, version: db.version, stores: [] };
        var stores = Object.keys(byDb[dbn]).filter(function (s) { return db.objectStoreNames.contains(s); }).sort();
        for (var s = 0; s < stores.length; s++) {
          var tx = db.transaction(stores[s], 'readonly'), os = tx.objectStore(stores[s]);
          var keys = await req(os.getAllKeys()), vals = await req(os.getAll());
          var se = { name: os.name, keyPath: os.keyPath, autoIncrement: os.autoIncrement, indexes: [], records: [] };
          for (var x = 0; x < os.indexNames.length; x++) { var ix = os.index(os.indexNames[x]); se.indexes.push({ name: ix.name, keyPath: ix.keyPath, unique: ix.unique, multiEntry: ix.multiEntry }); }
          for (var j = 0; j < keys.length; j++) if (idbKeyMatches(keyStr(keys[j]), byDb[dbn][stores[s]])) { se.records.push([await enc(keys[j]), await enc(vals[j])]); n++; }
          entry.stores.push(se);
        }
        if (entry.stores.length) snap.idb.push(entry);
      } finally { db.close(); }
    }
    var json = JSON.stringify(snap);
    // hash ignores Emscripten file-system mtimes (Unity/Fancade rewrite them on every boot without real changes)
    var stable = JSON.stringify(snap, function (k, v) { return (k === 'timestamp' && this && typeof this === 'object' && 'mode' in this && 'contents' in this) ? undefined : v; });
    return { json: json, empty: n === 0, hash: await sha256(stable) };
  }

  async function restore(g, data) {
    var snap = JSON.parse(await ungz(data));
    if (snap.game !== g) throw new Error('save is for another game');
    var r = rulesFor(g);
    // localStorage: drop this game's keys, then write the saved ones
    var drop = []; for (var i = 0; i < LS.length; i++) { var k = _key.call(LS, i); if (k != null && lsMatches(k, r)) drop.push(k); }
    drop.forEach(lsRem);
    var t = loadTrack(g);
    Object.keys(snap.ls).forEach(function (k) { lsSet(k, snap.ls[k]); t.ls[k] = 1; });
    for (var d = 0; d < snap.idb.length; d++) {
      var e = snap.idb[d];
      var cur = await openDb(e.db).catch(function () { return null; });
      var curVer = cur ? cur.version : 0, missing = e.stores.filter(function (s) { return !cur || !cur.objectStoreNames.contains(s.name); });
      if (cur) cur.close();
      var ver = missing.length ? Math.max(curVer + 1, e.version) : undefined;
      var db = await openDb(e.db, ver, function (db) {
        missing.forEach(function (s) {
          if (db.objectStoreNames.contains(s.name)) return;
          var opts = {}; if (s.keyPath !== null && s.keyPath !== undefined) opts.keyPath = s.keyPath; if (s.autoIncrement) opts.autoIncrement = true;
          var os = db.createObjectStore(s.name, opts);
          (s.indexes || []).forEach(function (ix) { os.createIndex(ix.name, ix.keyPath, { unique: ix.unique, multiEntry: ix.multiEntry }); });
        });
      });
      try {
        for (var s = 0; s < e.stores.length; s++) {
          var se = e.stores[s], id = e.db + '\u0001' + se.name, rule = r.idb[id] || '*';
          var tx = db.transaction(se.name, 'readwrite'), os = tx.objectStore(se.name);
          var keys = await req(os.getAllKeys());
          keys.forEach(function (k) { if (idbKeyMatches(keyStr(k), rule)) os.delete(k); });
          se.records.forEach(function (rec) { var key = dec(rec[0]), val = dec(rec[1]); if (os.keyPath !== null) os.put(val); else os.put(val, key); });
          t.idb[id] = SHARED_DBS[e.db] ? (Array.isArray(t.idb[id]) ? t.idb[id] : []).concat(se.records.map(function (rc) { return keyStr(dec(rc[0])); }).filter(Boolean)) : '*';
          await new Promise(function (res, rej) { tx.oncomplete = res; tx.onerror = function () { rej(tx.error); }; });
        }
      } finally { db.close(); }
    }
    jset(trackKey(g), t);
  }

  async function backup(g, data) {
    var db = await openDb('__rimon_sync', 1, function (db) { db.createObjectStore('backups'); });
    try {
      var tx = db.transaction('backups', 'readwrite'), os = tx.objectStore('backups');
      os.put({ game: g, data: data, at: Date.now() }, g + '|' + Date.now());
      var keys = await req(os.getAllKeys()), mine = keys.filter(function (k) { return String(k).indexOf(g + '|') === 0; }).sort();
      while (mine.length > 3) os.delete(mine.shift());
      await new Promise(function (res) { tx.oncomplete = res; tx.onerror = res; });
    } finally { db.close(); }
  }

  function meta(g) { return jget(P + 'm:' + g, {}); }
  function setMeta(g, m) { jset(P + 'm:' + g, m); }

  // ---------- messaging ----------
  var PARENT = parentOrigin();
  function post(type, payload) { if (!PARENT) return; var m = { ns: NS, v: VERSION, type: type }; for (var k in payload) m[k] = payload[k]; window.parent.postMessage(m, PARENT); }
  function onMsg(handler) {
    addEventListener('message', function (e) {
      if (!PARENT || e.source !== window.parent || e.origin !== PARENT) return;
      var d = e.data; if (!d || d.ns !== NS || d.v !== VERSION || typeof d.type !== 'string') return;
      handler(d);
    });
  }
  function validUser(u) { return typeof u === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(u); }

  // ---------- GAME MODE: upload changes while signed in ----------
  function gameMode() {
    if (!GAME) return;
    installTrackers();
    if (!PARENT) return;                       // not inside Rimon: tracking only, no messages
    var user = null, busy = false, lastHash = null;
    onMsg(function (d) {
      if (d.type === 'enable' && validUser(d.user)) { user = d.user; var m = meta(GAME); lastHash = m.user === user ? m.hash : null; dirty = true; }
      else if (d.type === 'disable') { user = null; }
      else if (d.type === 'saved' && d.game === GAME && user && typeof d.hash === 'string') { var m2 = meta(GAME); m2.user = user; m2.hash = d.hash; m2.syncedAt = d.saved_at; setMeta(GAME, m2); }
    });
    async function tick() {
      if (!user || busy || !dirty) return;
      busy = true; dirty = false;
      try {
        flushTrack();
        var s = await snapshot(GAME);
        if (s.empty || s.hash === lastHash) return;
        var data = await gz(s.json);
        if (data.length > MAX_BYTES) { post('error', { game: GAME, code: 'too_big', size: data.length }); return; }
        lastHash = s.hash;
        post('save', { game: GAME, data: data, hash: s.hash, size: data.length, saved_at: new Date(meta(GAME).modifiedAt || Date.now()).toISOString() });
      } catch (e) { post('error', { game: GAME, code: 'snapshot_failed', message: String(e && e.message || e).slice(0, 200) }); }
      finally { busy = false; }
    }
    setInterval(tick, 4000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') tick(); });
    post('hello', { game: GAME });
  }

  // ---------- HELPER MODE (sync.html): restore / adopt before the game starts ----------
  function helperMode() {
    var qs = new URLSearchParams(location.search), next = qs.get('next');
    function safeNext() { if (!next) return null; try { var u = new URL(next, location.href); return u.origin === location.origin ? u.href : null; } catch (e) { return null; } }
    function go() { var n = safeNext(); if (n) location.replace(n); }
    if (!PARENT) { go(); return; }
    var done = false;
    var timer = setTimeout(function () { if (!done) { done = true; go(); } }, 6000);   // parent silent -> just play
    onMsg(async function (d) {
      if (d.type !== 'sync' || done) return;
      done = true; clearTimeout(timer);
      var result = { uploads: [], restored: [], backedUp: [], errors: [] };
      try {
        if (!validUser(d.user) || ['account', 'device', 'newest'].indexOf(d.mode) === -1 || !Array.isArray(d.games)) throw new Error('bad sync message');
        var saves = {}; (d.saves || []).forEach(function (s) { if (s && typeof s.game === 'string' && typeof s.data === 'string') saves[s.game] = s; });
        for (var i = 0; i < d.games.length && i < 300; i++) {
          var g = d.games[i]; if (typeof g !== 'string' || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(g)) continue;
          try { await syncGame(g, d.mode, d.user, saves[g], result); } catch (e) { result.errors.push({ game: g, message: String(e && e.message || e).slice(0, 200) }); }
        }
      } catch (e) { result.errors.push({ game: null, message: String(e.message || e) }); }
      post('result', result);
      setTimeout(go, 50);
    });
    post('ready', { games: GAME ? [GAME] : [] });
  }

  async function syncGame(g, mode, user, acc, result) {
    var local = await snapshot(g), m = meta(g);
    var accTime = acc ? Date.parse(acc.saved_at) || 0 : 0;
    async function upload() {
      var data = await gz(local.json);
      if (data.length > MAX_BYTES) { result.errors.push({ game: g, code: 'too_big', size: data.length }); return; }
      var at = new Date(m.modifiedAt || Date.now()).toISOString();
      result.uploads.push({ game: g, data: data, hash: local.hash, size: data.length, saved_at: at });
      setMeta(g, { user: user, hash: local.hash, syncedAt: at, modifiedAt: m.modifiedAt || Date.now() });
    }
    async function takeAccount() {
      if (!local.empty) { await backup(g, await gz(local.json)); result.backedUp.push(g); }
      await restore(g, acc.data);
      var after = await snapshot(g);
      setMeta(g, { user: user, hash: after.hash, syncedAt: acc.saved_at, modifiedAt: accTime });
      result.restored.push(g);
    }
    // GAP CASE (all modes, incl. "account"): the account has NO save for this game ->
    // this device's progress is KEPT (never replaced, never deleted) and uploaded as the account's save.
    if (!acc) { if (!local.empty) await upload(); return; }
    if (acc.hash === local.hash) { setMeta(g, { user: user, hash: local.hash, syncedAt: acc.saved_at, modifiedAt: m.modifiedAt || accTime }); return; }
    if (mode === 'device') { if (!local.empty) await upload(); else await takeAccount(); return; }
    if (mode === 'account' || m.user !== user) { await takeAccount(); return; }
    // newest wins
    var localChanged = !local.empty && m.hash !== local.hash;
    if (localChanged && (m.modifiedAt || 0) > accTime) await upload(); else await takeAccount();
  }

  window.__rimonSync = { isAllowedParent: isAllowedParent, version: VERSION, game: GAME, snapshot: snapshot, restore: restore, _gz: gz, _ungz: ungz };
  if (MODE === 'helper') helperMode(); else gameMode();
})();
