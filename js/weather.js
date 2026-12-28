/**
 * 实时天气层：
 * - Open-Meteo：香港 / 亚庇 / 东姑阿都拉曼海洋公园 三地当前天气、15 分钟降水、逐小时概率、行程日预报
 * - 每个日行程 Tab 内直接显示当天 24 小时降雨概率 + 预计有雨时段
 * - 天气 Tab 提供“哪一天 / 什么时间 / 地点 / 活动”的行程天气时间轴
 * - RainViewer：地图右上角「雨雷达」回波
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
  const state = { data: {}, errors: {}, loading: false, updated: 0, chartCity: 'kk' };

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
        html: '<div class="wx-rain-title">' + (isNow ? '现在正在下' : '下一场雨') + ' · ' + fmtMs(w.start) + '–' + fmtMs(w.end) + '</div>' +
          '<div class="wx-rain-desc">15 分钟降水最大 <b>' + w.max.toFixed(2) + ' mm</b>（约' + level + '）；这是模型降水预报，不是雷达实测。</div>',
        windows: windows
      };
    }

    let html = '<div class="wx-rain-title">未来 12 小时没有明显降水</div>';
    if (maxHour.prob >= 40) {
      html += '<div class="wx-rain-desc">但最高降雨概率约 <b>' + pct(maxHour.prob) + '%</b>（' + fmtTime(maxHour.time) + '），带把伞更稳。</div>';
    } else {
      html += '<div class="wx-rain-desc">当前模型没有报出明显雨带；海岛/山区仍可能有局地阵雨。</div>';
    }
    return { isRain: false, short: '未来 12h 无明显降水', html: html, windows: windows };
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

  function currentCardHTML(cityKey) {
    const loc = LOCATIONS[cityKey];
    const d = state.data[cityKey];
    if (!d) {
      return '<div class="wx-current-card wx-missing"><b>' + loc.name + '</b><span>' +
        (state.errors[cityKey] ? '天气获取失败' : '加载中…') + '</span></div>';
    }
    const c = d.current;
    const info = wmo(c.weather_code);
    const rain = nextRainInfo(d);
    return '<div class="wx-current-card">' +
      '<div class="wx-current-head"><b>' + loc.name + '</b><span>更新于 ' + c.time.slice(5,7) + '/' + c.time.slice(8,10) + ' ' + fmtTime(c.time) + '</span></div>' +
      '<div class="wx-current-main"><span class="wx-emoji">' + info.emoji + '</span><span class="wx-temp">' + c.temperature_2m + '°</span><span class="wx-cond">' + info.label + '</span></div>' +
      '<div class="wx-current-meta">体感 ' + c.apparent_temperature + '° · 湿度 ' + c.relative_humidity_2m + '% · 风 ' + c.wind_speed_10m + ' km/h</div>' +
      '<div class="wx-current-rain ' + (rain.isRain ? 'rain' : '') + '">' + rain.short + '</div>' +
    '</div>';
  }

  function dayBarsHTML(d, date) {
    const hours = dayHours(d, date);
    if (!hours.length) return '';
    return '<div class="dw-bars-label"><span>24 小时降雨概率</span></div>' +
      '<div class="dw-bars">' + hours.map(function (h) {
        const height = Math.max(3, Math.round(h.prob));
        const color = h.prob >= 60 ? '#0ea5e9' : (h.prob >= 30 ? '#7dd3fc' : '#cbd5e1');
        const label = h.hour % 3 === 0 ? String(h.hour) : '';
        return '<div class="dw-bar-col" title="' + pad2(h.hour) + ':00 降雨概率 ' + pct(h.prob) + '% · 降水 ' + h.precip + 'mm · ' + h.temp + '°C">' +
          '<div class="dw-bar-track"><div class="dw-bar" style="height:' + height + '%;background:' + color + '"></div></div>' +
          '<span class="dw-bar-label">' + label + '</span></div>';
      }).join('') + '</div>';
  }

  function dayWeatherHTML(dayKey) {
    const cfg = DAY_WEATHER[dayKey];
    if (!cfg) return '';
    const d = state.data[cfg.city];
    if (!d) {
      const err = state.errors[cfg.city];
      return '<div class="dw dw-loading">' + dateLabel(cfg.date) + ' ' + cfg.cityLabel + ' 的天气' +
        (err ? '获取失败：' + err : '加载中…') + '</div>';
    }
    const di = d.daily.time.indexOf(cfg.date);
    if (di < 0) return '<div class="dw dw-loading">' + dateLabel(cfg.date) + ' 暂无预报数据</div>';
    const info = wmo(d.daily.weather_code[di]);
    const high = d.daily.temperature_2m_max[di];
    const low = d.daily.temperature_2m_min[di];
    const maxProb = d.daily.precipitation_probability_max[di];
    const precipSum = d.daily.precipitation_sum[di];
    const windows = dayRainWindows(d, cfg.date);
    const rainText = windows.length
      ? '预计有雨 ' + windows.map(function (w) { return fmtHour(w.start) + '–' + fmtHour(w.end); }).join('、')
      : '无明显降水';

    let night = '';
    if (cfg.nightCity) {
      const nd = state.data[cfg.nightCity];
      const ns = nd ? hourStats(nd, cfg.date, 18, 21) : null;
      if (ns) {
        night = '<div class="dw-night">晚上市区 18–21 点 <b>' + pct(ns.maxProb) + '%</b></div>';
      }
    }

    return '<div class="dw">' +
      '<div class="dw-head">' +
        '<div class="dw-title"><b>' + dateLabel(cfg.date) + ' · ' + cfg.cityLabel + '</b><span>' + cfg.area + '</span></div>' +
        '<div class="dw-cond">' + info.emoji + ' ' + info.label + ' <b>' + low + '–' + high + '°C</b></div>' +
      '</div>' +
      '<div class="dw-summary">雨 <b>' + pct(maxProb) + '%</b> · ' + precipSum + 'mm · ' + rainText + '</div>' +
      dayBarsHTML(d, cfg.date) + night +
    '</div>';
  }

  function slotRowHTML(slot) {
    const d = state.data[slot.city];
    if (!d) return '';
    const stats = hourStats(d, slot.date, slot.start, slot.end);
    if (!stats) return '';
    const info = wmo(stats.code);
    return '<div class="wx-slot-row">' +
      '<div class="wx-slot-time">' + fmtHour(slot.start) + '–' + fmtHour(slot.end) + '</div>' +
      '<div class="wx-slot-place"><b>' + slot.place + '</b><span>' + LOCATIONS[slot.city].name + ' · ' + slot.activity + '</span></div>' +
      '<div class="wx-slot-cond">' + info.emoji + ' ' + info.label + ' <b>' + stats.minTemp + '–' + stats.maxTemp + '°</b></div>' +
      '<div class="wx-slot-rain">雨 ' + pct(stats.maxProb) + '%' + (stats.maxPrecip > 0 ? ' · ' + stats.maxPrecip + 'mm' : '') + '</div>' +
    '</div>';
  }

  function itineraryWeatherHTML() {
    return '<div class="wx-slot-groups">' + DAY_ORDER.map(function (dayKey) {
      const cfg = DAY_WEATHER[dayKey];
      const slots = SLOTS.filter(function (s) { return s.day === dayKey; });
      return '<div class="wx-slot-group">' +
        '<div class="wx-slot-day"><b>' + cfg.label + ' · ' + dateLabel(cfg.date) + '</b><span>' + cfg.cityLabel + ' · ' + cfg.area + '</span></div>' +
        slots.map(slotRowHTML).join('') +
      '</div>';
    }).join('') + '</div>';
  }

  function dayCardsHTML() {
    return '<div class="wx-days">' + DAY_ORDER.map(function (dayKey) {
      const cfg = DAY_WEATHER[dayKey];
      const d = state.data[cfg.city];
      if (!d) return '';
      const di = d.daily.time.indexOf(cfg.date);
      if (di < 0) return '';
      const info = wmo(d.daily.weather_code[di]);
      return '<div class="wx-day-card">' +
        '<div class="wx-day-top"><b>' + cfg.label + ' · ' + dateLabel(cfg.date) + '</b><span>' + cfg.cityLabel + '</span></div>' +
        '<div class="wx-day-icon">' + info.emoji + '</div>' +
        '<div class="wx-day-cond">' + info.label + '</div>' +
        '<div class="wx-day-temp">' + d.daily.temperature_2m_min[di] + '° – ' + d.daily.temperature_2m_max[di] + '°</div>' +
        '<div class="wx-day-meta"><span>降雨概率最高 ' + pct(d.daily.precipitation_probability_max[di]) + '%</span>' +
          '<span>降水 ' + d.daily.precipitation_sum[di] + ' mm</span>' +
          '<span>风 ' + d.daily.wind_speed_10m_max[di] + ' km/h</span></div>' +
        '<div class="wx-day-sun">日出 ' + fmtTime(d.daily.sunrise[di]) + ' · 日落 ' + fmtTime(d.daily.sunset[di]) + '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function barsHTML(d) {
    const hours = nextHours(d, 12);
    const maxP = Math.max.apply(null, hours.map(function (h) { return h.prob; }).concat([0]));
    return '<div class="wx-chart-head"><span>未来 12 小时 · ' + LOCATIONS[state.chartCity].name + '</span><span>最高 ' + pct(maxP) + '%</span></div>' +
      '<div class="wx-bars">' + hours.map(function (h) {
        const height = Math.max(4, Math.round((h.prob / 100) * 100));
        const color = h.prob >= 60 ? '#0ea5e9' : (h.prob >= 30 ? '#7dd3fc' : '#cbd5e1');
        return '<div class="wx-bar-col" title="' + fmtTime(h.time) + ' 降雨概率 ' + pct(h.prob) + '% · 降水 ' + h.precip + 'mm · 风 ' + h.wind + 'km/h">' +
          '<div class="wx-bar-track"><div class="wx-bar" style="height:' + height + '%;background:' + color + '"></div></div>' +
          '<div class="wx-bar-val">' + pct(h.prob) + '</div>' +
          '<div class="wx-bar-label">' + fmtTime(h.time).slice(0, 2) + '</div>' +
        '</div>';
      }).join('') + '</div>';
  }

  function chartTabsHTML() {
    return '<div class="wx-chart-tabs">' +
      '<button type="button" data-chart-city="kk" class="' + (state.chartCity === 'kk' ? 'active' : '') + '">亚庇</button>' +
      '<button type="button" data-chart-city="hk" class="' + (state.chartCity === 'hk' ? 'active' : '') + '">香港</button>' +
      '</div>';
  }

  function weatherHTML() {
    const kk = state.data.kk;
    const hk = state.data.hk;
    if (!kk && !hk) {
      if (state.errors.kk || state.errors.hk) {
        return '<div class="wx-empty">天气获取失败：' + (state.errors.kk || state.errors.hk) + '<br>请检查网络（Open-Meteo 可能被当前网络拦截），或稍后刷新。</div>';
      }
      return '<div class="wx-empty">正在获取香港 / 亚庇 / 海岛实时天气与 15 分钟降水…</div>';
    }

    const stale = (state.errors.kk || state.errors.hk)
      ? '<div class="wx-stale">部分城市刷新失败：' + [state.errors.kk ? '亚庇' : '', state.errors.hk ? '香港' : ''].filter(Boolean).join('、') + '；显示上次数据。</div>'
      : '';

    return stale +
      '<div class="wx-current-grid">' + currentCardHTML('kk') + currentCardHTML('hk') + '</div>' +
      '<div class="wx-section-title">行程天气</div>' +
      itineraryWeatherHTML() +
      '<div class="wx-section-title">未来 12 小时</div>' +
      chartTabsHTML() +
      (state.data[state.chartCity] ? barsHTML(state.data[state.chartCity]) : '<div class="wx-empty">暂无数据</div>') +
      '<div class="wx-note">Open-Meteo · 非官方预警 · 雨雷达在右上角</div>';
  }

  function bindWeatherEvents() {
    const btn = document.getElementById('wx-refresh');
    if (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        fetchWeather();
      });
    }
    document.querySelectorAll('[data-chart-city]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.chartCity = b.dataset.chartCity;
        renderWeatherPanel();
      });
    });
  }

  function renderHeader() {
    const el = document.getElementById('weather-live');
    if (!el || (!state.data.kk && !state.data.hk)) return;
    const chips = [];
    if (state.data.kk) {
      const c = state.data.kk.current;
      chips.push('<span class="w">亚庇 <em>' + c.temperature_2m + '°</em> ' + wmo(c.weather_code).label + '</span>');
    }
    if (state.data.hk) {
      const c = state.data.hk.current;
      chips.push('<span class="w">香港 <em>' + c.temperature_2m + '°</em> ' + wmo(c.weather_code).label + '</span>');
    }
    const latest = (state.data.kk && state.data.kk.current.time) || (state.data.hk && state.data.hk.current.time) || '';
    chips.push('<span class="note">' + fmtTime(latest) + '</span>');
    el.innerHTML = chips.join('');
  }

  function renderWeatherPanel() {
    const el = document.getElementById('weather-panel');
    if (!el) return;
    el.innerHTML = weatherHTML();
    bindWeatherEvents();
  }

  function renderDayCards() {
    document.querySelectorAll('[data-day-weather]').forEach(function (el) {
      el.innerHTML = dayWeatherHTML(el.getAttribute('data-day-weather'));
    });
  }

  function renderDay(dayKey) {
    const el = document.querySelector('[data-day-weather="' + dayKey + '"]');
    if (el) el.innerHTML = dayWeatherHTML(dayKey);
  }

  function renderAll() {
    renderHeader();
    renderWeatherPanel();
    renderDayCards();
  }

  function fetchWeather() {
    if (state.loading) return;
    state.loading = true;
    const keys = Object.keys(LOCATIONS);
    Promise.all(keys.map(function (key) {
      return fetch(apiUrl(LOCATIONS[key]), { cache: 'no-store' })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (data) {
          state.data[key] = data;
          state.errors[key] = '';
        })
        .catch(function (err) {
          state.errors[key] = String((err && err.message) || err);
        });
    })).then(function () {
      state.loading = false;
      state.updated = Date.now();
      renderAll();
    });
  }

  function render() {
    renderHeader();
    renderWeatherPanel();
    renderDayCards();
  }

  function init() {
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
    init: init,
    render: render,
    renderDay: renderDay,
    fetchWeather: fetchWeather,
    initMapControl: initMapControl
  };
})();
