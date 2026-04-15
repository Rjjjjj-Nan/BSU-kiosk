// ============================================================
// CameraController.js
// Owns: orbit params, mouse/touch input, building-zoom
//       animations, view-preset shortcuts.
// ============================================================

'use strict';

const CameraController = (() => {

  let _camera;

  // ── Orbit state ───────────────────────────────────────────
  let theta  = 0.52;
  let phi    = 0.44;
  let radius = 105;
  let panX   =   9;
  let panZ   =  -3;

  const DEF = { theta: 0.52, phi: 0.44, radius: 105, panX: 9, panZ: -3 };

  let _drag  = false;
  let _rDrag = false;
  let _pm    = { x: 0, y: 0 };
  let _wasDrag = false;
  let _locked = false;

  const BLDG_CAMS = {
    TSB:    { x: -14,   z: -0.5, dist: 32, phi: 0.45, th:  1.45 },
    VMB:    { x:  -4,   z: -13,  dist: 34, phi: 0.45, th: -0.35 },
    GZB:    { x:  -4,   z: -21,  dist: 28, phi: 0.42, th:  3.14 },
    GYM:    { x:  9.47, z: -0.5, dist: 28, phi: 0.42, th: -1.75 },
    ABB:    { x: 17.47, z: -0.5, dist: 30, phi: 0.45, th:  2.40 },
    FACADE: { x:  -3,   z: 10.5, dist: 32, phi: 0.22, th:  0.02 },
  };

  function _update() {
    if (!_camera) return;
    _camera.position.set(
      panX + radius * Math.sin(theta) * Math.cos(phi),
      radius * Math.sin(phi),
      panZ + radius * Math.cos(theta) * Math.cos(phi)
    );
    _camera.lookAt(panX, 0, panZ);
  }

  function init(camera, canvasEl) {
    _camera = camera;

    canvasEl.addEventListener('mousedown', e => {
      if (_locked) return;
      _drag  = true;
      _rDrag = e.button === 2;
      _pm    = { x: e.clientX, y: e.clientY };
      _wasDrag = false;
      if (typeof IdleManager !== 'undefined') IdleManager.reset();
    });

    canvasEl.addEventListener('contextmenu', e => e.preventDefault());
    
    window.addEventListener('mouseup', () => { _drag = false; });
    
    window.addEventListener('mousemove', e => {
      if (!_drag || _locked) return;
      _wasDrag = true;
      const dx = e.clientX - _pm.x;
      const dy = e.clientY - _pm.y;
      if (_rDrag) {
        panX -= dx * 0.05;
        panZ -= dy * 0.05;
      } else {
        theta -= dx * 0.008;
        phi = Math.max(0.08, Math.min(1.35, phi - dy * 0.007));
      }
      _pm = { x: e.clientX, y: e.clientY };
      _update();
    });

    canvasEl.addEventListener('wheel', e => {
      if (_locked) return;
      radius = Math.max(10, Math.min(120, radius + e.deltaY * 0.06));
      _update();
    }, { passive: true });

    let _tc = [];
    canvasEl.addEventListener('touchstart', e => {
      if (_locked) return;
      _tc = [...e.touches];
      _wasDrag = false;
    }, { passive: true });

    canvasEl.addEventListener('touchmove', e => {
      if (_locked) { e.preventDefault(); return; }
      e.preventDefault();
      if (e.touches.length === 1) {
        theta -= (e.touches[0].clientX - _tc[0].clientX) * 0.008;
        phi    = Math.max(0.08, Math.min(1.35,
                   phi - (e.touches[0].clientY - _tc[0].clientY) * 0.007));
        _tc = [...e.touches];
        _update();
      } else if (e.touches.length === 2) {
        const d0 = Math.hypot(_tc[0].clientX-_tc[1].clientX,  _tc[0].clientY-_tc[1].clientY);
        const d1 = Math.hypot(e.touches[0].clientX-e.touches[1].clientX,
                              e.touches[0].clientY-e.touches[1].clientY);
        radius = Math.max(10, Math.min(120, radius - (d1 - d0) * 0.1));
        _tc = [...e.touches];
        _update();
      }
    }, { passive: false });

    _update();
  }

  function reset() {
    theta = DEF.theta; phi = DEF.phi; radius = DEF.radius;
    panX  = DEF.panX;  panZ = DEF.panZ;
    _update();
  }

  function setView(v) {
    if (v === 'top') { phi = 1.35; }
    else { reset(); }
    _update();
  }

  function zoomToBuilding(name) {
    const pos = BLDG_CAMS[name];
    if (!pos) return;
    const startT=theta, startP=phi, startR=radius, startX=panX, startZ=panZ;
    const dur=1500, start=performance.now();
    (function step(now) {
      const t = Math.min((now - start) / dur, 1);
      const e = t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2;
      theta  = startT + (pos.th   - startT) * e;
      phi    = startP + (pos.phi  - startP) * e;
      radius = startR + (pos.dist - startR) * e;
      panX   = startX + (pos.x   - startX) * e;
      panZ   = startZ + (pos.z   - startZ) * e;
      _update();
      if (t < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  function flyIn(onComplete) {
    _locked = true;

    const KF0 = { theta: -0.40, phi: 1.10, radius: 200, panX:  0, panZ: -5 };
    const KF1 = { theta:  0.15, phi: 0.65, radius: 130, panX:  5, panZ: -4 };
    const KF2 = { ...DEF };

    const ease = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
    const PHASE1_DUR = 2000;
    const PHASE2_DUR = 1800;
    const TOTAL      = PHASE1_DUR + PHASE2_DUR;

    theta = KF0.theta; phi = KF0.phi; radius = KF0.radius;
    panX  = KF0.panX;  panZ = KF0.panZ;
    _update();

    const startTime = performance.now();

    (function step(now) {
      const elapsed = now - startTime;
      if (elapsed < PHASE1_DUR) {
        const t = ease(Math.min(elapsed / PHASE1_DUR, 1));
        theta  = KF0.theta  + (KF1.theta  - KF0.theta)  * t;
        phi    = KF0.phi    + (KF1.phi    - KF0.phi)    * t;
        radius = KF0.radius + (KF1.radius - KF0.radius) * t;
        panX   = KF0.panX   + (KF1.panX   - KF0.panX)   * t;
        panZ   = KF0.panZ   + (KF1.panZ   - KF0.panZ)   * t;
      } else {
        const t = ease(Math.min((elapsed - PHASE1_DUR) / PHASE2_DUR, 1));
        theta  = KF1.theta  + (KF2.theta  - KF1.theta)  * t;
        phi    = KF1.phi    + (KF2.phi    - KF1.phi)    * t;
        radius = KF1.radius + (KF2.radius - KF1.radius) * t;
        panX   = KF1.panX   + (KF2.panX   - KF1.panX)   * t;
        panZ   = KF1.panZ   + (KF2.panZ   - KF1.panZ)   * t;
      }
      _update();
      if (elapsed < TOTAL) {
        requestAnimationFrame(step);
      } else {
        theta = KF2.theta; phi = KF2.phi; radius = KF2.radius;
        panX  = KF2.panX;  panZ = KF2.panZ;
        _update();
        _locked = false;
        if (onComplete) onComplete();
      }
    })(startTime);
  }

  function isLocked()    { return _locked; }
  function wasDragging() { return _wasDrag; }

  return { init, reset, setView, zoomToBuilding, flyIn, isLocked, wasDragging };

})();
