/**
 * 页面交互层（Vue 3）：模式/城市/Tab 状态、列表视图组件、手机端底部抽屉（Sheet）、
 * 滑动手势、回到顶部、状态记忆、Leaflet 加载与启动。
 * 地图逻辑在 map.js，天气在 weather.js，AI 在 ai.js，数据在 data.js。
 */
(function () {
  const POIS = window.POIS;
  const DAYS = window.DAYS;

  const FREE_TABS = [
    { id: 'eat', label: '吃饭', color: '#f97316' },
    { id: 'shop', label: '购物', color: '#e0526b' },
    { id: 'photo', label: '拍照', color: '#be123c' },
    { id: 'ai', label: 'AI 规划', color: '#7c3aed' },
    { id: 'weather', label: '天气', color: '#0ea5e9' },
    { id: 'tips', label: '贴士', color: '#334155' }
  ];
  const ROUTE_TABS = [
    { id: 'hk', label: 'D0 香港', color: '#b45309' },
    { id: 'd1', label: 'D1 · 12/31', color: '#f97316' },
    { id: 'd2', label: 'D2 · 1/1', color: '#0f9d8a' },
    { id: 'd3', label: 'D3 · 1/2', color: '#5b5bd6' },
    { id: 'ai', label: 'AI 规划', color: '#7c3aed' },
    { id: 'weather', label: '天气', color: '#0ea5e9' },
    { id: 'tips', label: '贴士', color: '#334155' }
  ];

  const MOBILE_MQ = window.matchMedia ? window.matchMedia('(max-width: 860px)') : null;
  const K = { mode: 'kk_mode', city: 'kk_city', tab: 'kk_tab', sheet: 'kk_sheet', hint: 'kk_mobile_hint' };

  function get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function set(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  // 非响应式的临时上下文（拖拽 / 手势 / 定时器）
  let dragCtx = null;
  let touchStart = null;
  let poiTimer = null;
  let mapSizeTimer = null;
  let locating = false;

  /* ---------------- 日行程时间轴 ---------------- */
  const DayView = {
    props: {
      dayKey: { type: String, required: true },
      activePoi: { type: String, default: null }
    },
    emits: ['select-poi'],
    computed: {
      d: function () { return DAYS[this.dayKey] || { items: [], route: [] }; },
      coreItems: function () {
        const out = [];
        this.d.items.forEach(function (it, idx) {
          if (!it.poi) return;
          const poi = POIS[it.poi] || { name: it.poi };
          out.push({
            idx: idx,
            poi: it.poi,
            time: it.time,
            end: it.end || '',
            dur: it.dur || '',
            title: it.title || poi.name,
            sub: it.sub || ''
          });
        });
        return out;
      },
      extraItems: function () {
        const out = [];
        this.d.items.forEach(function (it, idx) {
          if (it.poi) return;
          out.push({
            idx: idx,
            time: it.time,
            end: it.end || '',
            dur: it.dur || '',
            title: it.title,
            sub: it.sub || '',
            transit: !!it.transit
          });
        });
        return out;
      }
    },
    methods: {
      pick: function (it) {
        this.$emit('select-poi', { id: it.poi, override: { time: it.time, dur: it.dur } });
      }
    },
    template: `
<div class="day-view">
  <div class="day-head" :style="{ '--c': d.color }">
    <div class="day-kicker">{{ d.kicker }}</div>
    <h2>{{ d.title }}</h2>
  </div>
  <day-weather :day="dayKey"></day-weather>
  <div class="tl">
    <div class="tl-row" v-for="it in coreItems" :key="'c' + it.idx" :style="{ '--c': d.color }">
      <div class="tl-time">{{ it.time }}<small v-if="it.end">{{ it.end }}</small></div>
      <div class="tl-dot"><i></i></div>
      <div class="tl-card" :class="{ active: activePoi === it.poi }" :data-poi="it.poi" @click="pick(it)">
        <div class="tl-title"><span class="name">{{ it.title }}</span><span class="dur">{{ it.dur }}</span></div>
        <div class="tl-sub" v-if="it.sub">{{ it.sub }}</div>
      </div>
    </div>
  </div>
  <details class="tl-fold" v-if="extraItems.length" :open="dayKey === 'hk'">
    <summary>交通 / 转场</summary>
    <div class="tl">
      <div class="tl-row" :class="it.transit ? 'transit' : 'free'" v-for="it in extraItems" :key="'e' + it.idx" :style="{ '--c': d.color }">
        <div class="tl-time">{{ it.time }}<small v-if="it.end">{{ it.end }}</small></div>
        <div class="tl-dot"><i></i></div>
        <div class="tl-card">
          <div class="tl-title"><span class="name">{{ it.title }}</span><span class="dur">{{ it.dur }}</span></div>
          <div class="tl-sub" v-if="it.sub">{{ it.sub }}</div>
        </div>
      </div>
    </div>
  </details>
  <details class="tl-fold" v-if="d.note">
    <summary>备注</summary>
    <div class="note" v-html="d.note"></div>
  </details>
</div>`
  };

  /* ---------------- 自由行分类列表 ---------------- */
  const CategoryView = {
    props: {
      cat: { type: String, required: true },
      city: { type: String, required: true },
      activePoi: { type: String, default: null }
    },
    emits: ['select-poi'],
    computed: {
      label: function () {
        return this.cat === 'eat' ? '吃饭' : (this.cat === 'shop' ? '购物' : '拍照');
      },
      cityLabel: function () { return this.city === 'hk' ? '香港' : '亚庇'; },
      items: function () {
        const cat = this.cat;
        const city = this.city;
        const ids = Object.keys(POIS).filter(function (id) {
          const p = POIS[id];
          const hk = p.lat > 20;
          const cityOk = city === 'hk' ? hk : !hk;
          const catOk = cat === 'eat' ? !!p.food : (cat === 'shop' ? !!p.shop : !!p.photo);
          return cityOk && catOk;
        });
        ids.sort(function (a, b) {
          const pa = POIS[a];
          const pb = POIS[b];
          function rank(p) {
            if (p.sched && p.sched.indexOf('强烈推荐') === 0) return 0;
            if (p.sched && p.sched.indexOf('D') === 0) return 1;
            return 2;
          }
          if (cat === 'eat') return (rank(pa) - rank(pb)) || pa.name.localeCompare(pb.name, 'zh');
          return pa.name.localeCompare(pb.name, 'zh');
        });
        return ids.map(function (id) {
          const p = POIS[id];
          return {
            id: id,
            name: p.name,
            emoji: p.emoji || (cat === 'photo' ? '📷' : (cat === 'shop' ? '🛍️' : '🍴')),
            tag: cat === 'eat' ? (p.sched || p.role || '') : (p.role || ''),
            on: !!(p.sched && (p.sched.indexOf('D') === 0 || p.sched.indexOf('强烈推荐') === 0)),
            tagline: p.tagline || '',
            price: p.price || ''
          };
        });
      },
      photoHtml: function () { return window.PHOTO_HTML || ''; }
    },
    methods: {
      pick: function (it) {
        this.$emit('select-poi', { id: it.id, override: null });
      }
    },
    template: `
<div class="category-view">
  <div class="category-head"><b>{{ label }} · {{ cityLabel }}</b><span>{{ items.length }} 个点</span></div>
  <div class="category-hint">点卡片看地图气泡；地图上同色标记就是这一类的点，可自由选。</div>
  <button class="food-card" :class="{ active: activePoi === it.id }" v-for="it in items" :key="it.id" type="button" @click="pick(it)">
    <span class="food-ico">{{ it.emoji }}</span>
    <span class="body">
      <span class="top"><h3>{{ it.name }}</h3><span class="sched" :class="{ on: it.on }" v-if="it.tag">{{ it.tag }}</span></span>
      <p><span class="rec">{{ it.tagline }}</span><template v-if="it.price"> · {{ it.price }}</template></p>
    </span>
  </button>
  <details class="tl-fold" v-if="cat === 'photo'">
    <summary>相机参数 / 成功人士三件套</summary>
    <div class="photo-guide" v-html="photoHtml"></div>
  </details>
</div>`
  };

  /* ---------------- 根应用 ---------------- */
  const App = {
    data: function () {
      let mode = get(K.mode, 'free');
      if (mode !== 'route') mode = 'free';
      let city = get(K.city, 'kk');
      if (city !== 'hk') city = 'kk';
      const validTabs = (mode === 'route' ? ROUTE_TABS : FREE_TABS).map(function (t) { return t.id; });
      const fallbackTab = mode === 'route' ? 'hk' : 'eat';
      let tab = get(K.tab, fallbackTab);
      if (validTabs.indexOf(tab) < 0) tab = fallbackTab;
      let sheet = get(K.sheet, 'half');
      if (['peek', 'half', 'full'].indexOf(sheet) < 0) sheet = 'half';
      const vh = window.innerHeight || 700;
      const initialSheetPx = sheet === 'peek' ? 64 : (sheet === 'full' ? Math.round(vh * 0.92) : Math.round(vh * 0.56));
      return {
        mode: mode,
        city: city,
        tab: tab,
        sheet: sheet,
        isMobile: MOBILE_MQ ? MOBILE_MQ.matches : (window.innerWidth <= 860),
        sheetPx: initialSheetPx,
        peekPx: 64,
        dragging: false,
        activePoi: null,
        showTop: false,
        tipsHtml: window.TIPS_HTML || ''
      };
    },
    computed: {
      visibleTabs: function () { return this.mode === 'route' ? ROUTE_TABS : FREE_TABS; },
      isDayTab: function () { return !!DAYS[this.tab]; },
      isCategoryTab: function () { return ['eat', 'shop', 'photo'].indexOf(this.tab) >= 0; },
      tabColor: function () {
        const t = this.visibleTabs.find((x) => x.id === this.tab);
        return t ? t.color : '#334155';
      },
      chipText: function () {
        const cityLabel = this.city === 'hk' ? '香港' : '亚庇';
        if (this.mode === 'route' && DAYS[this.tab]) return DAYS[this.tab].chipLabel;
        if (this.tab === 'eat') return '吃饭 · ' + cityLabel;
        if (this.tab === 'shop') return '购物 · ' + cityLabel;
        if (this.tab === 'photo') return '拍照 · ' + cityLabel;
        if (this.tab === 'ai') return 'AI 旅行规划师';
        if (this.tab === 'weather') return '天气';
        if (this.tab === 'tips') return '贴士';
        return '';
      },
      sheetBarText: function () {
        if (this.activePoi && POIS[this.activePoi]) return '📍 ' + POIS[this.activePoi].name;
        return this.chipText;
      },
      sheetBtnLabel: function () {
        if (this.sheet === 'peek') return '展开 ↑';
        if (this.sheet === 'half') return '全屏 ↑';
        return '收起 ↓';
      },
      appStyle: function () {
        return { '--sheet-h': (this.sheetPx || 0) + 'px' };
      }
    },
    mounted: function () {
      window.KK = {
        highlightList: (id) => {
          this.activePoi = id;
          // 手机端：点地图标记时把面板收成一条，让气泡完整显示
          if (this.isMobile && this.sheet !== 'peek' && !this.dragging) this.setSheet('peek', false);
        },
        clearListActive: () => {
          this.activePoi = null;
        }
      };

      const bar = this.$refs.sheetBar;
      if (bar && bar.offsetHeight) this.peekPx = bar.offsetHeight;
      this.sheetPx = this.snapHeights()[this.sheet];

      window.addEventListener('resize', this.onResize);
      window.addEventListener('orientationchange', this.onResize);

      this.$nextTick(() => this.scrollActiveTabIntoView(false));

      if (window.KKWeather && window.KKWeather.init) window.KKWeather.init();
      this.loadLeaflet(0);
    },
    beforeUnmount: function () {
      window.removeEventListener('resize', this.onResize);
      window.removeEventListener('orientationchange', this.onResize);
    },
    methods: {
      /* ---- 底部抽屉（手机） ---- */
      snapHeights: function () {
        const h = window.innerHeight || 700;
        const peek = this.peekPx || 64;
        return {
          peek: peek,
          half: Math.max(peek + 140, Math.round(h * 0.56)),
          full: Math.round(h * 0.92)
        };
      },
      setSheet: function (name, persist) {
        const snaps = this.snapHeights();
        if (!snaps[name]) return;
        this.sheet = name;
        this.sheetPx = snaps[name];
        if (persist !== false) set(K.sheet, name);
        this.refreshMapSize(340);
      },
      onSheetButton: function () {
        const next = this.sheet === 'peek' ? 'half' : (this.sheet === 'half' ? 'full' : 'half');
        this.setSheet(next);
      },
      onSheetDown: function (e) {
        if (!this.isMobile) return;
        if (e.target && e.target.closest && e.target.closest('button')) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragCtx = { id: e.pointerId, startY: e.clientY, startH: this.sheetPx, moved: false };
        this.dragging = true;
        if (e.currentTarget && e.currentTarget.setPointerCapture) {
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
        }
      },
      onSheetMove: function (e) {
        const d = dragCtx;
        if (!d || e.pointerId !== d.id) return;
        const dy = e.clientY - d.startY;
        if (Math.abs(dy) > 5) d.moved = true;
        if (!d.moved) return;
        const snaps = this.snapHeights();
        this.sheetPx = Math.max(snaps.peek, Math.min(snaps.full, d.startH - dy));
      },
      onSheetUp: function (e) {
        const d = dragCtx;
        if (!d) return;
        dragCtx = null;
        this.dragging = false;
        if (!d.moved) {
          this.onSheetButton();
          return;
        }
        const snaps = this.snapHeights();
        let best = 'half';
        let dist = Infinity;
        ['peek', 'half', 'full'].forEach((k) => {
          const dd = Math.abs(snaps[k] - this.sheetPx);
          if (dd < dist) { dist = dd; best = k; }
        });
        this.setSheet(best);
      },
      refreshMapSize: function (delay) {
        clearTimeout(mapSizeTimer);
        mapSizeTimer = setTimeout(function () {
          if (window.KKMap && window.KKMap.invalidate) window.KKMap.invalidate();
        }, delay || 0);
      },
      onResize: function () {
        const mobile = MOBILE_MQ ? MOBILE_MQ.matches : (window.innerWidth <= 860);
        this.isMobile = mobile;
        const bar = this.$refs.sheetBar;
        if (bar && bar.offsetHeight) this.peekPx = bar.offsetHeight;
        if (!this.dragging) this.sheetPx = this.snapHeights()[this.sheet];
        this.refreshMapSize(120);
      },

      /* ---- 模式 / 城市 / Tab ---- */
      persist: function () {
        set(K.mode, this.mode);
        set(K.city, this.city);
        set(K.tab, this.tab);
      },
      syncMapNow: function () {
        if (!window.KKMap) return;
        if (window.KKMap.setCity) window.KKMap.setCity(this.mode === 'free' ? this.city : 'kk');
        if (window.KKMap.syncMap) window.KKMap.syncMap(this.tab);
      },
      setMode: function (m) {
        if (this.mode === m) return;
        clearTimeout(poiTimer);
        this.mode = m;
        this.activePoi = null;
        this.tab = m === 'route' ? 'hk' : 'eat';
        this.persist();
        this.syncMapNow();
        this.scrollTop();
        this.$nextTick(() => this.scrollActiveTabIntoView(true));
      },
      setTab: function (id) {
        if (!id || id === this.tab) return;
        const valid = this.visibleTabs.some(function (t) { return t.id === id; });
        if (!valid) return;
        clearTimeout(poiTimer);
        this.tab = id;
        this.activePoi = null;
        this.persist();
        this.syncMapNow();
        this.scrollTop();
        this.$nextTick(() => this.scrollActiveTabIntoView(true));
      },
      setCity: function (c) {
        if (this.city === c) return;
        this.city = c;
        this.persist();
        if (this.mode === 'free') this.syncMapNow();
        this.scrollTop();
      },
      scrollTop: function () {
        const el = this.$refs.panelScroll;
        if (el) el.scrollTo({ top: 0, behavior: 'smooth' });
      },
      onPanelScroll: function () {
        const el = this.$refs.panelScroll;
        this.showTop = !!el && el.scrollTop > 420;
      },
      scrollActiveTabIntoView: function (smooth) {
        const nav = this.$refs.tabsNav;
        if (!nav) return;
        const el = nav.querySelector('.tab.active');
        if (!el) return;
        if (nav.scrollWidth <= nav.clientWidth + 2) return;
        const target = el.offsetLeft - (nav.clientWidth - el.offsetWidth) / 2;
        nav.scrollTo({ left: Math.max(0, target), behavior: smooth === false ? 'auto' : 'smooth' });
      },

      /* ---- 列表 ↔ 地图 ---- */
      onSelectPoi: function (payload) {
        const id = payload && payload.id;
        if (!id || !POIS[id]) return;
        let ov = payload.override || null;
        if (!ov) {
          const p = POIS[id];
          if (p.time && p.time !== '备选' && p.time !== '可选') ov = { time: p.time, dur: p.dur };
        }
        this.activePoi = id;
        const open = () => {
          this.activePoi = id;
          if (!window.KKMap) return;
          if (window.KKMap.invalidate) window.KKMap.invalidate();
          if (window.KKMap.openPoi) window.KKMap.openPoi(id, ov);
          if (window.KKMap.flyToPoi) window.KKMap.flyToPoi(id);
        };
        if (this.isMobile && this.sheet !== 'peek') {
          // 手机端：先收起面板，让地图和气泡完整露出来
          this.setSheet('peek', false);
          clearTimeout(poiTimer);
          poiTimer = setTimeout(open, 300);
        } else {
          open();
        }
      },
      locate: function () {
        const toast = (msg) => {
          if (window.KKMap && window.KKMap.showToast) window.KKMap.showToast(msg, 7000);
        };
        const proto = window.location.protocol;
        const inApp = /MicroMessenger|QQ\/|DingTalk|AlipayClient|Weibo/i.test(navigator.userAgent || '');
        const openHint = inApp ? '；如果在微信/QQ 里，请点右上角「…」→ 在浏览器打开' : '';

        if (!navigator.geolocation) {
          toast('这个浏览器不支持定位' + openHint);
          return;
        }
        if (window.isSecureContext === false) {
          toast('定位只在 HTTPS 网页可用：当前是' + (proto === 'file:' ? '本地文件（file://）' : '非安全连接') +
            '，手机浏览器会直接拒绝；请用 HTTPS 网址打开（如 GitHub Pages）' + openHint);
          return;
        }
        if (window.self !== window.top) {
          toast('当前页面嵌在预览框/内嵌浏览器里，可能拿不到定位；请用系统浏览器直接打开本页');
        }
        if (locating) return;
        locating = true;

        const show = (pos, prefix) => {
          if (window.KKMap && window.KKMap.showUserLocation) {
            window.KKMap.showUserLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy || 0);
          }
          toast(prefix + '已定位到你（精度约 ' + Math.round(pos.coords.accuracy || 0) + ' 米）');
        };

        const failText = (err) => {
          const code = err && err.code;
          if (code === 1) {
            if (proto === 'file:') {
              return '手机浏览器不允许本地文件（file://）定位：请改用 HTTPS 网址打开' + openHint;
            }
            return '定位被拒绝：请点地址栏的锁 / ⓘ 图标，把「位置」改为允许（iPhone 还要在 设置 → 隐私与安全性 → 定位服务 里开启浏览器权限）' + openHint;
          }
          if (code === 2) return '暂时拿不到位置（设备定位/GPS 不可用），到窗边或室外再试';
          return '定位超时：室内 GPS 信号弱，到窗边或室外再试';
        };

        // 第一步：先用网络定位快速出一个结果（室内也常可用）
        navigator.geolocation.getCurrentPosition(function (pos) {
          locating = false;
          show(pos, '');
          // 第二步：再用 GPS 精修（拿到更准的位置就更新）
          navigator.geolocation.getCurrentPosition(function (better) {
            if ((better.coords.accuracy || 99999) + 5 < (pos.coords.accuracy || 99999)) show(better, '已精修 · ');
          }, function () {}, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
        }, function (err) {
          if (err && err.code === 1) {
            locating = false;
            toast(failText(err));
            return;
          }
          // 粗定位超时/不可用：直接再试一次高精度
          navigator.geolocation.getCurrentPosition(function (pos) {
            locating = false;
            show(pos, '');
          }, function (err2) {
            locating = false;
            toast(failText(err2 || err));
          }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
        }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
      },
      fitMap: function () {
        if (window.KKMap && window.KKMap.fitCurrent) window.KKMap.fitCurrent();
      },

      /* ---- 手机端左右滑动切换栏目 ---- */
      onTouchStart: function (e) {
        if (!this.isMobile || !e.changedTouches || !e.changedTouches.length) { touchStart = null; return; }
        const t = e.changedTouches[0];
        touchStart = { x: t.clientX, y: t.clientY };
      },
      onTouchEnd: function (e) {
        if (!touchStart || !e.changedTouches || !e.changedTouches.length) { touchStart = null; return; }
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStart.x;
        const dy = t.clientY - touchStart.y;
        touchStart = null;
        if (Math.abs(dx) < 70 || Math.abs(dy) > 55) return;
        const target = e.target;
        if (target && target.closest && target.closest('input,textarea,select,.photo-table-wrap,.wx-bars')) return;
        const tabs = this.visibleTabs;
        const idx = tabs.findIndex((x) => x.id === this.tab);
        if (idx < 0) return;
        const next = dx < 0 ? idx + 1 : idx - 1;
        if (next < 0 || next >= tabs.length) return;
        this.setTab(tabs[next].id);
      },

      /* ---- Leaflet 加载与启动 ---- */
      initApp: function () {
        if (!window.L || !window.KKMap) return;
        if (window.KKMap.setCity) window.KKMap.setCity(this.mode === 'free' ? this.city : 'kk');
        window.KKMap.initMap();
        window.KKMap.syncMap(this.tab);
        if (window.KKWeather && window.KKWeather.initMapControl) window.KKWeather.initMapControl();
        this.refreshMapSize(350);
        if (this.isMobile && !get(K.hint, '')) {
          set(K.hint, '1');
          setTimeout(function () {
            if (window.KKMap && window.KKMap.showToast) {
              window.KKMap.showToast('左右滑动可切换栏目；拖动底部横条可放大 / 收起地图');
            }
          }, 1000);
        }
      },
      loadLeaflet: function (i) {
        const LEAF_CDNS = [
          'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',
          'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
          'https://cdn.bootcdn.net/ajax/libs/leaflet/1.9.4/leaflet.js'
        ];
        if (window.L) {
          this.initApp();
          return;
        }
        const msg = document.getElementById('map-msg');
        if (i >= LEAF_CDNS.length) {
          if (msg) msg.innerHTML = '地图库加载失败。<br>请检查网络后刷新；行程列表仍可阅读。';
          return;
        }
        const script = document.createElement('script');
        script.src = LEAF_CDNS[i];
        script.onload = () => {
          if (window.L) this.initApp();
          else this.loadLeaflet(i + 1);
        };
        script.onerror = () => { this.loadLeaflet(i + 1); };
        document.head.appendChild(script);
      }
    }
  };

  /* ---------------- Vue 引导（本地 vendor → CDN 回退） ---------------- */
  const VUE_CDNS = [
    'https://cdn.jsdelivr.net/npm/vue@3.5.13/dist/vue.global.prod.js',
    'https://unpkg.com/vue@3.5.13/dist/vue.global.prod.js',
    'https://cdn.bootcdn.net/ajax/libs/vue/3.5.13/vue.global.prod.js'
  ];

  function bootApp() {
    const app = window.Vue.createApp(App);
    app.component('day-view', DayView);
    app.component('category-view', CategoryView);
    if (window.KKWeather && window.KKWeather.install) window.KKWeather.install(app);
    if (window.KKAI && window.KKAI.install) window.KKAI.install(app);
    app.mount('#app');
  }

  function loadVue(i) {
    if (window.Vue) { bootApp(); return; }
    if (i >= VUE_CDNS.length) {
      const el = document.getElementById('app');
      if (el) {
        el.removeAttribute('v-cloak');
        el.innerHTML = '<div class="boot-error">Vue 加载失败，请检查网络后刷新页面。</div>';
      }
      return;
    }
    const script = document.createElement('script');
    script.src = VUE_CDNS[i];
    script.onload = function () { loadVue(i + 1); };
    script.onerror = function () { loadVue(i + 1); };
    document.head.appendChild(script);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { loadVue(0); });
  } else {
    loadVue(0);
  }
})();
