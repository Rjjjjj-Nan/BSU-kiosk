// ============================================================
// GZBBuilding.js
// Gregorio Zara Building
// 3-floor academic building with pitched red roof.
// Uses AcademicBuilding generic factory.
// ============================================================

'use strict';

const GZBBuilding = (() => {

  function build(scene) {
    // x:-4, z:-21, 3 floors, pitched red roof
    AcademicBuilding.build(scene, {
      x          : -4,
      z          : -21,
      w          : 10,
      d          : 5.5,
      floors     : 3,
      name       : 'GZB',
      info       : '3 Floors',
      pitchedRoof: true,
      plainGround: true,
    });

    // Pebble bed in front of GZB entrance
    const pebbleMat = new THREE.MeshStandardMaterial({ map: MaterialFactory.pebbleTexture(5,5), roughness: 0.92 });
    const gzbPeb    = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 3.5),
      pebbleMat
    );
    gzbPeb.rotation.x    = -Math.PI / 2;
    gzbPeb.position.set(-4, 0.03, -16.5);
    gzbPeb.receiveShadow = true;
    scene.add(gzbPeb);
  }

  return { build };
})();
