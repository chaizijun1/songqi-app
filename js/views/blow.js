import { store } from '../store.js';
import { AirflowMeter, successChime, playModel } from '../audio.js';
import { icon } from '../icons.js';
import { starsMarkup, scoreToneClass } from '../ui.js';
import { BLOW_LEVELS } from '../data.js';

export function mountBlow(view, ctx) {
  document.body.classList.add('focus-mode');
  let meter = null;
  let raf = 0;
  let timers = [];
  let active = false;
  let level = 0;
  let peak = 0;
  let goodMs = 0;
  let avg = 0;
  let samples = 0;
  let startedAt = 0;
  let challengeEnd = 0;
  let lastFrameAt = 0;

  const state = { phase: 'idle', score: null, stars: 0 };

  view.innerHTML = '<section class="blow-page">' +
    '<div class="page-topbar"><a class="back-link" href="#/practice">' + icon('back', 18) + '练习场</a><span class="soft-chip">' + icon('lock', 13) + ' 不录人声，只听气流</span></div>' +
    '<div class="blow-layout">' +
    '<div class="blow-stage card">' +
    '<div class="blow-stage-head"><div><span class="kicker">吹气热身</span><h1>让纸条飞起来</h1></div><div class="round-chip">' + icon('clock', 14) + '2 秒挑战</div></div>' +
    '<div class="blow-rig" data-blow-rig style="--air:0">' +
    '<div class="rig-string"></div><div class="rig-paper" data-blow-paper><span></span><span></span><span></span></div>' +
    '<div class="rig-wind">' + [1,2,3,4,5].map((n) => '<i style="--n:' + n + '"></i>').join('') + '</div>' +
    '<div class="rig-base"><div class="rig-face">' + icon('wind', 34) + '</div></div>' +
    '</div>' +
    '<div class="blow-readout">' +
    '<div class="airflow-number"><span data-blow-value>0</span><small>气流</small></div>' +
    '<div class="airflow-gauge big"><span data-blow-gauge style="width:0%"></span><i class="target-mark" style="left:35%"></i></div>' +
    '<div class="blow-meta"><span data-blow-status>准备好就开始</span><span data-blow-hold>0.0 / 2.0 秒</span></div>' +
    '</div>' +
    '<div class="blow-actions"><button class="btn btn-primary btn-large" data-blow-start>' + icon('wind', 21) + '开始吹气</button><button class="btn btn-ghost" data-blow-stop hidden>' + icon('stop', 18) + '停止</button></div>' +
    '<div class="blow-result" data-blow-result hidden></div>' +
    '<p class="blow-note">' + icon('info', 15) + ' 嘴唇放松，像吹蜡烛一样，把气稳稳送出来。不用大喊。</p>' +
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
    rig: view.querySelector('[data-blow-rig]'),
    paper: view.querySelector('[data-blow-paper]'),
    result: view.querySelector('[data-blow-result]'),
  };

  els.start.addEventListener('click', start);
  els.stop.addEventListener('click', stopChallenge);

  async function start() {
    if (active) return;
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
        challengeEnd = startedAt + 2000;
        loop();
      }
    };
    timers.push(setTimeout(tick, 650));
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
    const pct = Math.min(1, elapsed / 2000);
    els.value.textContent = Math.round(level * 100);
    els.gauge.style.width = Math.round(level * 100) + '%';
    els.hold.textContent = Math.min(2, goodMs / 1000).toFixed(1) + ' / 2.0 秒';
    els.rig.style.setProperty('--air', level.toFixed(3));
    els.paper.style.transform = 'rotate(' + (-14 + level * 42) + 'deg)';
    if (Math.random() < 0.3 && level > 0.18) els.paper.classList.add('is-flutter');
    else els.paper.classList.remove('is-flutter');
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
    const score = Math.round(0.72 * sustain + 0.28 * strength);
    const stars = score >= 82 ? 3 : score >= 60 ? 2 : 1;
    state.score = score;
    state.stars = stars;
    state.phase = 'done';
    active = false;
    els.stop.hidden = true;
    els.start.hidden = false;
    els.start.disabled = false;
    els.start.innerHTML = icon('rotate', 20) + '再吹一次';
    els.status.textContent = score >= 82 ? '好稳的一口气！' : score >= 60 ? '气流出来了，再稳一点' : '有风了，慢慢来';
    els.gauge.style.width = Math.round(avgLevel * 100) + '%';
    els.result.hidden = false;
    els.result.innerHTML = '<div class="result-top"><span class="result-stars">' + starsMarkup(stars) + '</span><span class="result-score ' + scoreToneClass(score) + '">' + score + '<small>分</small></span></div>' +
      '<p>' + (score >= 82 ? '纸条飞得很稳。把这股气带到 p、t、k 里试试。' : score >= 60 ? '已经能吹动了！下一次让气流更集中、更久一点。' : '别着急，先把嘴唇放松，像吹热汤一样轻轻吹。') + '</p>' +
      '<div class="result-actions"><a class="btn btn-small btn-primary" href="#/practice/pair?focus=p">去练 p 组</a><a class="btn btn-small btn-ghost" href="#/practice/pair?focus=t">练 t 组</a></div>';
    store.recordPractice({ type: 'blow', score, stars });
    if (score >= 60) successChime();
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
    els.status.textContent = '停下来了。准备好了再试。';
    els.rig.style.setProperty('--air', '0');
    els.paper.style.transform = 'rotate(-14deg)';
  }

  function resetNumbers() {
    level = 0;
    peak = 0;
    goodMs = 0;
    avg = 0;
    samples = 0;
    lastFrameAt = 0;
    timers.forEach((timer) => clearTimeout(timer));
    timers = [];
    cancelAnimationFrame(raf);
    els.value.textContent = '0';
    els.gauge.style.width = '0%';
    els.hold.textContent = '0.0 / 2.0 秒';
    els.rig.style.setProperty('--air', '0');
    els.paper.style.transform = 'rotate(-14deg)';
    els.stop.hidden = true;
    els.start.hidden = false;
    els.start.disabled = false;
    els.start.innerHTML = icon('wind', 21) + '开始吹气';
  }

  function setResultError(error) {
    els.result.hidden = false;
    els.result.innerHTML = '<p class="error-text">' + (error.message || '麦克风没有准备好。') + '</p><p class="tiny">检查浏览器地址栏的麦克风权限，或换一个浏览器试试。</p>';
  }

  return () => {
    active = false;
    cancelAnimationFrame(raf);
    timers.forEach((timer) => clearTimeout(timer));
    meter?.stop();
    meter = null;
    document.body.classList.remove('focus-mode');
  };
}
