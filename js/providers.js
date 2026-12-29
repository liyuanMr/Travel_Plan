/**
 * 地图底图与导航链接配置（与地图逻辑分离）
 * 说明：
 * - Google / 高德使用公开瓦片地址，不需要 API Key，但需要联网；
 * - 「卫星」为 Google 卫星混合图（lyrs=y），卫星影像上叠加道路与地名标注；
 * - 海外地图使用 WGS84 坐标，点位与 Google / OSM 对齐；
 * - 高德海外底图与点位可能有少量偏移，精确导航请用弹窗里的链接；
 * - Google 瓦片在国内可能无法加载，map.js 会自动切换到高德；
 *   到马来西亚后 Google 可正常加载，标注最全，建议优先使用 Google / 卫星。
 */
(function () {
  const MAP_PROVIDERS = {
    google: {
      label: 'Google',
      title: 'Google 地图',
      create: function () {
        return L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
          subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
          maxZoom: 20,
          attribution: '&copy; Google'
        });
      }
    },
    amap: {
      label: '高德',
      title: '高德地图',
      create: function () {
        return L.tileLayer(
          'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
          {
            subdomains: ['1', '2', '3', '4'],
            maxZoom: 18,
            attribution: '&copy; 高德地图'
          }
        );
      }
    },
    osm: {
      label: 'OSM',
      title: 'OpenStreetMap',
      create: function () {
        return L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors'
        });
      }
    },
    gsat: {
      label: '卫星',
      title: 'Google 卫星（带地名标注）',
      create: function () {
        return L.tileLayer('https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
          subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
          maxZoom: 20,
          attribution: '&copy; Google'
        });
      }
    }
  };

  const DEFAULT_PROVIDER = 'google';

  function googleNavUrl(query) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
  }

  function amapNavUrl(query) {
    return 'https://uri.amap.com/search?keyword=' + encodeURIComponent(query) + '&view=map';
  }

  /**
   * 地图左上角（标题下方）的 Google / 高德 / OSM / 卫星 切换控件
   * @param {Function} onChange 切换回调，参数为 provider key
   * @param {String} initialKey 初始底图
   */
  function createProviderSwitchControl(onChange, initialKey) {
    const control = L.control({ position: 'topleft' });

    control.onAdd = function () {
      const div = L.DomUtil.create('div', 'provider-switch leaflet-control');
      div.innerHTML = Object.keys(MAP_PROVIDERS).map(function (key) {
        const p = MAP_PROVIDERS[key];
        return (
          '<button type="button" data-provider="' +
          key +
          '" title="' +
          p.title +
          '">' +
          p.label +
          '</button>'
        );
      }).join('');

      L.DomEvent.disableClickPropagation(div);
      L.DomEvent.disableScrollPropagation(div);

      div.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-provider]');
        if (btn && typeof onChange === 'function') onChange(btn.dataset.provider);
      });

      control._div = div;
      return div;
    };

    control.setActive = function (key) {
      if (!control._div) return;
      control._div.querySelectorAll('button').forEach(function (btn) {
        btn.classList.toggle('active', btn.dataset.provider === key);
      });
    };

    control.setActive(initialKey);
    return control;
  }

  window.KKProviders = {
    MAP_PROVIDERS: MAP_PROVIDERS,
    DEFAULT_PROVIDER: DEFAULT_PROVIDER,
    googleNavUrl: googleNavUrl,
    amapNavUrl: amapNavUrl,
    createProviderSwitchControl: createProviderSwitchControl
  };
})();
