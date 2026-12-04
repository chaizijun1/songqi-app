import { EAR_PAIRS, SOUNDS } from '../data.js';
import { IS_PAID } from '../edition.js';
import { store } from '../store.js';
import { icon } from '../icons.js';
import { playModel, speak, stopPlayback, successChime, softChime } from '../audio.js';
import { pinyinMarkup, starsMarkup, scoreToneClass, floatingNext } from '../ui.js';

const INITIALS = ['p', 't', 'k', 'c', 'ch', 'q'];
const DIFFICULTIES = ['easy', 'standard', 'challenge'];
const DIFFICULTY_LABELS = { easy: '简单', standard: '标准', challenge: '挑战' };

export function mountEar(view, ctx) {
  document.body.classList.add('focus-mode');
  const requestedFocus = ctx.query.get('focus');
  const requestedDifficulty = ctx.query.get('difficulty');
  let focus = INITIALS.includes(requestedFocus) ? requestedFocus : 'all';
  const selectedDifficulty = DIFFICULTIES.includes(requestedDifficulty) ? requestedDifficulty : 'standard';
  let selectedCount = clampCount(ctx.query.get('count'), poolFor(focus).length);
  let total = selectedCount;
  let sessionPairs = [];
  let round = 0;
  let correctCount = 0;
  let current = null;
  let answered = false;
  let mistakes = {};
  let autoTimer = 0;
  let floatingCleanup = null;
  let challenge = false;
  let challengeScores = [];

  function clampCount(value, max) {
    if (value === null || value === undefined || value === '') return Math.min(10, max);
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return Math.min(10, max);
    return Math.max(1, Math.min(Math.round(parsed), max));
  }

  function poolFor(initial) {
    return EAR_PAIRS.filter((pair) => (initial === 'all' || pair.control === initial || pair.aspirated === initial) && pair.difficulty === selectedDifficulty);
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
    const label = view.querySelector('[data-ear-count-label]');
    const total = poolFor(focus).length;
    if (label) label.textContent = '已选 ' + selectedCount + ' 轮 · 题库 ' + total + ' 对';
  }

  function setup() {
    challenge = false;
    challengeScores = [];
    const pool = poolFor(focus);
    selectedCount = clampCount(selectedCount, pool.length);
    view.innerHTML = '<section class="practice-setup">' +
      '<div class="page-topbar"><a class="back-link" href="#/practice">' + icon('back', 18) + '练习场</a><span class="soft-chip">' + icon('ear', 13) + ' 听辨</span></div>' +
      '<div class="ear-art small"><span class="ear-ring ring-1"></span><span class="ear-ring ring-2"></span><span class="ear-core">' + icon('ear', 38) + '</span></div>' +
      '<span class="kicker">听辨小游戏 · 题库</span><h1>先听出那一口气</h1>' +
      '<p class="lede">从题库里随机抽题。你选音组、选题量，每轮只考一个音节对，听完选“送气”还是“不送气”。</p>' +
      '<div class="chip-row focus-chips">' + ['all', ...INITIALS].map((initial) => '<a class="filter-chip ' + (initial === focus ? 'is-active' : '') + '" href="#/practice/ear?focus=' + initial + '&difficulty=' + selectedDifficulty + '&count=' + selectedCount + '">' + (initial === 'all' ? '全部' : initial) + '</a>').join('') + '</div>' +
      '<div class="chip-row difficulty-chips">' + DIFFICULTIES.map((level) => '<a class="filter-chip ' + (level === selectedDifficulty ? 'is-active' : '') + '" href="#/practice/ear?focus=' + focus + '&difficulty=' + level + '&count=' + selectedCount + '">' + DIFFICULTY_LABELS[level] + '</a>').join('') + '</div>' +
      '<div class="card setup-card">' +
      '<div class="setup-block"><div class="setup-label"><span class="kicker">题目数量</span><span class="soft-chip" data-ear-count-label>已选 ' + selectedCount + ' 轮 · 题库 ' + pool.length + ' 对</span></div><div class="count-choices">' + [5, 10, 20, 50].map((n) => '<button class="count-chip ' + (selectedCount === n ? 'is-active' : '') + '" data-ear-count="' + n + '">' + n + ' 轮</button>').join('') +
      '<label class="count-custom"><span>自定义</span><input type="number" min="1" max="' + pool.length + '" value="' + selectedCount + '" data-ear-custom inputmode="numeric"> <span>轮</span></label></div></div>' +
      '<div class="setup-note"><span class="setup-icon">' + icon('headphones', 20) + '</span><div><strong>戴耳机或安静环境更好</strong><small>每轮可以重听；听不出来也没关系，错了会告诉你是哪一个。题库会随机抽题，不会每次一样。</small></div></div>' +
      '<div class="setup-actions"><button class="btn btn-primary btn-large" data-ear-start>' + icon('play', 20) + '开始这 ' + selectedCount + ' 轮</button><a class="btn btn-ghost" href="#/practice">先回去</a></div>' +
      '</div>' +
(IS_PAID ? '' : '<div class="edition-note">体验版：每个音 10 个词、每个难度 1 对，无限闯关关闭；专业版解锁完整题库和无限闯关。</div>') +
      (IS_PAID ? '<div class="challenge-card"><span class="challenge-flame">' + icon('flame', 24) + '</span><div><span class="kicker">无限闯关</span><h3>混合 200 轮，连续挑战</h3><p>不分组、不选题量；每 20 轮块均分达到 75 分得积分。100 轮、200 轮和通关还有额外奖励。</p></div><button class="btn btn-primary" data-challenge-ear>开始闯关</button></div>' : '') +
      '</section>';

    view.querySelectorAll('[data-ear-count]').forEach((button) => {
      button.addEventListener('click', () => {
        selectedCount = clampCount(button.dataset.earCount, pool.length);
        updateCount();
      });
    });
    const custom = view.querySelector('[data-ear-custom]');
    custom?.addEventListener('input', () => {
      selectedCount = clampCount(custom.value, pool.length);
      updateCount();
    });
    custom?.addEventListener('change', () => {
      selectedCount = clampCount(custom.value, pool.length);
      custom.value = String(selectedCount);
      updateCount();
    });
    view.querySelector('[data-ear-start]').addEventListener('click', startSession);
    view.querySelector('[data-challenge-ear]')?.addEventListener('click', startChallenge);
  }

  function updateCount() {
    const pool = poolFor(focus);
    selectedCount = clampCount(selectedCount, pool.length);
    const custom = view.querySelector('[data-ear-custom]');
    if (custom) custom.value = String(selectedCount);
    view.querySelectorAll('[data-ear-count]').forEach((button) => button.classList.toggle('is-active', Number(button.dataset.earCount) === selectedCount));
    const start = view.querySelector('[data-ear-start]');
    if (start) start.innerHTML = icon('play', 20) + '开始这 ' + selectedCount + ' 轮';
    syncSetupCount();
  }

  function startChallenge() {
    challenge = true;
    challengeScores = [];
    const pool = shuffle(EAR_PAIRS);
    sessionPairs = Array.from({ length: 200 }, (_, index) => pool[index % pool.length]);
    total = 200;
    round = 0;
    correctCount = 0;
    mistakes = {};
    nextRound();
  }

  function startSession() {
    challenge = false;
    challengeScores = [];
    const pool = poolFor(focus);
    selectedCount = clampCount(selectedCount, pool.length);
    sessionPairs = shuffle(pool).slice(0, selectedCount);
    total = sessionPairs.length;
    round = 0;
    correctCount = 0;
    mistakes = {};
    nextRound();
  }

  function nextRound() {
    floatingCleanup?.();
    floatingCleanup = null;
    window.clearTimeout(autoTimer);
    if (round >= total) return summary();
    answered = false;
    const pair = sessionPairs[round];
    const correctSide = Math.random() < 0.5 ? pair.control : pair.aspirated;
    const options = [pair.control, pair.aspirated].sort(() => Math.random() - 0.5);
    current = { pair, correctSide, options, item: pair.items[correctSide] };
    const optionHtml = options.map((initial) => {
      const item = pair.items[initial];
      return '<button class="ear-option" data-option="' + initial + '">' +
        '<span class="option-initial">' + initial + '</span>' +
        '<span class="option-char">' + item.char + '</span>' +
        '<span class="option-pinyin">' + pinyinMarkup(item.pinyin, initial) + '</span>' +
        '</button>';
    }).join('');
    view.innerHTML = '<section class="ear-game">' +
      '<div class="page-topbar"><a class="back-link" href="#/practice">' + icon('back', 18) + '练习场</a><span class="soft-chip">' + icon('ear', 14) + ' 第 ' + (round + 1) + ' / ' + total + ' 轮</span></div>' +
      '<div class="ear-progress"><span style="width:' + Math.round((round / total) * 100) + '%"></span><i>' + correctCount + ' 分</i></div>' +
      '<div class="ear-play-card card">' +
      '<span class="kicker">听一听，是哪一个？</span>' +
      '<button class="ear-play" data-ear-play aria-label="播放声音">' + icon('volume', 42) + '<span class="ear-pulse"></span></button>' +
      '<button class="text-button" data-ear-replay>' + icon('rotate', 15) + '再听一次</button>' +
      '<div class="ear-options" data-ear-options>' + optionHtml + '</div>' +
      '<div class="ear-feedback" data-ear-feedback hidden></div>' +
      '<div class="ear-next-wrap" data-ear-next-wrap hidden><button class="btn btn-primary inline-next" data-ear-next>' + (round + 1 >= total ? '看看结果' : '下一题') + ' ' + icon('arrow', 18) + '</button></div>' +
      '</div>' +
      '<p class="tiny ear-note">' + icon('info', 14) + ' 提示：送气音在“放开”之后会多出一小段气流，听起来更“冲”。</p>' +
      '</section>';

    view.querySelector('[data-ear-play]').addEventListener('click', playCurrent);
    view.querySelector('[data-ear-replay]').addEventListener('click', playCurrent);
    view.querySelectorAll('[data-option]').forEach((button) => {
      button.addEventListener('click', () => answer(button.dataset.option));
    });
    view.querySelector('[data-ear-next]').addEventListener('click', () => {
      round++;
      nextRound();
    });
    playCurrent();
  }

  function playCurrent() {
    if (!current) return;
    playModel(current.item.audio, { fallbackText: current.item.char }).catch(() => speak(current.item.char));
  }

  function answer(initial) {
    if (answered || !current) return;
    answered = true;
    const ok = initial === current.correctSide;
    if (ok) {
      correctCount++;
      successChime();
    } else {
      const key = current.pair.aspirated;
      mistakes[key] = (mistakes[key] || 0) + 1;
      softChime();
    }
    if (challenge) {
      challengeScores.push(ok ? 100 : 0);
      const n = challengeScores.length;
      if (n % 20 === 0) {
        const block = challengeScores.slice(-20);
        const blockAvg = Math.round(block.reduce((sum, value) => sum + value, 0) / block.length);
        const cumulativeAvg = Math.round(challengeScores.reduce((sum, value) => sum + value, 0) / n);
        store.awardChallenge({ mode: 'ear', count: n, blockAvg, cumulativeAvg });
      }
    }
    const feedback = view.querySelector('[data-ear-feedback]');
    const nextWrap = view.querySelector('[data-ear-next-wrap]');
    feedback.hidden = false;
    feedback.className = 'ear-feedback ' + (ok ? 'is-ok' : 'is-no');
    feedback.innerHTML = '<span class="feedback-icon">' + icon(ok ? 'check' : 'x', 20) + '</span><div><strong>' + (ok ? '听对了！' : '再听一次就更好') + '</strong><p>' + (ok ? '这是 ' + current.correctSide + '（' + (SOUNDS[current.correctSide].aspirated ? '送气' : '不送气') + '）。' : '正确答案是 ' + current.correctSide + '（' + (SOUNDS[current.correctSide].aspirated ? '送气' : '不送气') + '）。注意它和另一个音的气流差别。') + '</p></div>';
    nextWrap.hidden = false;
    floatingCleanup?.();
    floatingCleanup = floatingNext(round + 1 >= total ? '看看结果' : '下一题', () => {
      round++;
      nextRound();
    });
    view.querySelectorAll('[data-option]').forEach((button) => {
      button.disabled = true;
      const isCorrect = button.dataset.option === current.correctSide;
      const isChosen = button.dataset.option === initial;
      button.classList.toggle('is-correct', isCorrect);
      button.classList.toggle('is-wrong', isChosen && !isCorrect);
    });
    const play = view.querySelector('[data-ear-play]');
    if (play) play.disabled = true;
  }

  function summary() {
    floatingCleanup?.();
    floatingCleanup = null;
    const score = Math.round((correctCount / total) * 100);
    const stars = score >= 90 ? 3 : score >= 70 ? 2 : 1;
    const missed = Object.entries(mistakes).sort((a, b) => b[1] - a[1]);
    store.recordPractice({ type: 'ear', initial: missed[0]?.[0] || 'p', score, stars });
    const summaryGroups = [...new Map(sessionPairs.map((pair) => [pair.aspirated, pair])).values()].map((pair) => ({
      pair,
      miss: mistakes[pair.aspirated] || 0,
    }));
    view.innerHTML = '<section class="ear-summary card">' +
      '<div class="summary-confetti">' + icon(score >= 70 ? 'award' : 'ear', 42) + '</div>' +
      '<span class="kicker">听辨完成</span><h1>' + (score >= 90 ? '耳朵很灵！' : score >= 70 ? '已经能听出大半了' : '再多听几轮就会更熟') + '</h1>' +
      '<p class="lede">' + (challenge ? '无限闯关完成 ' + total + ' 轮' : total + ' 轮里听对了 <strong>' + correctCount + '</strong> 轮') + '，得分 <strong class="' + scoreToneClass(score) + '">' + score + '</strong>。' + (missed.length ? '最容易混的是 ' + missed.slice(0, 2).map(([initial]) => initial + ' 组').join('、') + '。' : '六个音都分得开。') + '</p>' +
      '<div class="summary-stars">' + starsMarkup(stars) + '</div>' +
      '<div class="ear-result-grid">' + summaryGroups.map(({ pair, miss }) => {
        return '<span class="ear-result-item ' + (miss ? 'has-miss' : '') + '"><b>' + pair.control + '/' + pair.aspirated + '</b><small>' + (miss ? '错 ' + miss + ' 次' : '全对') + '</small></span>';
      }).join('') + '</div>' +
      '<div class="ear-summary-actions"><button class="btn btn-primary" data-ear-again>' + icon('rotate', 18) + '再听 ' + total + ' 轮</button><button class="btn btn-ghost" data-ear-setup>' + icon('settings', 17) + '换题量</button><a class="btn btn-ghost" href="#/practice/pair?focus=' + (missed[0]?.[0] || 'p') + '">' + icon('wave', 18) + '去对比这个音</a></div>' +
      '</section>';
    view.querySelector('[data-ear-again]')?.addEventListener('click', () => (challenge ? startChallenge() : startSession()));
    view.querySelector('[data-ear-setup]')?.addEventListener('click', setup);
  }

  if (ctx.query.get('again') === '1' || ctx.query.get('start') === '1') startSession();
  else setup();

  return () => {
    floatingCleanup?.();
    window.clearTimeout(autoTimer);
    document.body.classList.remove('focus-mode');
    stopPlayback();
  };
}
