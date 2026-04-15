// ============================================================
// main.js — BSU Lipa Campus 3D Navigator · Application Entry Point
// ============================================================

'use strict';

(function () {

  // ── DEVICE DETECTION & OPTIMIZATION ────────────────────────────────────────
  const deviceInfo = {
    isMobile: /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
    isTablet: /(iPad|Android(?!.*Mobile))/i.test(navigator.userAgent),
    isTouch: ('ontouchstart' in window) || (navigator.maxTouchPoints > 0),
    devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    gpu: null // Will detect
  };
  
  // Detect GPU capability
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      deviceInfo.gpu = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
    }
  } catch (e) {}
  
  console.log('Device Info:', deviceInfo);

  // ── 1. Scene ───────────────────────────────────────────────────────────────
  const canvas = document.getElementById('c');
  if (!canvas) return;
  
  // Apply device-specific canvas optimizations
  canvas.style.display = 'block';
  canvas.style.touchAction = 'none';
  
  // Pass device info to SceneManager for adaptive rendering
  window.DEVICE_INFO = deviceInfo;

  const { scene, camera, renderer } = SceneManager.init(canvas, deviceInfo);

  // Wire camera orbit controls to the canvas
  CameraController.init(camera, canvas);

  // Give PickingManager the scene so it can add outline/glow meshes
  PickingManager.setScene(scene);

  // ── 2. Ground / terrain ────────────────────────────────────────────────────
  GroundBuilder.build(scene);

  // ── 3. Buildings ───────────────────────────────────────────────────────────
  TSBBuilding.build(scene);           // west tower
  VMBBuilding.build(scene);           // centre main
  GZBBuilding.build(scene);           // north canteen
  GYMBuilding.build(scene);           // gymnasium
  ABBBuilding.build(scene);           // east academic
  FacadeBuilding.build(scene);        // main entrance

  // ── 4. Sub-platform secondary block (GYM + ABB zone) ──────────────────────
  {
    const platMat     = new THREE.MeshStandardMaterial({ map: MaterialFactory.richDirtTexture(7,7), roughness: 0.96 });
    const platPaveMat = new THREE.MeshStandardMaterial({ map: MaterialFactory.richDirtTexture(7,7), roughness: 0.96,
      polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const sp  = new THREE.Mesh(new THREE.BoxGeometry(13.17, 1.21, 9.15), platMat);
    sp.position.set((-1.45 + 11.72) / 2, 0.6, (-5.65 + 3.5) / 2);
    sp.castShadow = true;
    sp.receiveShadow = true;
    scene.add(sp);

    const spv = new THREE.Mesh(new THREE.PlaneGeometry(13.17, 9.15), platPaveMat);
    spv.rotation.x = -Math.PI / 2;
    spv.position.set((-1.45 + 11.72) / 2, 1.22, (-5.65 + 3.5) / 2);
    spv.receiveShadow = true;
    scene.add(spv);
  }

  // ── 5. GYM–ABB covered bridge ─────────────────────────────────────────────
  {
    const bridgeX  = 13.47;
    const bridgeW  = 3.5;
    const bridgeD  = 2.2;
    const bridgeZ  = -0.5;
    const floor2Y  = 1.2;

    const bRoofMat  = new THREE.MeshLambertMaterial({ color: 0xcc1818 });
    const concMat2  = new THREE.MeshLambertMaterial({ color: 0xd0ccc4 });
    const sM        = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: 0.3, metalness: 0.7 });

    const bFloor = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.14, bridgeD), concMat2);
    bFloor.position.set(bridgeX, floor2Y, bridgeZ);
    bFloor.castShadow = true;
    scene.add(bFloor);

    const postH   = 0.55;
    [-1, 1].forEach(side => {
      const railZ   = bridgeZ + side * (bridgeD / 2 - 0.05);
      [-1, -0.33, 0.33, 1].forEach(t => {
        const px   = bridgeX + t * (bridgeW / 2 - 0.1);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, postH, 8), sM);
        post.position.set(px, floor2Y + postH / 2, railZ);
        scene.add(post);
      });
      const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, bridgeW, 8), sM);
      topRail.rotation.z = Math.PI / 2;
      topRail.position.set(bridgeX, floor2Y + postH, railZ);
      scene.add(topRail);
      const midRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, bridgeW, 8), sM);
      midRail.rotation.z = Math.PI / 2;
      midRail.position.set(bridgeX, floor2Y + postH * 0.55, railZ);
      scene.add(midRail);
    });

    const bRoof = new THREE.Mesh(new THREE.BoxGeometry(bridgeW + 0.2, 0.14, bridgeD + 0.2), bRoofMat);
    bRoof.position.set(bridgeX, floor2Y + 0.95 * 0.82, bridgeZ);
    bRoof.castShadow = true;
    scene.add(bRoof);

    [-1, 1].forEach(side => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, floor2Y, 0.22), concMat2);
      col.position.set(bridgeX + side * (bridgeW / 2 - 0.15), floor2Y / 2, bridgeZ);
      scene.add(col);
    });
  }

  // ── 6. Idle timer ──────────────────────────────────────────────────────────
  IdleManager.init();

  // ── 7. Room search ─────────────────────────────────────────────────────────
  SearchManager.init();

  // ── 8. Input: camera control buttons ──────────────────────────────────────
  window.resetCam = () => {
    CameraController.reset();
    IdleManager.reset();
  };

  window.toggleLabels = () => {
    LabelManager.toggle();
    IdleManager.reset();
  };

  window.setView = (v) => {
    if (typeof CameraController !== 'undefined') CameraController.setView(v);
    IdleManager.reset();
  };

  window.toggleDayNight = () => {
    SceneManager.toggleDayNight(document.getElementById('dnBtn'));
    IdleManager.reset();
  };

  // ── 9. Touch / click picking on 3D buildings ──────────────────────────────
  PickingManager.init(camera, canvas);

  // ── 9.5 TABLET AGGRESSIVE OPTIMIZATIONS ────────────────────────────────────
  if (deviceInfo.isTablet) {
    console.log('🎯 Applying aggressive tablet optimizations...');
    
    // Disable fog on tablets (reduces GPU work)
    scene.fog.density = 0.0001;
    
    // Convert all expensive materials to cheaper ones
    scene.traverse((node) => {
      if (node.material) {
        const oldMat = node.material;
        
        // Replace MeshStandardMaterial with MeshPhongMaterial
        if (oldMat.type === 'MeshStandardMaterial') {
          const newMat = new THREE.MeshPhongMaterial({
            color: oldMat.color,
            map: oldMat.map,
            transparent: oldMat.transparent,
            opacity: oldMat.opacity,
            side: oldMat.side,
            emissive: oldMat.emissive,
            emissiveIntensity: 0.3
          });
          node.material = newMat;
          if (oldMat.dispose) oldMat.dispose();
        }
        // Also simplify MeshLambertMaterial to MeshBasicMaterial if possible
        else if (oldMat.type === 'MeshLambertMaterial' && !oldMat.emissive) {
          const newMat = new THREE.MeshBasicMaterial({
            color: oldMat.color,
            map: oldMat.map,
            transparent: oldMat.transparent,
            opacity: oldMat.opacity,
            side: oldMat.side,
          });
          node.material = newMat;
          if (oldMat.dispose) oldMat.dispose();
        }
        
        // Remove shadow properties
        node.castShadow = false;
        node.receiveShadow = false;
      }
    });
    
    console.log('✅ Tablet optimizations applied: simpler materials, shadows disabled, fog reduced');
  }

  // ── 10. Render loop ────────────────────────────────────────────────────────
  SceneManager.startLoop((t) => {
    PickingManager.update(t);
  });

  // ── 11. Cinematic fly-in on first load ────────────────────────────────────
  requestAnimationFrame(() => {
    SceneManager.forceResize();

    const loadScreen = document.getElementById('loading-screen');
    const overlay    = document.getElementById('fly-overlay');
    const content    = document.getElementById('fly-content');
    const barTop     = document.querySelector('.fly-bar-top');
    const barBot     = document.querySelector('.fly-bar-bot');

    if (loadScreen) loadScreen.classList.add('hidden');

    setTimeout(() => {
      if (content) content.classList.add('fade-out');
    }, 1600);

    setTimeout(() => {
      if (barTop) barTop.classList.add('retract');
      if (barBot) barBot.classList.add('retract');
    }, 1800);

    setTimeout(() => {
      CameraController.flyIn(() => {
        if (overlay) overlay.classList.add('done');
        IdleManager.reset();
      });
    }, 1800);
  });

})();
