// ============================================================
// SceneManager.js
// Owns: THREE.WebGLRenderer, Scene, Camera, Lights,
//       Fog, Clouds, Day/Night, Animation loop.
// ============================================================

'use strict';

const SceneManager = (() => {

  let renderer, scene, camera;
  let ambientLight, sun, fill, backLight, moonHemi;
  const clouds      = [];
  const nightLights = [];
  let animLoopId    = null;  // Track animation frame ID for stopping

  let isNight = false;
  let dnAnim  = null;

  const DAY = {
    bg: 0xc8dce8, fogColor: 0xc8dce8, fogDensity: 0.003,
    ambientColor: 0xd0dcff, ambientInt: 0.55,
    sunInt: 1.0, fillInt: 0.28, backInt: 0.15, exposure: 1.1,
  };
  const NIGHT = {
    bg: 0x05080f, fogColor: 0x080c18, fogDensity: 0.0025,
    ambientColor: 0x0e1830, ambientInt: 0.15,
    sunInt: 0.0, fillInt: 0.0, backInt: 0.0, exposure: 0.85,
  };

  function lerpColor(a, b, t) {
    const ar=(a>>16)&255, ag=(a>>8)&255, ab=a&255;
    const br=(b>>16)&255, bg=(b>>8)&255, bb=b&255;
    return (Math.round(ar+(br-ar)*t)<<16)
          |(Math.round(ag+(bg-ag)*t)<<8)
          | Math.round(ab+(bb-ab)*t);
  }

  function init(canvasEl, deviceInfo) {
    // Device info defaults to desktop if not provided
    const device = deviceInfo || {
      isMobile: false,
      isTablet: false,
      isTouch: false,
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2)
    };
    
    // Adaptive renderer configuration based on device
    const rendererConfig = {
      canvas: canvasEl,
      antialias: !device.isMobile && !device.isTablet, // Skip antialiasing on mobile/tablet
      alpha: true,
      precision: (device.isMobile || device.isTablet) ? 'lowp' : 'highp',
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
      stencil: false
    };
    
    renderer = new THREE.WebGLRenderer(rendererConfig);
    renderer.setPixelRatio(device.devicePixelRatio);
    
    // Optimize shadow map based on device
    renderer.shadowMap.enabled = !(device.isMobile || device.isTablet);
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    
    renderer.setClearColor(DAY.bg);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = DAY.exposure;

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(DAY.fogColor, DAY.fogDensity);

    camera = new THREE.PerspectiveCamera(44, innerWidth / innerHeight, 0.1, 600);

    ambientLight = new THREE.AmbientLight(DAY.ambientColor, DAY.ambientInt);
    scene.add(ambientLight);

    sun = new THREE.DirectionalLight(0xfffaf0, DAY.sunInt);
    sun.position.set(30, 60, 30);
    sun.castShadow = renderer.shadowMap.enabled;
    
    if (renderer.shadowMap.enabled) {
      sun.shadow.mapSize.set(device.isMobile ? 1024 : 2048, device.isMobile ? 1024 : 2048);
      sun.shadow.camera.left   = -80; 
      sun.shadow.camera.right = 80;
      sun.shadow.camera.top    =  80; 
      sun.shadow.camera.bottom = -80;
      sun.shadow.camera.far    = 200; 
      sun.shadow.bias = -0.0005;
    }
    scene.add(sun);

    fill = new THREE.DirectionalLight(0x7799cc, DAY.fillInt);
    fill.position.set(-15, 10, -10);
    scene.add(fill);

    backLight = new THREE.DirectionalLight(0xffd0d0, DAY.backInt);
    backLight.position.set(0, 5, -20);
    scene.add(backLight);

    moonHemi = new THREE.HemisphereLight(0xb0c8e8, 0x0a0e1e, 0);
    scene.add(moonHemi);

    // Skip expensive night lights on tablets - 40+ PointLights kill performance
    if (!device.isTablet) {
      _buildNightLights();
    }
    _buildClouds();

    // Optimized resize handler with debouncing
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(_onResize, 150);
    };
    
    window.addEventListener('resize', handleResize, { passive: true });
    
    // Handle visibility change for performance
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        // Pause rendering when tab is hidden
        renderer.render(scene, camera);
      }
    }, { passive: true });
    
    _onResize();

    return { renderer, scene, camera };
  }

  function buildCampusGroup() {
    const g = new THREE.Group();
    g.scale.set(1.5, 1.5, 1.5);
    scene.add(g);
    return g;
  }

  function startLoop(onFrame) {
    // Stop any existing loop
    if (animLoopId !== null) {
      cancelAnimationFrame(animLoopId);
    }

    let frameSkip = 0;
    const skipRate = window.DEVICE_INFO?.isTablet ? 2 : 0;  // Render every other frame on tablets
    
    function loop() {
      animLoopId = requestAnimationFrame(loop);
      
      // Skip frames on tablets to reduce rendering load
      if (skipRate > 0 && frameSkip > 0) {
        frameSkip--;
        return;
      }
      frameSkip = skipRate;
      
      const t = performance.now() * 0.001;

      clouds.forEach(c => {
        c.position.x += c.userData.speed;
        if (c.position.x >  80) c.position.x = -80;
        if (c.position.x < -80) c.position.x =  80;
        c.position.y = c.userData.baseY
          + Math.sin(t * 0.22 + c.userData.bobPhase) * 0.6;
      });

      if (onFrame) onFrame(t);
      renderer.render(scene, camera);
    }
    
    loop();
  }

  function stopLoop() {
    if (animLoopId !== null) {
      cancelAnimationFrame(animLoopId);
      animLoopId = null;
      console.log('🛑 Animation loop stopped');
    }
  }

  function toggleDayNight(btnEl) {
    isNight = !isNight;
    if (btnEl) btnEl.textContent = isNight ? '☀️ Day' : '🌙 Night';

    const from  = isNight ? DAY   : NIGHT;
    const to    = isNight ? NIGHT : DAY;
    const start = performance.now();
    const dur   = 2200;
    if (dnAnim) cancelAnimationFrame(dnAnim);

    function step(now) {
      const t = Math.min((now - start) / dur, 1);
      const e = t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;

      renderer.setClearColor(lerpColor(from.bg, to.bg, e));
      scene.fog.color.setHex(lerpColor(from.fogColor, to.fogColor, e));
      scene.fog.density = from.fogDensity + (to.fogDensity - from.fogDensity) * e;

      ambientLight.color.setHex(lerpColor(from.ambientColor, to.ambientColor, e));
      ambientLight.intensity     = from.ambientInt + (to.ambientInt - from.ambientInt) * e;
      sun.intensity              = from.sunInt     + (to.sunInt     - from.sunInt)     * e;
      fill.intensity             = from.fillInt    + (to.fillInt    - from.fillInt)    * e;
      backLight.intensity        = from.backInt    + (to.backInt    - from.backInt)    * e;
      renderer.toneMappingExposure = from.exposure + (to.exposure   - from.exposure)   * e;

      const nf = isNight ? e : 1 - e;
      nightLights.forEach(({ light, maxInt }) => { light.intensity = maxInt * nf; });
      moonHemi.intensity = 0.4 * nf;
      clouds.forEach(c =>
        c.children.forEach(ch => { ch.material.opacity = (1 - nf) * 0.82; })
      );
      if (t < 1) dnAnim = requestAnimationFrame(step);
    }
    dnAnim = requestAnimationFrame(step);
  }

  function _onResize() {
    const mapArea = document.getElementById('map-area');
    const mw = mapArea ? mapArea.getBoundingClientRect().width || innerWidth : innerWidth;
    if (camera) {
      camera.aspect = mw / innerHeight;
      camera.updateProjectionMatrix();
    }
    if (renderer) {
      renderer.setSize(mw, innerHeight);
    }
  }

  function forceResize() {
    setTimeout(_onResize, 480);
  }

  function _addNightLight(x, y, z, color, intensity, distance) {
    const pl = new THREE.PointLight(color, 0, distance);
    pl.position.set(x, y, z);
    scene.add(pl);
    nightLights.push({ light: pl, maxInt: intensity });
  }

  function _buildNightLights() {
    const WARM_UP  = 0xffd090;
    const COOL_ACC = 0xa0c8ff;
    const RED_ACC  = 0xff2200;
    const AMBER    = 0xffaa44;
    const MOON     = 0x6080b0;

    _addNightLight(2.0, 50.0, -5.0, MOON, 2.0, 120);
    _addNightLight( -9.5, 0.3, -10.5, COOL_ACC, 2.5, 16);
    _addNightLight(  1.5, 0.3, -10.5, COOL_ACC, 2.5, 16);
    _addNightLight( -9.5, 0.3, -15.5, COOL_ACC, 2.0, 14);
    _addNightLight(  1.5, 0.3, -15.5, COOL_ACC, 2.0, 14);
    _addNightLight( -4.0, 0.3, -10.2, COOL_ACC, 1.8, 12);

    _addNightLight(-18.0, 0.3,  2.5, COOL_ACC, 2.5, 16);
    _addNightLight( -8.5, 0.3,  2.5, COOL_ACC, 2.5, 16);
    _addNightLight(-18.0, 0.3, -3.5, COOL_ACC, 2.0, 14);
    _addNightLight( -8.5, 0.3, -3.5, COOL_ACC, 2.0, 14);

    _addNightLight( -5.5, 0.3, -10.5, COOL_ACC, 2.2, 14);
    _addNightLight(  5.5, 0.3, -10.5, COOL_ACC, 2.2, 14);
    _addNightLight( -5.5, 0.3, -15.5, COOL_ACC, 1.8, 12);
    _addNightLight(  5.5, 0.3, -15.5, COOL_ACC, 1.8, 12);

    _addNightLight(  7.2, 0.3,  1.8, COOL_ACC, 2.2, 14);
    _addNightLight( 11.7, 0.3,  1.8, COOL_ACC, 2.2, 14);
    _addNightLight(  7.2, 0.3, -2.8, COOL_ACC, 2.0, 12);
    _addNightLight( 11.7, 0.3, -2.8, COOL_ACC, 2.0, 12);

    _addNightLight( 15.2, 0.3,  1.8, COOL_ACC, 2.2, 14);
    _addNightLight( 19.7, 0.3,  1.8, COOL_ACC, 2.2, 14);
    _addNightLight( 15.2, 0.3, -2.8, COOL_ACC, 2.0, 12);
    _addNightLight( 19.7, 0.3, -2.8, COOL_ACC, 2.0, 12);

    _addNightLight(-10.7, 0.3,  5.8, WARM_UP, 2.8, 16);
    _addNightLight( -7.5, 0.3,  5.8, WARM_UP, 2.8, 16);
    _addNightLight( -0.5, 0.3,  5.8, WARM_UP, 2.8, 16);
    _addNightLight(  4.0, 0.3,  5.8, WARM_UP, 2.8, 16);
    _addNightLight( -4.0, 0.3,  5.8, WARM_UP, 2.5, 14);
    _addNightLight( -4.0, 2.5,  9.8, WARM_UP, 2.5, 14);
    _addNightLight(-16.5, 0.3,  9.8, WARM_UP, 2.0, 10);
    _addNightLight(  8.0, 0.3,  9.8, WARM_UP, 2.0, 10);
    _addNightLight(-12.5, 0.3,  9.8, WARM_UP, 1.8, 10);
    _addNightLight(  5.0, 0.3,  9.8, WARM_UP, 1.8, 10);
    _addNightLight( -4.0, 3.5, 11.5, RED_ACC, 1.5, 10);

    _addNightLight( -4.0,  8.0, -13.0, COOL_ACC, 1.2, 18);
    _addNightLight(-13.0,  8.0,   0.0, COOL_ACC, 1.2, 16);
    _addNightLight( 17.5, 10.0,   0.0, COOL_ACC, 1.2, 16);
    _addNightLight(  9.5,  9.0,   0.0, COOL_ACC, 1.0, 14);

    [-18,-12,-6, 0, 6, 12].forEach(z => _addNightLight(-4.0, 1.2, z, AMBER, 1.2, 10));
    [-14,-8,-2, 4, 10, 16].forEach(x => _addNightLight(x, 1.2, -0.5, AMBER, 1.2, 10));

    [-18.5, 21.5].forEach(x => {
      [-20,-12,-4, 4].forEach(z => _addNightLight(x, 2.0, z, COOL_ACC, 0.3, 10));
    });
    [-25,-15,-5, 5].forEach(z => {
      [-18.5, 21.5].forEach(x => _addNightLight(x, 1.5, z, COOL_ACC, 0.3, 8));
    });
  }

  function _buildClouds() {
    const cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff, transparent: true, opacity: 0.82, depthWrite: false,
    });
    const puffs = [
      {x:  0,   y:  0,  z:  0,   r: 1.8},
      {x:  2.2, y: -0.3,z:  0.3, r: 1.4},
      {x: -2.0, y: -0.2,z: -0.2, r: 1.3},
      {x:  1.0, y:  0.7,z:  0.5, r: 1.2},
      {x: -0.8, y:  0.5,z: -0.4, r: 1.0},
      {x:  3.2, y:  0.1,z: -0.3, r: 0.9},
      {x: -3.0, y:  0.0,z:  0.2, r: 0.85},
    ];
    const seeds = [
      [-30,28,-15,1.4],[ 10,30,-25,1.1],[ 35,26, -5,1.3],
      [-10,32, 20,1.0],[ 20,29, 35,1.2],[-20,27, 10,0.9],
      [ 40,31,-35,1.0],[-40,28, -5,1.15],[0,33,-40,1.3],
      [ 55,27, 10,0.85],[-5,29,-55,1.1],[ 30,30, 50,1.0],
    ];
    seeds.forEach(([cx, cy, cz, scale]) => {
      const g = new THREE.Group();
      puffs.forEach(p => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(p.r * scale, 7, 5), cloudMat.clone());
        m.position.set(p.x*scale, p.y*scale, p.z*scale);
        g.add(m);
      });
      g.position.set(cx, cy, cz);
      g.userData.speed    = (0.012 + Math.random()*0.018) * (Math.random()<0.5 ? 1 : -1);
      g.userData.baseY    = cy;
      g.userData.bobPhase = Math.random() * Math.PI * 2;
      scene.add(g);
      clouds.push(g);
    });
  }

  return { init, buildCampusGroup, startLoop, stopLoop, toggleDayNight, forceResize };
})();
