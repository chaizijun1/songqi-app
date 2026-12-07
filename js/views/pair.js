import { PRACTICE_PAIRS, SOUNDS, targetFor } from '../data.js';
import { IS_PAID } from '../edition.js';
import { store } from '../store.js';
import { icon } from '../icons.js';
import { micMarkup, MicRecorder } from '../recorder-view.js';
import { playModel, stopPlayback, successChime } from '../audio.js';
import { scoreMeasurement, contrastScore, pairScore, pairVerdict, itemFeedback } from '../scoring.js';
import { pinyinMarkup, drawWaveform, formatMs, starsMarkup, scoreToneClass, floatingNext } from '../ui.js';

const INITIALS = ['p', 't', 'k', 'c', 'ch', 'q'];
const DIFFICULTIES = ['easy', 'standard', 'challenge'];
const DIFFICULTY_LABELS = { easy: '简单', standard: '标准', challenge: '挑战' };

export function mountPair(view, ctx) {
  document.body.classList.add('focus-mode');
  const requested = ctx.query.get('focus');
  const recalibrate = ctx.query.get('recalibrate') === '1';
  const initialFocus = INITIALS.includes(requested) ? requested : 'all';
  const requestedDifficulty = ctx.query.get('difficulty');
  const selectedDifficulty = DIFFICULTIES.includes(requestedDifficulty) ? requestedDifficulty : 'standard';
  const initialCount = ctx.query.get('count');
  let focus = initialFocus;
  let selectedCount = initialCount ? clampCount(initialCount, poolFor(focus).length) : poolFor(focus).length;
  let sessionPairs = [];
  let pairIndex = 0;
  let controlResult = null;
  let aspResult = null;
  let controlMic = null;
  let aspMic = null;
  let recorded = false;
  let sessionResults = [];
  const recalibrated = new Set();
  let floatingCleanup = null;
  let challenge = false;
  let challengeScores = [];

  function clampCount(value, max) {
    if (value === null || value === undefined || value === '') return Math.min(1, max);
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return Math.min(1, max);
    return Math.max(1, Math.min(Math.round(parsed), max));
  }

  function poolFor(initial) {
    return PRACTICE_PAIRS.filter((pair) => (initial === 'all' || pair.aspirated === initial || pair.control === initial) && pair.difficulty === selectedDifficulty);
  }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function syncSetupCount() {
    const progress = view.querySelector('[data-pair-progress]');
    const total = poolFor(focus).length;
    if (progress) progress.innerHTML = '<strong>' + selectedCount + '</strong><span>对 · 题库 ' + total + '</span>';
  }

  function setup() {
    challenge = false;
    challengeScores = [];
    cleanupMics();
    stopPlayback();
    const pool = poolFor(focus);
    selectedCount = clampCount(selectedCount, pool.length);
    view.innerHTML = '<section class="practice-setup">' +
      '<div class="page-topbar"><a class="back-link" href="#/practice">' + icon('back', 18) + '练习场</a><span class="soft-chip">' + icon('wave', 14) + ' 对比实验室</span></div>' +
      '<header class="page-head compact-head"><div><span class="kicker">最小对立对 · 题库</span><h1>这次想对比几组？</h1><p class="lede">每组读一次不送气、一次送气。题目从题库随机抽取，可以只练一组，也可以连续对比多组。</p></div><div class="word-progress" data-pair-progress><strong>' + selectedCount + '</strong><span>对 · 题库 ' + pool.length + '</span></div></header>' +
      '<div class="chip-row focus-chips">' + ['all', ...INITIALS].map((initial) => '<a class="filter-chip ' + (initial === focus ? 'is-active' : '') + '" href="#/practice/pair?focus=' + initial + '&difficulty=' + selectedDifficulty + '&count=' + selectedCount + '">' + (initial === 'all' ? '全部' : initial) + '</a>').join('') + '</div>' +
      '<div class="chip-row difficulty-chips">' + DIFFICULTIES.map((level) => '<a class="filter-chip ' + (level === selectedDifficulty ? 'is-active' : '') + '" href="#/practice/pair?focus=' + focus + '&difficulty=' + level + '&count=' + selectedCount + '">' + DIFFICULTY_LABELS[level] + '</a>').join('') + '</div>' +
      '<div class="card setup-card">' +
      '<div class="setup-block"><div class="setup-label"><span class="kicker">对比组数</span><span class="soft-chip">每组两个字</span></div><div class="count-choices">' + [1, 3, 6, 10, 20].map((n) => '<button class="count-chip ' + (selectedCount === n ? 'is-active' : '') + '" data-pair-count="' + n + '">' + n + ' 组</button>').join('') +
      '<label class="count-custom"><span>自定义</span><input type="number" min="1" max="' + pool.length + '" value="' + selectedCount + '" data-pair-custom inputmode="numeric"> <span>组</span></label></div></div>' +
      '<div class="setup-note"><span class="setup-icon">' + icon('wave', 20) + '</span><div><strong>先听，再读；每组只差一口气</strong><small>系统会比较“放开到出声”的长度和气流强度。题库里有 ' + pool.length + ' 对，随机抽取不重复。</small></div></div>' +
      '<div class="setup-actions"><button class="btn btn-primary btn-large" data-start-pairs>' + icon('mic', 20) + '开始对比 ' + selectedCount + ' 组</button><a class="btn btn-ghost" href="#/practice">先回去</a></div>' +
      '</div>' +
(IS_PAID ? '' : '<div class="edition-note">体验版：每个音 10 个词、每个难度 1 对，无限闯关关闭；专业版包含完整题库和无限闯关。</div>') +
      (IS_PAID ? '<div class="challenge-card"><span class="challenge-flame">' + icon('flame', 24) + '</span><div><span class="kicker">无限闯关</span><h3>混合 200 组，连续挑战</h3><p>不分组、不选题量；每完成 20 组，块均分达到 75 分得积分。100 组、200 组和通关还有额外奖励。</p></div><button class="btn btn-primary" data-challenge-pairs>开始闯关</button></div>' : '') +
      '</section>';

    view.querySelectorAll('[data-pair-count]').forEach((button) => {
      button.addEventListener('click', () => {
        selectedCount = clampCount(button.dataset.pairCount, pool.length);
        updateCount();
      });
    });
    const custom = view.querySelector('[data-pair-custom]');
    custom?.addEventListener('input', () => {
      selectedCount = clampCount(custom.value, pool.length);
      updateCount();
    });
    custom?.addEventListener('change', () => {
      selectedCount = clampCount(custom.value, pool.length);
      custom.value = String(selectedCount);
      updateCount();
    });
    view.querySelector('[data-start-pairs]').addEventListener('click', () => startSession());
    view.querySelector('[data-challenge-pairs]')?.addEventListener('click', startChallenge);
  }

  function updateCount() {
    selectedCount = clampCount(selectedCount, poolFor(focus).length);
    const custom = view.querySelector('[data-pair-custom]');
    if (custom) custom.value = String(selectedCount);
    view.querySelectorAll('[data-pair-count]').forEach((button) => button.classList.toggle('is-active', Number(button.dataset.pairCount) === selectedCount));
    const start = view.querySelector('[data-start-pairs]');
    if (start) start.innerHTML = icon('mic', 20) + '开始对比 ' + selectedCount + ' 组';
    syncSetupCount();
  }

  function startChallenge() {
    challenge = true;
    challengeScores = [];
    const pool = shuffle(PRACTICE_PAIRS);
    sessionPairs = Array.from({ length: 200 }, (_, index) => pool[index % pool.length]);
    selectedCount = 200;
    pairIndex = 0;
    sessionResults = [];
    renderPair();
  }

  function startSession(forcedPairs = null) {
    if (!forcedPairs) { challenge = false; challengeScores = []; }
    const pool = poolFor(focus);
    sessionPairs = forcedPairs || shuffle(pool).slice(0, clampCount(selectedCount, pool.length));
    pairIndex = 0;
    sessionResults = [];
    renderPair();
  }

  function currentPair() {
    return sessionPairs[pairIndex];
  }

  function renderPair() {
    floatingCleanup?.();
    floatingCleanup = null;
    cleanupMics();
    stopPlayback();
    if (pairIndex >= sessionPairs.length) return renderSummary();
    const pair = currentPair();
    const controlItem = pair.items[pair.control];
    const aspItem = pair.items[pair.aspirated];
    const controlTarget = targetFor(pair.control, controlItem.tone);
    const aspTarget = targetFor(pair.aspirated, aspItem.tone);
    const controlSound = SOUNDS[pair.control];
    const aspSound = SOUNDS[pair.aspirated];
    controlResult = null;
    aspResult = null;
    recorded = false;
    const total = sessionPairs.length;
    view.innerHTML = '<section class="pair-page">' +
      '<div class="page-topbar"><a class="back-link" href="#/practice">' + icon('back', 18) + '练习场</a><span class="soft-chip">' + icon('wave', 14) + (challenge ? ' 无限闯关 · ' : ' 第 ') + (pairIndex + 1) + ' / ' + total + ' 组</span></div>' +
      '<header class="page-head compact-head"><div><span class="kicker">对比实验室</span><h1>同一张口型，只差一口气</h1><p class="lede">先听一遍两个音，再各录一次。系统会把“放开到出声”的长度画出来，看看送气音有没有多出一截。</p></div><div class="word-progress"><strong>' + (pairIndex + 1) + '</strong><span>/ ' + total + '</span></div></header>' +
      (recalibrate ? '<div class="baseline-banner ready"><span class="baseline-icon">' + icon('target', 20) + '</span><div><strong>重新校准模式</strong><small>这次读完“' + controlItem.char + '”后，会用它替换当前不送气基线；送气音不会写入基线。</small></div></div>' : '') +
      (challenge ? '<div class="challenge-chip">混合音组 · 200 组挑战</div>' : '<div class="chip-row focus-chips">' + ['all', ...INITIALS].map((initial) => '<a class="filter-chip ' + (initial === focus ? 'is-active' : '') + '" href="#/practice/pair?focus=' + initial + '&difficulty=' + selectedDifficulty + '">' + (initial === 'all' ? '全部' : initial) + '</a>').join('') + '</div>') +
      '<div class="lab-grid">' +
      labSide('control', pair.control, controlItem, controlSound, '不送气') +
      '<div class="lab-middle"><span class="vs-dot">VS</span><span class="vs-line"></span><small>只差一口气</small></div>' +
      labSide('asp', pair.aspirated, aspItem, aspSound, '送气') +
      '</div>' +
      '<div class="lab-summary" data-lab-summary hidden></div>' +
      '<div class="lab-notes">' +
      '<div class="note-card"><span class="note-icon">' + icon('hand', 20) + '</span><div><strong>手背测试</strong><p>手背放在嘴前。读“' + aspItem.char + '”时应该有一股风；读“' + controlItem.char + '”时几乎感觉不到。</p></div></div>' +
      '<div class="note-card"><span class="note-icon">' + icon('lightbulb', 20) + '</span><div><strong>' + pair.aspirated + ' 的口型</strong><p>' + aspSound.tip + '</p></div></div>' +
      '<div class="note-card"><span class="note-icon">' + icon('ear', 20) + '</span><div><strong>听不出来？</strong><p>先闭上眼睛听示范，注意“放开”之后那一小段“呼”的气流。听熟了再开口。</p></div></div>' +
      '</div>' +
      '</section>';

    const summaryEl = view.querySelector('[data-lab-summary]');
    view.querySelectorAll('[data-play]').forEach((button) => {
      button.addEventListener('click', () => {
        playModel(button.dataset.play === 'control' ? controlItem.audio : aspItem.audio, { rate: button.dataset.slow ? 0.78 : 1 });
      });
    });

    controlMic = new MicRecorder(view.querySelector('[data-side="control"] [data-mic-block]'), {
      target: controlTarget,
      maxDuration: 9000,
      onResult: (result) => {
        controlResult = { ...result, absolute: scoreMeasurement(result.measurement, controlTarget) };
        if (recalibrate && !recalibrated.has(pair.control)) {
          store.clearBaseline(pair.control);
          recalibrated.add(pair.control);
        }
        store.setBaseline(pair.control, result.measurement);
        renderSide('control', controlResult, '不送气');
        updateSummary(summaryEl, pair, controlTarget, aspTarget);
        aspMic?.setEnabled(true);
      },
      onState: (state) => {
        if (state === 'started') {
          floatingCleanup?.();
          floatingCleanup = null;
          aspMic?.setEnabled(false);
        }
        if (state === 'done' || state === 'error') aspMic?.setEnabled(true);
      },
    });
    aspMic = new MicRecorder(view.querySelector('[data-side="asp"] [data-mic-block]'), {
      target: aspTarget,
      maxDuration: 9000,
      onResult: (result) => {
        aspResult = { ...result, absolute: scoreMeasurement(result.measurement, aspTarget) };
        renderSide('asp', aspResult, '送气');
        updateSummary(summaryEl, pair, controlTarget, aspTarget);
        controlMic?.setEnabled(true);
      },
      onState: (state) => {
        if (state === 'started') {
          floatingCleanup?.();
          floatingCleanup = null;
          controlMic?.setEnabled(false);
        }
        if (state === 'done' || state === 'error') controlMic?.setEnabled(true);
      },
    });
  }

  function renderSide(which, result, label) {
    const side = view.querySelector('[data-side="' + which + '"]');
    if (!side) return;
    let resultEl = side.querySelector('[data-side-result]');
    if (!resultEl) {
      resultEl = document.createElement('div');
      resultEl.className = 'side-result';
      resultEl.dataset.sideResult = '';
      side.appendChild(resultEl);
    }
    const m = result.measurement;
    const score = result.absolute.targetScore;
    const target = which === 'control' ? targetFor(currentPair().control, currentPair().items[currentPair().control].tone) : targetFor(currentPair().aspirated, currentPair().items[currentPair().aspirated].tone);
    const feedback = itemFeedback(m, target, score);
    resultEl.innerHTML = '<div class="side-result-top"><span class="side-score ' + (score >= 70 ? 'good' : 'warn') + '"><strong>' + score + '</strong><small>' + label + '质量</small></span><span class="side-ms">' + formatMs(m.noiseMs) + '<small>放开→出声</small></span></div>' +
      '<canvas data-side-wave="' + which + '"></canvas>' +
      '<p class="side-feedback">' + feedback + '</p>' +
      (m.confidence === 'low' ? '<p class="tiny warn-text">录音偏轻或不够清楚，这次分数仅供参考。</p>' : '');
    requestAnimationFrame(() => {
      const canvas = side.querySelector('canvas[data-side-wave]');
      if (canvas) drawWaveform(canvas, result.recording, m, { height: 74 });
    });
  }

  function updateSummary(summaryEl, pair, controlTarget, aspTarget) {
    if (!summaryEl || !controlResult || !aspResult) {
      if (summaryEl) summaryEl.hidden = true;
      return;
    }
    const contrast = contrastScore(aspResult.measurement, controlResult.measurement);
    const score = pairScore(aspResult.absolute.targetScore, controlResult.absolute.targetScore, contrast);
    const verdict = pairVerdict(score, contrast, aspResult.measurement, controlResult.measurement);
    const maxMs = Math.max(180, aspResult.measurement.noiseMs, controlResult.measurement.noiseMs) + 30;
    const last = pairIndex + 1 >= sessionPairs.length;
    summaryEl.hidden = false;
    summaryEl.className = 'lab-summary is-' + verdict.tone;
    summaryEl.innerHTML = '<div class="summary-head"><div><span class="kicker">这一组的结果</span><h2>' + verdict.title + '</h2><p>' + verdict.text + '</p></div><div class="summary-score ' + verdict.tone + '"><strong>' + score + '</strong><small>对比分</small></div></div>' +
      '<div class="summary-bars">' +
      '<div class="summary-bar-row"><span>送气 ' + pair.aspirated + '</span><div class="summary-track"><i class="warm" style="width:' + Math.max(3, Math.round((aspResult.measurement.noiseMs / maxMs) * 100)) + '%"></i></div><b>' + formatMs(aspResult.measurement.noiseMs) + '</b></div>' +
      '<div class="summary-bar-row"><span>不送气 ' + pair.control + '</span><div class="summary-track"><i class="cool" style="width:' + Math.max(3, Math.round((controlResult.measurement.noiseMs / maxMs) * 100)) + '%"></i></div><b>' + formatMs(controlResult.measurement.noiseMs) + '</b></div>' +
      '</div>' +
      '<div class="summary-delta"><span class="delta-num">' + Math.max(0, contrast.delta) + '</span><span>ms 的气流差</span><small>你自己的不送气音已经存为基线，之后词语练习会用它来比较。</small></div>' +
      '<div class="summary-actions">' + (last ? '<button class="btn btn-primary inline-next" data-finish-pairs>' + icon('flag', 18) + '看看本轮总结</button>' : '<button class="btn btn-primary inline-next" data-next-pair>下一组 ' + icon('arrow', 18) + '</button>') + '<button class="btn btn-ghost" data-retry-pair>' + icon('rotate', 18) + '再读这一组</button><a class="btn btn-ghost" href="#/practice/words?focus=' + pair.aspirated + '">' + icon('book', 18) + '带进词语</a></div>';
    if (!recorded) {
      recorded = true;
      const stars = score >= 85 ? 3 : score >= 65 ? 2 : 1;
      store.recordPractice({ type: 'pair', initial: pair.aspirated, score, stars });
      if (challenge) {
        challengeScores.push(score);
        const n = challengeScores.length;
        if (n % 20 === 0) {
          const block = challengeScores.slice(-20);
          const blockAvg = Math.round(block.reduce((sum, value) => sum + value, 0) / block.length);
          const cumulativeAvg = Math.round(challengeScores.reduce((sum, value) => sum + value, 0) / n);
          store.awardChallenge({ mode: 'pair', count: n, blockAvg, cumulativeAvg });
        }
      }
      if (score >= 75) successChime();
    }
    const nextPairAction = () => {
      sessionResults.push({ score, pair });
      pairIndex++;
      renderPair();
    };
    const finishAction = () => {
      sessionResults.push({ score, pair });
      renderSummary();
    };
    summaryEl.querySelector('[data-next-pair]')?.addEventListener('click', nextPairAction);
    summaryEl.querySelector('[data-finish-pairs]')?.addEventListener('click', finishAction);
    floatingCleanup?.();
    floatingCleanup = floatingNext(last ? '看看本轮总结' : '下一组', last ? finishAction : nextPairAction);
    summaryEl.querySelector('[data-retry-pair]')?.addEventListener('click', () => {
      renderPair();
    });
  }

  function renderSummary() {
    floatingCleanup?.();
    floatingCleanup = null;
    cleanupMics();
    stopPlayback();
    const average = sessionResults.length ? Math.round(sessionResults.reduce((sum, item) => sum + item.score, 0) / sessionResults.length) : 0;
    const stars = average >= 85 ? 3 : average >= 65 ? 2 : 1;
    view.innerHTML = '<section class="ear-summary card">' +
      '<div class="summary-confetti">' + icon('wave', 42) + '</div>' +
      '<span class="kicker">对比完成</span><h1>' + (average >= 85 ? '这一轮的气流很稳' : average >= 65 ? '大方向对了，再稳一点' : '先把每一组的气流拉开') + '</h1>' +
      '<p class="lede">' + (challenge ? '无限闯关完成 200 组' : sessionResults.length + ' 组的平均对比分') + '，平均 <strong>' + average + ' 分</strong>。看看哪一组最需要再练。</p>' +
      '<div class="summary-stars">' + starsMarkup(stars) + '</div>' +
      '<div class="ear-result-grid">' + sessionResults.map((item) => '<span class="ear-result-item ' + (item.score < 70 ? 'has-miss' : '') + '"><b>' + item.pair.items[item.pair.control].char + ' / ' + item.pair.items[item.pair.aspirated].char + '</b><small>' + item.score + ' 分</small></span>').join('') + '</div>' +
      '<div class="ear-summary-actions"><button class="btn btn-primary" data-pair-again>' + icon('rotate', 18) + '再对比一轮</button><button class="btn btn-ghost" data-pair-setup>' + icon('settings', 17) + '换题量</button><a class="btn btn-ghost" href="#/practice">回练习场</a></div>' +
      '</section>';
    view.querySelector('[data-pair-again]')?.addEventListener('click', () => (challenge ? startChallenge() : startSession()));
    view.querySelector('[data-pair-setup]')?.addEventListener('click', setup);
  }

  function cleanupMics() {
    controlMic?.dispose();
    aspMic?.dispose();
    controlMic = null;
    aspMic = null;
    controlResult = null;
    aspResult = null;
  }

  function labSide(which, initial, item, sound, label) {
    const warm = which === 'asp';
    return '<div class="lab-side ' + (warm ? 'warm' : 'cool') + '" data-side="' + which + '">' +
      '<div class="side-top"><span class="side-label">' + label + ' · ' + initial + '</span><button class="audio-chip" data-play="' + which + '">' + icon('volume', 15) + '听示范</button><button class="audio-chip quiet" data-play="' + which + '" data-slow="1">慢</button></div>' +
      '<div class="side-char">' + item.char + '</div>' +
      '<div class="side-pinyin">' + pinyinMarkup(item.pinyin, initial) + '</div>' +
      '<p class="side-cue">' + sound.cue + '</p>' +
      '<div data-mic-host>' + micMarkup({ hint: '按一下，准备好再读“' + item.char + '”' }) + '</div>' +
      '</div>';
  }

  if (recalibrate && initialFocus !== 'all') {
    const pair = poolFor(initialFocus)[0];
    if (pair) startSession([pair]);
    else startSession();
  } else if (ctx.query.get('start') === '1' || ctx.query.get('again') === '1') {
    startSession();
  } else {
    setup();
  }

  return () => {
    floatingCleanup?.();
    cleanupMics();
    document.body.classList.remove('focus-mode');
    stopPlayback();
  };
}
