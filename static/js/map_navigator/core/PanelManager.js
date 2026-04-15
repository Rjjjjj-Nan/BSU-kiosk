// ============================================================
// PanelManager.js — Side Panel Controller
// ============================================================

'use strict';

const PanelManager = (() => {

  let _activeBldgKey  = null;
  let _activeFloorIdx = 0;
  let _isOpen         = false;

  let _elPanel, _elMapArea, _elWelcome, _elHeader, _elPreview,
      _elFloors, _elContent, _elTag, _elName, _elSub, _elCanvas, _elLabel;

  function _resolveEls() {
    if (_elPanel) return;
    _elPanel    = document.getElementById('sidePanel');
    _elMapArea  = document.getElementById('map-area');
    _elWelcome  = document.getElementById('sp-welcome');
    _elHeader   = document.getElementById('sp-header');
    _elPreview  = document.getElementById('sp-preview');
    _elFloors   = document.getElementById('sp-floors');
    _elContent  = document.getElementById('sp-content');
    _elTag      = document.getElementById('sp-bldg-tag');
    _elName     = document.getElementById('sp-bldg-name');
    _elSub      = document.getElementById('sp-bldg-sub');
    _elCanvas   = document.getElementById('sp-preview-canvas');
    _elLabel    = document.getElementById('sp-preview-label');
  }

  function _tagLabel(t) {
    return {
      service  : 'Student Service',
      admin    : 'Admin Office',
      lab      : 'Laboratory',
      class    : 'Classroom',
      confirm  : 'To Confirm',
      college  : 'College Office',
      event    : 'Event Space',
      food     : 'Food / Shop',
      security : 'Security',
    }[t] || t;
  }

  function _renderFloor(bldgKey, floorIdx) {
    const floor   = CAMPUS_DATA[bldgKey].floors[floorIdx];
    const content = _elContent;

    const VW      = 200;
    const VH      = 70;
    const scaleX  = VW / 104;
    const hasRows = floor.layout.some(r => r[3] > 20);
    const diagH   = hasRows ? VH : Math.round(VH * 0.62);

    const svgRects = floor.layout.map(([id, label, x, y, w, h, color]) => {
      const sx = +(x * scaleX).toFixed(1);
      const sy = +(y * (diagH / 40)).toFixed(1);
      const sw = +(w * scaleX).toFixed(1);
      const sh = +(h * (diagH / 40)).toFixed(1);
      const cx = +(sx + sw / 2).toFixed(1);
      const cy = +(sy + sh / 2).toFixed(1);

      const lines  = label.split('\n');
      const fs     = sw < 22 ? 5 : sw < 36 ? 6 : 7;
      const lineH  = +(fs * 1.3).toFixed(1);
      const startY = +(cy - (lines.length - 1) * lineH / 2).toFixed(1);

      const tspans = lines.map((l, i) =>
        `<tspan x="${cx}" dy="${i === 0 ? 0 : lineH}">${l}</tspan>`
      ).join('');

      return `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="2" `
           + `fill="${color}28" stroke="${color}" stroke-width="0.9"/>`
           + `<text x="${cx}" y="${startY}" text-anchor="middle" `
           + `font-size="${fs}" fill="${color}" `
           + `font-family="Segoe UI,sans-serif" font-weight="700">`
           + `${tspans}</text>`;
    }).join('');

    const entranceSide = {
      TSB    : 'East face — front',
      VMB    : 'South face — front',
      GZB    : 'South face — front',
      ABB    : 'West face — front',
      GYM    : 'West face — entrance',
      FACADE : 'South — street side',
    }[bldgKey] || 'Front entrance';

    const diagramHTML =
      `<div class="floor-diagram-wrap">`
    + `<div class="floor-diagram-label">${floor.label} · ${floor.name}</div>`
    + `<svg class="floor-diagram" viewBox="0 0 ${VW} ${diagH}" xmlns="http://www.w3.org/2000/svg">`
    + `<rect x="0" y="0" width="${VW}" height="${diagH}" fill="rgba(255,255,255,0.03)"/>`
    + svgRects
    + `</svg>`
    + `<div class="floor-compass">`
    + `<span>▲ North</span>`
    + `<span style="color:rgba(255,255,255,0.32)">${entranceSide}</span>`
    + `<span>South ▼</span>`
    + `</div></div>`;

    const roomsHTML = floor.rooms.map(r =>
      `<div class="room-item" `
    + `ontouchstart="PanelManager.hlRoom(this)" `
    + `ontouchend="this.classList.remove('highlighted')" `
    + `onclick="PanelManager.hlRoom(this)">`
    + `<div class="room-dot" style="background:${r.color}"></div>`
    + `<div class="room-info">`
    + `<div class="room-name">${r.name}</div>`
    + (r.loc ? `<div class="room-loc">${r.loc}</div>` : '')
    + `<span class="room-tag tag-${r.tag}">${_tagLabel(r.tag)}</span>`
    + `</div></div>`
    ).join('');

    content.innerHTML = diagramHTML + `<div class="room-list-label">Rooms on this floor</div>` + roomsHTML;
    content.scrollTop = 0;
  }

  function open(bldgName) {
    const d = CAMPUS_DATA[bldgName];
    if (!d) return;

    _resolveEls();
    _activeBldgKey  = bldgName;
    _activeFloorIdx = 0;
    _isOpen         = true;

    if (typeof IdleManager !== 'undefined') IdleManager.reset();

    _elWelcome.style.display = 'none';
    _elHeader.style.display  = 'block';
    _elPreview.style.display = 'block';
    _elFloors.style.display  = 'flex';
    _elContent.style.display = 'block';

    MiniBuilding.draw(bldgName, _elCanvas, 0);
    _elLabel.textContentArr = bldgName + ' — tap a floor tab to navigate';

    _elTag.textContent  = bldgName;
    _elName.textContent = d.tag;
    _elSub.textContent  = d.sub;

    _elFloors.innerHTML = d.floors.map((f, i) =>
      `<button class="floor-tab${i === 0 ? ' active' : ''}" `
    + `ontouchstart="PanelManager.switchFloor(${i},this)" `
    + `onclick="PanelManager.switchFloor(${i},this)">`
    + `<span class="floor-tab-label">${f.label}</span>`
    + `<span class="floor-tab-count">${f.rooms.length} room${f.rooms.length !== 1 ? 's' : ''}</span>`
    + `</button>`
    ).join('');

    _elPanel.classList.add('open');
    _elMapArea.classList.add('panel-open');

    _renderFloor(bldgName, 0);

    if (typeof CameraController !== 'undefined') {
      CameraController.zoomToBuilding(bldgName);
    }

    setTimeout(() => {
      if (typeof SceneManager !== 'undefined') SceneManager.forceResize();
    }, 480);
  }

  function close() {
    _resolveEls();
    _isOpen        = false;
    _activeBldgKey = null;

    _elPanel.classList.remove('open');
    _elMapArea.classList.remove('panel-open');

    _elWelcome.style.display = 'flex';
    _elHeader.style.display  = 'none';
    _elPreview.style.display = 'none';
    _elFloors.style.display  = 'none';
    _elContent.style.display = 'none';

    if (typeof PickingManager !== 'undefined') PickingManager.deselect();

    setTimeout(() => {
      if (typeof SceneManager    !== 'undefined') SceneManager.forceResize();
      if (typeof CameraController !== 'undefined') CameraController.reset();
    }, 480);

    if (typeof IdleManager !== 'undefined') IdleManager.reset();
  }

  function switchFloor(idx, btn) {
    if (!_activeBldgKey) return;
    _activeFloorIdx = idx;
    document.querySelectorAll('.floor-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    _renderFloor(_activeBldgKey, idx);
    MiniBuilding.draw(_activeBldgKey, _elCanvas, idx);
    if (typeof IdleManager !== 'undefined') IdleManager.reset();
  }

  function hlRoom(el) {
    document.querySelectorAll('.room-item').forEach(r => r.classList.remove('highlighted'));
    el.classList.add('highlighted');
    setTimeout(() => el.classList.remove('highlighted'), 2000);
    if (typeof IdleManager !== 'undefined') IdleManager.reset();
  }

  function isOpen()    { return _isOpen; }
  function getActive() { return _activeBldgKey; }

  return { open, close, switchFloor, hlRoom, isOpen, getActive };

})();

window.closePanel  = () => PanelManager.close();
window.switchFloor = (i, b) => PanelManager.switchFloor(i, b);
window.hlRoom      = el => PanelManager.hlRoom(el);
