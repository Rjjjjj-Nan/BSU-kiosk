// ============================================================
// VMBBuilding.js
// Higher Education Building (VMB):
//   - 5-floor academic building with pitched roof
//   - Canopy, sign, banner panel + illuminated lights
//   - Landscaped entrance sections (two planting beds, walkways,
//     kerb striping) either side of the entrance opening
//   - Storage room annex on east end
//   - Electrical room + open garage further east
//   - East-side stair access
// ============================================================

'use strict';

const VMBBuilding = (() => {

  const POS_X = -4, POS_Z = -13;

  function build(scene) {
    // Main body via shared factory
    AcademicBuilding.build(scene, {
      x: POS_X, z: POS_Z, w:11, d:5.5, floors:5,
      name:'VMB', info:'5 Floors',
      pitchedRoof: true, plainGround: true,
    });

    _buildFacadeDecor(scene);
    _buildLandscaping(scene);
    _buildStorageRoom(scene);
    _buildElectricalRoom(scene);
    _buildGarage(scene);
    _buildEastStairs(scene);
  }

  // ── VMB-specific facade elements ─────────────────────────
  function _buildFacadeDecor(scene) {
    const fH=0.95, totalH=5*fH + 0.35;
    const vmbFrontZ = POS_Z + 5.5/2;

    // Dark column left of entrance
    const darkColMat = new THREE.MeshStandardMaterial({ color:0x707070, roughness:0.8, metalness:0.1 });
    const darkCol = new THREE.Mesh(new THREE.BoxGeometry(1.0, totalH, 1.7), darkColMat);
    darkCol.position.set(-6.2, totalH/2, vmbFrontZ+0.00); scene.add(darkCol);

    // Sign panel
    const panelMat = new THREE.MeshStandardMaterial({ color:0x909090, roughness:0.7 });
    const bgPanel  = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.35, 0.06), panelMat);
    bgPanel.position.set(-3.8, totalH-0.55, vmbFrontZ+0.45); scene.add(bgPanel);

    // Pendant lights along panel
    const lightBody = new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.3 });
    const lightGlow = new THREE.MeshStandardMaterial({ color:0xffffcc, emissive:0xffffaa, emissiveIntensity:1.2 });
    [-5.4,-4.8,-4.2,-3.6,-3.0,-2.4,-1.9].forEach(lx => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.10,8), lightBody);
      body.rotation.x=Math.PI/2; body.position.set(lx, totalH-1.25, vmbFrontZ+0.48); scene.add(body);
      const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.04,8), lightGlow);
      glow.rotation.x=Math.PI/2; glow.position.set(lx, totalH-1.25, vmbFrontZ+0.52); scene.add(glow);
    });

    // BSU logo on panel
    const logo = MaterialFactory.bsuLogo(0.85);
    logo.position.set(-5.27, totalH-0.55, vmbFrontZ+0.50); scene.add(logo);

    // Motto text
    const cvM=document.createElement('canvas'); cvM.width=512; cvM.height=200;
    const ctxM=cvM.getContext('2d'); ctxM.clearRect(0,0,512,200);
    ctxM.fillStyle='#ee2020'; ctxM.font='bold 42px Arial'; ctxM.textAlign='left';
    ctxM.fillText('Leading Innovation,',20,55);
    ctxM.fillText('Transforming Lives,',20,110);
    ctxM.fillText('Building the Nation',20,165);
    const mottoMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(cvM), transparent:true, depthWrite:false, side:THREE.DoubleSide,
    });
    const motto = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.1), mottoMat);
    motto.position.set(-3.4, totalH-0.55, vmbFrontZ+0.50); scene.add(motto);

    // Entrance canopy
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.25, 1.4),
      new THREE.MeshLambertMaterial({ color:0x888888 })
    );
    canopy.position.set(-3.8, 0.95+0.12, vmbFrontZ+0.7); canopy.castShadow=true; scene.add(canopy);
    const hebSign = MaterialFactory.signSprite('HIGHER EDUCATION BUILDING', 0.65);
    hebSign.position.set(-3.8, 0.95+0.28, vmbFrontZ+1.38); scene.add(hebSign);

    // Corner bushes
    const bushMat = new THREE.MeshLambertMaterial({ color:0x2d7a2d });
    [{dx:-0.3,dz:0},{dx:0.3,dz:0.2},{dx:0,dz:0.3},{dx:0.5,dz:0.2}].forEach(({dx,dz}) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.18,7,5), bushMat);
      bush.scale.y=0.7; bush.position.set(POS_X+11/2-0.6+dx, 0.18, vmbFrontZ+0.4+dz);
      bush.castShadow=true; scene.add(bush);
    });
  }

  function _buildLandscaping(scene) {
    const vmbFrontZ = POS_Z + 5.5/2;
    const buildingLeft  = POS_X - 11/2;
    const entranceLeft  = -5.1, entranceRight = -2.9;
    const stockRoomLeftEdge = (POS_X + 11/2 + 0.5) - (2.4/2);

    const leftSecW  = entranceLeft - buildingLeft;
    const leftSecCX = (buildingLeft + entranceLeft) / 2;
    const rightSecW = stockRoomLeftEdge - entranceRight;
    const rightSecCX= (entranceRight + stockRoomLeftEdge) / 2;

    [
      { cx: leftSecCX,  secW: leftSecW  },
      { cx: rightSecCX, secW: rightSecW },
    ].forEach(({ cx, secW }) => _makeSection(scene, cx, secW, vmbFrontZ));
  }

  function _makeSection(scene, cx, secW, vmbFrontZ) {
    const walkMat    = new THREE.MeshLambertMaterial({ color:0xc8c4be });
    const curbMat2   = new THREE.MeshLambertMaterial({ color:0xd0ccc4 });
    const soilMat    = new THREE.MeshLambertMaterial({ color:0x3a2010 });
    const borderMat  = new THREE.MeshLambertMaterial({ color:0x9a9490 });
    const kerbYellow = new THREE.MeshLambertMaterial({ color:0xf5c500 });
    const kerbBlack  = new THREE.MeshLambertMaterial({ color:0x111111 });
    const bushColors = [
      new THREE.MeshLambertMaterial({color:0x2e7d32}), new THREE.MeshLambertMaterial({color:0x388e3c}),
      new THREE.MeshLambertMaterial({color:0x1b5e20}), new THREE.MeshLambertMaterial({color:0x43a047}),
      new THREE.MeshLambertMaterial({color:0x33691e}),
    ];

    const sRise=0.22, wkH=sRise+0.08;

    const wk = new THREE.Mesh(new THREE.BoxGeometry(secW, wkH, 0.7), walkMat);
    wk.position.set(cx, wkH/2, vmbFrontZ+1.45);
    wk.castShadow=true; wk.receiveShadow=true; scene.add(wk);

    const curbFace = new THREE.Mesh(new THREE.BoxGeometry(secW, sRise, 0.06), curbMat2);
    curbFace.position.set(cx, sRise/2, vmbFrontZ+1.77); curbFace.castShadow=true; scene.add(curbFace);

    const kerbCount = Math.round(secW/0.62);
    const kerbW2 = secW / (kerbCount*2);
    for (let i=0; i<kerbCount*2; i++) {
      const kMat = i%2===0 ? kerbYellow : kerbBlack;
      const kerb = new THREE.Mesh(new THREE.BoxGeometry(kerbW2-0.02, 0.08, 0.20), kMat);
      kerb.position.set(cx - secW/2 + kerbW2*0.5 + i*kerbW2, sRise+wkH/2-sRise/2+0.04, vmbFrontZ+1.77);
      scene.add(kerb);
    }

    const border = new THREE.Mesh(new THREE.BoxGeometry(secW, 0.16, 1.2), borderMat);
    border.position.set(cx, 0.08, vmbFrontZ+0.55); border.castShadow=true; scene.add(border);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(secW-0.12, 0.10, 1.0), soilMat);
    soil.position.set(cx, 0.15, vmbFrontZ+0.55); scene.add(soil);

    [
      { count: Math.round(secW/0.85), zOff: 0.22, baseRadius: 0.19, rInc: 0.03, mOff: 0 },
      { count: Math.round(secW/1.05), zOff: 0.78, baseRadius: 0.14, rInc: 0.04, mOff: 2 },
      { count: Math.round(secW/1.40), zOff: 0.50, baseRadius: 0.12, rInc: 0.02, mOff: 1 },
    ].forEach(({ count, zOff, baseRadius, rInc, mOff }) => {
      for (let i=0; i<count; i++) {
        const bx  = cx - secW/2 + (secW-secW*(0.1+0.05))/(count-1||1)*i + secW*0.05;
        const br  = baseRadius + (i%3)*rInc;
        const bush= new THREE.Mesh(new THREE.SphereGeometry(br,8,6), bushColors[(i+mOff)%5]);
        bush.scale.set(1, 0.72, 1); bush.position.set(bx, 0.22, vmbFrontZ+zOff);
        bush.castShadow=true; scene.add(bush);
      }
    });
  }

  function _buildStorageRoom(scene) {
    const sW=2.4, sH=2.0, sD=3.2;
    const sX = POS_X + 11/2 + sW/2 + 0.5;
    const sZ = POS_Z;

    const whiteMat = new THREE.MeshLambertMaterial({ color:0xf0ece8 });
    const redMat   = new THREE.MeshLambertMaterial({ color:0xcc1818 });
    const darkMat  = new THREE.MeshLambertMaterial({ color:0x2a2a2a });
    const glassMat = new THREE.MeshStandardMaterial({ color:0x333333, roughness:0.3, metalness:0.1 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(sW, sH, sD), whiteMat);
    body.position.set(sX, sH/2, sZ); body.castShadow=true; body.receiveShadow=true; scene.add(body);

    [-1,1].forEach(s => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, sH, sD+0.1), redMat);
      col.position.set(sX+s*(sW/2-0.09), sH/2, sZ); col.castShadow=true; scene.add(col);
    });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(sW+0.3, 0.18, sD+0.4), darkMat);
    roof.position.set(sX, sH+0.09, sZ); roof.castShadow=true; scene.add(roof);

    const win = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.08), glassMat);
    win.position.set(sX-0.1, sH*0.55, sZ+sD/2+0.02); scene.add(win);
  }

  function _buildElectricalRoom(scene) {
    const eW=2.4, eH=2.0, eD=3.2, eY=1.2;
    const exX = 11.72 - eW/2;
    const exZ = -4.5 - 1.2 - 3.5/2 - 0.1;

    const eWhiteMat = new THREE.MeshLambertMaterial({ color:0xf2eeea });
    const eDarkMat  = new THREE.MeshLambertMaterial({ color:0x2a2a2a });
    const eMetalMat = new THREE.MeshStandardMaterial({ color:0x888888, roughness:0.4, metalness:0.6 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(eW, eH, eD), eWhiteMat);
    body.position.set(exX, eY+eH/2, exZ); body.castShadow=true; body.receiveShadow=true; scene.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(eW+0.3, 0.18, eD+0.3), eDarkMat);
    roof.position.set(exX, eY+eH+0.09, exZ); roof.castShadow=true; scene.add(roof);

    [-1,1].forEach(s => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, eH, 0.16), eWhiteMat);
      col.position.set(exX-eW/2-0.05, eY+eH/2, exZ+s*(eD/2-0.08)); col.castShadow=true; scene.add(col);
    });

    const dW=0.75, dH=1.55, dX=exX-eW/2-0.02, dZ=exZ+0.3;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.07, dH, dW), eMetalMat);
    door.position.set(dX, eY+dH/2+0.08, dZ); door.castShadow=true; scene.add(door);
  }

  function _buildGarage(scene) {
    const gW=2.4, gH=2.0, gD=3.2, gY=1.2;
    const eZcenter = -4.5 - 1.2 - 3.5/2 - 0.1;
    const gX = 11.77 - gW/2;
    const gZ = eZcenter - 3.5/2 - gD/2 - 1.0;

    const gWhiteMat = new THREE.MeshLambertMaterial({ color:0xf2eeea });
    const gDarkMat  = new THREE.MeshLambertMaterial({ color:0x2a2a2a });
    const gRedMat   = new THREE.MeshLambertMaterial({ color:0xcc1818 });

    const roof = new THREE.Mesh(new THREE.BoxGeometry(gW+0.3, 0.18, gD+0.3), gDarkMat);
    roof.position.set(gX, gY+gH+0.09, gZ); roof.castShadow=true; scene.add(roof);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, gH, gD), gWhiteMat);
    backWall.position.set(gX+gW/2, gY+gH/2, gZ); backWall.castShadow=true; scene.add(backWall);

    [-1,1].forEach(s => {
      const colFront = new THREE.Mesh(new THREE.BoxGeometry(0.18, gH, 0.18), gRedMat);
      colFront.position.set(gX-gW/2-0.05, gY+gH/2, gZ+s*(gD/2)); colFront.castShadow=true; scene.add(colFront);
      const colBack  = new THREE.Mesh(new THREE.BoxGeometry(0.18, gH, 0.18), gRedMat);
      colBack.position.set(gX+gW/2+0.05, gY+gH/2, gZ+s*(gD/2)); colBack.castShadow=true; scene.add(colBack);
    });
  }

  function _buildEastStairs(scene) {
    const pebbleMat = new THREE.MeshStandardMaterial({
      map: MaterialFactory.pebbleTexture(5,5), roughness:0.92,
    });
    const gzbPeb = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.5), pebbleMat);
    gzbPeb.rotation.x=-Math.PI/2; gzbPeb.position.set(-4, 0.03, -16.5);
    gzbPeb.receiveShadow=true; scene.add(gzbPeb);
  }

  return { build };
})();
