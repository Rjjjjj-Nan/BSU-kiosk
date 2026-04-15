// ============================================================
// GroundBuilder.js
// Owns: all ground planes, the raised campus platform,
//       platform curbs & skirts, perimeter trees, campus
//       roads (incline + grass wedge), GYM/FACADE pebble
//       strips, and connecting concrete fills.
// ============================================================

'use strict';

const GroundBuilder = (() => {

  function build(scene) {
    const MF = MaterialFactory;

    const grassMat    = new THREE.MeshLambertMaterial({ map: MF.grassTexture(18,18) });
    const concreteMat = new THREE.MeshLambertMaterial({ map: MF.concreteTexture(6,6) });
    const pebbleMat   = new THREE.MeshStandardMaterial({ map: MF.pebbleTexture(5,5), roughness:0.92 });
    const richDirtTex = MF.richDirtTexture(7,7);
    const platMat     = new THREE.MeshStandardMaterial({ map: richDirtTex, roughness:0.96 });
    const platPaveMat = new THREE.MeshStandardMaterial({
      map: richDirtTex, roughness:0.96,
      polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1,
    });

    MF.ground(scene, 120, 120, 0, 0, grassMat, 0.0);
    MF.ground(scene, 48, 44, -2, -4, concreteMat, 0.01);

    const EDGE   = 60;
    const CLIFF_H = 3.0;
    const CLIFF_T = 1.5;

    const cliffMat = new THREE.MeshStandardMaterial({
      map: MF.richDirtTexture(8, 2),
      roughness: 0.96,
    });

    const cS = new THREE.Mesh(new THREE.BoxGeometry(120 + CLIFF_T*2, CLIFF_H, CLIFF_T), cliffMat);
    cS.position.set(0, -CLIFF_H/2, EDGE + CLIFF_T/2);
    cS.castShadow = true; scene.add(cS);

    const cN = new THREE.Mesh(new THREE.BoxGeometry(120 + CLIFF_T*2, CLIFF_H, CLIFF_T), cliffMat);
    cN.position.set(0, -CLIFF_H/2, -EDGE - CLIFF_T/2);
    cN.castShadow = true; scene.add(cN);

    const cE = new THREE.Mesh(new THREE.BoxGeometry(CLIFF_T, CLIFF_H, 120), cliffMat);
    cE.position.set(EDGE + CLIFF_T/2, -CLIFF_H/2, 0);
    cE.castShadow = true; scene.add(cE);

    const cW = new THREE.Mesh(new THREE.BoxGeometry(CLIFF_T, CLIFF_H, 120), cliffMat);
    cW.position.set(-EDGE - CLIFF_T/2, -CLIFF_H/2, 0);
    cW.castShadow = true; scene.add(cW);

    const platLeft  = -18.5, platRight = 11.72;
    const platW     = platRight - platLeft;
    const platXC    = (platLeft + platRight) / 2;
    const platZmin  = -4.5, platZmax = 3.5;
    const platD     = platZmax - platZmin;
    const platZC    = (platZmin + platZmax) / 2;

    const plat = new THREE.Mesh(new THREE.BoxGeometry(platW, 1.2, platD), platMat);
    plat.position.set(platXC, 0.6, platZC);
    plat.castShadow=true; plat.receiveShadow=true; scene.add(plat);

    const platPave = new THREE.Mesh(new THREE.PlaneGeometry(platW, platD), platPaveMat);
    platPave.rotation.x=-Math.PI/2; platPave.position.set(platXC, 1.22, platZC);
    platPave.receiveShadow=true; scene.add(platPave);

    const facadePlatD = 10.5;
    const facadePlat  = new THREE.Mesh(new THREE.BoxGeometry(platW, 1.2, facadePlatD), platMat);
    facadePlat.position.set(platXC, 0.6, 8.75);
    facadePlat.castShadow=true; facadePlat.receiveShadow=true; scene.add(facadePlat);
    const facadePave = new THREE.Mesh(new THREE.PlaneGeometry(platW, facadePlatD), platPaveMat);
    facadePave.rotation.x=-Math.PI/2; facadePave.position.set(platXC, 1.22, 8.75);
    facadePave.receiveShadow=true; scene.add(facadePave);

    _buildPlatformCurb(scene, platXC, platLeft, platRight, platZmin, platMat);
    _buildPebbleStrips(scene, pebbleMat);
    _buildRoad(scene);
    _buildTrees(scene);
  }

  function _buildPlatformCurb(scene, platXC, platLeft, platRight, platZmin, platMat) {
    const platW  = platRight - platLeft;
    const curbMat  = new THREE.MeshLambertMaterial({ color: 0xb8b4ae });
    const skirtMat = new THREE.MeshLambertMaterial({ color: 0x9a8a72 });
    const curbH = 1.2, curbT = 0.18, skirtW = 1.2;

    const totalZ1  = platZmin;
    const totalZ2  = 8.75 + 10.5/2;
    const totalDepth = totalZ2 - totalZ1;
    const totalZC    = (totalZ1 + totalZ2) / 2;

    const curbDefs = [
      [curbT, curbH, totalDepth, platLeft - curbT/2, curbH/2, totalZC],
      [curbT, curbH, totalDepth, platRight + curbT/2, curbH/2, totalZC],
      [platW + curbT*2, curbH, curbT, platXC, curbH/2, platZmin - curbT/2],
      [platW + curbT*2, curbH, curbT, platXC, curbH/2, totalZ2 + curbT/2],
    ];
    curbDefs.forEach(([w,h,d,x,y,z]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), curbMat);
      m.position.set(x,y,z); m.castShadow=true; scene.add(m);
    });

    const skirtDefs = [
      [skirtW, totalDepth, platLeft - curbT - skirtW/2, 0.01, totalZC],
      [skirtW, totalDepth, platRight + curbT + skirtW/2, 0.01, totalZC],
    ];
    skirtDefs.forEach(([w, depth, x, y, z]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, depth), skirtMat);
      m.rotation.x=-Math.PI/2; m.position.set(x,y,z); m.receiveShadow=true; scene.add(m);
    });
    {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(platW + skirtW*2, skirtW), skirtMat);
      m.rotation.x=-Math.PI/2; m.position.set(platXC,0.01,platZmin - curbT - skirtW/2);
      m.receiveShadow=true; scene.add(m);
    }
    {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(platW + skirtW*2, skirtW), skirtMat);
      m.rotation.x=-Math.PI/2; m.position.set(platXC,0.01,totalZ2 + curbT + skirtW/2);
      m.receiveShadow=true; scene.add(m);
    }
  }

  function _buildPebbleStrips(scene, pebbleMat) {
    const strips = [
      [ 3,   18.5,  5.8,   3.5,  1.26],
      [ 4.5, 19,    9.47,  3.8,  1.26],
      [17.74, 6,   -3.4,  11.0,  1.26],
      [ 9,   10.5,-14.0,   8.75, 1.26],
      [ 3.68,10.5,  9.88,  8.75, 1.26],
      [21.22, 4.5,  1.11,  5.75, 1.26],
      [ 2.57, 6.0,  6.755,11.0,  1.26],
    ];
    strips.forEach(([w, d, x, z, y]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pebbleMat);
      m.rotation.x=-Math.PI/2; m.position.set(x, y, z);
      m.receiveShadow=true; scene.add(m);
    });
  }

  function _buildRoad(scene) {
    const roadTex = MaterialFactory.roadTexture(4, 2);
    const roadMat = new THREE.MeshLambertMaterial({ map: roadTex });
    const rD=6.0, wz=-7.5, rH=1.2;

    const flatRoad = new THREE.Mesh(new THREE.BoxGeometry(19.0, 0.05, rD), roadMat);
    flatRoad.position.set(-7.0, 0.02, wz); flatRoad.receiveShadow=true; scene.add(flatRoad);

    const inclineStartX=2.5, inclineEndX=11.72;
    const inclineW=inclineEndX-inclineStartX, inclineCX=inclineStartX+inclineW/2;
    const verts = new Float32Array([
      -inclineW/2, 0,    rD/2,   inclineW/2, 0,    rD/2,
       inclineW/2, 0,   -rD/2,  -inclineW/2, 0,   -rD/2,
      -inclineW/2, 0.02, rD/2,   inclineW/2, rH,   rD/2,
       inclineW/2, rH,  -rD/2,  -inclineW/2, 0.02,-rD/2,
    ]);
    const idx = new Uint16Array([0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,3,6,2,3,7,6,0,4,7,0,7,3,1,2,6,1,6,5]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(verts,3));
    geo.setIndex(new THREE.BufferAttribute(idx,1));
    geo.computeVertexNormals();
    const wedge = new THREE.Mesh(geo, roadMat);
    wedge.position.set(inclineCX, 0, wz); wedge.receiveShadow=true; wedge.castShadow=true; scene.add(wedge);

    _buildGrassWedge(scene, inclineStartX, rD, rH, wz);
  }

  function _buildGrassWedge(scene, inclineStartX, rD, rH, wz) {
    const grassTex = MaterialFactory.grassTexture(6,6);
    const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness:0.95 });

    const flatGrass = new THREE.Mesh(new THREE.BoxGeometry(19.0, 0.05, rD), grassMat);
    flatGrass.position.set(-7.0, 0.02, wz - rD); flatGrass.receiveShadow=true; scene.add(flatGrass);

    const gW=9.22, gCX=inclineStartX+gW/2;
    const gVerts = new Float32Array([
      -gW/2,0,  -rD/2,      gW/2,0, -rD/2,
       gW/2,0,  -rD/2-rD,  -gW/2,0, -rD/2-rD,
      -gW/2,0.02,-rD/2,     gW/2,rH,-rD/2,
       gW/2,rH, -rD/2-rD,  -gW/2,0.02,-rD/2-rD,
    ]);
    const gIdx = new Uint16Array([0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,2,3,7,2,7,6,0,4,7,0,7,3,1,2,6,1,6,5]);
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.BufferAttribute(gVerts,3));
    gGeo.setIndex(new THREE.BufferAttribute(gIdx,1));
    gGeo.computeVertexNormals();
    const grassWedge = new THREE.Mesh(gGeo, grassMat);
    grassWedge.position.set(gCX, 0, wz); grassWedge.receiveShadow=true; grassWedge.castShadow=true; scene.add(grassWedge);

    const gExt = new THREE.Mesh(new THREE.PlaneGeometry(40.0, 14.5), grassMat);
    gExt.rotation.x=-Math.PI/2; gExt.position.set(1.5, 0.02, -17.75);
    gExt.receiveShadow=true; scene.add(gExt);

    const gEast = new THREE.Mesh(new THREE.PlaneGeometry(9.73, 6.0), grassMat);
    gEast.rotation.x=-Math.PI/2; gEast.position.set(16.635, 0.02, -13.5);
    gEast.receiveShadow=true; scene.add(gEast);
  }

  function _buildTrees(scene) {
    const trunkMat   = new THREE.MeshLambertMaterial({ color: 0x5c3d1e });
    const foliageMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });
    const treePositions = [
      [-22,-18,1.3],[-24,-10,1.1],[-20,-26,1.2],[-24,-3,1.0],[-22,10,1.2],[-20,18,1.1],
      [ 20,-18,1.2],[ 22,-10,1.0],[ 18,-26,1.3],[ 22,-3,1.1],[ 20,12,1.2],[ 22,20,1.0],
      [ -6,-28,1.1],[  0,-30,1.3],[  6,-28,1.0],[ 14,-26,1.2],
      [-10, 22,1.1],[-18, 20,1.2],[ 22, 22,1.0],[ 26, 20,1.1],
    ];
    treePositions.forEach(([x, z, s]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1*s, 0.16*s, 0.9*s, 7), trunkMat);
      trunk.position.set(x, 0.45*s, z);
      scene.add(trunk);
      const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.72*s, 7, 6), foliageMat);
      foliage.position.set(x, 1.55*s, z);
      foliage.castShadow = true;
      scene.add(foliage);
    });
  }

  return { build };
})();
