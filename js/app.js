/**
 * 页面交互层：Tab、侧栏时间轴、美食清单、贴士、Leaflet 加载与启动。
 * 地图逻辑在 map.js，底图与导航链接在 providers.js，数据在 data.js。
 */
(function () {
  const POIS = window.POIS;
  const DAYS = window.DAYS;
  const FOOD_GROUPS = window.FOOD_GROUPS;
  const TIPS_HTML = window.TIPS_HTML;

  let currentTab = 'hk';

  function clearListActive() {
    document.querySelectorAll('.tl-card.active, .food-card.active').forEach(function (el) {
      el.classList.remove('active');
    });
  }

  function highlightList(id) {
    clearListActive();
    document.querySelectorAll('[data-poi]').forEach(function (el) {
      if (el.dataset.poi === id) el.classList.add('active');
    });
  }

  function updateChip(tab) {
    const dot = document.getElementById('chipDot');
    const txt = document.getElementById('chip-text');
    if (!dot || !txt) return;
    if (tab === 'food') {
      dot.style.background = '#e0526b';
      txt.textContent = '美食';
    } else if (tab === 'weather') {
      dot.style.background = '#0ea5e9';
      txt.textContent = '天气';
    } else if (tab === 'photo') {
      dot.style.background = '#be123c';
      txt.textContent = '拍照';
    } else if (tab === 'tips') {
      dot.style.background = '#334155';
      txt.textContent = '贴士';
    } else {
      dot.style.background = DAYS[tab].color;
      txt.textContent = DAYS[tab].chipLabel;
    }
  }

  function dayHTML(dayKey) {
    const d = DAYS[dayKey];
    const coreRows = [];
    const extraRows = [];
    d.items.forEach(function (it, idx) {
      if (it.poi) {
        const poi = POIS[it.poi];
        const title = it.title || poi.name;
        coreRows.push('<div class="tl-row" style="--c:' + d.color + '">' +
          '<div class="tl-time">' + it.time + (it.end ? '<small>' + it.end + '</small>' : '') + '</div>' +
          '<div class="tl-dot"><i></i></div>' +
          '<div class="tl-card" data-poi="' + it.poi + '" data-day="' + dayKey + '" data-idx="' + idx + '">' +
            '<div class="tl-title"><span class="name">' + title + '</span><span class="dur">' + it.dur + '</span></div>' +
          '</div></div>');
      } else {
        extraRows.push('<div class="tl-row ' + (it.transit ? 'transit' : 'free') + '" style="--c:' + d.color + '">' +
          '<div class="tl-time">' + it.time + (it.end ? '<small>' + it.end + '</small>' : '') + '</div>' +
          '<div class="tl-dot"><i></i></div>' +
          '<div class="tl-card">' +
            '<div class="tl-title"><span class="name">' + it.title + '</span><span class="dur">' + it.dur + '</span></div>' +
            (it.sub ? '<div class="tl-sub">' + it.sub + '</div>' : '') +
          '</div></div>');
      }
    });

    return '<div class="day-head" style="--c:' + d.color + '">' +
        '<div class="day-kicker">' + d.kicker + '</div><h2>' + d.title + '</h2>' +
      '</div>' +
      '<div class="day-weather" data-day-weather="' + dayKey + '"></div>' +
      '<div class="tl">' + coreRows.join('') + '</div>' +
      (extraRows.length ? '<details class="tl-fold"' + (dayKey === 'hk' ? ' open' : '') + '>' +
        '<summary>交通 / 转场</summary><div class="tl">' + extraRows.join('') + '</div></details>' : '') +
      (d.note ? '<details class="tl-fold"><summary>备注</summary><div class="note">' + d.note + '</div></details>' : '');
  }

  function foodHTML() {
    let html = '';
    FOOD_GROUPS.forEach(function (g) {
      html += '<div class="food-group-title">' + g.title + '</div>';
      g.ids.forEach(function (id) {
        const p = POIS[id];
        if (!p) return;
        const on = p.sched && p.sched.indexOf('D') === 0;
        html += '<button class="food-card" data-poi="' + id + '" type="button">' +
          '<span class="food-ico">' + (p.emoji || '🍴') + '</span>' +
          '<span class="body">' +
            '<span class="top"><h3>' + p.name + '</h3><span class="sched ' + (on ? 'on' : '') + '">' + p.sched + '</span></span>' +
            '<p><span class="rec">' + p.role + '</span>' + (p.price ? ' · ' + p.price : '') + '</p>' +
          '</span></button>';
      });
    });
    return html;
  }

  function renderTab() {
    const content = document.getElementById('content');
    if (!content) return;
    if (currentTab === 'food') content.innerHTML = foodHTML();
    else if (currentTab === 'photo') content.innerHTML = window.PHOTO_HTML || '';
    else if (currentTab === 'tips') content.innerHTML = TIPS_HTML;
    else if (currentTab === 'weather') {
      content.innerHTML = '<div id="weather-panel"></div>';
      if (window.KKWeather) window.KKWeather.render();
    } else {
      content.innerHTML = dayHTML(currentTab);
      if (window.KKWeather && window.KKWeather.renderDay) window.KKWeather.renderDay(currentTab);
    }
    updateChip(currentTab);
  }

  const LEAF_CDNS = [
    'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
    'https://cdn.bootcdn.net/ajax/libs/leaflet/1.9.4/leaflet.js'
  ];

  function initApp() {
    if (!window.L || !window.KKMap) return;
    window.KKMap.initMap();
    window.KKMap.syncMap(currentTab);
    if (window.KKWeather && window.KKWeather.initMapControl) window.KKWeather.initMapControl();
  }

  function loadLeaflet(i) {
    if (window.L) {
      initApp();
      return;
    }
    const msg = document.getElementById('map-msg');
    if (i >= LEAF_CDNS.length) {
      if (msg) msg.innerHTML = '地图库加载失败。<br>请检查网络后刷新；行程列表仍可阅读。';
      return;
    }
    const script = document.createElement('script');
    script.src = LEAF_CDNS[i];
    script.onload = function () {
      if (window.L) initApp();
      else loadLeaflet(i + 1);
    };
    script.onerror = function () { loadLeaflet(i + 1); };
    document.head.appendChild(script);
  }

  function boot() {
    window.KK = {
      highlightList: highlightList,
      clearListActive: clearListActive
    };

    const tabs = document.getElementById('tabs');
    if (tabs) {
      tabs.addEventListener('click', function (e) {
        const btn = e.target.closest('.tab');
        if (!btn) return;
        const tab = btn.dataset.tab;
        if (!tab || tab === currentTab) return;
        currentTab = tab;
        document.querySelectorAll('.tab').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderTab();
        if (window.KKMap) window.KKMap.syncMap(currentTab);
        const panel = document.getElementById('panel');
        if (panel) panel.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const content = document.getElementById('content');
    if (content) {
      content.addEventListener('click', function (e) {
        const el = e.target.closest('[data-poi]');
        if (!el) return;
        const id = el.dataset.poi;
        let override = null;
        if (el.dataset.day && el.dataset.idx != null) {
          const it = DAYS[el.dataset.day].items[Number(el.dataset.idx)];
          if (it && it.time) override = { time: it.time, dur: it.dur };
        } else {
          const p = POIS[id];
          if (p && p.time && p.time !== '备选') override = { time: p.time, dur: p.dur };
        }
        clearListActive();
        el.classList.add('active');
        if (window.KKMap) {
          window.KKMap.openPoi(id, override);
          window.KKMap.flyToPoi(id);
        }
      });
    }

    const fitBtn = document.getElementById('fitBtn');
    if (fitBtn) {
      fitBtn.addEventListener('click', function () {
        if (window.KKMap) window.KKMap.fitCurrent();
      });
    }

    renderTab();
    if (window.KKWeather && window.KKWeather.init) window.KKWeather.init();
    loadLeaflet(0);
  }

  boot();
})();
