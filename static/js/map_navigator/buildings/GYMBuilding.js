// ============================================================
// GYMBuilding.js
// ============================================================
'use strict';

const GYMBuilding = (() => {

  const PLAT_Y = 1.2;

  function build(scene) {
    _buildGym(scene);
    _buildSideWalkways(scene);
    _buildBridge(scene);
    _buildFlowerBed(scene);
  }

  function _buildGym(scene) {
    const x=9.47, z=-0.5;
    const w=8, d=4.5, bH=4.2;
    const lowerH = bH*0.42;
    const upperH = bH - lowerH;
    const g = new THREE.Group();

    const whiteMat    = new THREE.MeshStandardMaterial({ color:0xf2eeea, roughness:0.72 });
    const redMat      = new THREE.MeshStandardMaterial({ color:0xd42020, roughness:0.22, metalness:0.18 });
    const darkRedMat  = new THREE.MeshStandardMaterial({ color:0x8a1010, roughness:0.65 });
    const brickMat    = new THREE.MeshStandardMaterial({ color:0x7a2818, roughness:0.88 });
    const charcoalMat = new THREE.MeshStandardMaterial({ color:0x1e1e1e, roughness:0.7 });
    const glassMat    = new THREE.MeshStandardMaterial({ color:0x5a9ab8, transparent:true, opacity:0.82, roughness:0.04, metalness:0.15 });
    const concMat     = new THREE.MeshStandardMaterial({ color:0xc0b8aa, roughness:0.9 });
    const roofMat     = new THREE.MeshStandardMaterial({ color:0x2a2a2a, roughness:0.85 });
    const mullionMat  = new THREE.MeshStandardMaterial({ color:0xd8d4cc, roughness:0.6 });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w+0.4, 0.32, d+0.4), concMat);
    plinth.position.y=0.16; plinth.castShadow=true; g.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, bH, d), whiteMat);
    body.position.y = bH/2+0.32; body.castShadow=true; body.receiveShadow=true; g.add(body);
    body.userData = { name:'GYM', info:'Gymnasium' };
    PickingManager.register(body);

    [-1,1].forEach(side => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, bH+0.3, d+0.15), brickMat);
      col.position.set(side*(w/2+0.25), bH/2+0.32, 0); col.castShadow=true; g.add(col);
    });

    const curtainW = w - 1.4;
    const curtain  = new THREE.Mesh(new THREE.BoxGeometry(curtainW, lowerH, 0.10), glassMat);
    curtain.position.set(0, lowerH/2+0.32, d/2+0.06); g.add(curtain);

    const mullionCount = Math.round(curtainW/0.68);
    for (let i=0; i<=mullionCount; i++) {
      const mx = -curtainW/2 + i*(curtainW/mullionCount);
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, lowerH, 0.14), mullionMat);
      mullion.position.set(mx, lowerH/2+0.32, d/2+0.07); g.add(mullion);
    }
    const hMullion = new THREE.Mesh(new THREE.BoxGeometry(curtainW, 0.06, 0.12), mullionMat);
    hMullion.position.set(0, lowerH*0.5+0.32, d/2+0.07); g.add(hMullion);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(w+0.12, 0.18, 0.22), concMat);
    sill.position.set(0, lowerH+0.09+0.32, d/2+0.07); sill.castShadow=true; g.add(sill);

    const base = new THREE.Mesh(new THREE.BoxGeometry(w+0.1, 0.30, d+0.1), concMat);
    base.position.set(0, 0.15+0.32, 0); g.add(base);

    const band = new THREE.Mesh(new THREE.BoxGeometry(w-0.8, 0.26, 0.16), darkRedMat);
    band.position.set(0, lowerH+0.13+0.32, d/2+0.05); band.castShadow=true; g.add(band);

    const panelW = w*0.24;
    const panel  = new THREE.Mesh(new THREE.BoxGeometry(panelW, upperH-0.08, 0.12), charcoalMat);
    panel.position.set(-w/2+panelW/2+0.32, lowerH+upperH/2+0.32, d/2+0.05); panel.castShadow=true; g.add(panel);

    const frameH = upperH-0.06;
    [
      [panelW+0.10, 0.12, 0.14, -w/2+panelW/2+0.32, lowerH+frameH+0.04+0.32, d/2+0.06],
      [panelW+0.10, 0.12, 0.14, -w/2+panelW/2+0.32, lowerH+0.04+0.32,        d/2+0.06],
      [0.12, frameH, 0.14,      -w/2+0.30,           lowerH+frameH/2+0.32,    d/2+0.06],
      [0.12, frameH, 0.14,      -w/2+panelW+0.36,    lowerH+frameH/2+0.32,    d/2+0.06],
    ].forEach(([fw,fh,fd,fx,fy,fz]) => {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(fw,fh,fd), redMat);
      fr.position.set(fx,fy,fz); g.add(fr);
    });

    const louverZoneX = -w/2 + panelW + 0.75;
    const louverZoneW = w - panelW - 1.1;
    const finCount    = Math.round(louverZoneW / 0.40);
    const finH=upperH*0.88, finD=0.62;
    for (let i=0; i<finCount; i++) {
      const fx = louverZoneX + (i+0.5)*(louverZoneW/finCount);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, finH, finD), redMat);
      fin.rotation.x=0.38; fin.position.set(fx, lowerH+upperH*0.5+0.32, d/2+finD*0.38);
      fin.castShadow=true; g.add(fin);
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w+0.9, 0.26, d+0.6), roofMat);
    roof.position.y = bH+0.32+0.13; roof.castShadow=true; g.add(roof);
    const roofAccent = new THREE.Mesh(new THREE.BoxGeometry(w+0.9, 0.10, d+0.6), redMat);
    roofAccent.position.y = bH+0.32+0.28; g.add(roofAccent);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(w+0.9, 0.12, 0.55), concMat);
    lip.position.set(0, bH+0.32-0.06, d/2+0.55); lip.castShadow=true; g.add(lip);

    g.position.set(x, PLAT_Y, z);
    g.rotation.y = -Math.PI/2;
    scene.add(g);

    const lbl = MaterialFactory.buildingLabel('GYM','Gymnasium');
    lbl.position.set(x, PLAT_Y+bH+2.2, z);
    scene.add(lbl);
    LabelManager.register(lbl);
  }

  function _buildSideWalkways(scene) {
    const walkMat     = new THREE.MeshLambertMaterial({ color:0xc8c4be });
    const curbFaceMat = new THREE.MeshLambertMaterial({ color:0xd0ccc4 });
    const steelMat    = new THREE.MeshStandardMaterial({ color:0xb8bcc0, roughness:0.3, metalness:0.7 });
    const sRise=0.22, wkH=sRise+0.08;

    const gymFace=7.50, gymZ1=-5.7, gymZ2=4.0;
    const secLen=gymZ2-gymZ1, gymZC=(gymZ1+gymZ2)/2;
    const wk = new THREE.Mesh(new THREE.BoxGeometry(1.5, wkH, secLen), walkMat);
    wk.position.set(gymFace-0.45, PLAT_Y+wkH/2, gymZC); wk.castShadow=true; wk.receiveShadow=true; scene.add(wk);
    const curbW = new THREE.Mesh(new THREE.BoxGeometry(0.06, sRise, secLen), curbFaceMat);
    curbW.position.set(gymFace-0.77, PLAT_Y+sRise/2, gymZC); curbW.castShadow=true; scene.add(curbW);

    const southZ = -4.5;
    const gymXC=9.47, gymSouthW=4.5;
    const wkS = new THREE.Mesh(new THREE.BoxGeometry(gymSouthW, wkH, 1.2), walkMat);
    wkS.position.set(gymXC, PLAT_Y+wkH/2, southZ-0.55); wkS.castShadow=true; wkS.receiveShadow=true; scene.add(wkS);
    const curbS = new THREE.Mesh(new THREE.BoxGeometry(gymSouthW, sRise, 0.06), curbFaceMat);
    curbS.position.set(gymXC, PLAT_Y+sRise/2, southZ-1.07); curbS.castShadow=true; scene.add(curbS);

    _buildSouthRailing(scene, steelMat, southZ, gymXC, gymSouthW, PLAT_Y+wkH);
    _buildNorthDoor(scene);
  }

  function _buildSouthRailing(scene, steelMat, southZ, gymXC, gymSouthW, railBaseY) {
    const postH=0.44;
    const railH = railBaseY + postH;
    const northEdgeZ = southZ - 1.10;
    const eastEdgeX  = gymXC + gymSouthW/2 - 0.05;
    const railX1 = gymXC - gymSouthW/2;
    const railLen = eastEdgeX - railX1;

    const postCount = Math.ceil(railLen/1.0);
    for(let i=0;i<=postCount;i++){
      const px = railX1 + i*(railLen/postCount);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,postH,8), steelMat);
      post.position.set(px, railH-postH/2, northEdgeZ); scene.add(post);
    }
    const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,railLen,8), steelMat);
    topRail.rotation.z=Math.PI/2; topRail.position.set(railX1+railLen/2, railH, northEdgeZ); scene.add(topRail);
    const midRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,railLen,8), steelMat);
    midRail.rotation.z=Math.PI/2; midRail.position.set(railX1+railLen/2, railH-postH*0.45, northEdgeZ); scene.add(midRail);

    const eRailZ1=southZ-0.05, eRailZ2=northEdgeZ;
    const eRailLen=Math.abs(eRailZ2-eRailZ1), eRailCZ=(eRailZ1+eRailZ2)/2;
    const ePostCount=Math.ceil(eRailLen/0.5);
    for(let i=0;i<=ePostCount;i++){
      const pz=eRailZ1-i*(eRailLen/ePostCount);
      const post=new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,postH,8),steelMat);
      post.position.set(eastEdgeX,railH-postH/2,pz); scene.add(post);
    }
    const eTopRail=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,eRailLen,8),steelMat);
    eTopRail.rotation.x=Math.PI/2; eTopRail.position.set(eastEdgeX,railH,eRailCZ); scene.add(eTopRail);
    const eMidRail=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,eRailLen,8),steelMat);
    eMidRail.rotation.x=Math.PI/2; eMidRail.position.set(eastEdgeX,railH-postH*0.45,eRailCZ); scene.add(eMidRail);
  }

  function _buildNorthDoor(scene) {
    const frameMat = new THREE.MeshLambertMaterial({ color:0xd0ccc4 });
    const doorMat  = new THREE.MeshStandardMaterial({ color:0x4a4a4a, roughness:0.6, metalness:0.3 });
    const dW=0.9, dH=1.8, dX=11.0, dY=PLAT_Y+dH/2, dZ=-5.0;
    [-1,1].forEach(s => {
      const fs = new THREE.Mesh(new THREE.BoxGeometry(0.1, dH+0.1, 0.14), frameMat);
      fs.position.set(dX+s*(dW/2+0.05), dY, dZ); scene.add(fs);
    });
    const ft = new THREE.Mesh(new THREE.BoxGeometry(dW+0.2, 0.1, 0.14), frameMat);
    ft.position.set(dX, PLAT_Y+dH+0.05, dZ); scene.add(ft);
    const dp = new THREE.Mesh(new THREE.BoxGeometry(dW, dH, 0.12), doorMat);
    dp.position.set(dX, dY, dZ); scene.add(dp);
  }

  function _buildBridge(scene) {
    const bridgeX=13.47, bridgeW=3.5, bridgeD=2.2, bridgeZ=-0.5;
    const floor2Y = PLAT_Y;
    const bRoofMat = new THREE.MeshLambertMaterial({ color:0xcc1818 });
    const concMat  = new THREE.MeshLambertMaterial({ color:0xd0ccc4 });
    const steelMat = new THREE.MeshStandardMaterial({ color:0xb8bcc0, roughness:0.3, metalness:0.7 });

    const bFloor = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.14, bridgeD), concMat);
    bFloor.position.set(bridgeX, floor2Y, bridgeZ); bFloor.castShadow=true; scene.add(bFloor);

    const postH=0.55;
    [-1,1].forEach(side => {
      const railZ = bridgeZ + side*(bridgeD/2-0.05);
      [-1,-0.33,0.33,1].forEach(t => {
        const post=new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,postH,8), steelMat);
        post.position.set(bridgeX+t*(bridgeW/2-0.1), floor2Y+postH/2, railZ); scene.add(post);
      });
      const top=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,bridgeW,8), steelMat);
      top.rotation.z=Math.PI/2; top.position.set(bridgeX, floor2Y+postH, railZ); scene.add(top);
      const mid=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,bridgeW,8), steelMat);
      mid.rotation.z=Math.PI/2; mid.position.set(bridgeX, floor2Y+postH*0.55, railZ); scene.add(mid);
    });

    const bRoof = new THREE.Mesh(new THREE.BoxGeometry(bridgeW+0.2, 0.14, bridgeD+0.2), bRoofMat);
    bRoof.position.set(bridgeX, floor2Y+0.95*0.82, bridgeZ); bRoof.castShadow=true; scene.add(bRoof);

    [-1,1].forEach(side => {
      const col=new THREE.Mesh(new THREE.BoxGeometry(0.22, floor2Y, 0.22), concMat);
      col.position.set(bridgeX+side*(bridgeW/2-0.15), floor2Y/2, bridgeZ); scene.add(col);
    });
  }

  function _buildFlowerBed(scene) {
    const fbX=-0.4, fbZ=-5.1, fbW=2.0, fbD=0.9, fbH=0.18;
    const bedBaseY = PLAT_Y;
    const borderMat = new THREE.MeshLambertMaterial({ color:0x8a7560 });
    const soilMat   = new THREE.MeshLambertMaterial({ color:0x4a3020 });
    const bushMats  = [
      new THREE.MeshLambertMaterial({color:0x2e7d32}), new THREE.MeshLambertMaterial({color:0x388e3c}),
      new THREE.MeshLambertMaterial({color:0x1b5e20}), new THREE.MeshLambertMaterial({color:0x43a047}),
      new THREE.MeshLambertMaterial({color:0x33691e}),
    ];
    const border = new THREE.Mesh(new THREE.BoxGeometry(fbW+0.14, fbH, fbD+0.14), borderMat);
    border.position.set(fbX, bedBaseY+fbH/2, fbZ); border.castShadow=true; scene.add(border);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(fbW, fbH*0.7, fbD), soilMat);
    soil.position.set(fbX, bedBaseY+fbH*0.85, fbZ); scene.add(soil);

    const bushPositions = [
      {x:fbX-0.78,z:fbZ-0.22,r:0.18,m:0},{x:fbX-0.45,z:fbZ-0.20,r:0.20,m:1},
      {x:fbX-0.10,z:fbZ-0.22,r:0.18,m:2},{x:fbX+0.22,z:fbZ-0.20,r:0.20,m:3},
      {x:fbX+0.55,z:fbZ-0.22,r:0.18,m:4},{x:fbX+0.78,z:fbZ-0.18,r:0.16,m:0},
      {x:fbX-0.68,z:fbZ+0.00,r:0.20,m:2},{x:fbX-0.35,z:fbZ+0.02,r:0.22,m:0},
      {x:fbX+0.00,z:fbZ+0.00,r:0.22,m:1},{x:fbX+0.35,z:fbZ+0.02,r:0.22,m:3},
      {x:fbX+0.68,z:fbZ+0.00,r:0.20,m:4},
    ];
    bushPositions.forEach(({x,z,r,m}) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(r,8,6), bushMats[m]);
      bush.scale.set(1,0.78,1); bush.position.set(x, bedBaseY+fbH+r*0.65, z);
      bush.castShadow=true; scene.add(bush);
    });
  }

  return { build };
})();
