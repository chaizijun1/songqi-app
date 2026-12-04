import { SOUNDS, targetFor } from '../data.js';
import { IS_PAID } from '../edition.js';
import { wordsFor, wordCountFor, DIFFICULTY_LABELS } from '../bank.js';
import { store } from '../store.js';
import { icon } from '../icons.js';
import { micMarkup, MicRecorder } from '../recorder-view.js';
import { playModel, stopPlayback, successChime } from '../audio.js';
import { scoreMeasurement, scoreWithBaseline, itemFeedback, toneFeedback } from '../scoring.js';
import { pinyinMarkup, drawWaveform, starsMarkup, scoreToneClass, formatMs } from '../ui.js';

const BASELINE_FOR = { p: 'b', t: 'd', k: 'g', c: 'z', ch: 'zh', q: 'j' };
const WORD_ICONS = {
  '屁股': '🍑', '天安门': '🏛️', '长江': '🌊', '产品': '📦', '厨房': '🍳',
  '采访': '🎤', '出口': '🚪', '创造': '🎨', '成绩': '🏆', '全国': '🌏',
};
const INITIALS = ['p', 't', 'k', 'c', 'ch', 'q'];
const DIFFICULTIES = ['easy', 'standard', 'challenge'];

export function mountWords(view, ctx) {
  document.body.classList.add('focus-mode');
  const requested = ctx.query.get('focus');
  const latestWeak = store.state.latestReport?.weak?.[0]?.aspirated;
  const focus = INITIALS.includes(requested) ? requested : (latestWeak || 'p');
  const pair = BASELINE_FOR[focus];
  const baseline = store.getBaseline(pair);
  const sound = SOUNDS[focus];
  const requestedDifficulty = ctx.query.get('difficulty');
  const selectedDifficulty = DIFFICULTIES.includes(requestedDifficulty) ? requestedDifficulty : 'standard';
  const bankCount = wordCountFor(focus, selectedDifficulty);
  let selectedCount = clampCount(ctx.query.get('count'), bankCount);
  let sessionWords = [];
  let index = 0;
  let mic = null;
  let current = null;
  let results = [];
  let recorded = false;
  let challenge = false;
  let challengeScores = [];

  function clampCount(value, max) {
    if (value === null || value === undefined || value === '') return Math.min(5, max);
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return Math.min(5, max);
    return Math.max(1, Math.min(Math.round(parsed), max));
  }

  function syncSetupCount() {
    const progress = view.querySelector('[data-word-progress]');
    if (progress) progress.innerHTML = '<strong>' + selectedCount + '</strong><span>个 · 题库 ' + bankCount + '</span>';
  }

  function setup() {
    challenge = false;
    challengeScores = [];
    mic?.dispose();
    mic = null;
    stopPlayback();
    view.innerHTML = '<section class="practice-setup">' +
      '<div class="page-topbar"><a class="back-link" href="#/practice">' + icon('back', 18) + '练习场</a><span class="soft-chip">' + icon('book', 14) + ' 词语闯关</span></div>' +
      '<header class="page-head compact-head"><div><span class="kicker">词语闯关 · 题库</span><h1>这次想读多少个词？</h1><p class="lede">先选音组，再选题量。题目会从题库里随机抽取，不会每次都一样。</p></div><div class="word-progress" data-word-progress><strong>' + selectedCount + '</strong><span>个 · 题库 ' + bankCount + '</span></div></header>' +
      '<div class="chip-row focus-chips">' + INITIALS.map((initial) => '<a class="filter-chip ' + (initial === focus ? 'is-active' : '') + '" href="#/practice/words?focus=' + initial + '&difficulty=' + selectedDifficulty + '&count=' + selectedCount + '">' + initial + '</a>').join('') + '</div>' +
      '<div class="chip-row difficulty-chips">' + DIFFICULTIES.map((level) => '<a class="filter-chip ' + (level === selectedDifficulty ? 'is-active' : '') + '" href="#/practice/words?focus=' + focus + '&difficulty=' + level + '&count=' + selectedCount + '">' + DIFFICULTY_LABELS[level] + '</a>').join('') + '</div>' +
      '<div class="card setup-card">' +
      '<div class="setup-block"><div class="setup-label"><span class="kicker">题目数量</span><span class="soft-chip">可多可少</span></div><div class="count-choices">' + [4, 5, 10, 20].map((n) => '<button class="count-chip ' + (selectedCount === n ? 'is-active' : '') + '" data-count="' + n + '">' + n + ' 个</button>').join('') +
      '<label class="count-custom"><span>自定义</span><input type="number" min="1" max="' + bankCount + '" value="' + selectedCount + '" data-custom-count inputmode="numeric"> <span>个</span></label></div></div>' +
      '<div class="setup-note"><span class="setup-icon">' + icon('book', 20) + '</span><div><strong>' + sound.cue + '</strong><small>题库里有 ' + bankCount + ' 个' + DIFFICULTY_LABELS[selectedDifficulty] + ' ' + focus + ' 词，每次随机抽题；同一个词不会在同一轮重复。</small></div></div>' +
      (baseline ? '<div class="baseline-banner ready"><span class="baseline-icon">' + icon('check', 20) + '</span><div><strong>基线已就绪</strong><small>你的 ' + pair + ' 音约 ' + Math.round(baseline.noiseMs) + ' ms；词语会用它来判断送气够不够。</small></div></div>' : '<div class="baseline-banner"><span class="baseline-icon">' + icon('target', 20) + '</span><div><strong>还没有基线</strong><small>可以先练，但 c / ch / q 的单项分只作参考。去对比实验室读一组，或完成测评后再回来。</small></div><a class="btn btn-small btn-ghost" href="#/practice/pair?focus=' + focus + '&recalibrate=1">去校准</a></div>') +
      '<div class="setup-actions"><button class="btn btn-primary btn-large" data-start-words>' + icon('mic', 20) + '开始这一轮</button><a class="btn btn-ghost" href="#/practice">先回去</a></div>' +
      '</div>' +
(IS_PAID ? '' : '<div class="edition-note">体验版：每个音 10 个词、每个难度 1 对，无限闯关关闭；专业版解锁完整题库和无限闯关。</div>') +
      (IS_PAID ? '<div class="challenge-card"><span class="challenge-flame">' + icon('flame', 24) + '</span><div><span class="kicker">无限闯关</span><h3>混合 200 个词，连续挑战</h3><p>不选音组、不选题量；每 20 个词块均分达到 75 分得积分。100 个、200 个和通关还有额外奖励。</p></div><button class="btn btn-primary" data-challenge-words>开始闯关</button></div>' : '') +
      '</section>';

    view.querySelectorAll('[data-count]').forEach((button) => {
      button.addEventListener('click', () => {
        selectedCount = clampCount(button.dataset.count, bankCount);
        updateCountSelection();
      });
    });
    const custom = view.querySelector('[data-custom-count]');
    custom?.addEventListener('input', () => {
      selectedCount = clampCount(custom.value, bankCount);
      view.querySelectorAll('[data-count]').forEach((button) => button.classList.toggle('is-active', Number(button.dataset.count) === selectedCount));
      syncSetupCount();
    });
    custom?.addEventListener('change', () => {
      selectedCount = clampCount(custom.value, bankCount);
      custom.value = String(selectedCount);
      updateCountSelection();
    });
    view.querySelector('[data-start-words]').addEventListener('click', startSession);
    view.querySelector('[data-challenge-words]')?.addEventListener('click', startChallenge);
  }

  function updateCountSelection() {
    const custom = view.querySelector('[data-custom-count]');
    if (custom) custom.value = String(selectedCount);
    view.querySelectorAll('[data-count]').forEach((button) => button.classList.toggle('is-active', Number(button.dataset.count) === selectedCount));
    syncSetupCount();
  }

  function startChallenge() {
    challenge = true;
    challengeScores = [];
    sessionWords = wordsFor(null, 200, 'all');
    index = 0;
    results = [];
    render();
  }

  function startSession() {
    challenge = false;
    challengeScores = [];
    sessionWords = wordsFor(focus, selectedCount, selectedDifficulty);
    index = 0;
    results = [];
    render();
  }

  function render() {
    mic?.dispose();
    stopPlayback();
    if (index >= sessionWords.length) return renderSummary();
    const word = sessionWords[index];
    const activeInitial = challenge ? word.initial : focus;
    const activePair = BASELINE_FOR[activeInitial];
    const activeBaseline = challenge ? store.getBaseline(activePair) : baseline;
    const activeSound = SOUNDS[activeInitial];
    const target = targetFor(activeInitial, word.tone);
    current = null;
    recorded = false;
    view.innerHTML = '<section class="words-page">' +
      '<div class="page-topbar"><a class="back-link" href="#/practice">' + icon('back', 18) + '练习场</a><span class="soft-chip">' + icon('book', 14) + (challenge ? ' 无限闯关 · ' : ' 词语闯关 · ') + (index + 1) + '/' + sessionWords.length + (challenge ? '' : ' · ' + DIFFICULTY_LABELS[selectedDifficulty]) + '</span></div>' +
      '<header class="page-head compact-head"><div><span class="kicker">' + (challenge ? '无限闯关 · 混合音组' : '词语闯关 · ' + focus) + '</span><h1>把气带进词语里</h1><p class="lede">读整个词；系统只分析第一个字的气流。先听，再读，看看送气还在不在。</p></div>' +
      '<div class="word-progress"><strong>' + (index + 1) + '</strong><span>/ ' + sessionWords.length + '</span></div></header>' +
      (challenge ? '<div class="challenge-chip">混合音组 · 200 词挑战</div>' : '<div class="chip-row focus-chips">' + INITIALS.map((initial) => '<a class="filter-chip ' + (initial === focus ? 'is-active' : '') + '" href="#/practice/words?focus=' + initial + '&difficulty=' + selectedDifficulty + '">' + initial + '</a>').join('') + '</div>') +
      (challenge ? '' : (!baseline ?  '<div class="baseline-banner"><span class="baseline-icon">' + icon('target', 20) + '</span><div><strong>还没有你的气流基线</strong><small>先做一次测评，或去对比实验室读一组“不送气 + 送气”。系统会用你自己的不送气音来评分，尤其是 c / ch / q 会更准。</small></div><a class="btn btn-small btn-ghost" href="#/practice/pair?focus=' + focus + '&recalibrate=1">去校准</a></div>' : '<div class="baseline-banner ready"><span class="baseline-icon">' + icon('check', 20) + '</span><div><strong>正在使用你的基线</strong><small>你的 ' + pair + ' 音放开→出声约 ' + Math.round(baseline.noiseMs) + ' ms。送气音要比它明显多出一截。</small></div></div>')) +
      '<div class="word-card card" data-word-card>' +
      '<div class="word-card-top"><span class="soft-chip">' + icon('mic', 13) + ' 只分析第一个字</span><span class="tone-chip">' + toneName(word.tone) + ' · ' + activeSound.place + '</span></div>' +
      ((word.emoji || WORD_ICONS[word.word]) ? '<div class="word-emoji">' + (word.emoji || WORD_ICONS[word.word]) + '</div>' : '') +
      '<div class="word-title">' + word.word + '</div>' +
      '<div class="word-pinyin">' + pinyinMarkup(word.pinyin, activeInitial) + '</div>' +
      '<div class="word-syllable">目标音节 <b>' + word.syllable + '</b><span class="mini-tone">' + toneMark(word.tone) + '</span></div>' +
      '<div class="word-actions"><button class="listen-button" data-listen>' + icon('volume', 18) + '听示范</button><button class="listen-button quiet" data-slow>' + icon('play', 16) + '慢速</button><span class="word-cue">' + activeSound.cue + '</span></div>' +
      '<div class="word-mic-zone"><div data-mic-host>' + micMarkup({ hint: '按一下，准备好再读“' + word.word + '”' }) + '</div><button class="btn btn-primary word-next-side" data-word-next hidden>' + (index + 1 < sessionWords.length ? '下一个词' : '看看本轮结果') + ' ' + icon('arrow', 17) + '</button></div>' +
      '<div data-word-result></div>' +
      '</div>' +
      '<div class="word-nav"><button class="text-button" data-back-setup>' + icon('back', 15) + '换题量</button><span class="tiny">读整词，气流落在第一个字。</span></div>' +
      '</section>';

    view.querySelector('[data-listen]').addEventListener('click', () => playModel(word.audio));
    view.querySelector('[data-slow]').addEventListener('click', () => playModel(word.audio, { rate: 0.76 }));
    view.querySelector('[data-back-setup]').addEventListener('click', setup);
    mic = new MicRecorder(view.querySelector('[data-mic-host]'), {
      target,
      maxDuration: 10000,
      onState: (state) => {
        if (state === 'started') {
          const side = view.querySelector('[data-word-next]');
          if (side) side.hidden = true;
        }
      },
      onResult: (result) => {
        const absolute = scoreMeasurement(result.measurement, target);
        const scored = scoreWithBaseline(result.measurement, target, absolute.targetScore, activeBaseline);
        current = { result, absolute, scored, word };
        renderResult(word, { target, initial: activeInitial, pair: activePair, baseline: activeBaseline, sound: activeSound }, current);
      },
    });
  }

  function renderResult(word, context, data) {
    const host = view.querySelector('[data-word-result]');
    if (!host) return;
    const { result, scored } = data;
    const m = result.measurement;
    const score = scored.score;
    const feedback = itemFeedback(m, context.target, score);
    const toneText = toneFeedback(m.tone, word.tone);
    const provisional = !scored.usedBaseline && context.target.type === 'affricate';
    host.innerHTML = '<div class="word-result is-' + scoreToneClass(score) + '">' +
      '<div class="word-result-top"><span class="word-score ' + scoreToneClass(score) + '"><strong>' + score + '</strong><small>本次 ' + (scored.usedBaseline ? '基线对比' : '单项') + '</small></span>' +
      '<div class="word-result-metrics"><span>气流 ' + formatMs(m.noiseMs) + '</span>' + (scored.contrast ? '<span class="delta-chip">比 ' + context.pair + ' 多 ' + Math.max(0, scored.contrast.delta) + ' ms</span>' : '<span class="delta-chip">还没有基线</span>') + '<span>声调参考 ' + (m.tone.score ?? '--') + '</span></div></div>' +
      '<p class="word-feedback">' + feedback + '</p>' +
      (provisional ? '<p class="tiny warn-text">' + icon('info', 13) + ' 这个送气和不送气很像，没有基线时的单项分只作参考。去对比实验室读一组，分数会更准。</p>' : '') +
      '<p class="tiny tone-note">' + icon('wave', 13) + ' ' + toneText + '</p>' +
      '<canvas data-word-wave></canvas>' +
      '<div class="word-result-actions"><button class="btn btn-ghost" data-retry-word>' + icon('rotate', 16) + '再读一次</button><a class="btn btn-ghost" href="#/practice/pair?focus=' + focus + '">' + icon('wave', 17) + '再对比一下</a></div>' +
      '</div>';
    requestAnimationFrame(() => {
      const canvas = host.querySelector('[data-word-wave]');
      if (canvas) drawWaveform(canvas, result.recording, m, { height: 82 });
    });
    const goNext = () => {
      results.push({ score, word: word.word, initial: context.initial });
      if (challenge) {
        challengeScores.push(score);
        const n = challengeScores.length;
        if (n % 20 === 0) {
          const block = challengeScores.slice(-20);
          const blockAvg = Math.round(block.reduce((sum, value) => sum + value, 0) / block.length);
          const cumulativeAvg = Math.round(challengeScores.reduce((sum, value) => sum + value, 0) / n);
          store.awardChallenge({ mode: 'words', count: n, blockAvg, cumulativeAvg });
        }
      }
      index++;
      render();
    };
    const side = view.querySelector('[data-word-next]');
    if (side) {
      side.hidden = false;
      side.innerHTML = (index + 1 < sessionWords.length ? '下一个词' : '看看本轮结果') + ' ' + icon('arrow', 17);
      side.onclick = goNext;
    }
    host.querySelector('[data-retry-word]').addEventListener('click', () => {
      render();
    });
    if (!recorded) {
      recorded = true;
      const stars = score >= 85 ? 3 : score >= 65 ? 2 : 1;
      store.recordPractice({ type: 'words', initial: context.initial, score, stars });
      if (score >= 70) successChime();
    }
  }

  function renderSummary() {
    const average = results.length ? Math.round(results.reduce((sum, item) => sum + item.score, 0) / results.length) : 0;
    const stars = average >= 85 ? 3 : average >= 65 ? 2 : 1;
    view.innerHTML = '<section class="word-summary">' +
      '<div class="finishing-wind">' + icon('book', 38) + '</div>' +
      '<span class="kicker">' + (challenge ? '无限闯关 · 本轮完成' : focus + ' 组 · 本轮完成') + '</span>' +
      '<h1>' + (average >= 85 ? '这组词，读得很清楚' : average >= 65 ? '气流已经跟着词语走了' : '把气流再送长一点点') + '</h1>' +
      '<p class="lede">' + (challenge ? sessionWords.length + ' 个混合词的平均分' : sessionWords.length + ' 个词的平均分') + '是 <strong>' + average + ' 分</strong>。' + (average >= 85 ? '接下来可以换一个音，或者去挑战绕口令。' : '建议回到对比实验室，再感受一次送气和不送气的差别。') + '</p>' +
      '<div class="summary-stars">' + starsMarkup(stars) + '</div>' +
      '<div class="summary-word-list">' + results.map((item) => '<div class="summary-word"><span>' + item.word + '</span><b class="' + scoreToneClass(item.score) + '">' + item.score + '</b></div>').join('') + '</div>' +
      '<div class="word-summary-actions"><button class="btn btn-primary" data-summary-again>' + icon('rotate', 18) + '再练一轮</button><button class="btn btn-ghost" data-summary-setup>' + icon('settings', 17) + '换题量</button><a class="btn btn-ghost" href="#/practice/pair?focus=' + focus + '">' + icon('wave', 18) + '回到对比</a></div>' +
      '</section>';
    view.querySelector('[data-summary-again]')?.addEventListener('click', () => (challenge ? startChallenge() : startSession()));
    view.querySelector('[data-summary-setup]')?.addEventListener('click', setup);
    mic?.dispose();
    mic = null;
  }

  if (ctx.query.get('start') === '1' || ctx.query.get('again') === '1') startSession();
  else setup();

  return () => {
    mic?.dispose();
    mic = null;
    document.body.classList.remove('focus-mode');
    stopPlayback();
  };
}

function toneName(tone) {
  return { 1: '一声', 2: '二声', 3: '三声', 4: '四声' }[tone] || '';
}

function toneMark(tone) {
  return { 1: 'ˉ', 2: 'ˊ', 3: 'ˇ', 4: 'ˋ' }[tone] || '';
}
