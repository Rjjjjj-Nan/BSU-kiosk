// ============================================================
// FacadeBuilding.js
// BSU Lipa Main Entrance Complex:
//   - Open facade portico with canopy and pillar lights
//   - Pedestrian gate (left) + vehicle gate (right)
//   - Office wing (left annex, with exit door & ramp)
//   - University shop (right annex)
//   - BSU granite monument (centre plaza)
//   - Entry steps + railings (centre)
//   - Traffic cone
//   - Facade floor extensions (office roof, shop roof)
//   - Support poles + railings above office & shop roofs
//   - Horizontal back-face walkway
//   - Perimeter connecting walls + fences
// ============================================================

'use strict';

const FacadeBuilding = (() => {

  const POS_X   = -4;
  const POS_Z   =  8;
  const PLAT_Y  =  1.2;

  function build(scene) {
    _buildFacade(scene);
    _buildRoofExtensions(scene);
    _buildSupportPoles(scene);
    _buildBackWalkway(scene);
    _buildPerimeterWalls(scene);
    _buildFences(scene);
  }

  // ── Main facade structure ────────────────────────────────
  function _buildFacade(scene) {
    const g = new THREE.Group();

    const MF = MaterialFactory;
    const whiteMat     = MF.std(0xf5f0eb,0.68);
    const charcoalMat  = MF.std(0x1e1e1e,0.75,0.05);
    const redMat       = MF.std(0xcc1818,0.55,0.0);
    const concMat      = MF.std(0xc0bab0,0.85);
    const concLightMat = MF.std(0xddd8ce,0.72);
    const steelMat     = MF.std(0xb8bcc0,0.3,0.7);
    const glassMat     = new THREE.MeshStandardMaterial({ color:0x5a9ab8, transparent:true, opacity:0.78, roughness:0.04, metalness:0.15 });
    const graniteMat   = MF.std(0x111418,0.3,0.25);
    const greenMat     = MF.std(0x2e7d32,0.9);
    const gateMat      = MF.std(0x111111,0.5,0.4);
    const pillarMat    = MF.std(0xe0ddd8,0.65);
    const canopyWhiteU = MF.std(0xfafafa,0.55);
    const orangeMat    = MF.std(0xff5500,0.7);

    const stoneTex  = MF.stoneTexture();
    stoneTex.wrapS=stoneTex.wrapT=THREE.RepeatWrapping; stoneTex.repeat.set(2,2);
    const stoneMat  = new THREE.MeshStandardMaterial({ map:stoneTex, roughness:0.88 });

    const bW=7, bH=2.2, bD=4.5;
    const offW=3.2, offH=bH, offD=bD*0.6;
    const offX = -(bW/2+offW/2+0.02);
    const offZ0 = bD/2 - offD/2;
    const shopW=4.5, shopH=bH*0.96, shopD=bD*0.6;
    const shopX  = bW/2+shopW/2+0.02;
    const shopRightEdge = shopX+shopW/2;
    const shopFrontZ = bD/2;
    const shopY0 = bD/2-shopD/2;

    // ── Main body walls ────────────────────────────────────
    const bodySouthL = new THREE.Mesh(new THREE.BoxGeometry(4.83,bH,0.18), whiteMat);
    bodySouthL.position.set(-1.135,bH/2,bD/2); bodySouthL.castShadow=true; bodySouthL.receiveShadow=true; g.add(bodySouthL);
    const bodySouthR = new THREE.Mesh(new THREE.BoxGeometry(0.72,bH,0.18), whiteMat);
    bodySouthR.position.set(3.14,bH/2,bD/2); bodySouthR.castShadow=true; bodySouthR.receiveShadow=true; g.add(bodySouthR);

    // Ceiling & floor slabs
    const bodyCeil  = new THREE.Mesh(new THREE.BoxGeometry(bW,0.18,bD), whiteMat);
    bodyCeil.position.set(0,bH,0); bodyCeil.castShadow=true; bodyCeil.receiveShadow=true; g.add(bodyCeil);
    const bodyFloor = new THREE.Mesh(new THREE.BoxGeometry(bW,0.18,bD), whiteMat);
    bodyFloor.position.set(0,0.09,0); bodyFloor.receiveShadow=true; g.add(bodyFloor);

    // Click target
    bodySouthL.userData = { name:'FACADE', info:'BSU Lipa — Main Entrance' };
    PickingManager.register(bodySouthL);

    // ── Facade pillars ─────────────────────────────────────
    const pilH = bH+1.1;
    [-bW*0.44,-bW*0.14,bW*0.14,bW*0.44].forEach(px => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.46,pilH,0.46), pillarMat);
      pil.position.set(px,pilH/2,bD/2+0.14); pil.castShadow=true; g.add(pil);
      const pb = new THREE.Mesh(new THREE.BoxGeometry(0.58,0.15,0.58), concMat);
      pb.position.set(px,0.075,bD/2+0.14); g.add(pb);
      const pc = new THREE.Mesh(new THREE.BoxGeometry(0.58,0.15,0.58), concMat);
      pc.position.set(px,pilH+0.075,bD/2+0.14); g.add(pc);
      // Wall lamp
      const lampBody = new THREE.Mesh(new THREE.BoxGeometry(0.10,0.20,0.22), MF.std(0x111111,0.4,0.3));
      lampBody.position.set(px-0.20,pilH*0.42,bD/2+0.36); g.add(lampBody);
      const lampDiff = new THREE.Mesh(new THREE.BoxGeometry(0.07,0.07,0.10), MF.std(0xffeeaa,0.3,0.1));
      lampDiff.position.set(px-0.20,pilH*0.42,bD/2+0.47); g.add(lampDiff);
    });

    // ── Canopy slab ────────────────────────────────────────
    const canopyW=bW+0.8, canopyD=bD+3.0, canopyH=0.42, canopyY=bH+0.55;
    const canopySlab = new THREE.Mesh(new THREE.BoxGeometry(canopyW,canopyH,canopyD), charcoalMat);
    canopySlab.position.set(0,canopyY,0.8); canopySlab.castShadow=true; g.add(canopySlab);
    const canopyUnder = new THREE.Mesh(new THREE.BoxGeometry(canopyW-0.04,0.05,canopyD-0.04), canopyWhiteU);
    canopyUnder.position.set(0,canopyY-canopyH/2+0.025,0.8); g.add(canopyUnder);

    // Canopy ceiling lights
    const lightMat    = MF.std(0xffffee,0.1,0.0);
    const lightRingMat= MF.std(0x888888,0.4,0.5);
    [[-2.5,0.4],[-0.8,0.4],[0.8,0.4],[2.5,0.4],[-2.5,2.6],[-0.8,2.6],[0.8,2.6],[2.5,2.6]].forEach(([lx,lz]) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,0.04,10), lightRingMat);
      ring.position.set(lx,canopyY-canopyH/2+0.01,lz); g.add(ring);
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.10,0.10,0.03,10), lightMat);
      bulb.position.set(lx,canopyY-canopyH/2+0.025,lz); g.add(bulb);
    });

    const canopyFrontZ = 0.8+canopyD/2-0.14;
    const frontEdge = new THREE.Mesh(new THREE.BoxGeometry(canopyW,canopyH+0.12,0.28), charcoalMat);
    frontEdge.position.set(0,canopyY,canopyFrontZ); frontEdge.castShadow=true; g.add(frontEdge);
    const uniSign = MaterialFactory.signSprite3D('BATANGAS STATE UNIVERSITY', 0.78);
    uniSign.position.set(0,canopyY+canopyH/2+0.18,canopyFrontZ-0.08); g.add(uniSign);

    // ── Rear roof + parapet ────────────────────────────────
    const rearRoofY=bH+1.2, rearRoofH=0.22;
    const rearRoof = new THREE.Mesh(new THREE.BoxGeometry(bW+0.4,rearRoofH,bD+0.5), concLightMat);
    rearRoof.position.set(0,rearRoofY,0); rearRoof.castShadow=true; g.add(rearRoof);

    [-2.8,-0.9,0.9,2.8].forEach(fx => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18,rearRoofY-canopyY-0.1,0.18), redMat);
      fin.position.set(fx,(rearRoofY+canopyY)/2,bD/2-0.2); fin.castShadow=true; g.add(fin);
    });

    const parH=0.45;
    [
      [bW+0.42,parH,0.16, 0,           rearRoofY+parH/2+0.1,  bD/2+0.22],
      [bW+0.42,parH,0.16, 0,           rearRoofY+parH/2+0.1, -(bD/2+0.22)],
      [0.16,parH,bD+0.42,  bW/2+0.20,  rearRoofY+parH/2+0.1, 0],
      [0.16,parH,bD+0.42, -(bW/2+0.20),rearRoofY+parH/2+0.1, 0],
    ].forEach(([pw,ph,pd,px,py,pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(pw,ph,pd), concLightMat);
      p.position.set(px,py,pz); g.add(p);
    });

    _buildOfficeWing(g, offX, offH, offD, offZ0, bD, whiteMat, concMat, concLightMat, glassMat, stoneMat, steelMat, redMat, MF);
    _buildEntrySteps(g, bD, concMat, steelMat);
    _buildMonument(g, concMat, redMat, graniteMat, greenMat, MF);
    _buildUniversityShop(g, shopX, shopH, shopD, shopFrontZ, shopY0, shopRightEdge, whiteMat, charcoalMat, concLightMat, glassMat, MF);
    _buildVehicleGate(g, shopRightEdge, pillarMat, charcoalMat, gateMat, whiteMat, MF);
    _buildPedestrianGate(g, offX, offW, pillarMat, charcoalMat, gateMat, whiteMat, MF);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.12,0.36,8), orangeMat);
    cone.position.set(1.5,0.18,bD/2+6.4); g.add(cone);
    const coneBase = new THREE.Mesh(new THREE.BoxGeometry(0.28,0.05,0.28), orangeMat);
    coneBase.position.set(1.5,0.025,bD/2+6.4); g.add(coneBase);

    g.position.set(POS_X, PLAT_Y, POS_Z);
    scene.add(g);

    const lbl = MaterialFactory.buildingLabel('FACADE','Main Entrance');
    lbl.position.set(POS_X, PLAT_Y+bH+3.2, POS_Z);
    scene.add(lbl);
    LabelManager.register(lbl);
  }

  function _buildOfficeWing(g, offX, offH, offD, offZ0, bD, whiteMat, concMat, concLightMat, glassMat, stoneMat, steelMat, redMat, MF) {
    const wallT=0.18;
    const offSL = new THREE.Mesh(new THREE.BoxGeometry(2.22,offH,wallT), whiteMat);
    offSL.position.set(-5.61,offH/2,offZ0+offD/2); offSL.castShadow=true; offSL.receiveShadow=true; g.add(offSL);
    const offSR = new THREE.Mesh(new THREE.BoxGeometry(0.18,offH,wallT), whiteMat);
    offSR.position.set(-3.61,offH/2,offZ0+offD/2); offSR.castShadow=true; offSR.receiveShadow=true; g.add(offSR);
    const offST = new THREE.Mesh(new THREE.BoxGeometry(0.8,offH-2.0,wallT), whiteMat);
    offST.position.set(-4.1,2.0+(offH-2.0)/2,offZ0+offD/2); offST.castShadow=true; offST.receiveShadow=true; g.add(offST);
    const offBN = new THREE.Mesh(new THREE.BoxGeometry(3.2,offH,wallT), whiteMat);
    offBN.position.set(offX,offH/2,offZ0-offD/2); offBN.castShadow=true; offBN.receiveShadow=true; g.add(offBN);
    const offBW = new THREE.Mesh(new THREE.BoxGeometry(wallT,offH,offD), whiteMat);
    offBW.position.set(offX-3.2/2,offH/2,offZ0); offBW.castShadow=true; offBW.receiveShadow=true; g.add(offBW);
    const offBE = new THREE.Mesh(new THREE.BoxGeometry(wallT,offH,offD), whiteMat);
    offBE.position.set(offX+3.2/2,offH/2,offZ0); offBE.castShadow=true; offBE.receiveShadow=true; g.add(offBE);

    [-5.61,-3.61].forEach((xp, i) => {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(i===0?2.22:0.18,offH*0.45,0.12), stoneMat);
      sp.position.set(xp,offH*0.22,offZ0+offD/2+0.05); g.add(sp);
    });

    const wW=1.05, wH=offH*0.40, wZ=offZ0+offD/2+0.18, wY=offH*0.64, wX=-5.6;
    const wFrameMat = MF.std(0xfafafa,0.6);
    [[wW+0.20,0.12,0.14,wX,wY+wH/2+0.06,wZ],[wW+0.20,0.12,0.14,wX,wY-wH/2-0.06,wZ],
     [0.12,wH+0.24,0.14,wX-wW/2-0.06,wY,wZ],[0.12,wH+0.24,0.14,wX+wW/2+0.06,wY,wZ]
    ].forEach(([fw,fh,fd,fx,fy,fz]) => {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(fw,fh,fd), wFrameMat); fr.position.set(fx,fy,fz); g.add(fr);
    });
    const wGlass = new THREE.Mesh(new THREE.BoxGeometry(wW,wH,0.07), glassMat);
    wGlass.position.set(wX,wY,wZ+0.03); g.add(wGlass);

    const offRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2+0.2,0.18,4.7), concLightMat);
    offRoof.position.set(offX,offH+0.09,0); offRoof.castShadow=true; g.add(offRoof);

    _buildExitRamp(g, concMat, steelMat, offZ0, offD);
  }

  function _buildExitRamp(g, concMat, steelMat, offZ0, offD) {
    const sN=4, sH=0.12, sD=0.46, totalRise=sH*sN;
    const rampW=0.9, rCX=-4.1;
    const rZhi=2.43, rZlo=3.94, rLen=rZlo-rZhi, rCZ=(rZlo+rZhi)/2;
    const rAng=Math.atan2(totalRise,rLen);
    const rSlab = new THREE.Mesh(new THREE.BoxGeometry(rampW,0.10,rLen), concMat);
    rSlab.rotation.x=rAng; rSlab.position.set(rCX,totalRise*0.5+0.05,rCZ);
    rSlab.castShadow=true; g.add(rSlab);

    const landing = new THREE.Mesh(new THREE.BoxGeometry(rampW+0.4,0.10,0.52), concMat);
    landing.position.set(rCX,0.05,offZ0+offD/2+0.26); g.add(landing);

    [-1,1].forEach(s => {
      const rx = rCX + s*(rampW/2+0.04);
      [rZlo-0.22, rCZ, rZhi+0.22].forEach(pz => {
        const frac=(pz-rZhi)/rLen, hy=totalRise*(1-frac);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,0.44,8), steelMat);
        post.position.set(rx,hy+0.25,pz); g.add(post);
      });
      const railGrp = new THREE.Group();
      railGrp.position.set(rx,totalRise*0.5+0.48,rCZ);
      railGrp.rotation.x=rAng;
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,rLen+0.10,8), steelMat);
      tube.rotation.x=Math.PI/2; railGrp.add(tube); g.add(railGrp);
    });
  }

  function _buildEntrySteps(g, bD, concMat, steelMat) {
    const sN=4, sH=0.12, sD=0.46, sW=1.5, sx=2.03;
    const totalRise=sH*sN;
    for (let i=0; i<sN; i++) {
      const stepH=sH*(sN-i);
      const step = new THREE.Mesh(new THREE.BoxGeometry(sW,stepH,sD), concMat);
      step.position.set(sx,stepH/2,bD/2+sD/2+i*sD); step.castShadow=true; g.add(step);
    }
    [-1,1].forEach(s => {
      const topZ=bD/2+sD/2, botZ=bD/2+sD*sN-sD/2;
      const topY=totalRise+0.38, botY=sH+0.38;
      const pT = new THREE.Mesh(new THREE.BoxGeometry(0.05,0.44,0.05), steelMat);
      pT.position.set(sx+s*(sW/2+0.06),topY-0.22,topZ); g.add(pT);
      const pB = new THREE.Mesh(new THREE.BoxGeometry(0.05,0.28,0.05), steelMat);
      pB.position.set(sx+s*(sW/2+0.06),botY-0.14,botZ); g.add(pB);
      const rLen2=Math.hypot(botZ-topZ,topY-botY);
      const rail2 = new THREE.Mesh(new THREE.BoxGeometry(0.04,0.04,rLen2), steelMat);
      rail2.rotation.x=Math.atan2(topY-botY,botZ-topZ);
      rail2.position.set(sx+s*(sW/2+0.06),(topY+botY)/2,(topZ+botZ)/2); g.add(rail2);
    });
  }

  function _buildMonument(g, concMat, redMat, graniteMat, greenMat, MF) {
    const monW=3.5, monH=2.0, monD=0.38, monX=-1.15, monZ=2.5;
    const monPlinth = new THREE.Mesh(new THREE.BoxGeometry(monW+0.4,0.22,1.0), concMat);
    monPlinth.position.set(monX,0.11,monZ); g.add(monPlinth);
    const monSlab = new THREE.Mesh(new THREE.BoxGeometry(monW,monH,monD), graniteMat);
    monSlab.position.set(monX,monH/2+0.22,monZ); monSlab.castShadow=true; g.add(monSlab);

    [[monW+0.12,0.10,monD+0.06,monX,monH+0.27,monZ],[monW+0.12,0.10,monD+0.06,monX,0.26,monZ],
     [0.10,monH+0.12,monD+0.06,monX-monW/2-0.04,monH/2+0.22,monZ],
     [0.10,monH+0.12,monD+0.06,monX+monW/2+0.04,monH/2+0.22,monZ]
    ].forEach(([fw,fh,fd,fx,fy,fz]) => {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(fw,fh,fd), redMat);
      fr.position.set(fx,fy,fz); g.add(fr);
    });

    const logo = MF.bsuLogo(1.2);
    logo.position.set(monX,monH*0.62+0.22,monZ+monD/2+0.14); g.add(logo);
    const lipaSprite = MF.signSprite('LIPA CITY', 0.55);
    lipaSprite.position.set(monX,0.56,monZ+monD/2+0.16); g.add(lipaSprite);

    [-monW/2+0.2,-monW/2+0.88,monX,monW/2-0.88,monW/2-0.2].forEach((ox,i) => {
      const br = 0.19+(i===2?0.02:0);
      const bush = new THREE.Mesh(new THREE.SphereGeometry(br,8,6), greenMat);
      bush.position.set(monX+ox,0.22+br*0.78,2.8); bush.scale.set(1,0.80,1);
      bush.castShadow=true; g.add(bush);
    });
  }

  function _buildUniversityShop(g, shopX, shopH, shopD, shopFrontZ, shopY0, shopRightEdge, whiteMat, charcoalMat, concLightMat, glassMat, MF) {
    const stoneTex2 = MF.stoneTexture();
    stoneTex2.wrapS=stoneTex2.wrapT=THREE.RepeatWrapping; stoneTex2.repeat.set(3,2);
    const shopStoneMat = new THREE.MeshStandardMaterial({ map:stoneTex2, roughness:0.88 });

    const shopBody = new THREE.Mesh(new THREE.BoxGeometry(4.5,shopH,shopD), whiteMat);
    shopBody.position.set(shopX,shopH/2,shopY0); shopBody.castShadow=true; shopBody.receiveShadow=true; g.add(shopBody);

    const stoneH = shopH*0.33;
    const shopStoneBase = new THREE.Mesh(new THREE.BoxGeometry(4.5,stoneH,0.11), shopStoneMat);
    shopStoneBase.position.set(shopX,stoneH/2,shopFrontZ+0.04); g.add(shopStoneBase);

    const shopSign = MF.signSprite('UNIVERSITY SHOP', 0.52);
    shopSign.position.set(shopX,shopH*0.84,shopFrontZ+0.32); g.add(shopSign);

    const wH2=shopH*0.48, wW2=1.0, wY2=stoneH+(shopH-stoneH)*0.5;
    [4.27,5.77,7.27].forEach(wx => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(wW2,wH2,0.09), glassMat);
      win.position.set(wx,wY2,shopFrontZ+0.06); g.add(win);
      const wFrameMat2 = MF.std(0xfafafa,0.6);
      [[wW2+0.18,0.12,0.10,wx,wY2+wH2/2+0.06,shopFrontZ+0.05],
       [wW2+0.18,0.12,0.10,wx,wY2-wH2/2-0.06,shopFrontZ+0.05],
       [0.12,wH2+0.18,0.10,wx-wW2/2-0.06,wY2,shopFrontZ+0.05],
       [0.12,wH2+0.18,0.10,wx+wW2/2+0.06,wY2,shopFrontZ+0.05]
      ].forEach(([fw,fh,fd,fx,fy,fz]) => {
        const fr = new THREE.Mesh(new THREE.BoxGeometry(fw,fh,fd), wFrameMat2);
        fr.position.set(fx,fy,fz); g.add(fr);
      });
      const vm = new THREE.Mesh(new THREE.BoxGeometry(0.05,wH2,0.06), MF.std(0xfafafa,0.6));
      vm.position.set(wx,wY2,shopFrontZ+0.07); g.add(vm);
    });

    const shopRoof = new THREE.Mesh(new THREE.BoxGeometry(4.5+0.2,0.20,5.2), MF.std(0xcccccc,0.75));
    shopRoof.position.set(shopX,shopH+0.10,0.25); shopRoof.castShadow=true; g.add(shopRoof);
    const shopFascia = new THREE.Mesh(new THREE.BoxGeometry(4.5+0.2,0.26,0.18), charcoalMat);
    shopFascia.position.set(shopX,shopH-0.02,shopFrontZ+0.6); g.add(shopFascia);
  }

  function _buildVehicleGate(g, shopRightEdge, pillarMat, charcoalMat, gateMat, whiteMat, MF) {
    const capMat = MF.std(0xb0a888,0.85);
    const rgLP=shopRightEdge+1.0, rgW=3.0, rgRP=rgLP+rgW, rgCX=(rgLP+rgRP)/2, rgPH=2.8;
    [[rgLP,rgPH],[rgRP,rgPH]].forEach(([px,ph]) => {
      const gp = new THREE.Mesh(new THREE.BoxGeometry(0.5,ph,0.5), pillarMat);
      gp.position.set(px,ph/2,0); g.add(gp);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62,0.15,0.62), charcoalMat);
      cap.position.set(px,ph+0.075,0); g.add(cap);
    });
    const rgBar = new THREE.Mesh(new THREE.BoxGeometry(rgW+0.4,0.18,0.30), charcoalMat);
    rgBar.position.set(rgCX,rgPH-0.08,0); g.add(rgBar);
    const rgBarCount=Math.round(rgW/0.52);
    for(let i=0;i<rgBarCount;i++){
      const bx=rgLP+(i+0.5)*(rgW/rgBarCount);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07,1.9,0.07), gateMat);
      bar.position.set(bx,0.95,0); g.add(bar);
    }
    [0.3,0.95,1.6].forEach(fy => {
      const rl = new THREE.Mesh(new THREE.BoxGeometry(rgW,0.06,0.07), gateMat);
      rl.position.set(rgCX,fy,0); g.add(rl);
    });
    [[shopRightEdge, rgLP],[rgRP, 15.72]].forEach(([xS,xE]) => {
      const len=xE-xS, cx=(xS+xE)/2;
      const cw = new THREE.Mesh(new THREE.BoxGeometry(len,1.8,0.30), whiteMat);
      cw.position.set(cx,0.90,0); g.add(cw);
      const cwCap = new THREE.Mesh(new THREE.BoxGeometry(len+0.02,0.14,0.32), capMat);
      cwCap.position.set(cx,1.87,0); g.add(cwCap);
    });
  }

  function _buildPedestrianGate(g, offX, offW, pillarMat, charcoalMat, gateMat, whiteMat, MF) {
    const capMat = MF.std(0xb0a888,0.85);
    const sM = MF.std(0xb8bcc0,0.3,0.7);
    const pgCX=-10.5, pgPH=2.8, pgHalfW=2.0;
    [[pgCX-pgHalfW,pgPH],[pgCX+pgHalfW,pgPH]].forEach(([px,ph]) => {
      const gp = new THREE.Mesh(new THREE.BoxGeometry(0.5,ph,0.5), pillarMat);
      gp.position.set(px,ph/2,0); g.add(gp);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62,0.15,0.62), charcoalMat);
      cap.position.set(px,ph+0.075,0); g.add(cap);
    });
    const pgGateW=pgHalfW*2;
    const pgBarCount=Math.round(pgGateW/0.52);
    for(let i=0;i<pgBarCount;i++){
      const bx=(pgCX-pgHalfW)+(i+0.5)*(pgGateW/pgBarCount);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07,1.9,0.07), gateMat);
      bar.position.set(bx,0.95,0); g.add(bar);
    }
    [0.30,0.95,1.60].forEach(fy => {
      const rl = new THREE.Mesh(new THREE.BoxGeometry(pgGateW,0.06,0.07), gateMat);
      rl.position.set(pgCX,fy,0); g.add(rl);
    });
    const pgBeam = new THREE.Mesh(new THREE.BoxGeometry(pgGateW+0.4,0.18,0.30), charcoalMat);
    pgBeam.position.set(pgCX,2.72,0); g.add(pgBeam);

    const wallStart=pgCX+pgHalfW+0.26;
    const wallEnd  =offX-offW/2-0.02;
    const gateW=0.9, gateCX=(wallStart+wallEnd)/2;
    const gateL=gateCX-gateW/2, gateR=gateCX+gateW/2;
    const lenL=gateL-wallStart;
    const cwLL = new THREE.Mesh(new THREE.BoxGeometry(lenL,1.8,0.30), whiteMat);
    cwLL.position.set((wallStart+gateL)/2,0.90,0); g.add(cwLL);
    const cwLLcap = new THREE.Mesh(new THREE.BoxGeometry(lenL,0.14,0.32), capMat);
    cwLLcap.position.set((wallStart+gateL)/2,1.87,0); g.add(cwLLcap);
    const lenR=wallEnd-gateR;
    const cwLR = new THREE.Mesh(new THREE.BoxGeometry(lenR,1.8,0.30), whiteMat);
    cwLR.position.set((gateR+wallEnd)/2,0.90,0); g.add(cwLR);
    const cwLRcap = new THREE.Mesh(new THREE.BoxGeometry(lenR,0.14,0.32), capMat);
    cwLRcap.position.set((gateR+wallEnd)/2,1.87,0); g.add(cwLRcap);

    const gateH=1.8, gatePanelW=gateW-0.08;
    [gateL+0.04, gateR-0.04].forEach(px => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,gateH,8), sM);
      post.position.set(px,gateH/2,0); g.add(post);
    });
    [-0.3,-0.1,0.1,0.3].forEach(dx => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05,gateH-0.1,0.05), sM);
      bar.position.set(gateCX+dx,gateH/2,0); g.add(bar);
    });
    [0.04, gateH-0.04].forEach(ry => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(gatePanelW,0.06,0.06), sM);
      rail.position.set(gateCX,ry,0); g.add(rail);
    });
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(gatePanelW,0.05,0.05), sM);
    midRail.position.set(gateCX,gateH*0.5,0); g.add(midRail);
  }

  function _buildRoofExtensions(scene) {
    const floorMat = new THREE.MeshLambertMaterial({ color:0xf2eeea });
    const floorH=0.08, floorY=1.34;

    const offFloorW = new THREE.Mesh(new THREE.BoxGeometry(3.2,floorH,1.8), floorMat);
    offFloorW.position.set(-9.12, floorY, 6.65);
    offFloorW.receiveShadow=true; scene.add(offFloorW);

    const shopFloorW = new THREE.Mesh(new THREE.BoxGeometry(4.5,floorH,1.8), floorMat);
    shopFloorW.position.set(1.77, floorY, 6.65);
    shopFloorW.receiveShadow=true; scene.add(shopFloorW);
  }

  function _buildSupportPoles(scene) {
    const poleR=0.12, poleH=2.38;
    const poleY=1.38+poleH/2;
    const poleMat = new THREE.MeshLambertMaterial({ color:0xe0ddd8 });
    const sM = new THREE.MeshStandardMaterial({ color:0xb8bcc0, roughness:0.3, metalness:0.7 });
    const floorY=1.2, postH=0.88;

    [[-10.72,5.65],[-7.52,5.65],[-4.0,5.65],[-0.48,5.65],[4.02,5.65]].forEach(([px,pz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(poleR,poleR,poleH,10), poleMat);
      pole.position.set(px, poleY, pz);
      pole.castShadow=true; scene.add(pole);
    });

    {
      const railLen=2.8, railZ=5.65;
      [-10.52,-9.92,-9.12,-8.32,-7.72].forEach(px => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,postH,8), sM);
        post.position.set(px, floorY+postH/2, railZ); scene.add(post);
      });
      const topRail=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,railLen,8), sM);
      topRail.rotation.z=Math.PI/2; topRail.position.set(-9.12, floorY+postH, railZ); scene.add(topRail);
      const midRail=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,railLen,8), sM);
      midRail.rotation.z=Math.PI/2; midRail.position.set(-9.12, floorY+postH*0.55, railZ); scene.add(midRail);
    }

    {
      const railLen=4.66, railZ=5.65;
      [-0.56,0.65,1.77,2.89,4.10].forEach(px => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,postH,8), sM);
        post.position.set(px, floorY+postH/2, railZ); scene.add(post);
      });
      const topRail=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,railLen,8), sM);
      topRail.rotation.z=Math.PI/2; topRail.position.set(1.77, floorY+postH, railZ); scene.add(topRail);
      const midRail=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,railLen,8), sM);
      midRail.rotation.z=Math.PI/2; midRail.position.set(1.77, floorY+postH*0.55, railZ); scene.add(midRail);
    }

    {
      const railX1=-7.58, railX2=-4.3, railZ=5.65;
      const railLen=railX2-railX1;
      const postCount=Math.ceil(railLen/1.2);
      for(let i=0;i<=postCount;i++){
        const px=railX1+i*(railLen/postCount);
        const post=new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,postH,8), sM);
        post.position.set(px, floorY+postH/2, railZ); scene.add(post);
      }
      const topRail=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,railLen,8), sM);
      topRail.rotation.z=Math.PI/2; topRail.position.set(railX1+railLen/2, floorY+postH, railZ); scene.add(topRail);
      const midRail=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,railLen,8), sM);
      midRail.rotation.z=Math.PI/2; midRail.position.set(railX1+railLen/2, floorY+postH*0.55, railZ); scene.add(midRail);
    }
  }

  function _buildBackWalkway(scene) {
    const wY=1.2, wZface=5.75, wWidth=0.7;
    const wXmin=-10.72, wXmax=4.02;
    const wLen=wXmax-wXmin, wXC=(wXmin+wXmax)/2;
    const sRise=0.22, wkH=sRise+0.08;
    const walkMat = new THREE.MeshLambertMaterial({ color:0xc8c4be });
    const curbMat = new THREE.MeshLambertMaterial({ color:0xd0ccc4 });

    const wkW = new THREE.Mesh(new THREE.BoxGeometry(wLen,wkH,wWidth), walkMat);
    wkW.position.set(wXC, wY+wkH/2, wZface-wWidth/2);
    wkW.castShadow=true; wkW.receiveShadow=true; scene.add(wkW);
    const curbW = new THREE.Mesh(new THREE.BoxGeometry(wLen,sRise,0.06), curbMat);
    curbW.position.set(wXC, wY+sRise/2, wZface-wWidth-0.03);
    curbW.castShadow=true; scene.add(curbW);
  }

  function _buildPerimeterWalls(scene) {
    const connMat = new THREE.MeshLambertMaterial({ color:0xf2eeea });
    const capMat  = new THREE.MeshStandardMaterial({ color:0xb0a888, roughness:0.85 });
    const cw = new THREE.Mesh(new THREE.BoxGeometry(2.0,3.2,0.30), connMat);
    cw.position.set((-18.5+-16.5)/2, 1.6, 8.0); cw.castShadow=true; scene.add(cw);
    const cwCap = new THREE.Mesh(new THREE.BoxGeometry(2.02,0.14,0.32), capMat);
    cwCap.position.set((-18.5+-16.5)/2, 3.27, 8.0); scene.add(cwCap);
  }

  function _buildFences(scene) {
    const wallMat = new THREE.MeshLambertMaterial({ color:0xe0ddd8 });
    const barMat  = new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.4, metalness:0.7 });
    const capMat  = new THREE.MeshLambertMaterial({ color:0xd0cdc8 });

    const fH=2.2, fBH=0.8;

    const fenceDefs = [
      { axis:'ew', x1:11.82,  x2:21.5,   z:8.0  },
      { axis:'ns', x:21.5,    z1:-25.0, z2:8.0  },
      { axis:'ew', x1:-18.5,  x2:21.5,   z:-25.0 },
      { axis:'ns', x:-18.5,   z1:-25.0, z2:8.0  },
    ];

    fenceDefs.forEach(f => {
      if (f.axis === 'ew') {
        const len=f.x2-f.x1, cx=(f.x1+f.x2)/2;
        const base = new THREE.Mesh(new THREE.BoxGeometry(len,fH,0.30), wallMat);
        base.position.set(cx,fH/2,f.z); base.castShadow=true; scene.add(base);
        const barCount=Math.floor(len/0.45);
        for(let i=0;i<=barCount;i++){
          const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,fBH,6), barMat);
          bar.position.set(f.x1+i*(len/barCount),fH+fBH/2,f.z); scene.add(bar);
        }
        const rail=new THREE.Mesh(new THREE.BoxGeometry(len,0.06,0.06), barMat);
        rail.position.set(cx,fH+fBH,f.z); scene.add(rail);
        for(let px=f.x1;px<=f.x2+0.1;px+=3.0){
          const pil=new THREE.Mesh(new THREE.BoxGeometry(0.22,fH+fBH+0.15,0.30), wallMat);
          pil.position.set(px,(fH+fBH+0.15)/2,f.z); pil.castShadow=true; scene.add(pil);
          const cap=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.10,0.36), capMat);
          cap.position.set(px,fH+fBH+0.22,f.z); scene.add(cap);
        }
      } else {
        const len=Math.abs(f.z2-f.z1), cz=(f.z1+f.z2)/2;
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.30,fH,len), wallMat);
        base.position.set(f.x,fH/2,cz); base.castShadow=true; scene.add(base);
        const barCount=Math.floor(len/0.45);
        for(let i=0;i<=barCount;i++){
          const pz=f.z1+i*(len/barCount);
          const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,fBH,6), barMat);
          bar.position.set(f.x,fH+fBH/2,pz); scene.add(bar);
        }
        const rail=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.06,len), barMat);
        rail.position.set(f.x,fH+fBH,cz); scene.add(rail);
        for(let pz=f.z1;pz<=f.z2+0.1;pz+=3.0){
          const pil=new THREE.Mesh(new THREE.BoxGeometry(0.30,fH+fBH+0.15,0.22), wallMat);
          pil.position.set(f.x,(fH+fBH+0.15)/2,pz); pil.castShadow=true; scene.add(pil);
          const cap=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.10,0.28), capMat);
          cap.position.set(f.x,fH+fBH+0.22,pz); scene.add(cap);
        }
      }
    });
  }

  return { build };
})();
