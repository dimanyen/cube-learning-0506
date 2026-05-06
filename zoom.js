// zoom.js — 支援多個燈箱的縮放與平移功能
(function () {
  'use strict';

  var MIN_SCALE = 1, MAX_SCALE = 5;

  function createState() {
    return { scale: 1, panX: 0, panY: 0, dragging: false,
             dStartX: 0, dStartY: 0, dPanX: 0, dPanY: 0 };
  }

  function applyTransform(img, state, indicator) {
    if (state.scale <= 1) {
      img.style.transform = '';
      img.style.cursor = '';
    } else {
      img.style.transform =
        'translate(' + state.panX + 'px, ' + state.panY + 'px) scale(' + state.scale.toFixed(3) + ')';
      img.style.cursor = state.dragging ? 'grabbing' : 'grab';
    }
    if (indicator) {
      indicator.textContent = state.scale <= 1.01
        ? '滾輪縮放 · 雙擊重設'
        : Math.round(state.scale * 100) + '% · 拖曳移動 · 雙擊重設';
    }
  }

  function resetState(img, state, indicator) {
    state.scale = 1; state.panX = 0; state.panY = 0;
    applyTransform(img, state, indicator);
  }

  function initLightbox(input, lightbox) {
    var img      = lightbox.querySelector('img');
    var closeBtn = lightbox.querySelector('.gf-close-btn');
    if (!img) return;

    var state     = createState();
    var indicator = document.createElement('div');
    indicator.className = 'gf-zoom-level';
    lightbox.appendChild(indicator);

    img.style.transformOrigin = 'center center';
    applyTransform(img, state, indicator);

    // 關閉燈箱時重設
    input.addEventListener('change', function () {
      if (!input.checked) resetState(img, state, indicator);
    });

    // 關閉按鈕
    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        input.checked = false;
        resetState(img, state, indicator);
      });
    }

    // ESC 關閉（只在此燈箱為開啟狀態時作用）
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && input.checked) {
        input.checked = false;
        resetState(img, state, indicator);
      }
    });

    // 滾輪縮放（以游標為中心）
    lightbox.addEventListener('wheel', function (e) {
      if (!input.checked) return;
      e.preventDefault();
      e.stopPropagation();

      var factor   = e.deltaY < 0 ? 1.03 : 0.97;
      var newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, state.scale * factor));
      if (Math.abs(newScale - state.scale) < 0.001) return;

      var dx = e.clientX - window.innerWidth  / 2;
      var dy = e.clientY - window.innerHeight / 2;
      state.panX  = dx - (dx - state.panX) * (newScale / state.scale);
      state.panY  = dy - (dy - state.panY) * (newScale / state.scale);
      state.scale = newScale;

      if (state.scale <= 1.01) { state.scale = 1; state.panX = 0; state.panY = 0; }
      applyTransform(img, state, indicator);
    }, { passive: false });

    // 拖曳平移
    img.addEventListener('mousedown', function (e) {
      if (state.scale <= 1) return;
      state.dragging = true;
      state.dStartX  = e.clientX; state.dStartY = e.clientY;
      state.dPanX    = state.panX; state.dPanY  = state.panY;
      img.style.cursor = 'grabbing';
      e.preventDefault();
      e.stopPropagation();
    });

    document.addEventListener('mousemove', function (e) {
      if (!state.dragging) return;
      state.panX = state.dPanX + (e.clientX - state.dStartX);
      state.panY = state.dPanY + (e.clientY - state.dStartY);
      img.style.transform =
        'translate(' + state.panX + 'px, ' + state.panY + 'px) scale(' + state.scale.toFixed(3) + ')';
    });

    document.addEventListener('mouseup', function () {
      if (!state.dragging) return;
      state.dragging = false;
      img.style.cursor = state.scale > 1 ? 'grab' : '';
    });

    // 雙擊重設
    img.addEventListener('dblclick', function (e) {
      e.stopPropagation();
      resetState(img, state, indicator);
    });
  }

  function init() {
    document.querySelectorAll('.gf-lightbox[data-for]').forEach(function (lightbox) {
      var inputId = lightbox.getAttribute('data-for');
      var input   = document.getElementById(inputId);
      if (input) initLightbox(input, lightbox);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
