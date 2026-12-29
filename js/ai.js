/**
 * AI 旅行规划师（Vue 3 组件 <ai-planner>）
 * - 每个用户用自己的 DeepSeek API Key（只存本机 localStorage）
 * - 可调角色风格 + 我的偏好 + 模型 + 温度
 * - 直接浏览器请求 DeepSeek（CORS 已确认允许）
 * 对外暴露 window.KKAI。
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
  function cityLabel(city) { return city === 'hk' ? '香港' : '亚庇'; }

  function loadChat() {
    try {
      const arr = JSON.parse(get(K_CHAT, '[]'));
      if (Array.isArray(arr)) {
        return arr.filter(function (m) {
          return m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string';
        }).slice(-16);
      }
    } catch (e) {}
    return [];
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

  const AIPlanner = {
    props: {
      city: { type: String, default: 'kk' },
      mode: { type: String, default: 'free' }
    },
    data: function () {
      const saved = {
        hasKey: !!get(K_KEY, ''),
        model: get(K_MODEL, 'deepseek-chat'),
        temp: get(K_TEMP, '0.7'),
        persona: get(K_PERSONA, 'free'),
        profile: get(K_PROFILE, DEFAULT_PROFILE)
      };
      return {
        personas: PERSONAS,
        messages: loadChat(),
        sending: false,
        settingsOpen: !saved.hasKey,
        status: '',
        saved: saved,
        form: {
          key: '',
          model: saved.model,
          temp: saved.temp,
          persona: saved.persona,
          profile: saved.profile
        },
        draft: ''
      };
    },
    computed: {
      cityText: function () { return cityLabel(this.city); },
      modeLabel: function () { return this.mode === 'route' ? '路线版' : '自由行'; },
      personaLabel: function () {
        const p = PERSONAS[this.form.persona] || PERSONAS.free;
        return p.label;
      },
      statusText: function () { return this.status || (this.saved.hasKey ? '准备就绪' : '未填 API Key'); }
    },
    watch: {
      messages: {
        deep: true,
        handler: function (val) {
          try { localStorage.setItem(K_CHAT, JSON.stringify(val.slice(-16))); } catch (e) {}
          this.scrollChat();
        }
      }
    },
    mounted: function () {
      this.scrollChat();
    },
    methods: {
      buildSystem: function () {
        const saved = this.saved;
        const p = PERSONAS[saved.persona] || PERSONAS.free;
        const profile = get(K_PROFILE, DEFAULT_PROFILE);
        return [
          '你是「KK 旅行规划师」，一个港风、直接、会算时间与预算的旅行规划师。',
          '行程日期：2026-12-30 香港转机；2026-12-31 至 2027-01-02 亚庇。',
          '当前页面模式：' + (this.mode === 'route' ? '路线版' : '自由行') + '；当前浏览城市：' + cityLabel(this.city) + '。',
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
      },
      askDeepSeek: async function () {
        const key = get(K_KEY, '');
        if (!key) throw new Error('还没有填写 DeepSeek API Key');
        const model = get(K_MODEL, 'deepseek-chat');
        const temp = Math.max(0, Math.min(1.5, Number(get(K_TEMP, '0.7')) || 0.7));
        const history = this.messages.slice(-12).map(function (m) {
          return { role: m.role, content: m.content };
        });
        const res = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
          body: JSON.stringify({
            model: model,
            messages: [{ role: 'system', content: this.buildSystem() }].concat(history),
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
      },
      send: async function () {
        if (this.sending) return;
        const text = this.draft.trim();
        if (!text) return;
        if (!this.saved.hasKey) {
          this.settingsOpen = true;
          this.status = '请先在下面填 DeepSeek API Key（只存本机）';
          return;
        }
        this.messages.push({ role: 'user', content: text });
        this.draft = '';
        this.sending = true;
        this.status = '旅行规划师思考中…';
        try {
          const reply = await this.askDeepSeek();
          this.messages.push({ role: 'assistant', content: reply });
          this.sending = false;
          this.status = '';
        } catch (err) {
          this.sending = false;
          this.status = '调用失败：' + String((err && err.message) || err);
        }
        this.scrollChat();
      },
      onKeydown: function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          this.send();
        }
      },
      saveSettings: function () {
        const k = this.form.key.trim();
        if (k) set(K_KEY, k);
        set(K_MODEL, this.form.model);
        set(K_TEMP, String(this.form.temp));
        set(K_PERSONA, this.form.persona);
        set(K_PROFILE, this.form.profile.trim());
        this.saved = {
          hasKey: !!get(K_KEY, ''),
          model: this.form.model,
          temp: String(this.form.temp),
          persona: this.form.persona,
          profile: this.form.profile.trim()
        };
        this.form.key = '';
        this.settingsOpen = false;
        this.status = '设置已保存到本机';
      },
      clearKey: function () {
        remove(K_KEY);
        this.saved.hasKey = false;
        this.form.key = '';
        this.status = 'Key 已清除';
      },
      clearChat: function () {
        this.messages = [];
        this.status = '对话已清空';
      },
      onSettingsToggle: function (e) {
        const open = e.target.open;
        if (!this.saved.hasKey) {
          this.settingsOpen = true;
          if (!open) {
            this.$nextTick(() => { if (this.$refs.settings) this.$refs.settings.open = true; });
          }
          return;
        }
        this.settingsOpen = open;
      },
      scrollChat: function () {
        this.$nextTick(() => {
          const chat = this.$refs.chat;
          if (chat) chat.scrollTop = chat.scrollHeight;
        });
      }
    },
    template: `
<div class="ai-panel">
  <div class="ai-head">
    <div><div class="ai-kicker">TRAVEL PLANNER · SKILL</div><h2>旅行规划师</h2></div>
    <span class="ai-mode">{{ modeLabel }} · {{ cityText }}</span>
  </div>
  <div class="ai-note">当前角色：<b>{{ personaLabel }}</b>。API Key 只存在这台设备；不要把 Key 写进 HTML/JS 源码或发到公开页面。前端直连 DeepSeek，适合自己用，别在公共电脑上长期保存。</div>
  <details class="ai-settings" ref="settings" :open="settingsOpen" @toggle="onSettingsToggle">
    <summary>⚙️ DeepSeek API / 我的角色设定</summary>
    <div class="ai-settings-body">
      <label>DeepSeek API Key<input v-model="form.key" type="password" autocomplete="off" :placeholder="saved.hasKey ? '已保存到本机（留空保留）' : 'sk-...'"></label>
      <div class="ai-row">
        <label>模型
          <select v-model="form.model">
            <option value="deepseek-chat">deepseek-chat</option>
            <option value="deepseek-reasoner">deepseek-reasoner</option>
          </select>
        </label>
        <label>温度<input v-model="form.temp" type="range" min="0" max="1.5" step="0.1"><span id="ai-temp-val">{{ form.temp }}</span></label>
      </div>
      <label>角色风格
        <select v-model="form.persona">
          <option v-for="(p, k) in personas" :key="k" :value="k">{{ p.label }}</option>
        </select>
      </label>
      <label>我的偏好 / 调教（每个用户自己保存）<textarea v-model="form.profile" rows="3"></textarea></label>
      <div class="ai-actions">
        <button type="button" @click="saveSettings">保存到本机</button>
        <button type="button" @click="clearKey">清除 Key</button>
        <button type="button" @click="clearChat">清空对话</button>
      </div>
      <div class="ai-security">Key 只用于浏览器直连 api.deepseek.com；不要在公共设备/公开页面使用共享 Key。要多人共用一份 Key，需要加后端代理和登录。</div>
    </div>
  </details>
  <div class="ai-chat" ref="chat">
    <template v-if="messages.length">
      <div class="ai-msg" :class="m.role === 'user' ? 'ai-user' : 'ai-bot'" v-for="(m, i) in messages" :key="i">
        <div class="ai-name">{{ m.role === 'user' ? '我' : '旅行规划师' }}</div>
        <div class="ai-text">{{ m.content }}</div>
      </div>
    </template>
    <div v-else class="ai-msg ai-bot">
      <div class="ai-name">旅行规划师</div>
      <div class="ai-text">我是旅行规划师。可以问我：亚庇 3 天怎么吃？带家人怎么轻松玩？想拍照怎么选点？<br>先在下面填 DeepSeek API Key，然后直接聊天。</div>
    </div>
  </div>
  <div class="ai-input-row">
    <textarea v-model="draft" rows="2" placeholder="例如：我 2 个人，不想赶，帮我从页面里挑 5 个吃饭点" @keydown="onKeydown"></textarea>
    <button type="button" :disabled="sending" @click="send">{{ sending ? '…' : '发送' }}</button>
  </div>
  <div class="ai-status">{{ statusText }}</div>
</div>`
  };

  window.KKAI = {
    install: function (app) {
      app.component('ai-planner', AIPlanner);
    }
  };
})();
