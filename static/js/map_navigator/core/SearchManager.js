// ============================================================
// SearchManager.js — Room Search
// ============================================================

'use strict';

const SearchManager = (() => {

  let _input, _results, _clearBtn;
  let _isOpen = false;
  let _index = [];

  function _buildIndex() {
    _index = [];
    Object.entries(CAMPUS_DATA).forEach(([bKey, bData]) => {
      bData.floors.forEach((floor, fi) => {
        floor.rooms.forEach(room => {
          _index.push({
            name:        room.name,
            loc:         room.loc  || '',
            tag:         room.tag,
            color:       room.color,
            building:    bKey,
            buildingTag: bData.tag,
            floorIdx:    fi,
            floorLabel:  floor.label,
            floorName:   floor.name,
          });
        });
      });
    });
  }

  function _highlight(text, query) {
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return text.slice(0, idx)
      + `<mark>${text.slice(idx, idx + query.length)}</mark>`
      + text.slice(idx + query.length);
  }

  function _tagLabel(t) {
    return {
      service  : 'Service',
      admin    : 'Office',
      lab      : 'Lab',
      class    : 'Room',
      college  : 'College',
      event    : 'Events',
      food     : 'Food',
      security : 'Security',
    }[t] || t;
  }

  function _search(raw) {
    const q = raw.trim();
    _clearBtn.classList.toggle('visible', q.length > 0);

    if (q.length < 1) {
      _closeResults();
      return;
    }

    const ql = q.toLowerCase();
    const scored = _index
      .map(entry => {
        const nl = entry.name.toLowerCase();
        const ll = entry.loc.toLowerCase();
        const bl = entry.buildingTag.toLowerCase();
        let score = 0;
        if (nl === ql)                          score = 100;
        else if (nl.startsWith(ql))             score = 80;
        else if (nl.includes(ql))               score = 60;
        else if (entry.building.toLowerCase() === ql) score = 50;
        else if (bl.includes(ql))               score = 30;
        else if (ll.includes(ql))               score = 20;
        return { ...entry, score };
      })
      .filter(e => e.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    _renderResults(scored, q);
  }

  function _renderResults(results, q) {
    if (results.length === 0) {
      _results.innerHTML = `<div class="sr-empty">No rooms found for "${q}"</div>`;
      _openResults();
      return;
    }

    const grouped = {};
    results.forEach(r => {
      if (!grouped[r.building]) grouped[r.building] = [];
      grouped[r.building].push(r);
    });

    let html = '';
    Object.entries(grouped).forEach(([bKey, rooms]) => {
      const bTag = CAMPUS_DATA[bKey].tag;
      html += `<div class="sr-building-header">${bTag}</div>`;
      rooms.forEach((r, i) => {
        html += `<div class="sr-item" onclick="SearchManager._pick('${bKey}',${r.floorIdx})">`
              + `<div class="sr-dot" style="background:${r.color}"></div>`
              + `<div class="sr-text">`
              + `<div class="sr-name">${_highlight(r.name, q)}</div>`
              + `<div class="sr-meta">${r.floorLabel} · ${r.floorName}${r.loc ? ' · ' + r.loc : ''}</div>`
              + `</div>`
              + `<span class="sr-tag tag-${r.tag}">${_tagLabel(r.tag)}</span>`
              + `</div>`;
      });
    });

    _results.innerHTML = html;
    _openResults();
  }

  function _openResults()  {
    _results.classList.add('open');
    _isOpen = true;
  }

  function _closeResults() {
    _results.classList.remove('open');
    _isOpen = false;
  }

  function _pick(buildingKey, floorIdx) {
    _input.value = '';
    _clearBtn.classList.remove('visible');
    _closeResults();
    _input.blur();

    PanelManager.open(buildingKey);
    setTimeout(() => {
      const tabs = document.querySelectorAll('.floor-tab');
      if (tabs[floorIdx]) {
        PanelManager.switchFloor(floorIdx, tabs[floorIdx]);
      }
    }, 80);

    if (typeof IdleManager !== 'undefined') IdleManager.reset();
  }

  function clear() {
    _input.value = '';
    _clearBtn.classList.remove('visible');
    _closeResults();
    _input.blur();
  }

  function init() {
    _input    = document.getElementById('search-input');
    _results  = document.getElementById('search-results');
    _clearBtn = document.getElementById('search-clear');

    if (!_input) return;

    _buildIndex();
    _input.addEventListener('input', e => _search(e.target.value));
    _input.addEventListener('keydown', e => {
      if (e.key === 'Escape') { clear(); return; }
      if (e.key === 'Enter') {
        const first = _results.querySelector('.sr-item');
        if (first) first.click();
      }
      if (typeof IdleManager !== 'undefined') IdleManager.reset();
    });

    document.addEventListener('click', e => {
      const wrap = document.getElementById('search-wrap');
      if (wrap && !wrap.contains(e.target)) {
        _closeResults();
      }
    });

    _input.addEventListener('focus', () => {
      if (_input.value.trim().length > 0) _search(_input.value);
    });
  }

  return { init, clear, _pick };

})();
