// ============================================================
// IdleManager.js
// Owns: idle timeout, idle overlay visibility.
// ============================================================

'use strict';

const IdleManager = (() => {

  const IDLE_TIMEOUT = 60_000; // 60 seconds
  let _timer = null;

  function _show() {
    if (typeof PanelManager !== 'undefined') PanelManager.close();
    if (typeof CameraController !== 'undefined') CameraController.reset();
    const overlay = document.getElementById('idle-overlay');
    if (overlay) overlay.classList.add('show');
  }

  function dismiss() {
    const overlay = document.getElementById('idle-overlay');
    if (overlay) overlay.classList.remove('show');
    reset();
  }

  function reset() {
    dismiss_silent();
    _timer = setTimeout(_show, IDLE_TIMEOUT);
  }

  function dismiss_silent() {
    clearTimeout(_timer);
  }

  function init() {
    document.addEventListener('touchstart', reset, { passive: true });
    // Also track mouse moves on kiosk to keep active
    document.addEventListener('mousemove', reset, { passive: true });
    
    const overlay = document.getElementById('idle-overlay');
    if (overlay) {
      overlay.addEventListener('click', dismiss);
    }
    reset();
  }

  return { init, reset, dismiss };
})();
