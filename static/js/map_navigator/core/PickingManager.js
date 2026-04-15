// ============================================================
// PickingManager.js
// Owns: THREE.Raycaster, click → building lookup → panel open.
// Also owns: building selection glow / outline / pulse.
// ============================================================

'use strict';

const PickingManager = (() => {

  const ray        = new THREE.Raycaster();
  const clickables = [];

  let _camera;
  let _lastTouch   = { x: 0, y: 0 };
  let _scene       = null;

  let _selName     = null;
  let _selMesh     = null;
  let _outlineMesh = null;
  let _glowLight   = null;
  let _pulseStart  = 0;

  const _origEmissive = new THREE.Color(0x000000);
  const GLOW_COL      = new THREE.Color(0xff5522);

  function register(mesh) { clickables.push(mesh); }
  function setScene(s)    { _scene = s; }

  function _buildOutline(mesh) {
    const mat = new THREE.MeshBasicMaterial({
      color:       0xff4422,
      side:        THREE.BackSide,
      transparent: true,
      opacity:     0,
      depthWrite:  false,
    });
    const outline = new THREE.Mesh(mesh.geometry.clone(), mat);
    mesh.updateWorldMatrix(true, false);
    outline.applyMatrix4(mesh.matrixWorld);
    outline.scale.multiplyScalar(1.048);
    _scene.add(outline);
    return outline;
  }

  function _buildLight(mesh) {
    const light = new THREE.PointLight(GLOW_COL, 0, 30);
    const pos   = new THREE.Vector3();
    mesh.getWorldPosition(pos);
    light.position.copy(pos);
    light.position.y += 4;
    _scene.add(light);
    return light;
  }

  function select(name) {
    if (_selName === name) { _pulseStart = performance.now() * 0.001; return; }
    deselect();

    const mesh = clickables.find(m => m.userData.name === name);
    if (!mesh || !_scene) return;

    _selName    = name;
    _selMesh    = mesh;
    _pulseStart = performance.now() * 0.001;

    _origEmissive.copy(mesh.material.emissive || new THREE.Color(0));
    mesh.material.emissive      = GLOW_COL.clone();
    mesh.material.emissiveIntensity = 0;

    _outlineMesh = _buildOutline(mesh);
    _glowLight   = _buildLight(mesh);
  }

  function deselect() {
    if (!_selName) return;

    if (_selMesh) {
      _selMesh.material.emissive.copy(_origEmissive);
      _selMesh.material.emissiveIntensity = 0;
      _selMesh = null;
    }
    if (_outlineMesh) {
      _scene.remove(_outlineMesh);
      _outlineMesh.geometry.dispose();
      _outlineMesh.material.dispose();
      _outlineMesh = null;
    }
    if (_glowLight) {
      _scene.remove(_glowLight);
      _glowLight = null;
    }

    _selName = null;
  }

  function update(t) {
    if (!_selName) return;

    const age   = t - _pulseStart;
    const flash = Math.max(0, 0.40 * Math.exp(-age * 3.5));
    const slow  = 0.08 + 0.10 * (0.5 + 0.5 * Math.sin(age * 2.8));
    const ei    = Math.min(flash + slow, 0.42);

    if (_selMesh)    _selMesh.material.emissiveIntensity = ei;

    if (_outlineMesh) {
      _outlineMesh.material.opacity = Math.min(ei * 1.5, 0.52);
      const sc = 1.044 + 0.008 * Math.sin(age * 2.8 + 0.5);
      _outlineMesh.scale.setScalar(sc);
    }

    if (_glowLight)  _glowLight.intensity = ei * 7;
  }

  function _pick(normX, normY) {
    ray.setFromCamera(new THREE.Vector2(normX, normY), _camera);
    const hits = ray.intersectObjects(clickables);
    if (hits.length && hits[0].object.userData.name) {
      const name = hits[0].object.userData.name;
      select(name);
      PanelManager.open(name);
    }
  }

  function _toNorm(clientX, clientY, canvasEl) {
    const rect = canvasEl.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width)  *  2 - 1,
      y: ((clientY - rect.top)  / rect.height) * -2 + 1,
    };
  }

  function init(camera, canvasEl) {
    _camera = camera;

    canvasEl.addEventListener('click', e => {
      if (CameraController.wasDragging()) return;
      IdleManager.reset();
      _pick(...Object.values(_toNorm(e.clientX, e.clientY, canvasEl)));
    });

    canvasEl.addEventListener('touchstart', e => {
      _lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });

    canvasEl.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - _lastTouch.x;
      const dy = e.changedTouches[0].clientY - _lastTouch.y;
      if (Math.hypot(dx, dy) < 10) {
        const n = _toNorm(e.changedTouches[0].clientX, e.changedTouches[0].clientY, canvasEl);
        _pick(n.x, n.y);
      }
    }, { passive: true });
  }

  return { init, register, setScene, select, deselect, update };

})();
