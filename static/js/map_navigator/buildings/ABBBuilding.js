// ============================================================
// ABBBuilding.js
// Admin & Academic Building
// 5-floor academic building on the east side of campus.
// Uses AcademicBuilding generic factory.
// ============================================================

'use strict';

const ABBBuilding = (() => {

  function build(scene) {
    AcademicBuilding.build(scene, {
      x          : 17.47,
      z          : -0.5,
      w          : 8,
      d          : 4.5,
      floors     : 5,
      name       : 'ABB',
      info       : '5 Floors',
      pitchedRoof: true,
      rotY       : -Math.PI / 2,
      brickCenter: true,
    });
  }

  return { build };
})();
