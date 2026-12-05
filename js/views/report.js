import { store } from '../store.js';
import { session } from '../session.js';
import { SOUNDS, PAIRS } from '../data.js';
import { icon } from '../icons.js';
import { ringGauge, scoreToneClass, starsMarkup, pinyinMarkup, drawWaveform, drawToneContour, formatMs, scorePill } from '../ui.js';
import { pairVerdict, planForReport } from '../scoring.js';
import { playModel, playUrl, stopPlayback } from '../audio.js';

export function mountReport(view, ctx) {
  document.body.classList.add('focus-mode');
  const report = session.report || store.state.latestReport;
  if (!report) {
    view.innerHTML = '<section class="card empty-state report-empty"><div class="empty-orbit">' + icon('chart', 32) + '</div><h1>还没有测评报告</h1><p>先做一次 2–3 分钟小测评，看看气流在哪些音上最容易“溜走”。</p><a class="btn btn-primary" href="#/assess">开始测评</a></section>';
    return () => {};
  }
  const validPairs = (report.pairs || []).filter((pair) => pair?.asp && pair?.unasp);
  const hasAudio = validPairs.some((pair) => pair.asp.recording || pair.unasp.recording);
  const plan = planForReport(report);
  const weak = (report.weak || []).filter((item) => (item.score ?? 100) < 85);
  const date = new Date(report.createdAt || Date.now());
  const award = report.award || null;

  view.innerHTML = '<section class="report">' +
    '<div class="print-head"><strong>风声小站 · 送气小测评</strong><span>' + (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日 · 发音参考 ' + report.overall + ' 分</span></div>' +
    '<div class="report-toolbar"><a class="back-link" href="#/">' + icon('back', 18) + '首页</a><span class="report-date">' + (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日 · 送气小测评</span><button class="text-button" data-print>' + icon('printer', 16) + '打印</button></div>' +
    '<div class="report-hero card">' +
    '<div class="report-score">' + ringGauge(report.overall, { size: 218, stroke: 14, label: '发音参考' }) +
    '<div class="report-score-caption"><span class="kicker">综合发音参考</span><p>不等同于普通话水平测试，只反映这次录音里的送气、声调和清晰度。</p></div>' +
    '</div>' +
    '<div class="report-badge">' +
    '<span class="badge-emoji">' + report.badge.emoji + '</span>' +
    '<span class="kicker">本次小称号</span><h1>' + report.badge.title + '</h1><p>' + report.badge.text + '</p>' +
    '<div class="badge-chips"><span class="score-chip ' + scoreToneClass(report.aspirationIndex) + '">送气 ' + report.aspirationIndex + '</span><span class="score-chip">对比 ' + report.contrast + '</span><span class="score-chip">清晰度 ' + report.clarity + '</span></div>' +
    '</div>' +
    '<div class="report-dimensions">' +
    dimension('送气准确度', report.aspirationIndex, '送气音的气流长度') +
    dimension('对比清晰度', report.contrast, '和不送气音拉开距离') +
    dimension('不送气控制', report.control, '短、轻、不拖气') +
    dimension('声调轮廓', report.tone, '音高走向的参考分') +
    dimension('录音清晰度', report.clarity, '音量、噪音和完整度') +
    '</div>' +
    '</div>' +
    (award ? awardBanner(award) : '') +

    '<section class="section report-section">' +
    '<div class="section-head"><div><span class="kicker">六组双胞胎</span><h2>气流到底差在哪里</h2></div><span class="soft-chip">' + validPairs.length + ' / 6 组有效</span></div>' +
    '<p class="section-intro">系统会先找到稳定的韵母，再只向前回溯最多 300 ms 找辅音释放点；前面的点击、呼吸和空白不计入。下面两根条是“释放到出声”的长度，不是越长越好，而是送气音要明显多出一截，同时气流要有足够的湍流强度。' + (hasAudio ? ' 你还可以回放这次录音。' : '') + '</p>' +
    '<div class="pair-report-list">' + validPairs.map((pair) => pairReport(pair, hasAudio)).join('') + '</div>' +
    (validPairs.length < 6 ? '<p class="tiny missing-note">' + icon('info', 14) + ' 有几组没有录完整，因此综合分只按有效组计算。下次可以重测这几组。</p>' : '') +
    '</section>' +

    '<section class="section focus-section">' +
    '<div class="section-head"><div><span class="kicker">下一步</span><h2>' + (weak.length ? '先把这几口气练稳' : '保持手感，练自然') + '</h2></div></div>' +
    (weak.length ? '<div class="weak-grid">' + weak.map((item) => weakCard(item)).join('') + '</div>' : '<div class="card all-good"><span class="big-check">' + icon('check', 30) + '</span><div><h3>六组都分得开</h3><p>接下来把气流放进词语和句子里，别让它在连着说话时溜走。</p></div><a class="btn btn-primary" href="#/practice/words">去词语闯关</a></div>') +
    '</section>' +

    '<section class="section plan-report">' +
    '<div class="section-head"><div><span class="kicker">给你的练习单</span><h2>今天只做这三步</h2></div><span class="soft-chip">约 5 分钟</span></div>' +
    '<div class="plan-steps">' + plan.map((step) => '<a class="plan-step" href="' + step.href + '"><span class="step-index">' + step.step + '</span><div><strong>' + step.title + '</strong><p>' + step.text + '</p></div><span class="step-arrow">' + icon('arrow', 20) + '</span></a>').join('') + '</div>' +
    '</section>' +

    '<section class="report-actions">' +
    '<a class="btn btn-primary" href="#/practice/pair?focus=' + (weak[0]?.aspirated || 'p') + '">' + icon('wave', 19) + '去练最弱的一组</a>' +
    '<a class="btn btn-ghost" href="#/assess">' + icon('rotate', 18) + '重新测评</a>' +
    '<button class="btn btn-ghost" data-print>' + icon('printer', 18) + '打印报告</button>' +
    '</section>' +
    '<p class="disclaimer">' + icon('info', 15) + ' 本次录音只在当前页面内存中回放，刷新页面后不会保留。分数会保存在本机，用于看进步趋势。</p>' +
    '</section>';

  view.querySelectorAll('[data-print]').forEach((button) => button.addEventListener('click', () => window.print()));
  view.querySelectorAll('[data-play-model]').forEach((button) => {
    button.addEventListener('click', () => playModel(button.dataset.playModel, { rate: button.dataset.slow ? 0.78 : 1 }));
  });
  view.querySelectorAll('[data-play-recording]').forEach((button) => {
    button.addEventListener('click', () => {
      const recording = button._recording;
      if (recording?.url) playUrl(recording.url, { revoke: false });
    });
  });
  // Put URLs on buttons without serialising them into data attributes.
  const audioButtons = view.querySelectorAll('[data-play-recording]');
  audioButtons.forEach((button) => {
    const pair = validPairs.find((item) => item.id === button.dataset.pairId);
    const which = button.dataset.which;
    button._recording = which === 'asp' ? pair?.asp?.recording : pair?.unasp?.recording;
  });
  requestAnimationFrame(() => {
    view.querySelectorAll('canvas[data-wave]').forEach((canvas) => {
      const pair = validPairs.find((item) => item.id === canvas.dataset.pairId);
      const record = canvas.dataset.which === 'asp' ? pair?.asp : pair?.unasp;
      if (record?.recording && record?.measurement) drawWaveform(canvas, record.recording, record.measurement);
    });
    view.querySelectorAll('canvas[data-tone]').forEach((canvas) => {
      const pair = validPairs.find((item) => item.id === canvas.dataset.pairId);
      if (pair?.asp?.measurement?.tone) drawToneContour(canvas, pair.asp.measurement.tone);
    });
  });
  return () => {
    document.body.classList.remove('focus-mode');
    stopPlayback();
  };
}

function dimension(label, value, note) {
  return '<div class="dimension"><div class="dimension-top"><span>' + label + '</span><strong class="' + scoreToneClass(value) + '">' + (value === null || value === undefined ? '--' : value) + '</strong></div><div class="dimension-bar"><span class="' + scoreToneClass(value) + '" style="width:' + Math.max(3, value || 0) + '%"></span></div><small>' + note + '</small></div>';
}

function pairReport(pair, hasAudio) {
  const asp = pair.asp;
  const unasp = pair.unasp;
  const aspStat = asp.measurement.stats?.noiseMs;
  const unaspStat = unasp.measurement.stats?.noiseMs;
  const maxMs = Math.max(180, asp.measurement.noiseMs, unasp.measurement.noiseMs, aspStat?.max || 0, unaspStat?.max || 0) + 30;
  const verdict = pairVerdict(pair.score, pair.contrast, asp.measurement, unasp.measurement);
  const aspWidth = Math.max(3, Math.round((asp.measurement.noiseMs / maxMs) * 100));
  const unaspWidth = Math.max(3, Math.round((unasp.measurement.noiseMs / maxMs) * 100));
  const aspRange = aspStat ? '（' + Math.round(aspStat.min) + '–' + Math.round(aspStat.max) + '）' : '';
  const unaspRange = unaspStat ? '（' + Math.round(unaspStat.min) + '–' + Math.round(unaspStat.max) + '）' : '';
  const sampleCount = asp.measurement.sampleCount || 0;
  return '<article class="pair-report card" data-pair="' + pair.id + '">' +
    '<div class="pair-report-head">' +
    '<div class="pair-title"><span class="initial-dot warm">' + asp.initial + '</span><span class="pair-chars"><b>' + asp.char + '</b><i>/</i><b class="cool-char">' + unasp.char + '</b></span><span class="pair-pinyin">' + pinyinMarkup(asp.pinyin, asp.initial) + ' · ' + pinyinMarkup(unasp.pinyin, unasp.initial) + '</span></div>' +
    '<div class="pair-score ' + verdict.tone + '"><strong>' + pair.score + '</strong><small>' + verdict.title + '</small></div>' +
    '</div>' +
    '<div class="airflow-bars">' +
    '<div class="airflow-row"><span class="airflow-label">送气 <b>' + asp.initial + '</b></span><div class="airflow-track"><span class="airflow-fill warm" style="width:' + aspWidth + '%"></span></div><span class="airflow-value">' + formatMs(asp.measurement.noiseMs) + '<small>' + aspRange + '</small></span></div>' +
    '<div class="airflow-row"><span class="airflow-label">不送气 <b>' + unasp.initial + '</b></span><div class="airflow-track"><span class="airflow-fill cool" style="width:' + unaspWidth + '%"></span></div><span class="airflow-value">' + formatMs(unasp.measurement.noiseMs) + '<small>' + unaspRange + '</small></span></div>' +
    '</div>' +
    '<div class="pair-verdict"><span class="verdict-dot ' + verdict.tone + '"></span><p>' + verdict.text + '</p></div>' +
    '<div class="signal-row"><span class="signal-pill">' + sampleCount + ' 次中位数</span><span class="signal-pill">气流强度 ' + Math.round((asp.measurement.noiseStrength || 0) * 100) + '%</span><span class="signal-pill">噪声突出 ' + Math.max(0, Math.round(asp.measurement.prominenceDb || 0)) + ' dB</span>' + (Number.isFinite(pair.contrast.auc) ? '<span class="signal-pill">分离度 ' + Math.round(pair.contrast.auc * 100) + '%</span>' : '') + (pair.contrast.outlier ? '<span class="signal-pill">已忽略 1 次离群读数</span>' : '') + '</div>' +
    '<div class="pair-detail-row">' +
    '<button class="audio-chip" data-play-model="' + asp.audio + '">' + icon('volume', 15) + '听示范</button>' +
    (hasAudio && asp.recording ? '<button class="audio-chip" data-play-recording data-pair-id="' + pair.id + '" data-which="asp">' + icon('mic', 15) + '我的送气音</button>' : '') +
    (hasAudio && unasp.recording ? '<button class="audio-chip" data-play-recording data-pair-id="' + pair.id + '" data-which="unasp">' + icon('mic', 15) + '我的不送气音</button>' : '') +
    '<a class="audio-chip link" href="#/practice/pair?focus=' + asp.initial + '">' + icon('arrow', 15) + '去练这一组</a>' +
    '</div>' +
    (hasAudio ? '<div class="wave-grid"><canvas data-wave data-pair-id="' + pair.id + '" data-which="asp"></canvas><canvas data-wave data-pair-id="' + pair.id + '" data-which="unasp"></canvas></div>' : '') +
    '</article>';
}

function weakCard(item) {
  const sound = SOUNDS[item.aspirated];
  return '<a class="weak-card" href="#/practice/pair?focus=' + item.aspirated + '">' +
    '<span class="weak-letter">' + item.aspirated + '</span>' +
    '<div><span class="kicker">' + (sound?.place || '') + '</span><h3>' + item.initials.join(' / ') + ' 组</h3><p>' + item.verdict.text + '</p></div>' +
    '<span class="weak-score ' + scoreToneClass(item.score) + '">' + item.score + '</span>' +
    '<span class="weak-arrow">' + icon('chevron', 19) + '</span>' +
    '</a>';
}

function awardBanner(award) {
  const applied = Number.isFinite(award.applied) ? award.applied : (award.points || 0);
  const tone = applied > 0 ? 'great' : applied < 0 ? 'warn' : 'muted';
  const deltaText = award.delta === null || award.delta === undefined
    ? '首次测评 · 建立基线'
    : award.delta > 0
      ? '比个人最好 +' + award.delta + ' 分'
      : award.delta < 0
        ? '比个人最好 ' + award.delta + ' 分'
        : '与个人最好持平';
  return '<div class="award-banner ' + tone + '">' +
    '<span class="award-points">' + (applied > 0 ? '+' : '') + applied + '<small>积分</small></span>' +
    '<div class="award-copy"><span class="kicker">本次测评积分</span><strong>' + (applied > 0 ? '进步奖励已到账' : applied < 0 ? '低分提醒' : '本次不增加积分') + '</strong><p>' + award.reason + ' · ' + deltaText + '</p></div>' +
    '<span class="award-best">个人最好<br><strong>' + (award.best ?? '—') + '</strong> 分</span>' +
    '</div>';
}

