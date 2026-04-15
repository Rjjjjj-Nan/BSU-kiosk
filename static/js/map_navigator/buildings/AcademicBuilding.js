// ============================================================
// AcademicBuilding.js
// Builds the generic "academic / white-facade" building type
// used by: VMB, GZB, ABB (pitched-roof variant)
//          and the flat-roof variant used by TSB's neighbours.
// ============================================================

'use strict';

const AcademicBuilding = (() => {

  const FLOOR_H = 0.95; // metres per storey

  function build(scene, cfg) {
    const {
      x, y = 0, z,
      w, d, floors,
      name, info,
      rotY = 0,
      pitchedRoof = false,
      brickCenter = false,
      plainGround = false,
    } = cfg;

    const bH = floors * FLOOR_H;
    const rooms = 5;
    const g = new THREE.Group();

    // ── Materials ────────────────────────────────────────
    const whiteMat  = new THREE.MeshStandardMaterial({ color:0xf5f0eb, roughness:0.75 });
    const redMat    = new THREE.MeshStandardMaterial({ color:0xd42020, roughness:0.22, metalness:0.18 });
    const winMat    = new THREE.MeshStandardMaterial({ color:0x7aaec8, transparent:true, opacity:0.78, roughness:0.05, metalness:0.1 });
    const ledgeMat  = new THREE.MeshStandardMaterial({ color:0xd8d2c8, roughness:0.8 });
    const roofMat   = new THREE.MeshStandardMaterial({ color:0xe0dbd2, roughness:0.85 });
    const baseMat   = new THREE.MeshStandardMaterial({ color:0xc8c2b8, roughness:0.9 });
    const bandMat   = new THREE.MeshStandardMaterial({ color:0xe8e2d8, roughness:0.7 });
    const brickMat  = new THREE.MeshStandardMaterial({ color:0x8a4a30, roughness:0.85 });

    // ── Base plinth ──────────────────────────────────────
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w+0.3, 0.35, d+0.3), baseMat);
    plinth.position.y = 0.175; plinth.castShadow=true; plinth.receiveShadow=true; g.add(plinth);

    // ── Main body ────────────────────────────────────────
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, bH, d), whiteMat);
    body.position.y = bH/2 + 0.35; body.castShadow=true; body.receiveShadow=true; g.add(body);

    // Register for raycasting
    body.userData = { name, info };
    PickingManager.register(body);

    // ── Optional brick-centre panel ──────────────────────
    if (brickCenter) _addBrickCenter(g, w, d, bH, brickMat, redMat);

    // ── Red facade columns ────────────────────────────────
    for (let c = 0; c <= rooms; c++) {
      const cx = -w/2 + c*(w/rooms);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, bH+0.2, 0.22), redMat);
      col.position.set(cx, bH/2+0.35, d/2+0.08); col.castShadow=true; g.add(col);
    }
    // Side columns
    [-1,1].forEach(side => {
      const sc = new THREE.Mesh(new THREE.BoxGeometry(0.28, bH+0.2, d+0.16), redMat);
      sc.position.set(side*(w/2+0.1), bH/2+0.35, 0); sc.castShadow=true; g.add(sc);
    });

    // ── Per-floor details ─────────────────────────────────
    const roomW = w / rooms;
    for (let f = 0; f < floors; f++) {
      const fy = f * FLOOR_H + 0.35;

      // Floor ledge
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(w+0.22, 0.16, 0.40), ledgeMat);
      ledge.position.set(0, fy+0.02, d/2+0.14); ledge.castShadow=true; g.add(ledge);

      // Horizontal band between floors
      if (f > 0) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(w+0.1, 0.08, 0.06), bandMat);
        band.position.set(0, fy+0.42, d/2+0.22); g.add(band);
      }

      // Windows (front & back)
      for (let r = 0; r < rooms; r++) {
        const wx = -w/2 + (r+0.5)*roomW;
        const winW = roomW*0.62, winH = FLOOR_H*0.50;
        _addWindow(g, wx, fy, winW, winH, d, winMat, ledgeMat, +1); // front
        _addWindow(g, wx, fy, winW, winH, d, winMat, ledgeMat, -1); // back
      }
    }

    // ── Top ledge ────────────────────────────────────────
    const topSlab = new THREE.Mesh(new THREE.BoxGeometry(w+0.22, 0.16, 0.40), ledgeMat);
    topSlab.position.set(0, bH+0.35+0.02, d/2+0.14); g.add(topSlab);

    // ── Roof ─────────────────────────────────────────────
    if (pitchedRoof) {
      _addPitchedRoof(g, w, d, bH, brickMat, redMat);
    } else {
      _addFlatRoof(g, w, d, bH, roofMat, redMat);
    }

    // ── Entrance canopy + logo (normal buildings only) ───
    if (!brickCenter && !plainGround) {
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(w*0.5, 0.10, 0.9),
        new THREE.MeshStandardMaterial({ color:0x2e7d32, roughness:0.8 })
      );
      canopy.position.set(0, FLOOR_H*0.18+0.35, d/2+0.5); canopy.castShadow=true; g.add(canopy);
      const logo = MaterialFactory.bsuLogo(0.85);
      logo.position.set(0, FLOOR_H*0.52+0.35, d/2+0.18); g.add(logo);
    }

    // ── Place in scene ───────────────────────────────────
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    scene.add(g);

    // Floating label
    const lbl = MaterialFactory.buildingLabel(name, info);
    lbl.position.set(x, y + bH + 2.2, z);
    scene.add(lbl);
    LabelManager.register(lbl);
  }

  // ── Private helpers ───────────────────────────────────────

  function _addWindow(g, wx, fy, winW, winH, d, winMat, ledgeMat, side) {
    const fh = FLOOR_H;
    if (side > 0) {
      const recess = new THREE.Mesh(
        new THREE.BoxGeometry(winW+0.06, winH+0.06, 0.06),
        MaterialFactory.std(0x888888, 0.9)
      );
      recess.position.set(wx, fy+fh*0.58, d/2+0.05); g.add(recess);
      const win = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), winMat);
      win.position.set(wx, fy+fh*0.58, d/2+0.09); g.add(win);
      const hdr = new THREE.Mesh(new THREE.BoxGeometry(winW+0.06, 0.08, 0.10), ledgeMat);
      hdr.position.set(wx, fy+fh*0.58+winH/2+0.04, d/2+0.09); g.add(hdr);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(winW+0.08, 0.06, 0.14), ledgeMat);
      sill.position.set(wx, fy+fh*0.58-winH/2-0.03, d/2+0.10); g.add(sill);
    } else {
      const win = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), winMat);
      win.position.set(wx, fy+fh*0.58, -d/2-0.05); g.add(win);
    }
  }

  function _addBrickCenter(g, w, d, bH, brickMat, redMat) {
    const panelW  = w * 0.22;
    const panelStartY = bH * 0.4 + 0.35;
    const panelH  = bH * 0.6;
    const panel   = new THREE.Mesh(new THREE.BoxGeometry(panelW, panelH, 0.14), brickMat);
    panel.position.set(0, panelStartY + panelH/2, d/2+0.05); g.add(panel);

    const redMat2 = new THREE.MeshStandardMaterial({ color:0xcc1818, roughness:0.55 });
    [
      [panelW+0.1, 0.12, 0.12,  0,              panelStartY+panelH+0.02, d/2+0.06],
      [panelW+0.1, 0.12, 0.12,  0,              panelStartY-0.02,        d/2+0.06],
      [0.12, panelH,      0.12,  panelW/2+0.05,  panelStartY+panelH/2,   d/2+0.06],
      [0.12, panelH,      0.12, -panelW/2-0.05,  panelStartY+panelH/2,   d/2+0.06],
    ].forEach(([fw,fh,fd,fx,fy,fz]) => {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(fw,fh,fd), redMat2);
      fr.position.set(fx,fy,fz); g.add(fr);
    });
  }

  function _addPitchedRoof(g, w, d, bH, brickMat, redMat) {
    const brickMat2 = new THREE.MeshStandardMaterial({ color:0x8a4a30, roughness:0.85 });
    [-1,1].forEach(side => {
      const bp = new THREE.Mesh(new THREE.BoxGeometry(0.22, bH, d), brickMat2);
      bp.position.set(side*(w/2+0.1), bH/2+0.35, 0); g.add(bp);
    });

    const roofRedMat = new THREE.MeshStandardMaterial({ color:0xd42020, roughness:0.25, metalness:0.15 });
    const ridgeH=0.9, roofW=w+0.6, roofD=d+0.4;
    const hw=roofW/2, hd=roofD/2;

    const verts = new Float32Array([
       hw,0,hd,  -hw,0,hd,   0,ridgeH,hd,
      -hw,0,-hd,  hw,0,-hd,  0,ridgeH,-hd,
      -hw,0,hd,  -hw,0,-hd,  0,ridgeH,-hd,  0,ridgeH,hd,
       hw,0,hd,   0,ridgeH,hd, 0,ridgeH,-hd, hw,0,-hd,
      -hw,0,hd,   0,ridgeH,hd, 0,ridgeH,-hd,-hw,0,-hd,
       hw,0,hd,   hw,0,-hd,   0,ridgeH,-hd,  0,ridgeH,hd,
    ]);
    const idx = new Uint16Array([0,1,2, 3,4,5, 6,7,8, 6,8,9, 10,11,12, 10,12,13, 14,15,16, 14,16,17, 18,19,20, 18,20,21]);
    const slopeGeo = new THREE.BufferGeometry();
    slopeGeo.setAttribute('position', new THREE.BufferAttribute(verts,3));
    slopeGeo.setIndex(new THREE.BufferAttribute(idx,1));
    slopeGeo.computeVertexNormals();
    const roofMesh = new THREE.Mesh(slopeGeo, roofRedMat);
    roofMesh.position.y = bH + 0.35; roofMesh.castShadow=true; g.add(roofMesh);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, roofD), roofRedMat);
    ridge.position.set(0, bH+0.35+ridgeH, 0); g.add(ridge);

    const overhang = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.14, roofD), roofRedMat);
    overhang.position.y = bH+0.35+0.07; overhang.castShadow=true; g.add(overhang);
  }

  function _addFlatRoof(g, w, d, bH, roofMat, redMat) {
    const parMat = new THREE.MeshStandardMaterial({ color:0xe8e2d8, roughness:0.8 });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w+0.3, 0.22, d+0.3), roofMat);
    roof.position.y = bH+0.35+0.11; roof.castShadow=true; g.add(roof);

    const parH = 0.55;
    [
      [w+0.36, parH, 0.18,     0, bH+0.35+0.33,  (d+0.36)/2],
      [w+0.36, parH, 0.18,     0, bH+0.35+0.33, -(d+0.36)/2],
      [0.18, parH, d+0.08,  (w+0.36)/2, bH+0.35+0.33, 0],
      [0.18, parH, d+0.08, -(w+0.36)/2, bH+0.35+0.33, 0],
    ].forEach(([pw,ph,pd,px,py,pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(pw,ph,pd), parMat);
      p.position.set(px,py,pz); p.castShadow=true; g.add(p);
    });

    [
      [w+0.40, 0.08, 0.22,     0, bH+0.35+0.62,  (d+0.40)/2],
      [w+0.40, 0.08, 0.22,     0, bH+0.35+0.62, -(d+0.40)/2],
      [0.22, 0.08, d+0.12,  (w+0.40)/2, bH+0.35+0.62, 0],
      [0.22, 0.08, d+0.12, -(w+0.40)/2, bH+0.35+0.62, 0],
    ].forEach(([pw,ph,pd,px,py,pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(pw,ph,pd), redMat);
      p.position.set(px,py,pz); g.add(p);
    });
  }

  return { build };
})();
