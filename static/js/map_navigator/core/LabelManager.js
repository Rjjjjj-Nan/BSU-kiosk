// ============================================================
// LabelManager.js — Floating 3D Label Visibility Manager
// ============================================================

'use strict';

const LabelManager = (() => {

  const _labels  = [];
  let   _visible = true;

  function register(sprite) {
    sprite.visible = _visible;
    _labels.push(sprite);
  }

  function toggle() {
    _visible = !_visible;
    _labels.forEach(l => { l.visible = _visible; });
    return _visible;
  }

  function setVisible(v) {
    _visible = !!v;
    _labels.forEach(l => { l.visible = _visible; });
  }

  function getVisible() {
    return _visible;
  }

  function clear() {
    _labels.length = 0;
  }

  return { register, toggle, setVisible, getVisible, clear };

})();
