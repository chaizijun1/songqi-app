import { store } from '../store.js';
import { AirflowMeter, successChime, playModel } from '../audio.js';
import { icon } from '../icons.js';
import { starsMarkup, scoreToneClass } from '../ui.js';
import { BLOW_LEVELS } from '../data.js';

const MODES = {
  paper: { title: '让纸条飞起来', status: '吹一下纸条，让它飘起来。' },
  ball: { title: '让小球浮起来', status: '对着漏斗吹，让小球稳稳浮起来。' },
  candle: { title: '吹灭小蜡烛', status: '气够大，蜡烛才会灭；小气只会让它摇。' },
};

export function mountBlow(view, ctx) {
  document.body.classList.add('focus-mode');
  let meter = null;
  let raf = 0;
  let timers = [];
  let active = false;
  let cooldownUntil = 0;
  let cooldownTimer = 0;
  const COOLDOWN_MS = 15000;
  let mode = 'paper';
  let level = 0;
  let peak = 0;
  let goodMs = 0;
  let avg = 0;
  let samples = 0;
  let startedAt = 0;
  let lastFrameAt = 0;
  let candleOut = false;
  let candleHotSince = 0;
  let modeSuccess = false;

  const state = { phase: 'idle', score: null, stars: 0 };

  view.innerHTML = '<section class="blow-page">' +
    '<div class="page-topbar"><a class="back-link" href="#/practice">' + icon('back', 18) + '练习场</a><span class="soft-chip">' + icon('lock', 13) + ' 不录人声，只听气流</span></div>' +
    '<div class="blow-layout">' +
    '<div class="blow-stage card">' +
    '<div class="blow-stage-head"><div><span class="kicker">吹气热身</span><h1 data-blow-title>' + MODES.paper.title + '</h1></div><div class="round-chip">' + icon('clock', 14) + '2 秒挑战</div></div>' +
    '<div class="blow-modes" role="tablist" aria-label="选择吹气玩具"><button class="blow-mode is-active" data-blow-mode="paper" role="tab" aria-selected="true">📄 纸条</button><button class="blow-mode" data-blow-mode="ball" role="tab" aria-selected="false">🏓 小球</button><button class="blow-mode" data-blow-mode="candle" role="tab" aria-selected="false">🕯️ 蜡烛</button></div>' +
    '<div class="blow-rig blow-rig-paper is-active" data-blow-rig="paper" style="--air:0">' +
    '<div class="tissue-bar"></div><i class="tissue-string left"></i><i class="tissue-string right"></i>' +
    '<div class="tissue-sheet" data-blow-paper><i class="tissue-crease c1"></i><i class="tissue-crease c2"></i><i class="tissue-crease c3"></i><b class="tissue-curl"></b></div>' +
    '<div class="rig-wind">' + [1,2,3,4,5].map((n) => '<i style="--n:' + n + '"></i>').join('') + '</div>' +
    '</div>' +
    '<div class="blow-rig blow-rig-ball" data-blow-rig="ball" hidden>' +
    '<div class="ball-plate"></div><div class="ball-tube"><i></i><i></i></div><svg class="ball-funnel" viewBox="0 0 124 64" aria-hidden="true"><defs><linearGradient id="funnelBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7fffc"/><stop offset=".45" stop-color="#ccebe1"/><stop offset="1" stop-color="#8fc4b6"/></linearGradient></defs><path d="M6 9 C10 21 28 43 45 58 L79 58 C96 43 114 21 118 9 Z" fill="url(#funnelBody)" stroke="#78aa9d" stroke-width="1.2"/><ellipse cx="62" cy="9" rx="56" ry="7" fill="#f5fffb" stroke="#79aa9d" stroke-width="1.2"/><ellipse cx="62" cy="9" rx="45" ry="4.2" fill="#b7dcd1" opacity=".65"/><path d="M18 17 C28 31 39 45 48 55" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linecap="round"/><path d="M62 58 L62 64" stroke="#8fc4b6" stroke-width="2"/></svg><div class="ball-shadow" data-blow-ball-shadow></div><div class="ball" data-blow-ball><i></i></div>' +
    '</div>' +
    '<div class="blow-rig blow-rig-candle" data-blow-rig="candle" hidden>' +
    '<div class="candle-table"></div><div class="candle" data-blow-candle><div class="candle-flame" data-blow-flame><i data-blow-flame-shape></i></div><div class="candle-wick"></div><div class="candle-body"><span></span><b class="wax-drip"></b><b class="wax-drip second"></b></div></div><div class="candle-smoke" data-blow-smoke hidden><i></i><i></i><i></i></div>' +
    '</div>' +
    '<div class="blow-readout">' +
    '<div class="airflow-number"><span data-blow-value>0</span><small>气流</small></div>' +
    '<div class="airflow-gauge big"><span data-blow-gauge style="width:0%"></span><i class="target-mark" style="left:35%"></i></div>' +
    '<div class="blow-meta"><span data-blow-status>准备好就开始</span><span data-blow-hold>0.0 / 2.0 秒</span></div>' +
    '</div>' +
    '<div class="blow-actions"><button class="btn btn-primary btn-large" data-blow-start>' + icon('wind', 21) + '开始吹气</button><button class="btn btn-ghost" data-blow-stop hidden>' + icon('stop', 18) + '停止</button></div>' +
    '<div class="blow-result" data-blow-result hidden></div>' +
    '<p class="blow-note">' + icon('info', 15) + ' 嘴唇放松，像吹蜡烛一样，把气稳稳送出来。不用大喊。每轮至少休息 15 秒；头晕、恶心或手麻请立即停止。当前有效线：' + (Number(store.state.settings?.effectiveScoreThreshold) || 85) + ' 分。</p>' +
    '</div>' +
    '<aside class="blow-side">' +
    '<div class="tip-card"><span class="tip-icon">' + icon('hand', 22) + '</span><h3>手背小测试</h3><p>把手背放在嘴前，轻轻吹一下。应该能感到一股凉凉的风。没有风，就再用力一点，但不要喊。</p></div>' +
    '<div class="tip-card"><span class="tip-icon">' + icon('lightbulb', 22) + '</span><h3>为什么先练吹气</h3><p>送气音不是“声音大”，而是“气先出来”。先学会稳定送气，再把它放进 p、t、k、c、ch、q。</p></div>' +
    '<div class="level-chip-row">' + BLOW_LEVELS.map((item, index) => '<span class="level-chip ' + (index === 0 ? 'active' : '') + '">' + item.icon + ' ' + item.title + '</span>').join('') + '</div>' +
    '<a class="text-link" href="#/practice/pair">练完去对比 ' + icon('arrow', 17) + '</a>' +
    '</aside>' +
    '</div>' +
    '</section>';

  const els = {
    start: view.querySelector('[data-blow-start]'),
    stop: view.querySelector('[data-blow-stop]'),
    value: view.querySelector('[data-blow-value]'),
    gauge: view.querySelector('[data-blow-gauge]'),
    status: view.querySelector('[data-blow-status]'),
    hold: view.querySelector('[data-blow-hold]'),
    title: view.querySelector('[data-blow-title]'),
    paper: view.querySelector('[data-blow-paper]'),
    ball: view.querySelector('[data-blow-ball]'),
    flame: view.querySelector('[data-blow-flame]'),
    flameShape: view.querySelector('[data-blow-flame-shape]'),
    candle: view.querySelector('[data-blow-candle]'),
    ballShadow: view.querySelector('[data-blow-ball-shadow]'),
    smoke: view.querySelector('[data-blow-smoke]'),
    result: view.querySelector('[data-blow-result]'),
    rigs: Array.from(view.querySelectorAll('[data-blow-rig]')),
    modes: Array.from(view.querySelectorAll('[data-blow-mode]')),
  };

  els.start.addEventListener('click', start);
  els.stop.addEventListener('click', stopChallenge);
  els.modes.forEach((button) => button.addEventListener('click', () => setMode(button.dataset.blowMode)));

  function setMode(next) {
    if (!MODES[next] || next === mode) return;
    stopChallenge();
    mode = next;
    candleOut = false;
    candleHotSince = 0;
    modeSuccess = false;
    els.title.textContent = MODES[mode].title;
    els.status.textContent = MODES[mode].status;
    els.modes.forEach((button) => {
      const on = button.dataset.blowMode === mode;
      button.classList.toggle('is-active', on);
      button.setAttribute('aria-selected', String(on));
    });
    els.rigs.forEach((rig) => {
      const on = rig.dataset.blowRig === mode;
      rig.hidden = !on;
      rig.classList.toggle('is-active', on);
    });
    resetNumbers();
    els.start.innerHTML = icon('wind', 21) + '开始吹气';
  }

  async function start() {
    if (active || Date.now() < cooldownUntil) return;
    active = true;
    resetNumbers();
    els.start.disabled = true;
    els.result.hidden = true;
    els.status.textContent = '先安静一下，听一听房间的声音…';
    els.hold.textContent = '校准中';
    try {
      meter = new AirflowMeter();
      await meter.start();
      els.status.textContent = '好，准备…';
      els.start.hidden = true;
      els.stop.hidden = false;
      countdown();
    } catch (error) {
      active = false;
      els.start.disabled = false;
      els.status.textContent = error.message || '没有拿到麦克风';
      els.stop.hidden = true;
      els.start.hidden = false;
      setResultError(error);
    }
  }

  function countdown() {
    let count = 3;
    els.status.textContent = '3';
    const tick = () => {
      if (!active) return;
      if (count > 1) {
        count--;
        els.status.textContent = String(count);
        timers.push(setTimeout(tick, 650));
      } else {
        els.status.textContent = '吹——';
        startedAt = performance.now();
        loop();
      }
    };
    timers.push(setTimeout(tick, 650));
  }

  function updateScene(now) {
    if (mode === 'paper') {
      const angle = -4 + Math.pow(level, 0.7) * 68;
      const skew = angle * 0.55;
      els.paper.style.transform = 'skewX(' + skew.toFixed(1) + 'deg) scaleY(' + (1 - level * 0.08).toFixed(2) + ')';
      els.paper.classList.toggle('is-flutter', level > 0.16);
      return;
    }
    if (mode === 'ball') {
      const lift = Math.pow(level, 0.78) * 50;
      const jitter = level > 0.2 ? Math.sin(now / 70) * level * 1.8 : 0;
      const drift = level > 0.2 ? Math.sin(now / 125) * level * 2.8 : 0;
      els.ball.style.transform = 'translate(' + drift.toFixed(1) + 'px, ' + (-lift + jitter).toFixed(1) + 'px) rotate(' + (drift * 0.35).toFixed(1) + 'deg)';
      if (els.ballShadow) {
        els.ballShadow.style.opacity = String(Math.max(0.08, 0.28 - level * 0.16));
        els.ballShadow.style.transform = 'translateX(' + (drift * 0.6).toFixed(1) + 'px) scale(' + (1 - level * 0.22).toFixed(2) + ')';
      }
      return;
    }
    if (mode === 'candle') {
      if (candleOut) return;
      const stretch = 1 + level * 0.12;
      els.flameShape.style.transform = 'skewX(' + (level * 14).toFixed(1) + 'deg) scaleX(' + stretch.toFixed(2) + ') scaleY(' + (1 - level * 0.05).toFixed(2) + ')';
      if (level >= 0.55) {
        if (!candleHotSince) candleHotSince = now;
        if (now - candleHotSince > 450) extinguishCandle();
      } else {
        candleHotSince = 0;
      }
    }
  }

  function extinguishCandle() {
    candleOut = true;
    candleHotSince = 0;
    modeSuccess = true;
    els.candle.classList.add('is-out');
    els.smoke.hidden = false;
    els.status.textContent = '蜡烛灭啦！这口气够稳。';
    successChime();
  }

  function loop() {
    if (!active || !meter) return;
    const now = performance.now();
    const delta = lastFrameAt ? Math.min(100, Math.max(0, now - lastFrameAt)) : 16;
    lastFrameAt = now;
    const sample = meter.sample();
    level = sample.level;
    peak = Math.max(peak, level);
    samples++;
    avg += level;
    if (level > 0.35) goodMs += delta;
    const elapsed = now - startedAt;
    els.value.textContent = Math.round(level * 100);
    els.gauge.style.width = Math.round(level * 100) + '%';
    els.hold.textContent = Math.min(2, goodMs / 1000).toFixed(1) + ' / 2.0 秒';
    updateScene(now);
    if (elapsed < 2000) {
      raf = requestAnimationFrame(loop);
    } else {
      finishChallenge();
    }
  }

  function finishChallenge() {
    cancelAnimationFrame(raf);
    const avgLevel = samples ? avg / samples : 0;
    const sustain = Math.min(100, (goodMs / 2000) * 100);
    const strength = Math.min(100, avgLevel * 145);
    let score = Math.round(0.72 * sustain + 0.28 * strength);
    if (mode === 'candle' && candleOut) score = Math.max(score, 78);
    const threshold = Number(store.state.settings?.effectiveScoreThreshold) || 85;
    const success = score >= threshold;
    modeSuccess = success;
    const stars = score >= 82 ? 3 : score >= 60 ? 2 : 1;
    state.score = score;
    state.stars = stars;
    state.phase = 'done';
    active = false;
    els.stop.hidden = true;
    els.start.hidden = false;
    els.start.disabled = false;
    els.start.innerHTML = icon('rotate', 20) + '再吹一次';
    els.status.textContent = success ? '这股气很稳！' : mode === 'candle' && candleOut ? '蜡烛灭了，但分数还没到有效线。' : '有风了，再稳一点';
    els.result.hidden = false;
    const bonus = store.awardBlowBonus({ mode, success, score });
    const modeText = mode === 'candle'
      ? (candleOut ? (success ? '蜡烛被吹灭了。' : '蜡烛被吹灭了，但这次分数还没到有效线，不计分。') : '这次气还不够，火苗只是摇了摇。')
      : mode === 'ball'
        ? (success ? '小球被气流托起来了。' : '小球只抬起一点，再集中一点吹。')
        : (success ? '纸条被吹得飘起来。' : '纸条只动了一点，再送稳一点。');
    els.result.innerHTML = '<div class="result-top"><span class="result-stars">' + starsMarkup(stars) + '</span><span class="result-score ' + scoreToneClass(score) + '">' + score + '<small>分</small></span></div>' +
      '<p>' + modeText + (bonus ? (bonus === 5 ? ' 今天第一次达标，+5 积分。' : ' 本次达标，+1 积分。') : '') + '</p>' +
      '<div class="result-actions"><a class="btn btn-small btn-primary" href="#/practice/pair?focus=p">去练 p 组</a><a class="btn btn-small btn-ghost" href="#/practice/pair?focus=t">练 t 组</a><button class="btn btn-small btn-ghost" data-blow-again>再吹一次</button></div>';
    els.result.querySelector('[data-blow-again]')?.addEventListener('click', () => { els.start.click(); });
    store.recordPractice({ type: 'blow', score, stars });
    if (success || score >= 60) successChime();
    beginCooldown();
    meter?.stop();
    meter = null;
    active = false;
  }

  function stopChallenge() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(raf);
    timers.forEach((timer) => clearTimeout(timer));
    timers = [];
    meter?.stop();
    meter = null;
    els.stop.hidden = true;
    els.start.hidden = false;
    els.start.disabled = false;
    els.status.textContent = '停下来了。先休息一下再试。';
    resetScene();
    beginCooldown();
  }

  function resetScene() {
    level = 0;
    els.paper.style.transform = 'rotate(-4deg)'
    els.paper.classList.remove('is-flutter');
    els.ball.style.transform = 'translate(0, 0) rotate(0deg)';
    if (els.ballShadow) { els.ballShadow.style.opacity = '0.28'; els.ballShadow.style.transform = 'translateX(0) scale(1)'; }
    if (els.flame) {
      els.candle.classList.remove('is-out');
      if (els.flameShape) els.flameShape.style.transform = '';
    }
    if (els.smoke) els.smoke.hidden = true;
  }

  function resetNumbers() {
    level = 0;
    peak = 0;
    goodMs = 0;
    avg = 0;
    samples = 0;
    lastFrameAt = 0;
    candleOut = false;
    candleHotSince = 0;
    modeSuccess = false;
    timers.forEach((timer) => clearTimeout(timer));
    timers = [];
    cancelAnimationFrame(raf);
    els.value.textContent = '0';
    els.gauge.style.width = '0%';
    els.hold.textContent = '0.0 / 2.0 秒';
    resetScene();
    els.stop.hidden = true;
    els.start.hidden = false;
    els.start.disabled = false;
    els.start.innerHTML = icon('wind', 21) + '开始吹气';
    syncCooldown();
  }

  function syncCooldown() {
    const left = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
    if (left > 0) {
      els.start.hidden = false;
      els.start.disabled = true;
      els.start.innerHTML = icon('clock', 20) + '休息 ' + left + ' 秒';
    } else {
      els.start.disabled = false;
      els.start.innerHTML = icon('wind', 21) + '开始吹气';
    }
  }

  function beginCooldown() {
    cooldownUntil = Date.now() + COOLDOWN_MS;
    clearInterval(cooldownTimer);
    const tick = () => {
      const left = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      syncCooldown();
      if (left <= 0) {
        clearInterval(cooldownTimer);
        cooldownTimer = 0;
        if (!active) els.status.textContent = '休息好了，可以再吹一次。';
      }
    };
    tick();
    cooldownTimer = setInterval(tick, 250);
  }

  function setResultError(error) {
    els.result.hidden = false;
    els.result.innerHTML = '<p class="error-text">' + (error.message || '麦克风没有准备好。') + '</p><p class="tiny">检查浏览器地址栏的麦克风权限，或换一个浏览器试试。</p>';
  }

  return () => {
    active = false;
    cancelAnimationFrame(raf);
    timers.forEach((timer) => clearTimeout(timer));
    clearInterval(cooldownTimer);
    meter?.stop();
    meter = null;
    document.body.classList.remove('focus-mode');
  };
}
