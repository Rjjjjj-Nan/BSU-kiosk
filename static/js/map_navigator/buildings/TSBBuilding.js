// ============================================================
// TSBBuilding.js
// The Technology & Science Building:
//   - 5-floor tower with deep balcony overhangs & railings
//   - Four prominent red columns on entrance face
//   - Ground-floor curtain-glass lobby
//   - Exterior elevator shaft + cover panel (east side)
//   - Landscaped forecourt with flag poles & flower beds
//   - Campus ramp (inclined access road) between TSB & GYM
// ============================================================

'use strict';

const TSBBuilding = (() => {

  const FLOOR_H = 0.95;
  const FLOORS  = 5;
  const BH      = FLOORS * FLOOR_H;
  const POS_X   = -14;
  const POS_Z   = -0.5;
  const PLAT_Y  =  1.2; // platform height

  function build(scene) {
    _buildTower(scene);
    _buildElevatorShaft(scene);
    _buildForecourt(scene);
    _buildRamp(scene);
  }

  // ── Main tower ────────────────────────────────────────────
  function _buildTower(scene) {
    const w=8, d=4.5;
    const g = new THREE.Group();

    // Materials
    const whiteMat  = new THREE.MeshStandardMaterial({ color:0xf4f0ec, roughness:0.72 });
    const redMat    = new THREE.MeshStandardMaterial({ color:0xd42020, roughness:0.22, metalness:0.18 });
    const winMat    = new THREE.MeshStandardMaterial({ color:0x6aaec8, transparent:true, opacity:0.80, roughness:0.05, metalness:0.12 });
    const slabMat   = new THREE.MeshStandardMaterial({ color:0xd8d2c8, roughness:0.82 });
    const railMat   = new THREE.MeshStandardMaterial({ color:0xb8b4ac, roughness:0.75 });
    const roofMat   = new THREE.MeshStandardMaterial({ color:0x2a2a2a, roughness:0.85 });
    const glassMat  = new THREE.MeshStandardMaterial({ color:0x5a9ab8, transparent:true, opacity:0.78, roughness:0.04, metalness:0.15 });
    const concMat   = new THREE.MeshStandardMaterial({ color:0xc8c4bc, roughness:0.88 });

    // Base plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w+0.4, 0.32, d+0.4), concMat);
    plinth.position.y=0.16; plinth.castShadow=true; g.add(plinth);

    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, BH, d), whiteMat);
    body.position.y = BH/2+0.32; body.castShadow=true; body.receiveShadow=true; g.add(body);
    body.userData = { name:'TSB', info:'5 Floors' };
    PickingManager.register(body);

    // Red columns (4 on front face)
    const colXs = [-w*0.38, -w*0.10, w*0.10, w*0.38];
    colXs.forEach(cx => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, BH+0.3, 0.62), redMat);
      col.position.set(cx, BH/2+0.32, d/2+0.22); col.castShadow=true; g.add(col);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.22, 0.78), concMat);
      base.position.set(cx, 0.11+0.32, d/2+0.22); g.add(base);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.22, 0.78), redMat);
      cap.position.set(cx, BH+0.32+0.11, d/2+0.22); g.add(cap);
    });

    const bayXs = [-w*0.26, 0, w*0.26];

    for (let f = 0; f < FLOORS; f++) {
      const fy = f * FLOOR_H + 0.32;

      // Floor slab / balcony
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w+0.35, 0.18, 0.60), slabMat);
      slab.position.set(0, fy+0.09, d/2+0.24); slab.castShadow=true; g.add(slab);

      // Balcony railing (floors 2+)
      if (f > 0) {
        _addBalconyRail(g, w, fy, d, railMat);
      }

      // Windows per bay
      bayXs.forEach(wx => {
        if (f === 0) {
          // Ground floor: curtain glass on side bays, lobby opening centre
          if (wx !== 0) {
            const gwin = new THREE.Mesh(new THREE.BoxGeometry(w*0.22, FLOOR_H*0.72, 0.09), glassMat);
            gwin.position.set(wx, fy+FLOOR_H*0.42, d/2+0.07); g.add(gwin);
            const gfr = new THREE.Mesh(new THREE.BoxGeometry(w*0.22+0.10, 0.08, 0.12), slabMat);
            gfr.position.set(wx, fy+FLOOR_H*0.78, d/2+0.07); g.add(gfr);
          }
        } else {
          // Upper floors: standard inset windows
          _addUpperWindow(g, wx, fy, w, d, winMat, slabMat);
        }
      });

      // Back-face windows (upper floors only)
      if (f > 0) {
        bayXs.forEach(wx => {
          const win = new THREE.Mesh(new THREE.BoxGeometry(w*0.18, FLOOR_H*0.50, 0.08), winMat);
          win.position.set(wx, f*FLOOR_H+FLOOR_H*0.55+0.32, -d/2-0.05); g.add(win);
        });
      }
    }

    // Roof slab
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(w+0.70, 0.24, d+0.50), roofMat);
    roofSlab.position.set(0, BH+0.32+0.12, 0); roofSlab.castShadow=true; g.add(roofSlab);
    const roofAccent = new THREE.Mesh(new THREE.BoxGeometry(w+0.70, 0.10, d+0.50), redMat);
    roofAccent.position.set(0, BH+0.32+0.27, 0); g.add(roofAccent);

    // Parapet
    const parMat = new THREE.MeshStandardMaterial({ color:0xe8e2d8, roughness:0.8 });
    [
      [w+0.72,0.55,0.20,  0,          BH+0.32+0.51,  d/2+0.22],
      [w+0.72,0.55,0.20,  0,          BH+0.32+0.51, -(d/2+0.22)],
      [0.20,0.55,d+0.44,  w/2+0.30,   BH+0.32+0.51, 0],
      [0.20,0.55,d+0.44, -(w/2+0.30), BH+0.32+0.51, 0],
    ].forEach(([pw,ph,pd,px,py,pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(pw,ph,pd), parMat);
      p.position.set(px,py,pz); p.castShadow=true; g.add(p);
    });
    const overhang = new THREE.Mesh(new THREE.BoxGeometry(w+0.72, 0.12, 0.60), slabMat);
    overhang.position.set(0, BH+0.32+0.22, d/2+0.46); overhang.castShadow=true; g.add(overhang);

    // Entrance signage panel
    const pnlY = FLOOR_H*0.52+0.32;
    const pnlZ = d/2+0.58;
    const bgPanel = new THREE.Mesh(new THREE.BoxGeometry(3.20, 0.90, 0.12),
      new THREE.MeshStandardMaterial({ color:0x909090, roughness:0.7 }));
    bgPanel.position.set(0, pnlY, pnlZ); g.add(bgPanel);

    const logo = MaterialFactory.bsuLogo(0.75);
    logo.position.set(-0.78, pnlY, pnlZ+0.10); g.add(logo);

    // Motto text
    const cvT=document.createElement('canvas'); cvT.width=520; cvT.height=220;
    const ctxT=cvT.getContext('2d'); ctxT.clearRect(0,0,520,220);
    ctxT.fillStyle='#ee2020'; ctxT.font='bold 46px Arial'; ctxT.textAlign='center';
    ctxT.fillText('Leading Innovation,',260,58);
    ctxT.fillText('Transforming Lives,',260,118);
    ctxT.fillText('Building the Nation',260,178);
    const mottoMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(ctxT.canvas), transparent:true, depthWrite:false, side:THREE.DoubleSide,
    });
    const motto = new THREE.Mesh(new THREE.PlaneGeometry(1.50, 0.78), mottoMat);
    motto.position.set(0.78, pnlY, pnlZ+0.10); g.add(motto);

    g.position.set(POS_X, PLAT_Y, POS_Z);
    g.rotation.y = Math.PI/2;
    scene.add(g);

    // Label
    const lbl = MaterialFactory.buildingLabel('TSB','5 Floors');
    lbl.position.set(POS_X, PLAT_Y+BH+2.2, POS_Z);
    scene.add(lbl);
    LabelManager.register(lbl);
  }

  function _addBalconyRail(g, w, fy, d, railMat) {
    const tops = [
      new THREE.Mesh(new THREE.BoxGeometry(w+0.12, 0.08, 0.06), railMat),
    ];
    tops[0].position.set(0, fy+0.55, d/2+0.48); g.add(tops[0]);
    const mid = new THREE.Mesh(new THREE.BoxGeometry(w+0.12, 0.05, 0.05), railMat);
    mid.position.set(0, fy+0.34, d/2+0.48); g.add(mid);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(w+0.12, 0.05, 0.05), railMat);
    bot.position.set(0, fy+0.15, d/2+0.48); g.add(bot);
    for (let bx=-w/2+0.3; bx<w/2; bx+=0.65) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), railMat);
      bal.position.set(bx, fy+0.32, d/2+0.48); g.add(bal);
    }
  }

  function _addUpperWindow(g, wx, fy, w, d, winMat, slabMat) {
    const winW = w*0.18, winH = FLOOR_H*0.56;
    const recess = new THREE.Mesh(
      new THREE.BoxGeometry(winW+0.06, winH+0.06, 0.06),
      new THREE.MeshStandardMaterial({ color:0x888888, roughness:0.9 })
    );
    recess.position.set(wx, fy+FLOOR_H*0.62, d/2+0.06); g.add(recess);
    const win = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), winMat);
    win.position.set(wx, fy+FLOOR_H*0.62, d/2+0.09); g.add(win);
    const hdr = new THREE.Mesh(new THREE.BoxGeometry(winW+0.08, 0.08, 0.10), slabMat);
    hdr.position.set(wx, fy+FLOOR_H*0.62+winH/2+0.04, d/2+0.09); g.add(hdr);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(winW+0.10, 0.07, 0.14), slabMat);
    sill.position.set(wx, fy+FLOOR_H*0.62-winH/2-0.035, d/2+0.10); g.add(sill);
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.05, winH, 0.07), slabMat);
    mull.position.set(wx, fy+FLOOR_H*0.62, d/2+0.09); g.add(mull);
  }

  function _buildElevatorShaft(scene) {
    const elevMat   = new THREE.MeshStandardMaterial({ color:0x707070, roughness:0.8, metalness:0.1 });
    const coverMat  = new THREE.MeshStandardMaterial({ color:0xf2eeea, roughness:0.8 });
    const winMat    = new THREE.MeshStandardMaterial({ color:0x9bbccc, transparent:true, opacity:0.75, roughness:0.05 });
    const lightBody = new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.3 });
    const lightGlow = new THREE.MeshStandardMaterial({ color:0xffffcc, emissive:0xffffaa, emissiveIntensity:1.2 });

    const elevH  = BH + 0.56;
    const elevCY = elevH / 2 + PLAT_Y;

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.7, elevH, 1.0), elevMat);
    shaft.position.set(-11.65, elevCY, -4.0); scene.add(shaft);

    const cover = new THREE.Mesh(new THREE.BoxGeometry(4.5, elevH, 0.08), coverMat);
    cover.position.set(-14.0, elevCY, -4.52); scene.add(cover);
    const halfCover = new THREE.Mesh(new THREE.BoxGeometry(1.275, elevH, 0.09), coverMat);
    halfCover.position.set(-11.8625, elevCY, -4.54); scene.add(halfCover);

    for (let f = 0; f < FLOORS; f++) {
      const wy = f*FLOOR_H + FLOOR_H*0.55;
      const ewin = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.32, 0.06), winMat);
      ewin.position.set(-11.65, wy+PLAT_Y, -4.56); scene.add(ewin);
    }

    [0.5,1.4,2.3,3.2,4.1].forEach(ly => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.10,8), lightBody);
      b.rotation.z=Math.PI/2; b.position.set(-11.65, ly+PLAT_Y, -4.0); scene.add(b);
      const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.04,8), lightGlow);
      gl.rotation.z=Math.PI/2; gl.position.set(-11.69, ly+PLAT_Y, -4.0); scene.add(gl);
    });
  }

  function _buildForecourt(scene) {
    const brickMat = new THREE.MeshLambertMaterial({ color:0x8a8680 });
    const stageMat = new THREE.MeshLambertMaterial({ color:0xf0ece4 });
    const stepMat  = new THREE.MeshLambertMaterial({ color:0xd8d4cc });
    const soilMat  = new THREE.MeshLambertMaterial({ color:0x5a3a1a });
    const poleMat  = new THREE.MeshLambertMaterial({ color:0x111111 });

    const tsbFrontX  = -11.75;
    const tsbCenterZ = POS_Z;

    const walk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.07, 8.0), brickMat);
    walk.position.set(tsbFrontX+1.1, PLAT_Y+0.04, tsbCenterZ);
    walk.receiveShadow=true; scene.add(walk);

    [[-7.10, -4.0, 5.80, 1.0], [-2.70, -4.0, 3.0, 1.0]].forEach(([cx, cz, w, d]) => {
      const gw = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), brickMat);
      gw.position.set(cx, PLAT_Y+0.04, cz); gw.receiveShadow=true; scene.add(gw);
    });

    const sX = tsbFrontX + 2.8, sZ = tsbCenterZ;
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.10, 1.8), stepMat);
    step1.position.set(sX, 0.12+PLAT_Y, sZ); scene.add(step1);
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.20, 1.65), stepMat);
    step2.position.set(sX, 0.17+PLAT_Y, sZ); scene.add(step2);
    const stage = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 1.6), stageMat);
    stage.position.set(sX, 0.07+0.35/2+PLAT_Y, sZ); stage.castShadow=true; scene.add(stage);

    const poleH = 2.295;
    [{dz:-0.45},{dz:0},{dz:0.45}].forEach(({dz}, i) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.10,0.07,10), poleMat);
      base.position.set(sX-0.2, 0.35+0.07+0.035+PLAT_Y, sZ+dz); scene.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.032,poleH,8), poleMat);
      pole.position.set(sX-0.2, 0.35+0.07+0.035+poleH/2+PLAT_Y, sZ+dz); scene.add(pole);
      if (i === 1) {
        const flag = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.03), new THREE.MeshLambertMaterial({ color:0xcc1818 }));
        flag.position.set(sX-0.2+0.22, 0.35+0.07+0.035+poleH+PLAT_Y-0.15, sZ+dz);
        scene.add(flag);
      }
    });

    const fbX = sX, bedZ = 2.2, bedH = 0.20, bedW = 0.80;
    const bedCenters = [
      { cz: tsbCenterZ-(1.6/2+bedZ/2+0.05), bedD: bedZ },
      { cz: 1.90,                             bedD: 3.20 },
    ];
    const borderMat  = new THREE.MeshLambertMaterial({ color:0x8a8680 });
    const fbBushMats = [
      new THREE.MeshLambertMaterial({color:0x2e7d32}), new THREE.MeshLambertMaterial({color:0x388e3c}),
      new THREE.MeshLambertMaterial({color:0x1b5e20}), new THREE.MeshLambertMaterial({color:0x43a047}),
      new THREE.MeshLambertMaterial({color:0x33691e}), new THREE.MeshLambertMaterial({color:0x558b2f}),
    ];
    bedCenters.forEach(({ cz, bedD }) => {
      const border = new THREE.Mesh(new THREE.BoxGeometry(bedW+0.12, bedH, bedD+0.12), borderMat);
      border.position.set(fbX, bedH/2+PLAT_Y, cz); scene.add(border);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(bedW, bedH, bedD), soilMat);
      soil.position.set(fbX, bedH/2+0.02+PLAT_Y, cz); scene.add(soil);
      const bY = bedH+0.08+PLAT_Y;
      const cols=[-0.28,-0.05,0.18], rows=[];
      for(let z=-bedD/2+0.15; z<=bedD/2-0.10; z+=0.20) rows.push(z);
      cols.forEach((dx,ci) => {
        rows.forEach((dz,ri) => {
          const r=0.12+((ci+ri)%3)*0.015;
          const bush = new THREE.Mesh(new THREE.SphereGeometry(r,8,6), fbBushMats[(ci*3+ri)%6]);
          bush.scale.set(1,0.82,1);
          bush.position.set(fbX+dx+((ri%2===0)?0.04:-0.04), bY+r*0.4, cz+dz);
          bush.castShadow=true; scene.add(bush);
        });
      });
    });
  }

  function _buildRamp(scene) {
    const concMat = new THREE.MeshLambertMaterial({ color:0xd0ccc4 });
    const wallMat = new THREE.MeshLambertMaterial({ color:0xc8c4be });
    const railMat = new THREE.MeshLambertMaterial({ color:0x888888 });

    const rampHiX = -4.20, rampLoX = -11.80;
    const rampLen = Math.abs(rampLoX-rampHiX), rampH = 1.2;
    const rampCX  = (rampHiX+rampLoX)/2, rampAngle = Math.atan2(rampH, rampLen);
    const rampBackZ=-4.5, rampFrontZ=-5.65, rampCZ  = (rampBackZ+rampFrontZ)/2, rampW   = Math.abs(rampFrontZ-rampBackZ);

    const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.15, rampW), concMat);
    rampSlab.rotation.z=rampAngle; rampSlab.position.set(rampCX, rampH/2, rampCZ);
    rampSlab.castShadow=true; rampSlab.receiveShadow=true; scene.add(rampSlab);
    const rampFill = new THREE.Mesh(new THREE.BoxGeometry(rampLen, rampH, rampW), wallMat);
    rampFill.rotation.z=rampAngle; rampFill.position.set(rampCX, rampH*0.28, rampCZ); scene.add(rampFill);
    const rampBase = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.08, rampW), wallMat);
    rampBase.position.set(rampCX, 0.04, rampCZ); scene.add(rampBase);

    _buildRampLanding(scene, concMat, rampLoX, rampHiX, rampFrontZ, rampH);
    _buildRampRailings(scene, rampHiX, rampLoX, rampLen, rampH, rampAngle, rampBackZ, rampFrontZ, rampCX, rampW, railMat);
    _buildRampSteps(scene, rampHiX, rampH, rampBackZ, concMat);
  }

  function _buildRampLanding(scene, concMat, rampLoX, rampHiX, rampFrontZ, rampH) {
    const flatBackZ  = rampFrontZ;
    const cH = 0.35;
    const verts = new Float32Array([
      rampLoX, 0,  flatBackZ,  rampLoX, 0,  flatBackZ-1.15,
      rampHiX, 0,  flatBackZ,  rampHiX, 0,  flatBackZ-1.15,
      rampLoX, cH, flatBackZ,  rampLoX, cH, flatBackZ-1.15,
      rampHiX, cH, flatBackZ,  rampHiX, cH, flatBackZ-1.15,
    ]);
    const idx = new Uint16Array([0,1,2,2,1,3,4,2,5,2,3,5,0,4,1,4,5,1,2,3,6,6,3,7,4,6,5,6,7,5]);
    // NOTE: Simplified index for clean extraction from source logic
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(verts,3));
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array([0,1,2,2,1,3,4,2,5,2,3,5,0,4,1,4,5,1,2,3,6,6,3,7,4,6,5,6,7,5]),1));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, concMat);
    m.castShadow=true; m.receiveShadow=true; scene.add(m);
  }

  function _buildRampRailings(scene, rampHiX, rampLoX, rampLen, rampH, rampAngle, rampBackZ, rampFrontZ, rampCX, rampW, railMat) {
    const postW=0.07, postH=0.90, nPosts=7;
    const barInset=rampLen/(nPosts-1);
    const addRailLine = (rz, angleOverride=null) => {
      for(let i=1;i<=nPosts-2;i++){
        const t=i/(nPosts-1), px=rampHiX-t*rampLen, surfaceY=rampH*(1-t);
        const post = new THREE.Mesh(new THREE.BoxGeometry(postW,postH,postW), railMat);
        post.position.set(px, surfaceY+postH/2, rz); post.castShadow=true; scene.add(post);
      }
      [0.30,0.60,0.90].forEach(bh => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(rampLen-barInset*2,0.055,0.055), railMat);
        bar.rotation.z = angleOverride !== null ? angleOverride : rampAngle;
        bar.position.set(rampCX, rampH*0.5+bh, rz); bar.castShadow=true; scene.add(bar);
      });
    };
    addRailLine(rampFrontZ-0.06); addRailLine(rampBackZ+0.06);
  }

  function _buildRampSteps(scene, rampHiX, rampH, rampBackZ, concMat) {
    const stairW = 6.0, stairLeftX = rampHiX+0.1, stairCX = stairLeftX + stairW/2;
    const nSteps=4, stepRise=rampH/nSteps, stepDepth=1.15/nSteps;
    for(let s=0;s<nSteps;s++){
      const stepH  = rampH - s*stepRise, stepCZ = rampBackZ - stepDepth*(s+0.5);
      const step = new THREE.Mesh(new THREE.BoxGeometry(stairW, stepH, stepDepth), concMat);
      step.position.set(stairCX, stepH/2, stepCZ);
      step.castShadow=true; step.receiveShadow=true; scene.add(step);
    }
  }

  return { build };
})();
