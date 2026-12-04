import { PAIRS, ASSESS_INTRO, PRIVACY_TEXT, targetFor } from '../data.js';
import { store } from '../store.js';
import { session } from '../session.js';
import { icon } from '../icons.js';
import { pinyinMarkup, ringGauge, floatingNext } from '../ui.js';
import { micMarkup, MicRecorder } from '../recorder-view.js';
import { playModel } from '../audio.js';
import {
  contrastScoreFromSamples,
  distributionOf,
  pairScore,
  pairVerdict,
  scoreMeasurement,
  buildReport,
} from '../scoring.js';

const BASE_TRIALS = 3;
const MIN_TRIALS_PER_SIDE = 2;
const EXTRA_TRIAL = BASE_TRIALS + 1;

function buildSchedule() {
  const schedule = [];
  PAIRS.forEach((pair, pairIndex) => {
    for (let trial = 1; trial <= BASE_TRIALS; trial++) {
      // Keep the same control-then-aspirated order as the practice lab.
      // Reversing the order on one trial made some children carry aspiration
      // from ch into the following zh, which looked like a bad control token.
      for (const initial of [pair.control, pair.aspirated]) {
        const item = pair.items[initial];
        schedule.push({
          pair,
          pairIndex,
          initial,
          trial,
          item,
          target: targetFor(initial, item.tone),
        });
      }
    }
  });
  return schedule;
}

export function mountAssess(view, ctx) {
  let controller = null;
  let active = null;
  let advanceTimer = 0;
  let floatingCleanup = null;

  function cleanup() {
    floatingCleanup?.();
    floatingCleanup = null;
    window.clearTimeout(advanceTimer);
    controller?.dispose();
    controller = null;
  }

  function intro() {
    cleanup();
    const previous = store.state.latestReport;
    view.innerHTML = '<section class="assess-intro">' +
      '<div class="intro-copy">' +
      '<span class="kicker">' + icon('target', 16) + ' 送气小测评</span>' +
      '<h1>' + ASSESS_INTRO.title + '</h1>' +
      '<p class="lede">' + ASSESS_INTRO.text + '</p>' +
      '<ul class="check-list">' + ASSESS_INTRO.bullet.map((line) => '<li>' + icon('check', 18) + '<span>' + line + '</span></li>').join('') + '</ul>' +
      '<div class="intro-actions"><button class="btn btn-primary btn-large" data-start>' + icon('mic', 21) + '准备好了，开始</button><a class="btn btn-ghost" href="#/">先回去</a></div>' +
      '<p class="privacy-line">' + icon('lock', 15) + PRIVACY_TEXT + '</p>' +
      (previous ? '<div class="last-score">上次测评：<strong>' + previous.overall + ' 分</strong><a href="#/report">看看报告</a></div>' : '') +
      '</div>' +
      '<aside class="intro-side">' +
      '<div class="intro-orb">' + (previous ? ringGauge(previous.overall, { size: 168, stroke: 11, label: '上次' }) : '<div class="intro-roundel"><span class="intro-roundel-icon">' + icon('wind', 32) + '</span><strong>36</strong><small>个音 · 6 组 × 3 次</small></div>') + '</div>' +
      '<div class="intro-pairs">' + PAIRS.map((pair) => '<div class="intro-pair"><span>' + pair.items[pair.control].char + '</span><i>/</i><span class="warm">' + pair.items[pair.aspirated].char + '</span><small>' + pair.control + ' / ' + pair.aspirated + '</small></div>').join('') + '</div>' +
      '<p class="tiny">每个音读 3 次，帮助区分“这一次的偶然波动”和“送气/不送气的真正差别”。如果某一组分布重叠，系统会自动请这组再读 1 次。</p>' +
      '</aside>' +
      '</section>';

    view.querySelector('[data-start]').addEventListener('click', start);
  }

  function start() {
    document.body.classList.add('focus-mode');
    active = {
      index: 0,
      startedAt: Date.now(),
      schedule: buildSchedule(),
      items: {},
      skipped: new Set(),
      extended: new Set(),
      extraNotice: false,
      report: null,
    };
    session.assessment = active;
    showItem();
  }

  function entryAt(index) {
    return active?.schedule?.[index] || null;
  }

  function currentItem() {
    const entry = entryAt(active.index);
    return entry || null;
  }

  function showItem() {
    cleanup();
    if (!active) return;
    if (active.index >= active.schedule.length) {
      if (maybeExtend()) {
        showItem();
        return;
      }
      finish();
      return;
    }
    const entry = currentItem();
    if (!entry) {
      finish();
      return;
    }
    const { index } = active;
    const { pair, pairIndex, initial, item, target, trial } = entry;
    const total = active.schedule.length;
    const progress = Math.round((index / total) * 100);
    const existing = active.items[index];
    const extra = trial > BASE_TRIALS;
    const trialText = '第 ' + trial + ' 次' + (extra ? ' · 复测' : ' / ' + BASE_TRIALS);
    view.innerHTML = '<section class="assess-run">' +
      '<div class="assess-toolbar">' +
      '<a class="back-link" href="#/">' + icon('back', 18) + '退出</a>' +
      '<div class="assess-progress-text"><strong>第 ' + (index + 1) + ' / ' + total + ' 个音</strong><span>第 ' + (pairIndex + 1) + ' / ' + PAIRS.length + ' 组 · ' + trialText + '</span></div>' +
      '<span class="assessment-badge">' + icon('lock', 14) + '本地</span>' +
      '</div>' +
      '<div class="progress-track" aria-hidden="true"><span style="width:' + progress + '%"></span></div>' +
      '<div class="assess-card card">' +
      '<div class="assess-card-top"><span class="pair-index">第 ' + (pairIndex + 1) + ' 组</span><span class="soft-chip ' + (extra ? 'warm' : '') + '">' + (extra ? '这一组再读一次' : trialText) + '</span></div>' +
      '<div class="prompt-char" aria-live="polite">' + item.char + '</div>' +
      '<div class="prompt-pinyin">' + pinyinMarkup(item.pinyin, initial) + '<span class="tone-mark">' + toneGlyph(item.tone) + '</span></div>' +
      '<div class="prompt-actions"><button class="listen-button" data-listen>' + icon('volume', 18) + '听示范</button><button class="listen-button quiet" data-slow>' + icon('play', 16) + '慢一点</button></div>' +
      '<p class="prompt-note">' + (extra ? '刚才这一组两次分布有点重叠，再读一次帮助确认。' : '按一下后可以先准备，不用马上出声；读完等半秒会自动停。') + '</p>' +
      '<div data-mic-host>' + micMarkup({ hint: '按一下，准备好再读“' + item.char + '”' }) + '</div>' +
      '<div class="record-feedback" data-record-feedback hidden></div>' +
      '<div class="assess-actions" data-assess-actions hidden>' +
      '<button class="btn btn-ghost" data-redo>' + icon('rotate', 17) + '重录</button>' +
      '<button class="btn btn-primary inline-next" data-next>下一个 ' + icon('arrow', 18) + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="assess-footer"><button class="text-button" data-skip>这个先跳过</button><span class="tiny">每个音读 3 次，正常波动不会被当成发音错误。</span></div>' +
      '</section>';

    $('[data-listen]').addEventListener('click', () => playModel(item.audio));
    $('[data-slow]').addEventListener('click', () => playModel(item.audio, { rate: 0.78 }));
    $('[data-skip]').addEventListener('click', skip);
    $('[data-next]').addEventListener('click', next);
    $('[data-redo]').addEventListener('click', () => {
      window.clearTimeout(advanceTimer);
      const previous = active.items[index];
      if (previous?.recording?.url) URL.revokeObjectURL(previous.recording.url);
      delete active.items[index];
      active.skipped.delete(index);
      showItem();
    });

    if (existing) {
      showRecorded(existing, false);
      return;
    }

    controller = new MicRecorder($('[data-mic-host]'), {
      target,
      maxDuration: 10000,
      maxSpeechMs: 3000,
      onState: (state) => {
        if (state === 'started') {
          window.clearTimeout(advanceTimer);
          floatingCleanup?.();
          floatingCleanup = null;
        }
      },
      onResult: (result) => {
        const scored = scoreMeasurement(result.measurement, target);
        const record = {
          ...result,
          target,
          initial,
          pairId: pair.id,
          item,
          trial,
          score: scored,
          toneScore: scored.toneScore,
          clarity: scored.clarity,
        };
        active.items[index] = record;
        showRecorded(record, true);
      },
      onError: () => {},
    });
  }

  function showRecorded(record, autoAdvance) {
    const feedback = $('[data-record-feedback]');
    const actions = $('[data-assess-actions]');
    if (!feedback || !actions) return;
    feedback.hidden = false;
    feedback.innerHTML = '<span class="recorded-check">' + icon('check', 18) + '</span><div><strong>第 ' + (record.trial || 1) + ' 次收到了</strong><small>气流的长度和强度已经记下来。' + (record.measurement.confidence === 'low' ? '这次录音有点轻，可以重录。' : '') + '</small></div>';
    actions.hidden = false;
    floatingCleanup?.();
    floatingCleanup = floatingNext('下一个', next);
    const hint = $('[data-mic-hint]');
    if (hint) hint.textContent = '已记录。点麦克风可以重录，或点下面的“重录”。';
    if (autoAdvance) {
      window.clearTimeout(advanceTimer);
      advanceTimer = window.setTimeout(next, 1050);
    }
  }

  function next() {
    window.clearTimeout(advanceTimer);
    if (!active) return;
    active.index += 1;
    if (active.index >= active.schedule.length && !maybeExtend()) finish();
    else showItem();
  }

  function skip() {
    if (!active) return;
    active.skipped.add(active.index);
    next();
  }

  function recordsFor(pair, initial) {
    if (!active) return [];
    return active.schedule
      .map((entry, index) => ({ entry, record: active.items[index] }))
      .filter((item) => item.record && item.entry.pair.id === pair.id && item.entry.initial === initial)
      .map((item) => item.record);
  }

  function pairContrast(pair) {
    const aspRecords = recordsFor(pair, pair.aspirated);
    const controlRecords = recordsFor(pair, pair.control);
    if (aspRecords.length < MIN_TRIALS_PER_SIDE || controlRecords.length < MIN_TRIALS_PER_SIDE) return null;
    return contrastScoreFromSamples(
      aspRecords.map((record) => record.measurement),
      controlRecords.map((record) => record.measurement),
    );
  }

  function maybeExtend() {
    if (!active) return false;
    let added = false;
    for (const pair of PAIRS) {
      if (active.extended.has(pair.id)) continue;
      const contrast = pairContrast(pair);
      if (!contrast) continue;
      // Three examples each are enough only when the two distributions are
      // clearly separated. Otherwise ask for one more matched pair.
      if (contrast.quality >= 82 && contrast.auc >= 0.88 && !contrast.outlier) continue;
      active.extended.add(pair.id);
      const pairIndex = PAIRS.indexOf(pair);
      for (const initial of [pair.control, pair.aspirated]) {
        const item = pair.items[initial];
        active.schedule.push({
          pair,
          pairIndex,
          initial,
          trial: EXTRA_TRIAL,
          item,
          target: targetFor(initial, item.tone),
        });
      }
      added = true;
    }
    if (added) active.extraNotice = true;
    return added;
  }

  function aggregate(records) {
    const measurements = records.map((record) => record.measurement);
    const sortedRecords = [...records].sort((a, b) => a.measurement.noiseMs - b.measurement.noiseMs);
    const baseRecord = sortedRecords[Math.floor(sortedRecords.length / 2)] || sortedRecords[0];
    const aggregateMeasurement = { ...baseRecord.measurement };
    const keys = ['noiseMs', 'prominenceDb', 'noiseStrength', 'votMs', 'durationMs', 'snrDb', 'turbulence', 'onsetMs', 'vowelOnsetMs'];
    const stats = {};
    for (const key of keys) {
      const values = measurements.map((measurement) => measurement[key]).filter((value) => Number.isFinite(value));
      const stat = distributionOf(values);
      if (stat) {
        aggregateMeasurement[key] = Math.round(stat.median * 100) / 100;
        stats[key] = stat;
      }
    }
    aggregateMeasurement.stats = stats;
    aggregateMeasurement.samples = measurements.map((measurement) => measurement.noiseMs).filter((value) => Number.isFinite(value));
    aggregateMeasurement.sampleCount = records.length;
    aggregateMeasurement.recording = baseRecord.recording;
    return { measurement: aggregateMeasurement, baseRecord };
  }

  function finish() {
    cleanup();
    const pairs = PAIRS.map((pair) => {
      const controlRecords = recordsFor(pair, pair.control);
      const aspRecords = recordsFor(pair, pair.aspirated);
      if (controlRecords.length < MIN_TRIALS_PER_SIDE || aspRecords.length < MIN_TRIALS_PER_SIDE) {
        return { id: pair.id, initials: pair.initials, control: pair.control, aspirated: pair.aspirated, asp: null, unasp: null, contrast: null, score: null };
      }
      const aspAggregate = aggregate(aspRecords);
      const controlAggregate = aggregate(controlRecords);
      const aspTarget = targetFor(pair.aspirated, pair.items[pair.aspirated].tone);
      const controlTarget = targetFor(pair.control, pair.items[pair.control].tone);
      const aspScore = scoreMeasurement(aspAggregate.measurement, aspTarget);
      const controlScore = scoreMeasurement(controlAggregate.measurement, controlTarget);
      const contrast = contrastScoreFromSamples(
        aspRecords.map((record) => record.measurement),
        controlRecords.map((record) => record.measurement),
      );
      const score = pairScore(aspScore.targetScore, controlScore.targetScore, contrast);
      return {
        id: pair.id,
        initials: pair.initials,
        control: pair.control,
        aspirated: pair.aspirated,
        asp: {
          initial: pair.aspirated,
          char: pair.items[pair.aspirated].char,
          pinyin: pair.items[pair.aspirated].pinyin,
          audio: pair.items[pair.aspirated].audio,
          score: aspScore.targetScore,
          toneScore: aspScore.toneScore,
          clarity: aspScore.clarity,
          measurement: aspAggregate.measurement,
          recording: aspAggregate.baseRecord.recording,
          target: aspTarget,
          samples: aspRecords.map((record) => ({ noiseMs: record.measurement.noiseMs, trial: record.trial })),
        },
        unasp: {
          initial: pair.control,
          char: pair.items[pair.control].char,
          pinyin: pair.items[pair.control].pinyin,
          audio: pair.items[pair.control].audio,
          score: controlScore.targetScore,
          toneScore: controlScore.toneScore,
          clarity: controlScore.clarity,
          measurement: controlAggregate.measurement,
          recording: controlAggregate.baseRecord.recording,
          target: controlTarget,
          samples: controlRecords.map((record) => ({ noiseMs: record.measurement.noiseMs, trial: record.trial })),
        },
        contrast,
        score,
      };
    });
    const validPairs = pairs.filter((pair) => pair.score !== null);
    if (validPairs.length < 3) {
      active = null;
      document.body.classList.remove('focus-mode');
      view.innerHTML = '<section class="finishing card"><div class="finishing-wind">' + icon('info', 42) + '</div><h2>这次有效录音有点少</h2><p>至少需要 3 组完整的“不送气 + 送气”录音，且每组每边至少 2 次，才能给出比较可靠的报告。找个安静的地方，再来一次吧。</p><div class="result-actions"><button class="btn btn-primary" data-retry-assessment>重新测评</button><a class="btn btn-ghost" href="#/">先回首页</a></div></section>';
      view.querySelector('[data-retry-assessment]')?.addEventListener('click', () => {
        document.body.classList.remove('focus-mode');
        intro();
      });
      return;
    }
    const report = buildReport(pairs, { type: 'assessment', completed: validPairs.length, trials: active?.schedule?.length || 36 });
    store.recordAssessment(report);
    session.assessment.report = report;
    session.report = report;
    view.innerHTML = '<section class="finishing card"><div class="finishing-wind">' + icon('wind', 44) + '</div><h2>把这一组音串起来…</h2><p>正在比较每一组的分布，而不是只看一次读数。</p><div class="finishing-bar"><span></span></div></section>';
    window.setTimeout(() => {
      window.location.hash = '/report';
    }, 900);
  }

  function $(selector, root = view) {
    return root.querySelector(selector);
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    view.innerHTML = '<section class="card error-card"><h1>这个浏览器还不能录音</h1><p>请用最新版 Chrome、Edge 或 Safari 打开，再允许麦克风权限。</p><a class="btn btn-primary" href="#/">回到首页</a></section>';
    return cleanup;
  }

  intro();
  return cleanup;
}

function toneGlyph(tone) {
  return { 1: 'ˉ', 2: 'ˊ', 3: 'ˇ', 4: 'ˋ' }[tone] || '';
}
