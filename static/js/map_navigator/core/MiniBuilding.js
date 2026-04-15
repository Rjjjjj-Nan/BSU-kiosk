// ============================================================
// MiniBuilding.js
// Minecraft-Style Chunky Block Building Preview
// Public API: MiniBuilding.draw(buildingName, canvasEl, floorIndex)
// ============================================================

'use strict';

const MiniBuilding = (() => {

  const CONFIGS = {
    TSB: {
      floors: 5, bW: 5, bD: 3,
      floorNames: ['1F','2F','3F','4F','5F'],
      faceL:  ['#8a7060','#7a6050','#7a6050','#7a6050','#6a5040'],
      faceF:  ['#d4c8b8','#c8bca8','#c8bca8','#c8bca8','#beb0a0'],
      faceT:  ['#e8e0d4','#ddd5c8','#ddd5c8','#ddd5c8','#d4caba'],
      roofColor: '#2a2a2a', roofType: 'flat',
      accent: '#dd2020',
      windowRows: [1,1,1,1,1],
      hasGlassGround: true,
      chipColor: '#dd2020',
    },
    VMB: {
      floors: 5, bW: 6, bD: 3,
      floorNames: ['1F','2F','3F','4F','5F'],
      faceL:  ['#8a7060','#7a6050','#7a6050','#7a6050','#6a5040'],
      faceF:  ['#d4c8b8','#c8bca8','#c8bca8','#c8bca8','#beb0a0'],
      faceT:  ['#e0d8cc','#d8d0c4','#d8d0c4','#d8d0c4','#cfc7ba'],
      roofColor: '#cc1818', roofType: 'pitched',
      accent: '#dd2020',
      windowRows: [1,1,1,1,1],
      hasGlassGround: false,
      chipColor: '#dd2020',
    },
    GZB: {
      floors: 3, bW: 5, bD: 3,
      floorNames: ['1F','2F','3F'],
      faceL:  ['#8a7060','#7a6050','#6a5040'],
      faceF:  ['#d4c8b8','#c8bca8','#beb0a0'],
      faceT:  ['#ddd5c8','#d4cabb','#ccc4b5'],
      roofColor: '#cc1818', roofType: 'pitched',
      accent: '#dd2020',
      windowRows: [1,1,1],
      hasGlassGround: false,
      chipColor: '#dd2020',
    },
    GYM: {
      floors: 1, bW: 6, bD: 3,
      floorNames: ['Main'],
      faceL:  ['#6a7880'],
      faceF:  ['#bac8d0'],
      faceT:  ['#ccd8e0'],
      roofColor: '#1a1a1a', roofType: 'flat',
      accent: '#dd2020',
      windowRows: [1],
      hasGlassGround: true,
      chipColor: '#2288cc',
    },
    ABB: {
      floors: 5, bW: 5, bD: 3,
      floorNames: ['1F','2F','3F','4F','5F'],
      faceL:  ['#7a6858','#6a5848','#6a5848','#6a5848','#5a4838'],
      faceF:  ['#ccc0b0','#c0b4a4','#c0b4a4','#c0b4a4','#b4a898'],
      faceT:  ['#d8ccbc','#ccc0b0','#ccc0b0','#ccc0b0','#c0b4a4'],
      roofColor: '#cc1818', roofType: 'pitched',
      accent: '#8a4a30',
      windowRows: [1,1,1,1,1],
      hasGlassGround: false,
      chipColor: '#aa3322',
    },
    FACADE: {
      floors: 1, bW: 8, bD: 3,
      floorNames: ['Ground'],
      faceL:  ['#706050'],
      faceF:  ['#c0b4a0'],
      faceT:  ['#d0c8b4'],
      roofColor: '#1a1a1a', roofType: 'flat',
      accent: '#dd2020',
      windowRows: [0],
      hasGlassGround: false,
      chipColor: '#dd2020',
    },
  };

  function _shade(hex, amt) {
    const n = parseInt(hex.replace('#',''), 16);
    const r = Math.min(255, Math.max(0, (n>>16) + Math.round(amt*255)));
    const g = Math.min(255, Math.max(0, ((n>>8)&0xff) + Math.round(amt*255)));
    const b = Math.min(255, Math.max(0, (n&0xff) + Math.round(amt*255)));
    return `rgb(${r},${g},${b})`;
  }

  function _face(ctx, pts, fill, stroke, lineW=1) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.stroke();
  }

  function draw(name, cv, floorIdx) {
    if (!cv) return;
    const cfg = CONFIGS[name];
    if (!cfg) return;
    floorIdx = Math.max(0, Math.min(floorIdx || 0, cfg.floors - 1));

    const dpr = window.devicePixelRatio || 1;
    const W   = cv.offsetWidth  || 240;
    const H   = cv.offsetHeight || 148;
    cv.width  = W * dpr;
    cv.height = H * dpr;

    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0,   '#0d1525');
    sky.addColorStop(0.6, '#12203a');
    sky.addColorStop(1,   '#0a1018');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    const starSeeds = [
      [0.08,0.07],[0.22,0.04],[0.40,0.11],[0.55,0.05],[0.68,0.13],
      [0.82,0.05],[0.92,0.16],[0.15,0.20],[0.75,0.20],[0.48,0.23],
    ];
    starSeeds.forEach(([sx,sy]) => {
      ctx.fillStyle = `rgba(255,255,255,0.55)`;
      ctx.beginPath(); ctx.arc(sx*W, sy*H*0.72, 0.7, 0, Math.PI*2); ctx.fill();
    });

    const gndY = H - 6;
    const gndG = ctx.createLinearGradient(0, gndY - 4, 0, H);
    gndG.addColorStop(0, '#1e3a20');
    gndG.addColorStop(1, '#0d1a0e');
    ctx.fillStyle = gndG;
    ctx.fillRect(0, gndY-4, W, H - gndY + 4);

    const { floors, bW: bWu, bD: bDu } = cfg;
    const PAD_T = 22, PAD_B = 6, PAD_L = 6, PAD_R = 26;
    const usableW = W - PAD_L - PAD_R;
    const usableH = H - PAD_T - PAD_B;

    const roofFactor = cfg.roofType === 'pitched' ? 0.55 : 0.15;
    const unitW = Math.min(
      usableW / (bWu + bDu),
      usableH / (floors * 0.72 + (bWu + bDu) * 0.5 + roofFactor * 0.72)
    );
    const floorH = unitW * 0.72;

    const ux =  unitW,  uy = unitW * 0.5;
    const vx = -unitW,  vy = unitW * 0.5;
    const faceHpx = floorH;
    const ox = PAD_L + bDu * unitW + (usableW - (bWu + bDu) * unitW) / 2;
    const oy = H - PAD_B - (bWu + bDu) * unitW * 0.5;

    const iso = (x, z, y) => [
      ox + x * ux + z * vx,
      oy + x * uy + z * vy - y * faceHpx,
    ];

    const sA = iso(0,   0,   0);
    const sB = iso(bWu, 0,   0);
    const sC = iso(bWu, bDu, 0);
    const sD = iso(0,   bDu, 0);
    ctx.beginPath();
    ctx.moveTo(sA[0],sA[1]); ctx.lineTo(sB[0],sB[1]);
    ctx.lineTo(sC[0],sC[1]); ctx.lineTo(sD[0],sD[1]);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill();

    for (let f = 0; f < floors; f++) {
      const y0 = f;
      const y1 = f + 1;
      const isAct   = f === floorIdx;
      const isAbove = f >  floorIdx;
      const popUp = isAct ? floorH * 0.12 : 0;
      ctx.globalAlpha = isAbove ? 0.22 : 1.0;

      const b00 = iso(0,   0,   y0); const b10 = iso(bWu, 0,   y0);
      const b11 = iso(bWu, bDu, y0); const b01 = iso(0,   bDu, y0);
      const t00 = [iso(0,   0,   y1)[0], iso(0,   0,   y1)[1] - popUp];
      const t10 = [iso(bWu, 0,   y1)[0], iso(bWu, 0,   y1)[1] - popUp];
      const t11 = [iso(bWu, bDu, y1)[0], iso(bWu, bDu, y1)[1] - popUp];
      const t01 = [iso(0,   bDu, y1)[0], iso(0,   bDu, y1)[1] - popUp];

      let fL = cfg.faceL[f] || cfg.faceL[cfg.faceL.length-1];
      let fF = cfg.faceF[f] || cfg.faceF[cfg.faceF.length-1];
      let fT = cfg.faceT[f] || cfg.faceT[cfg.faceT.length-1];

      if (isAct) {
        fL = _shade(fL,  0.10);
        fF = _shade(fF,  0.18);
        fT = '#f0e8d0';
      }

      const edgeColor = isAct  ? 'rgba(255,200,80,0.90)'
                      : isAbove ? 'rgba(0,0,0,0.10)'
                      :           'rgba(0,0,0,0.28)';
      const edgeW = isAct ? 1.6 : 0.8;

      const leftB0 = f > 0 ? [b01[0], b01[1] - (f>0&&f-1===floorIdx?floorH*0.12:0)] : b01;
      const leftB1 = f > 0 ? [b11[0], b11[1] - (f>0&&f-1===floorIdx?floorH*0.12:0)] : b11;
      _face(ctx, [leftB0, leftB1, t11, t01], fL, edgeColor, edgeW);

      const frontB0 = f > 0 ? [b10[0], b10[1] - (f>0&&f-1===floorIdx?floorH*0.12:0)] : b10;
      const frontB1 = f > 0 ? [b11[0], b11[1] - (f>0&&f-1===floorIdx?floorH*0.12:0)] : b11;
      _face(ctx, [frontB0, frontB1, t11, t10], fF, edgeColor, edgeW);

      _face(ctx, [t00, t10, t11, t01], fT, edgeColor, edgeW);

      if (!isAbove && cfg.windowRows[f] > 0) {
        const wAlpha  = isAct ? 0.90 : 0.55;
        const wColor  = isAct && cfg.hasGlassGround && f === 0
          ? `rgba(120,210,245,${wAlpha})`
          : `rgba(140,210,235,${wAlpha})`;
        const wGlow   = isAct ? `rgba(200,240,255,${wAlpha*0.4})` : null;

        const nWin = Math.max(1, bWu - 1);
        for (let wi = 0; wi < nWin; wi++) {
          const wx0 = (wi + 0.55) / (nWin + 0.1);
          const wx1 = (wi + 0.85) / (nWin + 0.1);
          const wy0 = 0.25, wy1 = 0.78;

          const wCorners = [
            lerp2(t10, t11, wx0, wy0, faceHpx, popUp),
            lerp2(t10, t11, wx1, wy0, faceHpx, popUp),
            lerp2(t10, t11, wx1, wy1, faceHpx, popUp),
            lerp2(t10, t11, wx0, wy1, faceHpx, popUp),
          ];

          ctx.beginPath();
          ctx.moveTo(wCorners[0][0], wCorners[0][1]);
          for (let c=1;c<4;c++) ctx.lineTo(wCorners[c][0], wCorners[c][1]);
          ctx.closePath();
          ctx.fillStyle = wColor; ctx.fill();

          if (wGlow) {
            ctx.strokeStyle = wGlow; ctx.lineWidth = 0.8; ctx.stroke();
          }
          ctx.strokeStyle = isAct ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.15)';
          ctx.lineWidth   = 0.5;
          const l0 = lerp2(t10, t11, wx0, (wy0+wy1)/2, faceHpx, popUp);
          const l1 = lerp2(t10, t11, wx1, (wy0+wy1)/2, faceHpx, popUp);
          ctx.beginPath(); ctx.moveTo(l0[0],l0[1]); ctx.lineTo(l1[0],l1[1]); ctx.stroke();
        }
      }

      if (!isAbove && cfg.accent) {
        ctx.beginPath();
        ctx.moveTo(t10[0], t10[1]); ctx.lineTo(t11[0], t11[1]);
        ctx.strokeStyle = isAct ? cfg.accent : _shade(cfg.accent, -0.15);
        ctx.lineWidth   = isAct ? 2.2 : 1.0;
        ctx.globalAlpha = isAct ? 1.0 : baseAlpha * 0.7;
        ctx.stroke();
      }

      if (isAct) {
        ctx.globalAlpha = 1.0;
        ctx.beginPath();
        ctx.moveTo(t00[0],t00[1]); ctx.lineTo(t10[0],t10[1]);
        ctx.lineTo(t11[0],t11[1]); ctx.lineTo(t01[0],t01[1]);
        ctx.closePath();
        ctx.shadowColor = '#ffcc44'; ctx.shadowBlur = 14;
        ctx.strokeStyle = '#ffe060'; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.shadowBlur  = 0;

        [t00, t10, t11, t01].forEach(pt => {
          ctx.shadowColor = '#ffdd44'; ctx.shadowBlur = 8;
          ctx.fillStyle   = '#ffe888';
          ctx.beginPath(); ctx.arc(pt[0], pt[1], 2.8, 0, Math.PI*2); ctx.fill();
          ctx.shadowBlur  = 0;
        });

        const activeFloorName = cfg.floorNames[floorIdx] || `${floorIdx+1}F`;
        const popPin = floorH * 0.12;
        const pinBase = [
          iso(bWu * 0.52, bDu * 0.42, floorIdx + 1)[0],
          iso(bWu * 0.52, bDu * 0.42, floorIdx + 1)[1] - popPin,
        ];
        const pinOffset = Math.min(unitW * 1.4, W - pinBase[0] - 44);
        const labelAnchorX = Math.min(pinBase[0] + pinOffset, W - 42);
        const labelAnchorY = Math.max(pinBase[1] - unitW * 1.0, 10);

        const hR = unitW * 0.65;
        const halo = ctx.createRadialGradient(pinBase[0],pinBase[1],0,pinBase[0],pinBase[1],hR);
        halo.addColorStop(0, 'rgba(255,220,60,0.60)');
        halo.addColorStop(1, 'rgba(255,160,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(pinBase[0],pinBase[1],hR,0,Math.PI*2); ctx.fill();

        ctx.shadowColor = '#ffee44'; ctx.shadowBlur = 8;
        ctx.fillStyle   = '#ffe040';
        ctx.beginPath(); ctx.arc(pinBase[0], pinBase[1]-1, 3.2, 0, Math.PI*2); ctx.fill();
        ctx.shadowBlur  = 0;

        ctx.beginPath();
        ctx.moveTo(pinBase[0],    pinBase[1] - 4);
        ctx.lineTo(labelAnchorX, labelAnchorY + 6);
        ctx.strokeStyle = '#ffcc30'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pinBase[0],   pinBase[1] - 4);
        ctx.lineTo(pinBase[0]+5, pinBase[1] - 8);
        ctx.lineTo(pinBase[0]-1, pinBase[1] - 9);
        ctx.closePath();
        ctx.fillStyle = '#ffcc30'; ctx.fill();

        const fs = Math.max(7, Math.min(9, unitW * 0.55));
        ctx.font = `bold ${fs}px "Segoe UI", Arial, sans-serif`;
        const pText = activeFloorName;
        const pW    = ctx.measureText(pText).width + 14;
        const pH    = fs + 8;
        const px    = labelAnchorX;
        const py    = labelAnchorY - pH / 2;
        ctx.fillStyle = cfg.chipColor || '#dd2020';
        ctx.beginPath(); ctx.roundRect(px, py, pW, pH, pH/2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,215,90,0.80)'; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(pText, px + 7, py + pH/2);
      }

      if (floors > 1) {
        const ladX  = W - 13;
        const ladY0 = H * 0.10;
        const ladY1 = H * 0.88;
        const step  = (ladY1 - ladY0) / (floors - 1);
        const actR  = Math.max(3.5, Math.min(5, H / 35));
        const idleR = Math.max(2,   Math.min(3, H / 52));

        for (let f2 = floors - 1; f2 >= 0; f2--) {
          const dy    = ladY0 + (floors - 1 - f2) * step;
          const isActDot = f2 === floorIdx;

          if (f2 < floors - 1) {
            ctx.beginPath();
            ctx.moveTo(ladX, dy); ctx.lineTo(ladX, dy + step);
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 1; ctx.stroke();
          }

          if (isActDot) {
            ctx.shadowColor = cfg.chipColor || '#ff8030'; ctx.shadowBlur = 8;
            ctx.fillStyle   = cfg.chipColor || '#ff7020';
            ctx.beginPath(); ctx.arc(ladX, dy, actR, 0, Math.PI*2); ctx.fill();
            ctx.shadowBlur  = 0;
            ctx.font = `bold ${Math.max(6,Math.min(8,H/20))}px "Segoe UI",Arial,sans-serif`;
            ctx.fillStyle = cfg.chipColor || '#ff9050';
            ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            ctx.fillText(cfg.floorNames[f2] || `${f2+1}F`, ladX - actR - 3, dy);
          } else {
            ctx.fillStyle = f2 < floorIdx ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.11)';
            ctx.beginPath(); ctx.arc(ladX, dy, idleR, 0, Math.PI*2); ctx.fill();
            ctx.font = `${Math.max(5,Math.min(7,H/22))}px "Segoe UI",Arial,sans-serif`;
            ctx.fillStyle = f2 < floorIdx ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.08)';
            ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            ctx.fillText(cfg.floorNames[f2] || `${f2+1}F`, ladX - idleR - 3, dy);
          }
        }
      }
    }
    ctx.globalAlpha = 1.0;
  }

  function lerp2(topNear, topFar, fracZ, fracY, fH, popUp) {
    const tx = topNear[0] + (topFar[0]-topNear[0]) * fracZ;
    const ty = topNear[1] + (topFar[1]-topNear[1]) * fracZ;
    return [tx, ty + fH*(1-fracY) - popUp*(1-fracY)];
  }

  return { draw };
})();
