// ============================================================
// MaterialFactory.js
// Centralised material & texture helpers shared by all
// building factories.  Nothing in here knows about specific
// buildings; it just exposes named helpers.
// ============================================================

'use strict';

const MaterialFactory = (() => {

  function std(color, rough = 0.75, metal = 0.0) {
    return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  }
  function lambert(color) {
    return new THREE.MeshLambertMaterial({ color });
  }
  function glass(color = 0x7aaec8, opacity = 0.78) {
    return new THREE.MeshStandardMaterial({
      color, transparent: true, opacity,
      roughness: 0.05, metalness: 0.1,
    });
  }

  function canvasTex(w, h, paint, repeatX = 1, repeatY = 1) {
    const cv  = document.createElement('canvas');
    cv.width  = w; cv.height = h;
    const ctx = cv.getContext('2d');
    paint(ctx, w, h);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    return tex;
  }

  function grassTexture(repeatX = 18, repeatY = 18) {
    const tex = canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = '#3a6b2a'; ctx.fillRect(0,0,W,H);
      const patches = ['#3d7230','#2e5c22','#447a30','#326424','#4a7e38',
                       '#2a5520','#3b6b2c','#508840','#2c5a1e','#426e2e'];
      for (let i = 0; i < 320; i++) {
        const x = Math.random()*W, y = Math.random()*H, r = 4+Math.random()*18;
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle = patches[Math.floor(Math.random()*patches.length)]; ctx.fill();
      }
      ctx.globalAlpha = 0.18;
      for (let i = 0; i < 600; i++) {
        const x = Math.random()*W, y = Math.random()*H;
        ctx.strokeStyle = Math.random()<0.5 ? '#5a9040' : '#1e4010';
        ctx.lineWidth   = 0.8+Math.random()*1.2;
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+(-2+Math.random()*4), y-4-Math.random()*8); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  }

  function concreteTexture(repeatX = 6, repeatY = 6) {
    const tex = canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = '#7e7a72'; ctx.fillRect(0,0,W,H);
      for (let i = 0; i < 800; i++) {
        const x = Math.random()*W, y = Math.random()*H, r = 5+Math.random()*35;
        const tone = 100+Math.random()*50-25;
        const grad = ctx.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0, `rgba(${tone},${tone-2},${tone-6},0.12)`);
        grad.addColorStop(1, `rgba(${tone},${tone-2},${tone-6},0)`);
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle = grad; ctx.fill();
      }
      for (let i = 0; i < 2000; i++) {
        const x = Math.random()*W, y = Math.random()*H;
        const r = 0.4+Math.random()*1.8;
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle = Math.random()<0.6 ? 'rgba(40,36,30,0.22)' : 'rgba(180,175,165,0.18)';
        ctx.fill();
      }
      for (let i = 0; i < 12; i++) {
        const x = Math.random()*W, y = Math.random()*H, r = 15+Math.random()*40;
        const grad = ctx.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0,'rgba(45,38,28,0.20)');
        grad.addColorStop(0.5,'rgba(45,38,28,0.08)');
        grad.addColorStop(1,'rgba(45,38,28,0)');
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle = grad; ctx.fill();
      }
      ctx.globalAlpha = 0.07;
      for (let i = 0; i < 3000; i++) {
        ctx.fillStyle = Math.random()<0.5 ? '#000' : '#bbb';
        ctx.fillRect(Math.random()*W, Math.random()*H, 1, 1);
      }
      ctx.globalAlpha = 1;
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  }

  function dirtTexture(repeatX = 8, repeatY = 8) {
    const tex = canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = '#9a9288'; ctx.fillRect(0,0,W,H);
      for (let i = 0; i < 600; i++) {
        const x=Math.random()*W, y=Math.random()*H, r=4+Math.random()*22;
        const tone = 130+Math.random()*40-20;
        const grad = ctx.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0, `rgba(${tone},${tone-4},${tone-10},0.14)`);
        grad.addColorStop(1, `rgba(${tone},${tone-4},${tone-10},0)`);
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle = grad; ctx.fill();
      }
      for (let i = 0; i < 1500; i++) {
        const x=Math.random()*W, y=Math.random()*H;
        ctx.fillStyle = Math.random()<0.55
          ? 'rgba(60,54,48,0.18)' : 'rgba(190,184,176,0.14)';
        ctx.fillRect(x,y,1.2,1.2);
      }
      for (let i = 0; i < 10; i++) {
        const x=Math.random()*W, y=Math.random()*H;
        const grad = ctx.createRadialGradient(x,y,0,x,y,25+Math.random()*35);
        grad.addColorStop(0,'rgba(50,44,38,0.14)');
        grad.addColorStop(1,'rgba(50,44,38,0)');
        ctx.beginPath(); ctx.arc(x,y,60,0,Math.PI*2);
        ctx.fillStyle = grad; ctx.fill();
      }
      ctx.strokeStyle = 'rgba(55,50,44,0.35)'; ctx.lineWidth = 1.8;
      [96,192,320,416].forEach(v => {
        ctx.beginPath(); ctx.moveTo(v,0); ctx.lineTo(v,H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0,v); ctx.lineTo(W,v); ctx.stroke();
      });
      ctx.globalAlpha = 0.06;
      for (let i = 0; i < 2000; i++) {
        ctx.fillStyle = Math.random()<0.5 ? '#000' : '#ccc';
        ctx.fillRect(Math.random()*W, Math.random()*H, 1, 1);
      }
      ctx.globalAlpha = 1;
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  }

  function pebbleTexture(repeatX = 5, repeatY = 5) {
    const tex = canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = '#5a5448'; ctx.fillRect(0,0,W,H);
      const pebCols = [
        '#a8a298','#989088','#aaa498','#888078','#b0aaa0',
        '#807870','#a09890','#b8b2a8','#706860','#c0bab0',
        '#908880','#a4a096',
      ];
      for (let i = 0; i < 480; i++) {
        const x=Math.random()*W, y=Math.random()*H;
        const rx=5+Math.random()*12, ry=4+Math.random()*9;
        const angle=Math.random()*Math.PI;
        const col=pebCols[Math.floor(Math.random()*pebCols.length)];
        ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
        ctx.shadowColor='rgba(0,0,0,0.55)'; ctx.shadowBlur=3;
        ctx.shadowOffsetX=1.5; ctx.shadowOffsetY=2;
        ctx.beginPath(); ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);
        ctx.fillStyle=col; ctx.fill();
        ctx.shadowColor='transparent';
        ctx.strokeStyle='rgba(0,0,0,0.30)'; ctx.lineWidth=1.0; ctx.stroke();
        ctx.globalAlpha=0.50;
        ctx.beginPath(); ctx.ellipse(-rx*0.25,-ry*0.28,rx*0.38,ry*0.28,0,0,Math.PI*2);
        ctx.fillStyle='#ffffff'; ctx.fill();
        ctx.globalAlpha=0.22;
        ctx.beginPath(); ctx.ellipse(rx*0.20,ry*0.22,rx*0.35,ry*0.26,0,0,Math.PI*2);
        ctx.fillStyle='#000000'; ctx.fill();
        ctx.globalAlpha=1; ctx.restore();
      }
      ctx.globalAlpha=0.08;
      for (let i=0; i<200; i++) {
        ctx.fillStyle='#2a2420';
        ctx.fillRect(Math.random()*W, Math.random()*H, 1, 1);
      }
      ctx.globalAlpha=1;
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  }

  function richDirtTexture(repeatX = 7, repeatY = 7) {
    const tex = canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle = '#6b4a2a'; ctx.fillRect(0,0,W,H);
      const palette = ['#7a5530','#5c3c1e','#7e5834','#4e3318','#6e4e28',
                       '#88603c','#503820','#725030','#4a3016','#623e22'];
      for (let i = 0; i < 500; i++) {
        const x=Math.random()*W, y=Math.random()*H, r=3+Math.random()*22;
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle = palette[Math.floor(Math.random()*palette.length)];
        ctx.globalAlpha = 0.45+Math.random()*0.3; ctx.fill(); ctx.globalAlpha=1;
      }
      for (let i = 0; i < 8; i++) {
        const x=Math.random()*W, y=Math.random()*H, r=20+Math.random()*50;
        const grad=ctx.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0,'rgba(30,18,8,0.38)');
        grad.addColorStop(0.5,'rgba(30,18,8,0.15)');
        grad.addColorStop(1,'rgba(30,18,8,0)');
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle=grad; ctx.fill();
      }
      for (let i = 0; i < 1800; i++) {
        ctx.beginPath();
        ctx.arc(Math.random()*W, Math.random()*H, 0.5+Math.random()*1.8, 0, Math.PI*2);
        ctx.fillStyle = Math.random()<0.55 ? 'rgba(25,14,5,0.30)' : 'rgba(160,120,80,0.22)';
        ctx.fill();
      }
      ctx.strokeStyle='rgba(35,20,8,0.20)'; ctx.lineWidth=0.8;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        const sx=Math.random()*W, sy=Math.random()*H;
        ctx.moveTo(sx,sy);
        for (let j=0; j<4; j++)
          ctx.lineTo(sx+(-40+Math.random()*80), sy+(-40+Math.random()*80));
        ctx.stroke();
      }
      ctx.globalAlpha=1;
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  }

  function roadTexture(repeatX = 4, repeatY = 2) {
    const tex = canvasTex(512, 512, (ctx, W, H) => {
      ctx.fillStyle='#8a8478'; ctx.fillRect(0,0,W,H);
      for (let i=0; i<500; i++) {
        const x=Math.random()*W, y=Math.random()*H, r=2+Math.random()*12;
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle=`rgba(${110+Math.random()*40|0},${108+Math.random()*38|0},${100+Math.random()*35|0},0.18)`;
        ctx.fill();
      }
      for (let i=0; i<1000; i++) {
        ctx.fillStyle = Math.random()<0.5 ? 'rgba(40,36,30,0.15)' : 'rgba(180,175,165,0.12)';
        ctx.fillRect(Math.random()*W, Math.random()*H, 1.5, 1.5);
      }
      ctx.strokeStyle='rgba(60,55,48,0.12)'; ctx.lineWidth=1;
      for (let i=0; i<8; i++) {
        ctx.beginPath(); ctx.moveTo(0, Math.random()*H); ctx.lineTo(W, Math.random()*H); ctx.stroke();
      }
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  }

  function stoneTexture() {
    const cv=document.createElement('canvas'); cv.width=256; cv.height=256;
    const ctx=cv.getContext('2d');
    ctx.fillStyle='#c8c0b0'; ctx.fillRect(0,0,256,256);
    const cols=['#b0a890','#ccc0a8','#d8d0b8','#a89880','#bab0a0','#c8c0a8','#e0d8c8','#a09080'];
    let sy=0, row=0;
    while(sy<256){
      const h=18+Math.random()*10; let x2=row%2===0?0:-30;
      while(x2<256){
        const w2=38+Math.random()*28;
        ctx.fillStyle=cols[Math.floor(Math.random()*cols.length)];
        ctx.fillRect(x2+1,sy+1,w2-2,h-2); x2+=w2;
      }
      sy+=h; row++;
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    return tex;
  }

  function bsuLogo(scale) {
    const size=512, cv=document.createElement('canvas');
    cv.width=size; cv.height=size;
    const ctx=cv.getContext('2d'), cx=size/2, cy=size/2;
    ctx.beginPath(); ctx.arc(cx,cy,252,0,Math.PI*2);
    ctx.fillStyle='#ffffff'; ctx.fill();
    ctx.strokeStyle='#8a1010'; ctx.lineWidth=5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx,cy,244,0,Math.PI*2);
    ctx.strokeStyle='#8a1010'; ctx.lineWidth=2; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx,cy,218,0,Math.PI*2);
    ctx.strokeStyle='#8a1010'; ctx.lineWidth=2; ctx.stroke();
    ctx.save(); ctx.translate(cx,cy);
    ctx.font='bold 22px Arial'; ctx.fillStyle='#8a1010';
    const topText='BATANGAS  STATE  UNIVERSITY';
    const topR=232, topSpan=Math.PI*1.08, topStart=-Math.PI/2-topSpan/2;
    const topStep=topSpan/(topText.length-1);
    for(let i=0;i<topText.length;i++){
      const a=topStart+i*topStep;
      ctx.save(); ctx.rotate(a+Math.PI/2); ctx.translate(0,-topR); ctx.rotate(-Math.PI/2);
      ctx.fillText(topText[i],0,0); ctx.restore();
    }
    ctx.restore();
    ctx.save(); ctx.translate(cx,cy);
    ctx.font='italic 15px Georgia'; ctx.fillStyle='#222222';
    const botText='The National Engineering University';
    const botR=230, botSpan=Math.PI*0.82, botStart=Math.PI/2-botSpan/2;
    const botStep=botSpan/(botText.length-1);
    for(let i=0;i<botText.length;i++){
      const a=botStart+i*botStep;
      ctx.save(); ctx.rotate(a-Math.PI/2); ctx.translate(0,botR); ctx.rotate(Math.PI/2);
      ctx.fillText(botText[i],0,0); ctx.restore();
    }
    ctx.restore();
    ctx.save(); ctx.translate(cx,cy);
    for(let i=0;i<36;i++){
      ctx.save(); ctx.rotate((Math.PI*2/36)*i);
      ctx.beginPath(); ctx.moveTo(0,-52); ctx.lineTo(0,-200);
      ctx.strokeStyle='rgba(200,180,160,0.55)'; ctx.lineWidth=2.5; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx,cy,210,0,Math.PI*2);
    ctx.fillStyle='#fdf8f0'; ctx.fill();
    [-78,78].forEach(ox=>{
      ctx.save(); ctx.translate(cx+ox,cy+72);
      ctx.fillStyle='#2e7d32';
      const dir=ox>0?1:-1;
      for(let i=0;i<5;i++){
        ctx.save(); ctx.rotate(dir*(0.3+i*0.28));
        ctx.beginPath(); ctx.ellipse(0,-14-i*7,5,12,0,0,Math.PI*2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    });
    ctx.beginPath();
    ctx.moveTo(cx,cy-105); ctx.lineTo(cx+78,cy-82);
    ctx.lineTo(cx+82,cy-20); ctx.lineTo(cx+82,cy+22);
    ctx.bezierCurveTo(cx+82,cy+68,cx+42,cy+95,cx,cy+110);
    ctx.bezierCurveTo(cx-42,cy+95,cx-82,cy+68,cx-82,cy+22);
    ctx.lineTo(cx-82,cy-20); ctx.lineTo(cx-78,cy-82);
    ctx.closePath();
    ctx.fillStyle='#cc1818'; ctx.fill();
    ctx.strokeStyle='#7a0808'; ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx-78,cy-18); ctx.lineTo(cx+78,cy-18);
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=2; ctx.stroke();
    ctx.save(); ctx.translate(cx,cy-60);
    ctx.beginPath();
    ctx.moveTo(0,-28); ctx.bezierCurveTo(12,-18,14,-5,8,4);
    ctx.bezierCurveTo(14,0,10,10,0,14);
    ctx.bezierCurveTo(-10,10,-14,0,-8,4);
    ctx.bezierCurveTo(-14,-5,-12,-18,0,-28);
    ctx.fillStyle='#ff6600'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0,-22); ctx.bezierCurveTo(7,-14,8,-4,4,2);
    ctx.bezierCurveTo(8,-1,5,6,0,9);
    ctx.bezierCurveTo(-5,6,-8,-1,-4,2);
    ctx.bezierCurveTo(-8,-4,-7,-14,0,-22);
    ctx.fillStyle='#ffcc00'; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.rect(cx-6,cy-46,12,52);
    ctx.fillStyle='#c8922a'; ctx.fill();
    ctx.strokeStyle='#8a6010'; ctx.lineWidth=1.5; ctx.stroke();
    [cy-10,cy+2].forEach(ry=>{
      ctx.beginPath(); ctx.rect(cx-7,ry,14,5); ctx.fillStyle='#8a6010'; ctx.fill();
    });
    ctx.save(); ctx.translate(cx,cy+42);
    [-1,1].forEach(s=>{
      ctx.beginPath();
      ctx.moveTo(s*2,-14); ctx.lineTo(s*32,-14); ctx.lineTo(s*32,14); ctx.lineTo(s*2,14);
      ctx.fillStyle='#f5f0e8'; ctx.fill();
      ctx.strokeStyle='#ccbbaa'; ctx.lineWidth=1.5; ctx.stroke();
      [-6,0,6].forEach(ly=>{
        ctx.beginPath(); ctx.moveTo(s*6,ly); ctx.lineTo(s*28,ly);
        ctx.strokeStyle='#aaaaaa'; ctx.lineWidth=1; ctx.stroke();
      });
    });
    ctx.restore();
    ctx.font='bold 20px Arial'; ctx.fillStyle='#ffffff';
    ctx.textAlign='center'; ctx.fillText('1903',cx,cy-8);
    ctx.save(); ctx.translate(cx,cy+12);
    ctx.beginPath(); ctx.rect(-72,-10,144,18); ctx.fillStyle='#8a0808'; ctx.fill();
    ctx.font='bold 9px Arial'; ctx.fillStyle='#ffffff'; ctx.textAlign='center';
    ctx.fillText('SERVICE   EXCELLENCE   VIRTUE',0,3);
    ctx.restore();
    ctx.font='bold 18px Arial'; ctx.fillStyle='#1a3a8a'; ctx.textAlign='center';
    ctx.fillText('PHILIPPINES',cx,cy+88);
    [-30,0,30].forEach(dx=>{
      ctx.beginPath(); ctx.arc(cx+dx,cy+108,3,0,Math.PI*2);
      ctx.fillStyle='#cc1818'; ctx.fill();
    });
    const mat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(cv),
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(scale, scale), mat);
  }

  function signSprite(text, scale = 1) {
    const cv=document.createElement('canvas'); cv.width=512; cv.height=96;
    const ctx=cv.getContext('2d'); ctx.clearRect(0,0,512,96);
    ctx.fillStyle='#cc1818'; ctx.font='bold 36px Arial';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(text,256,48);
    const mat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(cv),
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(6*scale, 1.1*scale), mat);
  }

  function signSprite3D(text, scale = 1) {
    const cv=document.createElement('canvas'); cv.width=1024; cv.height=128;
    const ctx=cv.getContext('2d'); ctx.clearRect(0,0,1024,128);
    ctx.fillStyle='#880000'; ctx.font='bold 58px Arial Black, Arial';
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(text,514,67);
    ctx.fillStyle='#ee2020'; ctx.fillText(text,512,64);
    ctx.fillStyle='#ff5555'; ctx.fillText(text,512,62);
    const mat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(cv),
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(9.5*scale, 1.2*scale), mat);
  }

  function buildingLabel(name, sub) {
    const cv=document.createElement('canvas'); cv.width=240; cv.height=74;
    const ctx=cv.getContext('2d');
    (function rr(x,y,w,h,r){
      ctx.beginPath();
      ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
      ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
      ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
      ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
      ctx.closePath();
    })(0,0,240,74,10);
    ctx.fillStyle='rgba(140,12,12,0.93)'; ctx.fill();
    ctx.strokeStyle='rgba(255,110,110,0.4)'; ctx.lineWidth=1.5;
    (function rr(x,y,w,h,r){
      ctx.beginPath();
      ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
      ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
      ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
      ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
      ctx.closePath();
    })(0,0,240,74,10);
    ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='bold 30px Arial'; ctx.textAlign='center'; ctx.fillText(name,120,30);
    ctx.fillStyle='rgba(255,255,255,0.6)'; ctx.font='18px Arial'; ctx.fillText(sub,120,58);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(cv), depthTest: false,
    }));
    sp.scale.set(3.2, 1.0, 1);
    return sp;
  }

  function ground(scene, w, d, x, z, mat, y = 0.01) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI/2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  return {
    std, lambert, glass, canvasTex,
    grassTexture, concreteTexture, dirtTexture, pebbleTexture,
    richDirtTexture, roadTexture, stoneTexture,
    bsuLogo, signSprite, signSprite3D, buildingLabel,
    ground,
  };
})();
