import { clamp } from './dsp.js';

export function interpolate(value, points) {
  if (value <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    if (value <= points[i][0]) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const t = (value - x0) / Math.max(1e-6, x1 - x0);
      return y0 + (y1 - y0) * t;
    }
  }
  return points[points.length - 1][1];
}

export const DURATION_CURVES = {
  stopAspirated: [
    [0, 0], [12, 4], [20, 22], [30, 58], [45, 90], [60, 100],
    [130, 100], [190, 82], [250, 55], [330, 0],
  ],
  stopUnaspirated: [
    [0, 100], [28, 100], [40, 92], [55, 65], [75, 25], [95, 0],
  ],
  affricateAspirated: [
    [0, 0], [30, 16], [45, 40], [60, 66], [80, 88], [100, 100],
    [180, 100], [230, 85], [300, 40], [360, 0],
  ],
  affricateUnaspirated: [
    [0, 100], [55, 100], [75, 92], [95, 70], [120, 35], [150, 0],
  ],
};

export function durationScoreFor(target, noiseMs) {
  const aspirated = Boolean(target.aspirated);
  const type = target.type === 'affricate' ? 'affricate' : 'stop';
  const key = type + (aspirated ? 'Aspirated' : 'Unaspirated');
  return Math.round(interpolate(noiseMs, DURATION_CURVES[key]));
}

export function scoreMeasurement(measurement, target) {
  const aspirated = Boolean(target.aspirated);
  const durationScore = durationScoreFor(target, measurement.noiseMs);
  const turbulenceScore = clamp(measurement.turbulence * 360, 0, 100);
  let targetScore;
  if (aspirated) {
    const gate = 0.7 + 0.3 * clamp(measurement.noiseStrength / 0.5, 0, 1);
    targetScore = Math.round(0.85 * durationScore * gate + 0.15 * turbulenceScore);
  } else {
    targetScore = durationScore;
  }
  const toneScore = measurement.tone?.score ?? null;
  const clarity = measurement.clarity ?? 0;
  return {
    durationScore,
    targetScore: clamp(targetScore, 0, 100),
    toneScore,
    clarity,
    confidence: measurement.confidence,
  };
}

export function contrastScore(aspiratedMeasurement, unaspiratedMeasurement) {
  const delta = aspiratedMeasurement.noiseMs - unaspiratedMeasurement.noiseMs;
  const duration = Math.round(clamp((delta - 5) / 20, 0, 1) * 100);
  const prominenceDelta = unaspiratedMeasurement.prominenceDb - aspiratedMeasurement.prominenceDb;
  const prominence = Math.round(clamp((prominenceDelta + 2) / 14, 0, 1) * 100);
  const quality = Math.round(0.85 * duration + 0.15 * prominence);
  return { delta, duration, prominence, quality };
}

export function pairVerdict(score, contrast, aspMeasurement, unaspMeasurement) {
  const delta = Math.max(0, contrast.delta);
  if (score >= 85) {
    return {
      title: '分得很清楚',
      tone: 'great',
      text: '送气音比不送气音多出 ' + delta + ' 毫秒的气流，耳朵一下就能听出区别。',
    };
  }
  if (score >= 70) {
    return {
      title: '气流已经出来了',
      tone: 'good',
      text: '两个音相差 ' + delta + ' 毫秒。再把送气音的气流拉长一点点，对比会更明显。',
    };
  }
  if (score >= 50) {
    if (aspMeasurement.noiseMs < 35) {
      return {
        title: '气还不够足',
        tone: 'warn',
        text: '送气音只多了一点点气流。先用手背感受“噗”的一下，再读这个字。',
      };
    }
    return {
      title: '有一点像，但还不够稳定',
      tone: 'warn',
      text: '这次相差 ' + delta + ' 毫秒。慢一点读，把送气音的气流送完整。',
    };
  }
  return {
    title: '两个音快黏在一起了',
    tone: 'low',
    text: '送气音和不送气音几乎一样长。先玩 1 分钟吹气热身，再来对比这一组。',
  };
}

export function pairScore(aspScore, controlScore, contrast) {
  return Math.round(0.3 * aspScore + 0.55 * contrast.quality + 0.15 * controlScore);
}

/**
 * Word practice scores can use the child's own unaspirated baseline from the
 * last assessment. That makes the judgement relative and much fairer than an
 * absolute millisecond cut-off.
 */
export function scoreWithBaseline(measurement, target, absoluteScore, baseline) {
  if (!target.aspirated || !baseline || !Number.isFinite(baseline.noiseMs)) {
    return { score: absoluteScore, contrast: null, usedBaseline: false };
  }
  const contrast = Array.isArray(baseline.samples) && baseline.samples.length >= 2
    ? contrastScoreFromSamples([measurement], baseline.samples.map((noiseMs) => ({ noiseMs, prominenceDb: baseline.prominenceDb })))
    : contrastScore(measurement, baseline);
  return {
    score: Math.round(0.42 * absoluteScore + 0.58 * contrast.quality),
    contrast,
    usedBaseline: true,
  };
}

export function itemFeedback(measurement, target, score) {
  if (measurement.confidence === 'low') {
    return measurement.confidenceIssues?.length
      ? '录音质量要留意：' + measurement.confidenceIssues.join('、') + '。换个安静的地方再录一次。'
      : '录音有点不清楚，建议再录一次。';
  }
  if (!target.aspirated) {
    if (score >= 85) return '这个音很干净，没有拖出多余的气流。';
    if (measurement.noiseMs > 50) return '这个音不用送气，嘴巴轻轻一碰就放开，别把气拖长。';
    return '不送气音要短而轻，再收得干净一点。';
  }
  if (score >= 85) return '气流清楚，送气音的味道出来了。';
  if (score >= 65) return '已经有气流了。再把手放到嘴前，让那股风更明显一点。';
  if (measurement.noiseMs < 30) return '几乎没有送气。先别急着读字，像吹蜡烛一样“噗”地送一口气。';
  if (measurement.noiseStrength < 0.3) return '停顿有了，但气流偏弱。不是把嘴张大，而是真的把气推出来。';
  return '气流还不够稳定。慢一点，让“堵住—放开—送气”三步分开。';
}

export function toneFeedback(tone, expected) {
  if (!tone || tone.score === null) return '声调曲线没有测出来，录音再长一点会更准。';
  if (tone.score >= 80) return '声调轮廓很清楚。';
  if (tone.score < 50) return '这次声调的高低变化不明显。先听一遍示范，再跟着音高走一次。';
  return '声调轮廓快要对了，跟着示范把高低变化做得更清楚一点。';
}

export function buildReport(pairs, extra = {}) {
  const validPairs = pairs.filter((pair) => pair.asp && pair.unasp);
  const aspTargets = validPairs.map((pair) => pair.asp.score);
  const controls = validPairs.map((pair) => pair.unasp.score);
  const contrasts = validPairs.map((pair) => pair.contrast.quality);
  const tones = pairs.flatMap((pair) => [pair.asp?.toneScore, pair.unasp?.toneScore]).filter((n) => Number.isFinite(n));
  const clarity = pairs.flatMap((pair) => [pair.asp?.clarity, pair.unasp?.clarity]).filter((n) => Number.isFinite(n));
  const mean = (values, fallback = 0) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : fallback);
  const aspTarget = mean(aspTargets);
  const contrast = mean(contrasts);
  const control = mean(controls);
  const tone = tones.length ? mean(tones) : null;
  const clarityScore = mean(clarity, 70);
  const aspirationIndex = 0.65 * contrast + 0.35 * aspTarget;
  const toneWeight = tone === null ? 0 : 0.12;
  const baseWeight = 0.68 + 0.12 + 0.08;
  const overall = Math.round(
    (0.68 * aspirationIndex + 0.12 * control + 0.08 * clarityScore + (tone === null ? 0 : 0.12 * tone)) /
      (baseWeight + toneWeight),
  );

  const weak = [...pairs]
    .filter((pair) => pair.score !== null && pair.score < 85)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((pair) => ({
      id: pair.id,
      initials: pair.initials,
      score: pair.score,
      aspirated: pair.asp?.initial,
      verdict: pairVerdict(pair.score, pair.contrast, pair.asp.measurement, pair.unasp.measurement),
    }));

  let badge;
  if (overall >= 85) badge = { title: '清亮小喇叭', emoji: '📣', text: '你的气流已经很利落，接下来练稳定和自然。' };
  else if (overall >= 70) badge = { title: '有风的小火车', emoji: '🚂', text: '大部分送气音都能听出来，再加一点气会更清楚。' };
  else if (overall >= 55) badge = { title: '气流正在长出来', emoji: '🌱', text: '已经找到一点感觉了，每天 5 分钟对比练习会很有效。' };
  else badge = { title: '先和纸条做朋友', emoji: '🎈', text: '先从吹气和送气对比开始，不急着读长句子。' };

  return {
    overall,
    aspirationIndex: Math.round(aspirationIndex),
    aspTarget: Math.round(aspTarget),
    contrast: Math.round(contrast),
    control: Math.round(control),
    tone: tone === null ? null : Math.round(tone),
    clarity: Math.round(clarityScore),
    badge,
    weak,
    pairs,
    createdAt: new Date().toISOString(),
    ...extra,
  };
}

export function planForReport(report) {
  const focus = report.weak[0]?.aspirated || 'p';
  return [
    {
      step: 1,
      title: '吹气热身 · 2 分钟',
      text: '纸条放在嘴前，用“呼——”把纸条吹起来，连续 3 次。',
      href: '#/practice/blow',
      action: '去吹气',
    },
    {
      step: 2,
      title: '对比听读 · ' + focus + ' 组',
      text: '先听不送气，再听送气。读的时候摸着手背，感受那股小风。',
      href: '#/practice/pair?focus=' + focus,
      action: '去对比',
    },
    {
      step: 3,
      title: '词语闯关 · 5 个词',
      text: '把气带进词语里，注意每个送气音都要有“噗”的一下。',
      href: '#/practice/words?focus=' + focus,
      action: '去闯关',
    },
  ];
}

export function medianValue(values) {
  const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function madValue(values) {
  const center = medianValue(values);
  if (center === null) return null;
  return medianValue(values.map((value) => Math.abs(value - center)));
}

export function distributionOf(values) {
  const clean = values.filter((value) => Number.isFinite(value));
  if (!clean.length) return null;
  const sorted = [...clean].sort((a, b) => a - b);
  return {
    values: clean,
    n: clean.length,
    median: medianValue(clean),
    mad: madValue(clean),
    min: sorted[0],
    max: sorted[sorted.length - 1],
  };
}

function aucOf(aspirated, control) {
  if (!aspirated.length || !control.length) return 0.5;
  let wins = 0;
  for (const a of aspirated) {
    for (const c of control) {
      if (a > c) wins += 1;
      else if (a === c) wins += 0.5;
    }
  }
  return wins / (aspirated.length * control.length);
}

function robustValues(values) {
  if (values.length < 3) return { values, outlier: false };
  const center = medianValue(values);
  const mad = madValue(values);
  const limit = Math.max(20, 3 * 1.4826 * (mad ?? 0));
  const kept = values.filter((value) => Math.abs(value - center) <= limit);
  return { values: kept.length ? kept : values, outlier: kept.length < values.length };
}

export function contrastScoreFromSamples(aspiratedMeasurements, controlMeasurements) {
  const aspValues = aspiratedMeasurements.map((item) => item.noiseMs).filter((value) => Number.isFinite(value));
  const controlValues = controlMeasurements.map((item) => item.noiseMs).filter((value) => Number.isFinite(value));
  if (!aspValues.length || !controlValues.length) {
    return { delta: 0, duration: 0, prominence: 0, quality: 0, auc: 0.5, effect: 0, usedDistribution: true };
  }
  const aspStats = distributionOf(aspValues);
  const controlStats = distributionOf(controlValues);
  const robustAsp = robustValues(aspValues);
  const robustControl = robustValues(controlValues);
  const delta = aspStats.median - controlStats.median;
  const sAsp = Math.max(4, 1.4826 * (distributionOf(robustAsp.values).mad ?? 0));
  const sControl = Math.max(4, 1.4826 * (distributionOf(robustControl.values).mad ?? 0));
  const pooled = Math.max(8, Math.sqrt((sAsp * sAsp + sControl * sControl) / 2));
  const effect = delta / pooled;
  const auc = aucOf(robustAsp.values, robustControl.values);
  const aucScore = clamp((auc - 0.5) / 0.5, 0, 1) * 100;
  const effectScore = clamp((effect - 0.2) / 1.3, 0, 1) * 100;
  const quality = Math.round(0.6 * aucScore + 0.4 * effectScore);

  const aspProm = medianValue(aspiratedMeasurements.map((item) => item.prominenceDb).filter((value) => Number.isFinite(value)));
  const controlProm = medianValue(controlMeasurements.map((item) => item.prominenceDb).filter((value) => Number.isFinite(value)));
  const prominence = Number.isFinite(aspProm) && Number.isFinite(controlProm)
    ? Math.round(clamp((controlProm - aspProm + 2) / 14, 0, 1) * 100)
    : 0;
  return {
    delta: Math.round(delta),
    duration: Math.round(effectScore),
    prominence,
    quality,
    auc: Number(auc.toFixed(3)),
    effect: Number(effect.toFixed(2)),
    outlier: robustAsp.outlier || robustControl.outlier,
    usedDistribution: true,
    aspMedian: Math.round(aspStats.median),
    controlMedian: Math.round(controlStats.median),
    aspStats,
    controlStats,
  };
}

