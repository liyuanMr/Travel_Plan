/**
 * AI 旅行规划师（skill 角色）
 * - 每个用户用自己的 DeepSeek API Key（只存本机 localStorage）
 * - 可调角色风格 + 我的偏好 + 模型 + 温度
 * - 直接浏览器请求 DeepSeek（CORS 已确认允许）
 */
(function () {
  const POIS = window.POIS || {};
  const K_KEY = 'kk_ai_key';
  const K_MODEL = 'kk_ai_model';
  const K_TEMP = 'kk_ai_temp';
  const K_PERSONA = 'kk_ai_persona';
  const K_PROFILE = 'kk_ai_profile';
  const K_CHAT = 'kk_ai_chat';

  const PERSONAS = {
    free: { label: '自由行规划师', prompt: '按吃饭、购物、拍照分类给选择，尊重用户自由选择，不强行排满路线。' },
    food: { label: '吃货优先', prompt: '优先推荐吃饭点，关注招牌菜、人均、排队和踩雷风险。' },
    photo: { label: '拍照优先', prompt: '优先推荐拍照点和机位，关注光线、姿势、顺路程度。' },
    budget: { label: '省钱 / 背包', prompt: '优先免费或低价选择，算交通和预算，避免贵价游客店。' },
    family: { label: '亲子 / 轻松', prompt: '少走路、少暴晒、留休息；避免安排太赶，优先亲子友好。' }
  };
  const DEFAULT_PROFILE = '我喜欢自由组合，不想赶；吃饭想吃不踩雷的，预算中等；拍照想拍人像；有老人/小孩会另外告诉你。';

  const state = { messages: [], sending: false, city: 'kk', mode: 'free', settingsOpen: false, status: '' };

  function get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function set(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  function remove(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function cityLabel(city) { return city === 'hk' ? '香港' : '亚庇'; }
  function persona() {
    const key = get(K_PERSONA, 'free');
    return PERSONAS[key] || PERSONAS.free;
  }

  function loadChat() {
    try {
      const arr = JSON.parse(get(K_CHAT, '[]'));
      if (Array.isArray(arr)) {
        state.messages = arr.filter(function (m) {
          return m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string';
        }).slice(-16);
      }
    } catch (e) { state.messages = []; }
  }
  function saveChat() {
    try { localStorage.setItem(K_CHAT, JSON.stringify(state.messages.slice(-16))); } catch (e) {}
  }

  function candidateLines(cat, catLabel) {
    return Object.keys(POIS).filter(function (id) {
      const p = POIS[id];
      return cat === 'eat' ? !!p.food : (cat === 'shop' ? !!p.shop : !!p.photo);
    }).map(function (id) {
      const p = POIS[id];
      const city = p.lat > 20 ? '香港' : '亚庇';
      const extra = [p.sched, p.price].filter(Boolean).join(' / ');
      return '- [' + city + '·' + catLabel + '] ' + p.name + '｜' + (p.tagline || p.role || '') + (extra ? '｜' + extra : '');
    }).join('\n');
  }

  function buildSystem() {
    const p = persona();
    const profile = get(K_PROFILE, DEFAULT_PROFILE);
    return [
      '你是「KK 旅行规划师」，一个港风、直接、会算时间与预算的旅行规划师。',
      '行程日期：2026-12-30 香港转机；2026-12-31 至 2027-01-02 亚庇。',
      '当前页面模式：' + (state.mode === 'route' ? '路线版' : '自由行') + '；当前浏览城市：' + cityLabel(state.city) + '。',
      '角色风格：' + p.label + '。' + p.prompt,
      '用户自己的偏好 / 调教：' + (profile || '未设置'),
      '页面候选点（优先从这里选；补充页面外的点要标注“补充”）：',
      candidateLines('eat', '吃饭'),
      candidateLines('shop', '购物'),
      candidateLines('photo', '拍照'),
      '规则：',
      '1. 自由行模式默认按吃饭/购物/拍照分类给建议，不强行排路线；路线版可以给 D0–D3 顺序、交通和时间。',
      '2. 回答用简体中文，简洁、可执行，列明地点、类别和理由；不要把所有点塞进一天。',
      '3. 价格、营业时间、天气会变：不确定就提醒用户看页面天气/地图/现场，不要编造实时库存或预订结果。',
      '4. 用户要调教角色时，严格按用户的偏好回答；用户没说的不要擅自假设。',
      '5. 页面支持浏览器定位；如果用户问“附近/多远/我在哪”，先让用户在自由行地图点 📍 或给出城市/坐标，不要假装知道他的实时位置。'
    ].join('\n');
  }

  async function askDeepSeek(userText) {
    const key = get(K_KEY, '');
    if (!key) throw new Error('还没有填写 DeepSeek API Key');
    const model = get(K_MODEL, 'deepseek-chat');
    const temp = Math.max(0, Math.min(1.5, Number(get(K_TEMP, '0.7')) || 0.7));
    const history = state.messages.slice(-12).map(function (m) {
      return { role: m.role, content: m.content };
    });
    const res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({
        model: model,
        messages: [{ role: 'system', content: buildSystem() }].concat(history),
        temperature: temp,
        stream: false,
        max_tokens: 1600
      })
    });
    let data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      const msg = data && data.error && data.error.message ? data.error.message : ('HTTP ' + res.status);
      throw new Error(msg);
    }
    const content = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content : '';
    if (!content) throw new Error('DeepSeek 没有返回文字');
    return content.trim();
  }

  function messageHTML(m) {
    return '<div class="ai-msg ' + (m.role === 'user' ? 'ai-user' : 'ai-bot') + '">' +
      '<div class="ai-name">' + (m.role === 'user' ? '我' : '旅行规划师') + '</div>' +
      '<div class="ai-text">' + esc(m.content) + '</div></div>';
  }

  function send() {
    if (state.sending) return;
    const input = document.getElementById('ai-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    if (!get(K_KEY, '')) {
      state.settingsOpen = true;
      state.status = '请先在下面填 DeepSeek API Key（只存本机）';
      render();
      return;
    }
    state.messages.push({ role: 'user', content: text });
    saveChat();
    state.sending = true;
    state.status = '旅行规划师思考中…';
    render();
    askDeepSeek(text).then(function (reply) {
      state.messages.push({ role: 'assistant', content: reply });
      state.sending = false;
      state.status = '';
      saveChat();
      render();
    }).catch(function (err) {
      state.sending = false;
      state.status = '调用失败：' + String((err && err.message) || err);
      render();
    });
  }

  function render() {
    const content = document.getElementById('content');
    if (!content) return;
    const key = get(K_KEY, '');
    const model = get(K_MODEL, 'deepseek-chat');
    const temp = get(K_TEMP, '0.7');
    const person = persona();
    const profile = get(K_PROFILE, DEFAULT_PROFILE);
    const open = !key || state.settingsOpen;

    const personaOptions = Object.keys(PERSONAS).map(function (k) {
      return '<option value="' + k + '"' + (k === get(K_PERSONA, 'free') ? ' selected' : '') + '>' + PERSONAS[k].label + '</option>';
    }).join('');

    const messages = state.messages.length
      ? state.messages.map(messageHTML).join('')
      : '<div class="ai-msg ai-bot"><div class="ai-name">旅行规划师</div><div class="ai-text">我是旅行规划师。可以问我：亚庇 3 天怎么吃？带家人怎么轻松玩？想拍照怎么选点？<br>先在下面填 DeepSeek API Key，然后直接聊天。</div></div>';

    content.innerHTML =
      '<div class="ai-head">' +
        '<div><div class="ai-kicker">TRAVEL PLANNER · SKILL</div><h2>旅行规划师</h2></div>' +
        '<span class="ai-mode">' + (state.mode === 'route' ? '路线版' : '自由行') + ' · ' + cityLabel(state.city) + '</span>' +
      '</div>' +
      '<div class="ai-note">当前角色：<b>' + p_label(person) + '</b>。API Key 只存在这台设备；不要把 Key 写进 HTML/JS 源码或发到公开页面。前端直连 DeepSeek，适合自己用，别在公共电脑上长期保存。</div>' +
      '<details class="ai-settings"' + (open ? ' open' : '') + '>' +
        '<summary>⚙️ DeepSeek API / 我的角色设定</summary>' +
        '<div class="ai-settings-body">' +
          '<label>DeepSeek API Key<input id="ai-key" type="password" autocomplete="off" placeholder="' + (key ? '已保存到本机（留空保留）' : 'sk-...') + '"></label>' +
          '<div class="ai-row">' +
            '<label>模型<select id="ai-model">' +
              '<option value="deepseek-chat"' + (model === 'deepseek-chat' ? ' selected' : '') + '>deepseek-chat</option>' +
              '<option value="deepseek-reasoner"' + (model === 'deepseek-reasoner' ? ' selected' : '') + '>deepseek-reasoner</option>' +
            '</select></label>' +
            '<label>温度<input id="ai-temp" type="range" min="0" max="1.5" step="0.1" value="' + esc(temp) + '"><span id="ai-temp-val">' + esc(temp) + '</span></label>' +
          '</div>' +
          '<label>角色风格<select id="ai-persona">' + personaOptions + '</select></label>' +
          '<label>我的偏好 / 调教（每个用户自己保存）<textarea id="ai-profile" rows="3">' + esc(profile) + '</textarea></label>' +
          '<div class="ai-actions">' +
            '<button type="button" id="ai-save">保存到本机</button>' +
            '<button type="button" id="ai-clear-key">清除 Key</button>' +
            '<button type="button" id="ai-clear-chat">清空对话</button>' +
          '</div>' +
          '<div class="ai-security">Key 只用于浏览器直连 api.deepseek.com；不要在公共设备/公开页面使用共享 Key。要多人共用一份 Key，需要加后端代理和登录。</div>' +
        '</div>' +
      '</details>' +
      '<div class="ai-chat" id="ai-chat">' + messages + '</div>' +
      '<div class="ai-input-row">' +
        '<textarea id="ai-input" rows="2" placeholder="例如：我 2 个人，不想赶，帮我从页面里挑 5 个吃饭点"></textarea>' +
        '<button type="button" id="ai-send"' + (state.sending ? ' disabled' : '') + '>' + (state.sending ? '…' : '发送') + '</button>' +
      '</div>' +
      '<div class="ai-status" id="ai-status">' + esc(state.status || (key ? '准备就绪' : '未填 API Key')) + '</div>';

    const saveBtn = document.getElementById('ai-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        const k = document.getElementById('ai-key').value.trim();
        if (k) set(K_KEY, k);
        set(K_MODEL, document.getElementById('ai-model').value);
        set(K_TEMP, document.getElementById('ai-temp').value);
        set(K_PERSONA, document.getElementById('ai-persona').value);
        set(K_PROFILE, document.getElementById('ai-profile').value.trim());
        state.settingsOpen = false;
        state.status = '设置已保存到本机';
        render();
      });
    }
    const clearKey = document.getElementById('ai-clear-key');
    if (clearKey) {
      clearKey.addEventListener('click', function () {
        remove(K_KEY);
        state.status = 'Key 已清除';
        render();
      });
    }
    const clearChat = document.getElementById('ai-clear-chat');
    if (clearChat) {
      clearChat.addEventListener('click', function () {
        state.messages = [];
        saveChat();
        state.status = '对话已清空';
        render();
      });
    }
    const tempRange = document.getElementById('ai-temp');
    if (tempRange) {
      tempRange.addEventListener('input', function () {
        const val = document.getElementById('ai-temp-val');
        if (val) val.textContent = tempRange.value;
      });
    }
    const sendBtn = document.getElementById('ai-send');
    if (sendBtn) sendBtn.addEventListener('click', send);
    const input = document.getElementById('ai-input');
    if (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          send();
        }
      });
    }
    const chat = document.getElementById('ai-chat');
    if (chat) chat.scrollTop = chat.scrollHeight;
  }

  function p_label(p) { return p && p.label ? p.label : '自由行规划师'; }

  loadChat();
  window.KKAI = {
    render: function (city, mode) {
      state.city = city === 'hk' ? 'hk' : 'kk';
      state.mode = mode === 'route' ? 'route' : 'free';
      render();
    }
  };
})();
