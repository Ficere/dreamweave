/* ==========================================================================
   DreamWeave 解梦报告渲染器
   纯前端：解析 DreamWeave JSON schema，渲染报告，并根据梦境内容
   自适应选择语义配色主题（palette）。不上传任何数据，不调用任何 API。
   ========================================================================== */

(function () {
  'use strict';

  // ---------------------------------------------------------------------
  // Theme (light/dark) toggle — independent from content palette
  // ---------------------------------------------------------------------
  const root = document.documentElement;
  const themeToggleBtn = document.querySelector('[data-theme-toggle]');
  let themeMode = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', themeMode);

  function iconMoon() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }
  function iconSun() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
  }
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = themeMode === 'dark' ? iconMoon() : iconSun();
    themeToggleBtn.addEventListener('click', () => {
      themeMode = themeMode === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', themeMode);
      themeToggleBtn.setAttribute('aria-label', '切换到' + (themeMode === 'dark' ? '浅色' : '深色') + '模式');
      themeToggleBtn.innerHTML = themeMode === 'dark' ? iconMoon() : iconSun();
    });
  }

  // ---------------------------------------------------------------------
  // Semantic content palettes — chosen automatically from dream content,
  // not by the user. Each palette is a set of CSS variable overrides
  // layered on top of the dark/light base theme.
  // ---------------------------------------------------------------------
  const PALETTES = {
    void: {
      label: '幽蓝紫境 · 默认',
      dark:  { accent: '#e9c46a', accent2: '#7c9fd8', hi: '#e9c46a', mid: '#8fa6d6' },
      light: { accent: '#a1721f', accent2: '#4a63a8', hi: '#a1721f', mid: '#4a63a8' },
    },
    alert: {
      label: '警觉赭红 · 威胁/冲突主导',
      dark:  { accent: '#e8895a', accent2: '#c9647a', hi: '#e8895a', mid: '#c9647a' },
      light: { accent: '#a1481f', accent2: '#95324a', hi: '#a1481f', mid: '#95324a' },
    },
    tide: {
      label: '潮汐蓝绿 · 情绪调节/关系主导',
      dark:  { accent: '#6fc9c2', accent2: '#7c9fd8', hi: '#6fc9c2', mid: '#7c9fd8' },
      light: { accent: '#1a7d74', accent2: '#4a63a8', hi: '#1a7d74', mid: '#4a63a8' },
    },
    ember: {
      label: '暖橘余烬 · 照护/责任主导',
      dark:  { accent: '#e6a35a', accent2: '#d88a6b', hi: '#e6a35a', mid: '#d88a6b' },
      light: { accent: '#96591a', accent2: '#a1522f', hi: '#96591a', mid: '#a1522f' },
    },
    moss: {
      label: '苔痕绿 · 连续性/日常压力主导',
      dark:  { accent: '#9fc46a', accent2: '#7cae9f', hi: '#9fc46a', mid: '#7cae9f' },
      light: { accent: '#5c7a1f', accent2: '#3f7a68', hi: '#5c7a1f', mid: '#3f7a68' },
    },
  };

  /**
   * Pick a palette key based on dream content signals:
   * core_conflicts text, frameworks_applied names, and dominant emotion valence.
   * This is a lightweight heuristic keyword router — not a model call.
   */
  function pickPalette(data) {
    const haystack = [
      ...(data.core_conflicts || []),
      ...(data.frameworks_applied || []).map(f => (f.name || '') + ' ' + (f.trigger_reason || '') + ' ' + (f.contribution || '')),
      (data.summary && data.summary.core_theme) || '',
      (data.summary && data.summary.one_sentence_interpretation) || '',
    ].join(' ').toLowerCase();

    const scores = { void: 0, alert: 0, tide: 0, ember: 0, moss: 0 };

    const bump = (key, n) => { scores[key] += n; };

    // Threat / conflict / control signals -> alert
    ['威胁', '攻击', '危险', '恐惧', '害怕', '逃跑', '追', '控制 vs', 'threat', 'aggression', 'danger'].forEach(k => {
      if (haystack.includes(k)) bump('alert', 2);
    });
    // Relationship / emotion regulation / social signals -> tide
    ['归属', '关系', '依恋', '团聚', '被落下', '社交', '情绪调节', 'attachment', 'social', 'emotion_regulation', '孤独'].forEach(k => {
      if (haystack.includes(k)) bump('tide', 2);
    });
    // Caretaking / responsibility signals -> ember
    ['照护', '照顾', '责任', '脆弱', '资源不足', '牺牲', '补给', 'care', 'responsibility', 'system_dynamics', '组织'].forEach(k => {
      if (haystack.includes(k)) bump('ember', 2);
    });
    // Continuity / everyday stress signals -> moss
    ['连续性', '日常', '现实映射', '工作', '项目', '截止', 'continuity', 'stress_processing', '节奏'].forEach(k => {
      if (haystack.includes(k)) bump('moss', 2);
    });

    // Emotional arc valence as a light secondary signal
    const arc = data.emotional_arc || [];
    const negativeWords = ['焦虑', '恐惧', '害怕', '愤怒', '羞耻', '悲伤', 'anxious', 'fear', 'afraid', 'angry', 'shame', 'sad'];
    let negCount = 0;
    arc.forEach(e => {
      const emo = (e.emotion || '').toLowerCase();
      if (negativeWords.some(w => emo.includes(w))) negCount++;
    });
    if (negCount >= 2) bump('alert', 1);

    let best = 'void', bestScore = 0;
    Object.keys(scores).forEach(k => {
      if (scores[k] > bestScore) { bestScore = scores[k]; best = k; }
    });
    // Require a minimum signal strength before deviating from the calm default
    return bestScore >= 2 ? best : 'void';
  }

  function applyPalette(key) {
    const p = PALETTES[key] || PALETTES.void;
    const mode = themeMode === 'light' ? 'light' : 'dark';
    const vals = p[mode];
    root.style.setProperty('--color-accent', vals.accent);
    root.style.setProperty('--color-accent-2', vals.accent2);
    root.style.setProperty('--color-high', vals.hi);
    root.style.setProperty('--color-medium', vals.mid);
    // derive a soft highlight tint for the accent
    root.style.setProperty('--color-accent-highlight', hexToAlpha(vals.accent, mode === 'dark' ? 0.16 : 0.14));

    const indicator = document.getElementById('palette-indicator');
    if (indicator) {
      indicator.innerHTML = `<span class="dot"></span> 配色适配：${p.label}`;
    }
  }

  function hexToAlpha(hex, alpha) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // Re-apply palette when user toggles light/dark, so it stays consistent
  const originalToggleHandler = themeToggleBtn;
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      if (currentPaletteKey) applyPalette(currentPaletteKey);
    });
  }
  let currentPaletteKey = null;

  // ---------------------------------------------------------------------
  // Tabs (paste / sample)
  // ---------------------------------------------------------------------
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const key = tab.getAttribute('data-tab');
      document.querySelectorAll('.tab-panel').forEach(p => {
        p.hidden = p.getAttribute('data-panel') !== key;
      });
    });
  });

  // ---------------------------------------------------------------------
  // Sample data (the dream from the original conversation)
  // ---------------------------------------------------------------------
  const SAMPLE = {
    summary: {
      core_theme: "集体节奏、自我照护与责任负担之间的冲突",
      one_sentence_interpretation: "梦者为了找回个人的舒适感或立足方式，独自穿过需要表现出勇气的风险空间，但最终因解决问题而错过自身补给。",
      non_predictive_disclaimer: "这是根据梦境情节提出的心理假设，不代表未来预兆。"
    },
    narrative_structure: {
      starting_state: "与亲近对象共享食物并参与集体旅程",
      goal: "找回丢失的拖鞋并回到队伍",
      obstacles: ["集体停留时间有限", "必须穿过有大量狗的庄园", "路途漫长"],
      coping_actions: ["牺牲吃饭时间返回寻找", "以自信和勇气穿过狗群"],
      discoveries: ["庄园收养了很多残障小女孩"],
      outcome: "完成寻找并重新加入集体",
      unmet_need: "没有吃饭，未能获得恢复和补给"
    },
    emotional_arc: [
      { stage: "带小宝吃甜饵块", emotion: "温暖满足", intensity: 6, source: "inferred", confidence: "medium" },
      { stage: "发现拖鞋丢了", emotion: "着急", intensity: 6, source: "inferred", confidence: "medium" },
      { stage: "穿过狗群庄园", emotion: "警觉但克制的勇气", intensity: 7, source: "explicit", confidence: "high" },
      { stage: "看到残障小女孩", emotion: "心疼/沉重", intensity: 5, source: "inferred", confidence: "low" },
      { stage: "赶回却没吃饭", emotion: "疲惫与落空", intensity: 8, source: "explicit", confidence: "high" }
    ],
    symbols: [
      { element: "拖鞋", dream_function: "失去贴身、轻松的行动工具", personal_association: null, hypotheses: ["舒适感或个人节奏暂时丢失"], confidence: "medium" },
      { element: "狗群", dream_function: "可亲近但有攻击潜力的守卫", personal_association: null, hypotheses: ["组织压力或本能警觉"], confidence: "medium" },
      { element: "残障小女孩", dream_function: "高度脆弱、需要长期照护的群体", personal_association: null, hypotheses: ["被忽略的脆弱部分或承担的弱势项目"], confidence: "low" }
    ],
    core_conflicts: ["自我照护 vs 任务闭环", "个人节奏 vs 集体时间表", "允许脆弱 vs 必须表现强大"],
    frameworks_applied: [
      { name: "continuity_hypothesis", trigger_reason: "default", contribution: "映射到近期高负荷带队/管理节奏" },
      { name: "somatic", trigger_reason: "梦境结局出现饥饿", contribution: "生成生理替代解释" },
      { name: "threat_simulation", trigger_reason: "梦中出现可能攻击的狗群", contribution: "分析应对策略是否对应现实风险应对模式" }
    ],
    hypotheses: [
      {
        title: "解决问题优先于自身补给",
        claim: "梦可能反映梦者习惯利用自己的恢复时间处理遗漏和风险。",
        evidence: ["在吃饭休息时间返回找拖鞋", "最终赶回但没有吃饭", "集体立即再次出发"],
        counter_evidence: ["尚不清楚梦者现实中是否确有类似行为模式"],
        confidence: "high",
        validation_question: "最近是否常在别人休息时继续处理只有你能闭环的问题？"
      },
      {
        title: "强者姿态是安全策略",
        claim: "梦者可能相信面对不确定环境时，只有表现得稳定而勇敢，才能避免被攻击或质疑。",
        evidence: ["梦中明确规定只有自信勇敢才不会被狗咬"],
        counter_evidence: ["狗也可能来自近期真实经历或媒体内容"],
        confidence: "medium",
        validation_question: "现实中是否存在一个环境，让你觉得一旦显露迟疑就会受到压力？"
      }
    ],
    alternative_explanations: ["睡眠期间真实饥饿被整合进梦境", "近期乘车、丢物或接触犬只的记忆重组", "对家庭出行或赶时间的普通预演"],
    traditional_culture_view: { enabled: false, content: null, disclaimer: "民俗/文化视角，非事实判断" },
    clarifying_questions: [
      "最后最难受的是没有吃到饭，还是没有人等你？",
      "面对狗群时主要是害怕，还是有掌控挑战的感觉？",
      "看到残障小女孩时最强烈的情绪是什么？",
      "小宝在现实中是谁，对你意味着什么？"
    ],
    reflection_actions: [
      "观察近期是否经常用休息时间处理风险和遗漏",
      "区分哪些问题必须亲自解决，哪些可以交由他人承担",
      "下一周记录被任务推迟的吃饭、训练恢复和休息需求"
    ],
    safety: { diagnosis_made: false, prediction_made: false, escalation_recommended: false, reason: null }
  };

  // ---------------------------------------------------------------------
  // Icons (inline SVG helpers)
  // ---------------------------------------------------------------------
  const ICONS = {
    theme: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
    arc: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12c3-6 6-9 9-9s6 3 9 9-6 9-9 9-6-3-9-9Z"/></svg>',
    emotion: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17l4-6 4 3 5-8 5 5"/></svg>',
    symbol: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
    conflict: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3L4 7l4 4M16 21l4-4-4-4M4 7h11a5 5 0 0 1 5 5v0M20 17H9a5 5 0 0 1-5-5v0"/></svg>',
    hypothesis: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.5.5 1 1.5 1 2.5h6c0-1 .5-2 1-2.5A6 6 0 0 0 12 3Z"/></svg>',
    alt: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 9h.01M15 9h.01M9 15c1 1 2 1.5 3 1.5s2-.5 3-1.5"/></svg>',
    culture: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 6 6 1-4.5 4.5L18 20l-6-3-6 3 1.5-6.5L3 9l6-1 3-6Z"/></svg>',
    question: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.09 9a3 3 0 1 1 5.83 1c0 2-3 2.5-3 4.5M12 18h.01"/></svg>',
    action: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4M21 12v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11"/></svg>',
    warn: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/></svg>',
    q: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.09 9a3 3 0 1 1 5.83 1c0 2-3 2.5-3 4.5M12 18h.01"/></svg>',
  };

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  }

  function confidenceLabel(c) {
    const map = { high: '高置信度', medium: '中置信度', low: '低置信度' };
    return map[c] || c || '未标注';
  }

  function confidenceBadge(c) {
    const cls = ['high', 'medium', 'low'].includes(c) ? c : 'low';
    return `<span class="confidence ${cls}">${confidenceLabel(c)}</span>`;
  }

  const FRAMEWORK_LABELS = {
    continuity_hypothesis: '连续性假说', somatic: '生理信号', cognitive_script: '认知脚本',
    threat_simulation: '威胁模拟', psychodynamic: '心理动力学', jungian: '荣格取向',
    gestalt: '格式塔', ifs: 'IFS内在家庭系统', attachment: '依恋理论',
    system_dynamics: '组织系统映射', traditional_culture: '传统文化视角', other: '其他框架',
    narrative_structure: '叙事结构', emotional_arc: '情绪曲线',
  };

  // ---------------------------------------------------------------------
  // Section renderers
  // ---------------------------------------------------------------------
  function sectionLabel(icon, text) {
    return `<div class="section-label">${ICONS[icon] || ''}${esc(text)}</div>`;
  }

  function renderSummary(d) {
    const s = d.summary || {};
    if (!s.core_theme && !s.one_sentence_interpretation) return '';
    return `
    <section class="report-section">
      <div class="summary-card">
        <h1 class="summary-theme">${esc(s.core_theme || '核心解读')}</h1>
        <p class="summary-interp">${esc(s.one_sentence_interpretation || '')}</p>
        <span class="summary-disclaimer">${ICONS.q}&nbsp;${esc(s.non_predictive_disclaimer || '这是可验证的解释假设，不是预言。')}</span>
      </div>
    </section>`;
  }

  function renderNarrative(d) {
    const n = d.narrative_structure;
    if (!n) return '';
    const steps = [];
    if (n.starting_state) steps.push(['起点', n.starting_state]);
    if (n.goal) steps.push(['目标', n.goal]);
    if (n.obstacles && n.obstacles.length) steps.push(['阻碍', n.obstacles]);
    if (n.coping_actions && n.coping_actions.length) steps.push(['应对', n.coping_actions]);
    if (n.discoveries && n.discoveries.length) steps.push(['发现', n.discoveries]);
    if (n.outcome) steps.push(['结局', n.outcome]);
    if (n.unmet_need) steps.push(['未满足需求', n.unmet_need]);
    if (!steps.length) return '';

    const html = steps.map(([label, val]) => {
      const content = Array.isArray(val)
        ? `<ul>${val.map(v => `<li>${esc(v)}</li>`).join('')}</ul>`
        : esc(val);
      return `<div class="arc-step">
        <div class="arc-step-label">${esc(label)}</div>
        <div class="arc-step-content">${content}</div>
      </div>`;
    }).join('');

    return `
    <section class="report-section">
      ${sectionLabel('arc', '梦境结构')}
      <div class="arc-timeline">${html}</div>
    </section>`;
  }

  function renderEmotionalArc(d) {
    const arc = d.emotional_arc;
    if (!arc || !arc.length) return '';
    const maxI = Math.max(...arc.map(e => Number(e.intensity) || 0), 1);
    const bars = arc.map(e => {
      const intensity = Number(e.intensity) || 0;
      const heightPct = Math.max(6, (intensity / maxI) * 100);
      const inferredClass = e.source === 'inferred' ? 'inferred' : '';
      return `<div class="emotion-bar-col">
        <div class="emotion-bar-value">${intensity || '–'}</div>
        <div class="emotion-bar ${inferredClass}" style="height:${heightPct}%" title="${esc(e.stage)}: ${esc(e.emotion)} (${confidenceLabel(e.confidence)})"></div>
        <div class="emotion-bar-emotion">${esc(e.emotion || '')}</div>
        <div class="emotion-bar-label">${esc(e.stage || '')}</div>
      </div>`;
    }).join('');

    return `
    <section class="report-section">
      ${sectionLabel('emotion', '情绪曲线')}
      <div class="emotion-chart-wrap">
        <div class="emotion-chart">${bars}</div>
        <div class="emotion-legend">
          <span class="emotion-legend-item"><span class="legend-swatch explicit"></span>用户明确表达</span>
          <span class="emotion-legend-item"><span class="legend-swatch inferred"></span>推断情绪</span>
        </div>
      </div>
    </section>`;
  }

  function renderSymbols(d) {
    const syms = d.symbols;
    if (!syms || !syms.length) return '';
    const cards = syms.map(s => `
      <div class="symbol-card">
        <div class="symbol-name">${esc(s.element)}</div>
        <div>
          <div class="symbol-func">${esc(s.dream_function || '')}</div>
          ${s.personal_association ? `<div class="symbol-assoc">个人联想：${esc(s.personal_association)}</div>` : ''}
          ${s.hypotheses && s.hypotheses.length ? `<div class="symbol-assoc">可能含义：${s.hypotheses.map(esc).join('；')}</div>` : ''}
        </div>
        ${confidenceBadge(s.confidence)}
      </div>`).join('');
    return `
    <section class="report-section">
      ${sectionLabel('symbol', '关键元素')}
      <div class="symbol-table">${cards}</div>
    </section>`;
  }

  function renderConflicts(d) {
    const c = d.core_conflicts;
    if (!c || !c.length) return '';
    return `
    <section class="report-section">
      ${sectionLabel('conflict', '核心冲突')}
      <div class="conflict-list">${c.map(x => `<span class="conflict-chip">${esc(x)}</span>`).join('')}</div>
    </section>`;
  }

  function renderHypotheses(d) {
    const hs = d.hypotheses;
    if (!hs || !hs.length) return '';
    const cards = hs.map(h => `
      <div class="hypothesis-card">
        <div class="hypothesis-head">
          <h3 class="hypothesis-title">${esc(h.title)}</h3>
          ${confidenceBadge(h.confidence)}
        </div>
        <p class="hypothesis-claim">${esc(h.claim)}</p>
        <div class="evidence-row">
          <div class="evidence-block for">
            <h4>梦中依据</h4>
            <ul>${(h.evidence || []).map(e => `<li>${esc(e)}</li>`).join('') || '<li>—</li>'}</ul>
          </div>
          <div class="evidence-block against">
            <h4>反证或限制</h4>
            <ul>${(h.counter_evidence || []).map(e => `<li>${esc(e)}</li>`).join('') || '<li>—</li>'}</ul>
          </div>
        </div>
        ${h.validation_question ? `<div class="validation-q">${ICONS.q}<span>${esc(h.validation_question)}</span></div>` : ''}
      </div>`).join('');
    return `
    <section class="report-section">
      ${sectionLabel('hypothesis', '解释假设')}
      <div class="hypothesis-grid">${cards}</div>
    </section>`;
  }

  function renderAlternatives(d) {
    const alt = d.alternative_explanations;
    if (!alt || !alt.length) return '';
    return `
    <section class="report-section">
      ${sectionLabel('alt', '替代解释')}
      <div class="alt-list">${alt.map(a => `<div class="alt-item">${ICONS.alt}<span>${esc(a)}</span></div>`).join('')}</div>
    </section>`;
  }

  function renderCulture(d) {
    const cv = d.traditional_culture_view;
    if (!cv || !cv.enabled || !cv.content) return '';
    return `
    <section class="report-section">
      ${sectionLabel('culture', '传统 / 文化视角')}
      <div class="culture-panel">
        <span class="culture-tag">${esc(cv.disclaimer || '民俗/文化视角，非事实判断')}</span>
        <div class="culture-content">${esc(cv.content)}</div>
      </div>
    </section>`;
  }

  function renderQuestions(d) {
    const qs = d.clarifying_questions;
    if (!qs || !qs.length) return '';
    const items = qs.map((q, i) => `
      <div class="question-item">
        <span class="question-num">${i + 1}</span>
        <span class="question-text">${esc(q)}</span>
      </div>`).join('');
    return `
    <section class="report-section">
      ${sectionLabel('question', '最关键问题')}
      <div class="question-list">${items}</div>
    </section>`;
  }

  function renderActions(d) {
    const acts = d.reflection_actions;
    if (!acts || !acts.length) return '';
    return `
    <section class="report-section">
      ${sectionLabel('action', '可执行反思')}
      <div class="action-list">${acts.map(a => `<div class="action-item"><span class="action-check"></span><span>${esc(a)}</span></div>`).join('')}</div>
    </section>`;
  }

  function renderSafety(d) {
    const s = d.safety;
    if (!s || !s.escalation_recommended) return '';
    return `
    <section class="report-section">
      <div class="safety-banner">
        ${ICONS.warn}
        <p><strong>建议寻求专业支持。</strong> ${esc(s.reason || '本次梦境内容触发了安全升级规则，建议与具备相关经验的心理咨询师讨论，而非仅依赖本报告的象征分析。')}</p>
      </div>
    </section>`;
  }

  function renderFrameworks(d) {
    const fw = d.frameworks_applied;
    if (!fw || !fw.length) return '';
    const tags = fw.map(f => `<span class="framework-tag">${esc(FRAMEWORK_LABELS[f.name] || f.name)}</span>`).join('');
    return `
    <section class="report-section" style="margin-bottom: 0;">
      <div class="frameworks-note">本次分析使用的框架：${tags}</div>
    </section>`;
  }

  // ---------------------------------------------------------------------
  // Main render pipeline
  // ---------------------------------------------------------------------
  function renderReport(data) {
    currentPaletteKey = pickPalette(data);
    applyPalette(currentPaletteKey);

    const html = [
      renderSafety(data),
      renderSummary(data),
      renderNarrative(data),
      renderEmotionalArc(data),
      renderSymbols(data),
      renderConflicts(data),
      renderHypotheses(data),
      renderAlternatives(data),
      renderCulture(data),
      renderQuestions(data),
      renderActions(data),
      renderFrameworks(data),
    ].join('');

    document.getElementById('report-root').innerHTML = html || `
      <div class="parse-error-card">
        <p>没有识别到可渲染的字段。请确认 JSON 符合 DreamWeave 输出格式（summary / narrative_structure / emotional_arc / hypotheses 等）。</p>
      </div>`;

    showView('report');
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function showView(name) {
    document.getElementById('input-view').hidden = name !== 'input';
    document.getElementById('report-view').hidden = name !== 'report';
  }

  // ---------------------------------------------------------------------
  // Wiring
  // ---------------------------------------------------------------------
  const jsonInput = document.getElementById('json-input');
  const errorEl = document.getElementById('input-error');

  function tryRender(rawText) {
    errorEl.textContent = '';
    let data;
    try {
      data = JSON.parse(rawText);
    } catch (e) {
      errorEl.textContent = 'JSON 解析失败，请检查格式是否完整（' + e.message + '）';
      return;
    }
    if (typeof data !== 'object' || data === null) {
      errorEl.textContent = '输入内容不是一个有效的 JSON 对象。';
      return;
    }
    renderReport(data);
  }

  document.getElementById('render-btn').addEventListener('click', () => {
    const val = jsonInput.value.trim();
    if (!val) {
      errorEl.textContent = '请先粘贴 DreamWeave 输出的 JSON，或点击"加载示例"。';
      return;
    }
    tryRender(val);
  });

  document.getElementById('clear-btn').addEventListener('click', () => {
    jsonInput.value = '';
    errorEl.textContent = '';
    jsonInput.focus();
  });

  document.getElementById('load-sample-btn').addEventListener('click', () => {
    renderReport(SAMPLE);
  });

  document.getElementById('back-btn').addEventListener('click', () => {
    showView('input');
  });

  // Allow Cmd/Ctrl+Enter inside textarea to submit
  jsonInput.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      document.getElementById('render-btn').click();
    }
  });

})();
