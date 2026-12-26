// GameMaker polls input once per frame. Keep a short tap until the engine samples it.
const readInputs = _7c3, touchHandler = _G31;
const pending = new Map(), releases = new Map();
function forward(type, point) {
  touchHandler({type, changedTouches:[point], preventDefault(){}});
}
_G31 = function(event) {
  event.preventDefault();
  for (const point of event.changedTouches) {
    const id = point.identifier;
    if (event.type === 'touchstart') {
      if (releases.has(id)) forward('touchend', releases.get(id));
      releases.delete(id);
      pending.set(id, point);
    } else if (event.type === 'touchend' && pending.has(id)) {
      releases.set(id, point);
      continue;
    }
    forward(event.type, point);
  }
};
_7c3 = function(...args) {
  const result = readInputs.apply(this,args);
  pending.clear();
  for (const point of releases.values()) forward('touchend',point);
  releases.clear();
  return result;
};
