/**
 * 实时天气层（Vue 3）：
 * - Open-Meteo：香港 / 亚庇 / 东姑阿都拉曼海洋公园 三地当前天气、15 分钟降水、逐小时概率、行程日预报
 * - 每个日行程 Tab 内直接显示当天 24 小时降雨概率 + 预计有雨时段
 * - 天气 Tab 提供“哪一天 / 什么时间 / 地点 / 活动”的行程天气时间轴
 * - RainViewer：地图右上角「雨雷达」回波
 * 注册组件：<weather-live> / <weather-panel> / <day-weather>
 * 对外暴露 window.KKWeather。
 */
(function () {
  const LOCATIONS = {
    hk: { name: '香港', lat: 22.3193, lng: 114.1694, tz: 'Asia/Hong_Kong' },
    kk: { name: '亚庇', lat: 5.98, lng: 116.08, tz: 'Asia/Kuching' },
    tarp: { name: '东姑阿都拉曼海洋公园', lat: 5.99, lng: 116.01, tz: 'Asia/Kuching' }
  };

  const DAY_WEATHER = {
    hk: { label: 'D0', date: '2026-12-30', city: 'hk', cityLabel: '香港', area: '香港转机日', nightCity: null },
    d1: { label: 'D1', date: '2026-12-31', city: 'kk', cityLabel: '亚庇', area: '丹绒亚路 / 加雅街' },
    d2: { label: 'D2', date: '2027-01-01', city: 'tarp', cityLabel: '东姑阿都拉曼海洋公园', area: 'Sapi / Manukan', nightCity: 'kk', nightLabel: '亚庇市区' },
    d3: { label: 'D3', date: '2027-01-02', city: 'kk', cityLabel: '亚庇', area: '加雅街 / 里卡士 / 机场' }
  };

  const DAY_ORDER = ['hk', 'd1', 'd2', 'd3'];

  const SLOTS = [
    { day: 'hk', date: '2026-12-30', city: 'hk', start: 6, end: 8, place: '香港国际机场 T1', activity: '入境 / 取行李 / 寄存' },
    { day: 'hk', date: '2026-12-30', city: 'hk', start: 9, end: 11, place: '太平山顶', activity: '缆车 + 凌霄阁' },
    { day: 'hk', date: '2026-12-30', city: 'hk', start: 14, end: 17, place: '尖沙咀海滨', activity: '星光大道 / 维港' },
    { day: 'hk', date: '2026-12-30', city: 'hk', start: 18, end: 22, place: '香港国际机场 T2', activity: '回机场 / 值机 / 候机' },

    { day: 'd1', date: '2026-12-31', city: 'kk', start: 9, end: 14, place: '加雅街 / 艾京生钟楼', activity: '早餐 / 城市漫步' },
    { day: 'd1', date: '2026-12-31', city: 'kk', start: 16, end: 19, place: '丹绒亚路海滩', activity: '日落 18:11' },
    { day: 'd1', date: '2026-12-31', city: 'kk', start: 18, end: 21, place: '敬文茶餐室（Sri Kepayan）', activity: '晚餐' },
    { day: 'd1', date: '2026-12-31', city: 'kk', start: 22, end: 24, place: 'KK Waterfront', activity: '跨年倒数（可选）' },

    { day: 'd2', date: '2027-01-01', city: 'tarp', start: 8, end: 16, place: 'Sapi / Manukan 岛', activity: '跳岛 / 浮潜' },
    { day: 'd2', date: '2027-01-01', city: 'kk', start: 18, end: 21, place: '加雅街', activity: 'Api-Api 夜市' },

    { day: 'd3', date: '2027-01-02', city: 'kk', start: 7, end: 10, place: '加雅街 / 水上清真寺', activity: '早餐 / 清真寺' },
    { day: 'd3', date: '2027-01-02', city: 'kk', start: 10, end: 12, place: '菲律宾市场', activity: '伴手礼' },
    { day: 'd3', date: '2027-01-02', city: 'kk', start: 11, end: 14, place: '莎莎海鲜（Penampang）', activity: '午餐' },
    { day: 'd3', date: '2027-01-02', city: 'kk', start: 14, end: 18, place: '亚庇国际机场', activity: '值机 / 返程' }
  ];

  const WMO = {
    0: { label: '晴', emoji: '☀️' },
    1: { label: '基本晴', emoji: '🌤️' },
    2: { label: '多云', emoji: '⛅' },
    3: { label: '阴', emoji: '☁️' },
    45: { label: '雾', emoji: '🌫️' },
    48: { label: '雾凇', emoji: '🌫️' },
    51: { label: '毛毛雨', emoji: '🌦️' },
    53: { label: '毛毛雨', emoji: '🌦️' },
    55: { label: '毛毛雨', emoji: '🌦️' },
    56: { label: '冻毛毛雨', emoji: '🌧️' },
    57: { label: '冻毛毛雨', emoji: '🌧️' },
    61: { label: '小雨', emoji: '🌧️' },
    63: { label: '中雨', emoji: '🌧️' },
    65: { label: '大雨', emoji: '🌧️' },
    66: { label: '冻雨', emoji: '🌧️' },
    67: { label: '冻雨', emoji: '🌧️' },
    71: { label: '小雪', emoji: '🌨️' },
    73: { label: '中雪', emoji: '🌨️' },
    75: { label: '大雪', emoji: '🌨️' },
    77: { label: '雪粒', emoji: '🌨️' },
    80: { label: '阵雨', emoji: '🌦️' },
    81: { label: '阵雨', emoji: '🌧️' },
    82: { label: '强阵雨', emoji: '🌧️' },
    85: { label: '阵雪', emoji: '🌨️' },
    86: { label: '强阵雪', emoji: '🌨️' },
    95: { label: '雷暴', emoji: '⛈️' },
    96: { label: '雷暴伴冰雹', emoji: '⛈️' },
    99: { label: '雷暴伴冰雹', emoji: '⛈️' }
  };

  const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  let store = null;
  function getStore() {
    if (!store) {
      store = window.Vue.reactive({ data: {}, errors: {}, loading: false, updated: 0, chartCity: 'kk' });
    }
    return store;
  }

  function wmo(code) {
    return WMO[code] || { label: '天气', emoji: '🌡️' };
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function parseLocal(s) {
    const parts = String(s).split('T');
    const d = parts[0].split('-').map(Number);
    const t = (parts[1] || '00:00').split(':').map(Number);
    return Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]);
  }

  function fmtTime(s) {
    return String(s).slice(11, 16);
  }

  function fmtMs(ms) {
    return new Date(ms).toISOString().slice(11, 16);
  }

  function fmtHour(h) {
    return h >= 24 ? '24:00' : pad2(h) + ':00';
  }

  function fmtUnix(ts) {
    return new Date((ts + 8 * 3600) * 1000).toISOString().slice(11, 16);
  }

  function pct(v) {
    return Math.round(Number(v) || 0);
  }

  function dateLabel(date) {
    const d = date.split('-').map(Number);
    const weekday = WEEKDAYS[new Date(Date.UTC(d[0], d[1] - 1, d[2])).getUTCDay()];
    return pad2(d[1]) + '/' + pad2(d[2]) + ' ' + weekday;
  }

  function apiUrl(loc) {
    const current = 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,cloud_cover,wind_speed_10m';
    const minutely = 'precipitation,rain,weather_code';
    const hourly = 'temperature_2m,precipitation_probability,precipitation,rain,weather_code,wind_speed_10m';
    const daily = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset';
    return 'https://api.open-meteo.com/v1/forecast?latitude=' + loc.lat +
      '&longitude=' + loc.lng +
      '&current=' + current +
      '&minutely_15=' + minutely +
      '&hourly=' + hourly +
      '&daily=' + daily +
      '&timezone=' + encodeURIComponent(loc.tz) +
      '&forecast_days=7';
  }

  function nextHours(d, count) {
    const now = parseLocal(d.current.time);
    const floor = Math.floor(now / 3600000) * 3600000;
    let idx = d.hourly.time.findIndex(function (t) { return parseLocal(t) >= floor; });
    if (idx < 0) idx = 0;
    const out = [];
    for (let i = idx; i < d.hourly.time.length && out.length < count; i += 1) {
      out.push({
        time: d.hourly.time[i],
        prob: Number(d.hourly.precipitation_probability[i]) || 0,
        precip: Number(d.hourly.precipitation[i]) || 0,
        code: Number(d.hourly.weather_code[i]) || 0,
        temp: Number(d.hourly.temperature_2m[i]) || 0,
        wind: Number(d.hourly.wind_speed_10m[i]) || 0
      });
    }
    return out;
  }

  function findNextRainWindows(d) {
    const now = parseLocal(d.current.time);
    const times = (d.minutely_15 && d.minutely_15.time) || [];
    const vals = (d.minutely_15 && d.minutely_15.precipitation) || [];
    const windows = [];
    let cur = null;
    for (let i = 0; i < times.length; i += 1) {
      const t = parseLocal(times[i]);
      if (t < now - 15 * 60000) continue;
      if (t > now + 12 * 3600000) break;
      const v = Number(vals[i]) || 0;
      if (v > 0.01) {
        if (!cur) cur = { start: t, end: t + 15 * 60000, max: v, sum: v, slots: 1 };
        else {
          cur.end = t + 15 * 60000;
          cur.max = Math.max(cur.max, v);
          cur.sum += v;
          cur.slots += 1;
        }
      } else if (cur) {
        windows.push(cur);
        cur = null;
      }
    }
    if (cur) windows.push(cur);
    return windows;
  }

  function nextRainInfo(d) {
    const c = d.current;
    const now = parseLocal(c.time);
    const windows = findNextRainWindows(d);
    const hours = nextHours(d, 12);
    const maxHour = hours.reduce(function (a, b) { return b.prob > a.prob ? b : a; }, { prob: 0, time: c.time });

    if (windows.length) {
      const w = windows[0];
      const isNow = now >= w.start - 5 * 60000 && now <= w.end;
      const level = w.max >= 0.5 ? '中雨' : (w.max >= 0.15 ? '小雨' : '毛毛雨');
      return {
        isRain: true,
        short: (isNow ? '正在下雨 ' : '下一场雨 ') + fmtMs(w.start) + '–' + fmtMs(w.end),
        title: (isNow ? '现在正在下' : '下一场雨') + ' · ' + fmtMs(w.start) + '–' + fmtMs(w.end),
        desc: '15 分钟降水最大 <b>' + w.max.toFixed(2) + ' mm</b>（约' + level + '）；这是模型降水预报，不是雷达实测。'
      };
    }

    let desc;
    if (maxHour.prob >= 40) {
      desc = '但最高降雨概率约 <b>' + pct(maxHour.prob) + '%</b>（' + fmtTime(maxHour.time) + '），带把伞更稳。';
    } else {
      desc = '当前模型没有报出明显雨带；海岛/山区仍可能有局地阵雨。';
    }
    return {
      isRain: false,
      short: '未来 12h 无明显降水',
      title: '未来 12 小时没有明显降水',
      desc: desc
    };
  }

  function dayHours(d, date) {
    const out = [];
    for (let i = 0; i < d.hourly.time.length; i += 1) {
      const t = d.hourly.time[i];
      if (/^20\d\d-\d\d-\d\d/.test(t) && t.indexOf(date + 'T') === 0) {
        out.push({
          hour: Number(t.slice(11, 13)),
          prob: Number(d.hourly.precipitation_probability[i]) || 0,
          precip: Number(d.hourly.precipitation[i]) || 0,
          code: Number(d.hourly.weather_code[i]) || 0,
          temp: Number(d.hourly.temperature_2m[i]) || 0
        });
      }
    }
    return out;
  }

  function hourStats(d, date, startHour, endHour) {
    const items = [];
    for (let i = 0; i < d.hourly.time.length; i += 1) {
      const t = d.hourly.time[i];
      if (!t || t.indexOf(date + 'T') !== 0) continue;
      const h = Number(t.slice(11, 13));
      if (h < startHour || h >= endHour) continue;
      items.push({
        prob: Number(d.hourly.precipitation_probability[i]) || 0,
        precip: Number(d.hourly.precipitation[i]) || 0,
        wind: Number(d.hourly.wind_speed_10m[i]) || 0,
        temp: Number(d.hourly.temperature_2m[i]) || 0,
        code: Number(d.hourly.weather_code[i]) || 0
      });
    }
    if (!items.length) return null;
    let main = items[0];
    items.forEach(function (it) {
      if (it.precip > main.precip || (it.precip === main.precip && it.prob > main.prob)) main = it;
    });
    return {
      maxProb: Math.max.apply(null, items.map(function (x) { return x.prob; })),
      maxPrecip: Math.max.apply(null, items.map(function (x) { return x.precip; })),
      maxWind: Math.max.apply(null, items.map(function (x) { return x.wind; })),
      minTemp: Math.min.apply(null, items.map(function (x) { return x.temp; })),
      maxTemp: Math.max.apply(null, items.map(function (x) { return x.temp; })),
      code: main.code
    };
  }

  function dayRainWindows(d, date) {
    const hours = dayHours(d, date);
    const windows = [];
    let cur = null;
    hours.forEach(function (h) {
      const wet = h.precip > 0.01 || h.prob >= 50;
      if (wet) {
        if (!cur) cur = { start: h.hour, end: h.hour + 1, max: h.prob, precip: h.precip };
        else {
          cur.end = h.hour + 1;
          cur.max = Math.max(cur.max, h.prob);
          cur.precip = Math.max(cur.precip, h.precip);
        }
      } else if (cur) {
        windows.push(cur);
        cur = null;
      }
    });
    if (cur) windows.push(cur);
    return windows;
  }

  /* ---------------- 视图数据 ---------------- */

  function currentInfo(cityKey) {
    const s = getStore();
    const loc = LOCATIONS[cityKey];
    const d = s.data[cityKey];
    if (!d) {
      return {
        missing: true,
        name: loc.name,
        text: s.errors[cityKey] ? '天气获取失败' : '加载中…'
      };
    }
    const c = d.current;
    const info = wmo(c.weather_code);
    return {
      missing: false,
      name: loc.name,
      updated: c.time.slice(5, 7) + '/' + c.time.slice(8, 10) + ' ' + fmtTime(c.time),
      emoji: info.emoji,
      temp: c.temperature_2m,
      cond: info.label,
      meta: '体感 ' + c.apparent_temperature + '° · 湿度 ' + c.relative_humidity_2m + '% · 风 ' + c.wind_speed_10m + ' km/h',
      rain: nextRainInfo(d)
    };
  }

  function dayWeatherInfo(dayKey) {
    const s = getStore();
    const cfg = DAY_WEATHER[dayKey];
    if (!cfg) return null;
    const d = s.data[cfg.city];
    if (!d) {
      const err = s.errors[cfg.city];
      return {
        loading: true,
        text: dateLabel(cfg.date) + ' ' + cfg.cityLabel + ' 的天气' + (err ? '获取失败：' + err : '加载中…')
      };
    }
    const di = d.daily.time.indexOf(cfg.date);
    if (di < 0) return { loading: true, text: dateLabel(cfg.date) + ' 暂无预报数据' };
    const info = wmo(d.daily.weather_code[di]);
    const windows = dayRainWindows(d, cfg.date);
    const rainText = windows.length
      ? '预计有雨 ' + windows.map(function (w) { return fmtHour(w.start) + '–' + fmtHour(w.end); }).join('、')
      : '无明显降水';

    let night = null;
    if (cfg.nightCity) {
      const nd = s.data[cfg.nightCity];
      const ns = nd ? hourStats(nd, cfg.date, 18, 21) : null;
      if (ns) night = pct(ns.maxProb);
    }

    const bars = dayHours(d, cfg.date).map(function (h) {
      return {
        hour: h.hour,
        label: h.hour % 3 === 0 ? String(h.hour) : '',
        height: Math.max(3, Math.round(h.prob)),
        color: h.prob >= 60 ? '#0ea5e9' : (h.prob >= 30 ? '#7dd3fc' : '#cbd5e1'),
        tip: pad2(h.hour) + ':00 降雨概率 ' + pct(h.prob) + '% · 降水 ' + h.precip + 'mm · ' + h.temp + '°C'
      };
    });

    return {
      loading: false,
      title: dateLabel(cfg.date) + ' · ' + cfg.cityLabel,
      area: cfg.area,
      emoji: info.emoji,
      cond: info.label,
      low: d.daily.temperature_2m_min[di],
      high: d.daily.temperature_2m_max[di],
      maxProb: pct(d.daily.precipitation_probability_max[di]),
      precipSum: d.daily.precipitation_sum[di],
      rainText: rainText,
      night: night,
      bars: bars
    };
  }

  function itineraryGroups() {
    const s = getStore();
    return DAY_ORDER.map(function (dayKey) {
      const cfg = DAY_WEATHER[dayKey];
      const slots = SLOTS.filter(function (slot) { return slot.day === dayKey; }).map(function (slot) {
        const d = s.data[slot.city];
        if (!d) return null;
        const stats = hourStats(d, slot.date, slot.start, slot.end);
        if (!stats) return null;
        const info = wmo(stats.code);
        return {
          time: fmtHour(slot.start) + '–' + fmtHour(slot.end),
          place: slot.place,
          sub: LOCATIONS[slot.city].name + ' · ' + slot.activity,
          cond: info.emoji + ' ' + info.label,
          temp: stats.minTemp + '–' + stats.maxTemp + '°',
          rain: '雨 ' + pct(stats.maxProb) + '%' + (stats.maxPrecip > 0 ? ' · ' + stats.maxPrecip + 'mm' : '')
        };
      }).filter(Boolean);
      return {
        key: dayKey,
        label: cfg.label,
        date: dateLabel(cfg.date),
        cityLabel: cfg.cityLabel,
        area: cfg.area,
        slots: slots
      };
    });
  }

  function futureHours() {
    const s = getStore();
    const d = s.data[s.chartCity];
    if (!d) return null;
    const hours = nextHours(d, 12);
    const maxP = Math.max.apply(null, hours.map(function (h) { return h.prob; }).concat([0]));
    return {
      city: LOCATIONS[s.chartCity].name,
      maxP: pct(maxP),
      bars: hours.map(function (h) {
        return {
          height: Math.max(4, Math.round((h.prob / 100) * 100)),
          color: h.prob >= 60 ? '#0ea5e9' : (h.prob >= 30 ? '#7dd3fc' : '#cbd5e1'),
          val: pct(h.prob),
          label: fmtTime(h.time).slice(0, 2),
          tip: fmtTime(h.time) + ' 降雨概率 ' + pct(h.prob) + '% · 降水 ' + h.precip + 'mm · 风 ' + h.wind + 'km/h'
        };
      })
    };
  }

  /* ---------------- Vue 组件 ---------------- */

  const WeatherLive = {
    emits: ['open-weather'],
    computed: {
      kk: function () { return getStore().data.kk; },
      hk: function () { return getStore().data.hk; },
      kkCond: function () { return this.kk ? wmo(this.kk.current.weather_code).label : ''; },
      hkCond: function () { return this.hk ? wmo(this.hk.current.weather_code).label : ''; },
      time: function () {
        const s = getStore();
        const latest = (s.data.kk && s.data.kk.current.time) || (s.data.hk && s.data.hk.current.time) || '';
        return fmtTime(latest);
      },
      hasError: function () {
        const s = getStore();
        return !!(s.errors.kk || s.errors.hk);
      }
    },
    template: `
<div class="weather" title="查看天气详情" @click="$emit('open-weather')">
  <template v-if="kk || hk">
    <span class="w" v-if="kk">亚庇 <em>{{ kk.current.temperature_2m }}°</em> {{ kkCond }}</span>
    <span class="w" v-if="hk">香港 <em>{{ hk.current.temperature_2m }}°</em> {{ hkCond }}</span>
    <span class="note">{{ time }}</span>
  </template>
  <span class="note" v-else-if="hasError">天气获取失败</span>
  <span class="note" v-else>天气加载中…</span>
</div>`
  };

  const DayWeather = {
    props: { day: { type: String, default: '' } },
    computed: {
      info: function () { return dayWeatherInfo(this.day); }
    },
    template: `
<div class="day-weather">
  <template v-if="info">
    <div v-if="info.loading" class="dw dw-loading">{{ info.text }}</div>
    <div v-else class="dw">
      <div class="dw-head">
        <div class="dw-title"><b>{{ info.title }}</b><span>{{ info.area }}</span></div>
        <div class="dw-cond">{{ info.emoji }} {{ info.cond }} <b>{{ info.low }}–{{ info.high }}°C</b></div>
      </div>
      <div class="dw-summary">雨 <b>{{ info.maxProb }}%</b> · {{ info.precipSum }}mm · {{ info.rainText }}</div>
      <template v-if="info.bars.length">
        <div class="dw-bars-label"><span>24 小时降雨概率</span></div>
        <div class="dw-bars">
          <div class="dw-bar-col" v-for="(b, i) in info.bars" :key="i" :title="b.tip">
            <div class="dw-bar-track"><div class="dw-bar" :style="{ height: b.height + '%', background: b.color }"></div></div>
            <span class="dw-bar-label">{{ b.label }}</span>
          </div>
        </div>
      </template>
      <div class="dw-night" v-if="info.night !== null">晚上市区 18–21 点 <b>{{ info.night }}%</b></div>
    </div>
  </template>
</div>`
  };

  const WeatherPanel = {
    computed: {
      store: function () { return getStore(); },
      hasAny: function () { const s = this.store; return !!(s.data.kk || s.data.hk); },
      errorText: function () { const s = this.store; return s.errors.kk || s.errors.hk || ''; },
      staleText: function () {
        const s = this.store;
        return [s.errors.kk ? '亚庇' : '', s.errors.hk ? '香港' : ''].filter(Boolean).join('、');
      },
      updatedText: function () {
        const s = this.store;
        if (!s.updated) return '';
        const d = new Date(s.updated);
        return '更新于 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
      },
      groups: function () { return itineraryGroups(); },
      future: function () { return futureHours(); }
    },
    methods: {
      card: function (key) { return currentInfo(key); },
      setChartCity: function (key) { this.store.chartCity = key; },
      refresh: function () { fetchWeather(); }
    },
    template: `
<div class="weather-panel">
  <div class="wx-toolbar">
    <span class="wx-updated">{{ updatedText }}</span>
    <button type="button" class="wx-refresh" :disabled="store.loading" @click="refresh">{{ store.loading ? '刷新中…' : '↻ 刷新天气' }}</button>
  </div>
  <template v-if="hasAny">
    <div class="wx-stale" v-if="staleText">部分城市刷新失败：{{ staleText }}；显示上次数据。</div>
    <div class="wx-current-grid">
      <div v-for="key in ['kk', 'hk']" :key="key" class="wx-current-card" :class="{ 'wx-missing': card(key).missing }">
        <template v-if="card(key).missing">
          <b>{{ card(key).name }}</b><span>{{ card(key).text }}</span>
        </template>
        <template v-else>
          <div class="wx-current-head"><b>{{ card(key).name }}</b><span>更新于 {{ card(key).updated }}</span></div>
          <div class="wx-current-main">
            <span class="wx-emoji">{{ card(key).emoji }}</span>
            <span class="wx-temp">{{ card(key).temp }}°</span>
            <span class="wx-cond">{{ card(key).cond }}</span>
          </div>
          <div class="wx-current-meta">{{ card(key).meta }}</div>
          <div class="wx-current-rain" :class="{ rain: card(key).rain.isRain }"
               :title="card(key).rain.title + '：' + card(key).rain.desc.replace(/<[^>]+>/g, '')">{{ card(key).rain.short }}</div>
        </template>
      </div>
    </div>
    <div class="wx-section-title">行程天气</div>
    <div class="wx-slot-groups">
      <div class="wx-slot-group" v-for="g in groups" :key="g.key">
        <div class="wx-slot-day"><b>{{ g.label }} · {{ g.date }}</b><span>{{ g.cityLabel }} · {{ g.area }}</span></div>
        <div class="wx-slot-row" v-for="(s, i) in g.slots" :key="i">
          <div class="wx-slot-time">{{ s.time }}</div>
          <div class="wx-slot-place"><b>{{ s.place }}</b><span>{{ s.sub }}</span></div>
          <div class="wx-slot-cond">{{ s.cond }} <b>{{ s.temp }}</b></div>
          <div class="wx-slot-rain">{{ s.rain }}</div>
        </div>
      </div>
    </div>
    <div class="wx-section-title">未来 12 小时</div>
    <div class="wx-chart-tabs">
      <button type="button" data-chart-city="kk" :class="{ active: store.chartCity === 'kk' }" @click="setChartCity('kk')">亚庇</button>
      <button type="button" data-chart-city="hk" :class="{ active: store.chartCity === 'hk' }" @click="setChartCity('hk')">香港</button>
    </div>
    <template v-if="future">
      <div class="wx-chart-head"><span>未来 12 小时 · {{ future.city }}</span><span>最高 {{ future.maxP }}%</span></div>
      <div class="wx-bars">
        <div class="wx-bar-col" v-for="(b, i) in future.bars" :key="i" :title="b.tip">
          <div class="wx-bar-track"><div class="wx-bar" :style="{ height: b.height + '%', background: b.color }"></div></div>
          <div class="wx-bar-val">{{ b.val }}</div>
          <div class="wx-bar-label">{{ b.label }}</div>
        </div>
      </div>
    </template>
    <div class="wx-empty" v-else>暂无数据</div>
    <div class="wx-note">Open-Meteo · 非官方预警 · 雨雷达在右上角</div>
  </template>
  <div class="wx-empty" v-else-if="errorText">天气获取失败：{{ errorText }}<br>请检查网络（Open-Meteo 可能被当前网络拦截），或稍后刷新。</div>
  <div class="wx-empty" v-else>正在获取香港 / 亚庇 / 海岛实时天气与 15 分钟降水…</div>
</div>`
  };

  /* ---------------- 获取与初始化 ---------------- */

  function fetchWeather() {
    const s = getStore();
    if (s.loading) return;
    s.loading = true;
    const keys = Object.keys(LOCATIONS);
    Promise.all(keys.map(function (key) {
      return fetch(apiUrl(LOCATIONS[key]), { cache: 'no-store' })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (data) {
          s.data[key] = data;
          s.errors[key] = '';
        })
        .catch(function (err) {
          s.errors[key] = String((err && err.message) || err);
        });
    })).then(function () {
      s.loading = false;
      s.updated = Date.now();
    });
  }

  let started = false;
  function init() {
    if (started) return;
    started = true;
    fetchWeather();
    setInterval(fetchWeather, 10 * 60 * 1000);
  }

  /* ---------------- RainViewer 雨雷达 ---------------- */
  const radar = {
    control: null,
    layer: null,
    frames: [],
    host: 'https://tilecache.rainviewer.com',
    idx: 0,
    timer: null,
    on: false,
    fetched: false,
    loading: false,
    latestPast: 0
  };

  function setRadarButton(text, active) {
    if (!radar.control || !radar.control._btn) return;
    radar.control._btn.textContent = text;
    radar.control._btn.classList.toggle('active', !!active);
  }

  function fetchRadar() {
    if (radar.fetched) return Promise.resolve();
    return fetch('https://api.rainviewer.com/public/weather-maps.json', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        const r = data.radar || {};
        const past = r.past || [];
        const nowcast = r.nowcast || [];
        radar.frames = past.concat(nowcast);
        radar.latestPast = Math.max(0, past.length - 1);
        radar.host = data.host || radar.host;
        if (radar.frames.length) radar.fetched = true;
      });
  }

  function radarUrl(frame) {
    return radar.host + frame.path + '/256/{z}/{x}/{y}/2/1_1.png';
  }

  function animateRadar() {
    if (!radar.layer || !radar.frames.length) return;
    const f = radar.frames[radar.idx];
    radar.layer.setUrl(radarUrl(f), false);
    setRadarButton('雨雷达 ' + fmtUnix(f.time), true);
    radar.idx = (radar.idx + 1) % radar.frames.length;
  }

  function stopRadar() {
    radar.on = false;
    if (radar.timer) {
      clearInterval(radar.timer);
      radar.timer = null;
    }
    if (radar.layer) {
      radar.layer.remove();
      radar.layer = null;
    }
    setRadarButton('雨雷达', false);
  }

  function toggleRadar() {
    const map = window.KKMap && window.KKMap.getMap ? window.KKMap.getMap() : null;
    if (!map) return;
    if (radar.on) {
      stopRadar();
      return;
    }
    if (radar.loading) return;
    radar.loading = true;
    setRadarButton('雨雷达 …', true);
    fetchRadar()
      .then(function () {
        radar.loading = false;
        if (!radar.frames.length) throw new Error('no frames');
        radar.on = true;
        radar.idx = radar.latestPast;
        radar.layer = L.tileLayer(radarUrl(radar.frames[radar.idx]), {
          opacity: 0.55,
          zIndex: 400,
          maxNativeZoom: 10,
          maxZoom: 18,
          attribution: 'Radar &copy; RainViewer'
        }).addTo(map);
        animateRadar();
        radar.timer = setInterval(animateRadar, 800);
      })
      .catch(function () {
        radar.loading = false;
        radar.on = false;
        setRadarButton('雨雷达', false);
        if (window.KKMap && window.KKMap.showToast) window.KKMap.showToast('雨雷达暂时无法加载，请稍后再试');
      });
  }

  function initMapControl() {
    if (radar.control) return;
    const map = window.KKMap && window.KKMap.getMap ? window.KKMap.getMap() : null;
    if (!map) return;
    const control = L.control({ position: 'topright' });
    control.onAdd = function () {
      const btn = L.DomUtil.create('button', 'radar-toggle leaflet-control');
      btn.type = 'button';
      btn.textContent = '雨雷达';
      btn.title = 'RainViewer 雷达回波（过去约 2 小时；有短临则叠加）';
      L.DomEvent.disableClickPropagation(btn);
      L.DomEvent.on(btn, 'click', function (e) {
        L.DomEvent.stop(e);
        toggleRadar();
      });
      control._btn = btn;
      return btn;
    };
    control.addTo(map);
    radar.control = control;
  }

  window.KKWeather = {
    install: function (app) {
      getStore();
      app.component('weather-live', WeatherLive);
      app.component('weather-panel', WeatherPanel);
      app.component('day-weather', DayWeather);
    },
    init: init,
    fetchWeather: fetchWeather,
    initMapControl: initMapControl
  };
})();
