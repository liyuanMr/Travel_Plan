/**
 * Leaflet 地图层：底图切换、标记、路线、气泡弹窗。
 * 依赖：providers.js（底图与导航链接）、data.js（POIS / DAYS）。
 * 对外暴露 window.KKMap。
 */
(function () {
  const POIS = window.POIS;
  const DAYS = window.DAYS;
  const Providers = window.KKProviders;

  let map = null;
  let popup = null;
  let routeLayer = null;
  let providerControl = null;
  let baseLayers = {};
  let markers = {};
  let userMarker = null;
  let userCircle = null;
  let currentBase = Providers.DEFAULT_PROVIDER;
  let activeId = null;
  let fallbackDone = false;
  let googleTileErrors = 0;
  let googleTileLoaded = 0;
  const state = { tab: 'eat', city: 'kk' };

  function isHK(id) { return POIS[id].lat > 20; }
  function cityMatch(id) { return state.city === 'hk' ? isHK(id) : !isHK(id); }
  function categoryMatch(id, tab) {
    if (tab === 'eat') return !!POIS[id].food;
    if (tab === 'shop') return !!POIS[id].shop;
    if (tab === 'photo') return !!POIS[id].photo;
    return false;
  }

  function makeIcon(badge, color) {
    return L.divIcon({
      className: 'pin-wrap',
      html: '<div class="pin" style="--c:' + color + '">' + badge + '</div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -16],
      tooltipAnchor: [0, -14]
    });
  }

  function colorFor(poi, tab) {
    if (tab === 'eat') return '#f97316';
    if (tab === 'shop') return '#e0526b';
    if (tab === 'photo') return poi.success ? '#b45309' : '#be123c';
    if (poi.foodSpot) return '#e0526b';
    if (poi.success) return '#b45309';
    if (poi.photo) return '#be123c';
    if (tab === 'food') return '#e0526b';
    if (tab === 'tips' || tab === 'weather' || tab === 'ai') return poi.closed ? '#ef4444' : (poi.base ? '#334155' : '#8b97a8');
    return DAYS[tab] ? DAYS[tab].color : '#334155';
  }

  function kickerFor(poi, tab) {
    let prefix;
    if (tab === 'eat') prefix = '吃饭';
    else if (tab === 'shop') prefix = '购物';
    else if (tab === 'photo') prefix = '拍照';
    else if (tab === 'food') prefix = '美食雷达';
    else if (tab === 'tips') prefix = '贴士';
    else if (tab === 'weather') prefix = '天气';
    else if (tab === 'ai') prefix = 'AI 规划';
    else prefix = DAYS[tab] ? DAYS[tab].label : '行程';
    return prefix + ' · ' + (poi.role || '信息');
  }

  function getOrderMap(dayKey) {
    const m = {};
    let n = 0;
    DAYS[dayKey].items.forEach(function (it) {
      if (it.poi && !(it.poi in m)) {
        n += 1;
        m[it.poi] = n;
      }
    });
    return m;
  }

  function idsForTab(tab) {
    if (tab === 'eat' || tab === 'shop' || tab === 'photo') {
      return Object.keys(POIS).filter(function (id) { return cityMatch(id) && categoryMatch(id, tab); });
    }
    if (tab === 'food') return Object.keys(POIS).filter(function (id) { return POIS[id].food; });
    if (tab === 'tips' || tab === 'weather' || tab === 'ai') return Object.keys(POIS).filter(function (id) { return POIS[id].base || POIS[id].backup; });
    const ids = new Set(DAYS[tab].route.slice());
    DAYS[tab].items.forEach(function (it) { if (it.poi) ids.add(it.poi); });
    (DAYS[tab].photoSpots || []).forEach(function (id) { ids.add(id); });
    (DAYS[tab].foodSpots || []).forEach(function (id) { ids.add(id); });
    return Array.from(ids);
  }

  function badgeFor(poi, tab) {
    if (tab === 'eat') return '吃';
    if (tab === 'shop') return '购';
    if (tab === 'photo') return poi.success ? (poi.badge || '拍') : '拍';
    if (tab === 'food') return '吃';
    if (tab === 'tips' || tab === 'weather' || tab === 'ai') {
      if (poi.id === 'hotel') return '宿';
      if (poi.id === 'airport') return '机';
      if (poi.id === 'southjetty') return '船';
      if (poi.closed) return '停';
      return '备';
    }
    const om = getOrderMap(tab);
    return om[poi.id] ? String(om[poi.id]) : (poi.badge || '宿');
  }

  function boundsForTab(tab) {
    let ids;
    if (tab === 'eat' || tab === 'shop' || tab === 'photo') {
      ids = idsForTab(tab);
    } else if (tab === 'food') {
      ids = Object.keys(POIS).filter(function (id) { return POIS[id].food && POIS[id].inCity !== false; });
    } else if (tab === 'tips' || tab === 'weather' || tab === 'ai') {
      ids = Object.keys(POIS).filter(function (id) { return POIS[id].base || POIS[id].backup; });
    } else {
      const set = new Set(DAYS[tab].route.slice());
      DAYS[tab].items.forEach(function (it) { if (it.poi) set.add(it.poi); });
      (DAYS[tab].photoSpots || []).forEach(function (id) { set.add(id); });
      (DAYS[tab].foodSpots || []).forEach(function (id) { set.add(id); });
      if (tab !== 'hk') set.add('hotel');
      ids = Array.from(set);
    }
    const pts = ids.map(function (id) { return [POIS[id].lat, POIS[id].lng]; });
    return L.latLngBounds(pts);
  }

  function escAttr(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function copyFallback(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return copyFallback(text); });
    }
    return Promise.resolve(copyFallback(text));
  }

  function popupHTML(poi, tab, override) {
    const c = colorFor(poi, tab);
    const time = (override && override.time) ? override.time : (poi.time || '');
    const dur = (override && override.dur) ? override.dur : (poi.dur || '');
    const when = [time, dur].filter(Boolean).join(' · ');
    const chips = poi.chips && poi.chips.length
      ? '<div class="chips">' + poi.chips.map(function (x) { return '<span class="chip">' + x + '</span>'; }).join('') + '</div>'
      : '';
    const avoid = poi.avoid ? '<div class="pop-avoid"><b>网友提醒：</b>' + poi.avoid + '</div>' : '';
    const meta = poi.meta && poi.meta.length
      ? '<div class="pop-meta">' + poi.meta.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>'
      : '';
    const warn = poi.warn ? '<div class="pop-warn">' + poi.warn + '</div>' : '';
    const src = poi.source ? '<div class="pop-src">来源：' + poi.source + ' · 核实于 2026-12-28</div>' : '';
    const query = poi.nav || poi.name;
    const copyValue = poi.en || poi.name;
    const nav = '<div class="pop-nav-row">' +
      '<a class="pop-nav" href="' + Providers.googleNavUrl(query) + '" target="_blank" rel="noopener">Google 地图 ↗</a>' +
      '<a class="pop-nav pop-nav-amap" href="' + Providers.amapNavUrl(query) + '" target="_blank" rel="noopener">高德导航 ↗</a>' +
      '<button type="button" class="pop-nav pop-copy" data-copy="' + escAttr(copyValue) + '" title="复制名称，方便粘贴到 Grab / 地图 App">复制名称</button>' +
      '</div>';
    const xhs = poi.xhs && poi.xhs.length
      ? '<div class="pop-xhs"><span>小红书参考：</span>' + poi.xhs.map(function (x) {
          return '<a href="' + x.url + '" target="_blank" rel="noopener">' + x.label + ' ↗</a>';
        }).join('') + '</div>'
      : '';

    return '<div class="pop" style="--c:' + c + '">' +
      '<div class="pop-top"><span class="pop-kicker">' + kickerFor(poi, tab) + '</span><span class="pop-when">' + when + '</span></div>' +
      '<div class="pop-body">' +
        '<h3>' + poi.name + '</h3>' +
        (poi.en ? '<div class="pop-en">' + poi.en + '</div>' : '') +
        '<p class="pop-desc">' + poi.desc + '</p>' +
        chips + avoid + meta + warn + src + nav + xhs +
      '</div></div>';
  }

  function setActiveMarker(id) {
    if (activeId && markers[activeId] && markers[activeId].getElement()) {
      markers[activeId].getElement().classList.remove('active');
    }
    activeId = id;
    if (id && markers[id] && markers[id].getElement()) {
      markers[id].getElement().classList.add('active');
    }
  }

  function showUserLocation(lat, lng, accuracy) {
    if (!map) return;
    if (userMarker) map.removeLayer(userMarker);
    if (userCircle) map.removeLayer(userCircle);
    const icon = L.divIcon({
      className: 'user-loc-wrap',
      html: '<div class="user-loc"><span></span></div>',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      popupAnchor: [0, -14]
    });
    userMarker = L.marker([lat, lng], { icon: icon, title: '你在这里' }).addTo(map);
    userMarker.bindPopup('<b>你在这里</b><br>精度约 ' + Math.round(accuracy || 0) + ' 米');
    if (accuracy > 0) {
      userCircle = L.circle([lat, lng], {
        radius: accuracy,
        color: '#2563eb',
        weight: 1,
        opacity: .45,
        fillColor: '#3b82f6',
        fillOpacity: .08
      }).addTo(map);
    }
    map.flyTo([lat, lng], Math.max(map.getZoom(), 15), { duration: 0.5 });
  }

  function showToast(message, duration) {
    const el = document.getElementById('map-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    if (el._timer) clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, duration || 4500);
  }

  function switchBase(key, options) {
    if (!map || !baseLayers[key]) return;
    if (currentBase === key) {
      if (providerControl) providerControl.setActive(key);
      return;
    }
    if (baseLayers[currentBase] && map.hasLayer(baseLayers[currentBase])) {
      map.removeLayer(baseLayers[currentBase]);
    }
    baseLayers[key].addTo(map);
    currentBase = key;
    if (providerControl) providerControl.setActive(key);
    if (options && options.toast) showToast(options.toast);
  }

  function initMap() {
    if (map || !window.L) return;

    map = L.map('map', {
      center: [5.985, 116.077],
      zoom: 14,
      zoomSnap: 0.5,
      zoomDelta: 0.5,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: true
    });

    Object.keys(Providers.MAP_PROVIDERS).forEach(function (key) {
      baseLayers[key] = Providers.MAP_PROVIDERS[key].create();
    });

    const googleLayer = baseLayers.google;
    if (googleLayer) {
      googleLayer.on('tileload', function () {
        if (currentBase === 'google') googleTileLoaded += 1;
      });
      googleLayer.on('tileerror', function () {
        googleTileErrors += 1;
        if (currentBase === 'google' && !fallbackDone && googleTileErrors >= 4) {
          fallbackDone = true;
          switchBase('amap', { toast: 'Google 底图加载失败，已自动切到高德；左上角可切回' });
        }
      });
    }

    baseLayers[currentBase].addTo(map);

    providerControl = Providers.createProviderSwitchControl(function (key) {
      switchBase(key);
    }, currentBase);
    providerControl.addTo(map);
    providerControl.setActive(currentBase);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    routeLayer = L.layerGroup().addTo(map);
    popup = L.popup({
      className: 'bubble-popup',
      maxWidth: 300,
      minWidth: 280,
      autoPan: true,
      closeButton: true,
      offset: [0, -4]
    });

    Object.keys(POIS).forEach(function (id) {
      const poi = POIS[id];
      const marker = L.marker([poi.lat, poi.lng], {
        icon: makeIcon('·', '#334155'),
        title: poi.name,
        riseOnHover: true
      });
      marker.bindTooltip(poi.name, {
        direction: 'top',
        offset: [0, -14],
        className: 'map-tip',
        opacity: 1
      });
      marker.on('click', function () {
        if (window.KK && window.KK.highlightList) window.KK.highlightList(id);
        openPoi(id);
      });
      markers[id] = marker;
    });

    map.on('popupopen', function (e) {
      const el = e.popup && e.popup.getElement ? e.popup.getElement() : null;
      if (!el) return;
      const btn = el.querySelector('.pop-copy');
      if (!btn) return;
      L.DomEvent.on(btn, 'click', function (ev) {
        L.DomEvent.stop(ev);
        const text = btn.getAttribute('data-copy') || '';
        copyText(text).then(function (ok) {
          showToast(ok ? '已复制：' + text : '复制失败，请长按文字手动复制');
          if (ok) {
            btn.textContent = '已复制 ✓';
            btn.classList.add('ok');
            setTimeout(function () {
              btn.textContent = '复制名称';
              btn.classList.remove('ok');
            }, 1600);
          }
        });
      });
    });

    map.on('popupclose', function () {
      setActiveMarker(null);
      if (window.KK && window.KK.clearListActive) window.KK.clearListActive();
    });

    if (googleLayer) {
      setTimeout(function () {
        if (currentBase === 'google' && googleTileLoaded === 0 && !fallbackDone) {
          fallbackDone = true;
          switchBase('amap', { toast: 'Google 底图无响应，已自动切到高德；左上角可切回' });
        }
      }, 5000);
    }

    window.addEventListener('resize', function () {
      if (map) map.invalidateSize();
    });

    document.getElementById('map-msg').style.display = 'none';
    setTimeout(function () { if (map) map.invalidateSize(); }, 300);
  }

  function fitCurrent() {
    if (!map) return;
    const b = boundsForTab(state.tab);
    if (!b || !b.isValid()) return;
    if (popup) popup.close();
    map.invalidateSize();
    map.fitBounds(b, {
      paddingTopLeft: [48, 76],
      paddingBottomRight: [48, 56],
      maxZoom: 15,
      animate: true,
      duration: 0.5
    });
  }

  function openPoi(id, override) {
    const poi = POIS[id];
    if (!poi || !map) return;
    popup
      .setLatLng([poi.lat, poi.lng])
      .setContent(popupHTML(poi, state.tab, override || null))
      .openOn(map);
    setActiveMarker(id);
    if (window.KK && window.KK.highlightList) window.KK.highlightList(id);
  }

  function flyToPoi(id) {
    const poi = POIS[id];
    if (!poi || !map) return;
    const zoom = Math.max(map.getZoom(), 15);
    // 让点位落在视野偏下方，给上方的气泡留出空间（手机端地图变高后尤其重要）
    const size = map.getSize();
    const pt = map.project(L.latLng(poi.lat, poi.lng), zoom);
    const offsetY = Math.min(Math.round(size.y * 0.26), 190);
    const target = map.unproject(pt.add(L.point(0, -offsetY)), zoom);
    map.flyTo(target, zoom, { duration: 0.65 });
  }

  function setCity(city) {
    state.city = city === 'hk' ? 'hk' : 'kk';
  }

  function syncMap(tab) {
    if (!map) return;
    state.tab = tab;
    popup.close();
    if (window.KK && window.KK.clearListActive) window.KK.clearListActive();
    setActiveMarker(null);

    Object.keys(markers).forEach(function (id) {
      if (map.hasLayer(markers[id])) map.removeLayer(markers[id]);
    });
    routeLayer.clearLayers();

    const ids = idsForTab(tab);
    ids.forEach(function (id) {
      const p = POIS[id];
      const m = markers[id];
      m.setIcon(makeIcon(badgeFor(p, tab), colorFor(p, tab)));
      m.addTo(map);
    });

    if (DAYS[tab]) {
      const day = DAYS[tab];
      const coords = day.route.map(function (id) { return [POIS[id].lat, POIS[id].lng]; });
      routeLayer.addLayer(L.polyline(coords, {
        color: '#fffdf8',
        weight: 9,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round'
      }));
      routeLayer.addLayer(L.polyline(coords, {
        color: day.color,
        weight: 4,
        opacity: 0.85,
        dashArray: '5 8',
        lineCap: 'round',
        lineJoin: 'round'
      }));
    }

    fitCurrent();
    setTimeout(function () { if (map) map.invalidateSize(); }, 250);
  }

  function invalidate() {
    if (map) map.invalidateSize();
  }

  window.KKMap = {
    initMap: initMap,
    syncMap: syncMap,
    setCity: setCity,
    showUserLocation: showUserLocation,
    fitCurrent: fitCurrent,
    invalidate: invalidate,
    openPoi: openPoi,
    flyToPoi: flyToPoi,
    switchBase: switchBase,
    showToast: showToast,
    getMap: function () { return map; }
  };
})();
