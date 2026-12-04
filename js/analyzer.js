import {
  ANALYSIS_RATE,
  clamp,
  extractFrames,
  median,
  medianFilter,
  percentile,
  removeDC,
  resampleLinear,
  scoreClarity,
  scoreTone,
} from './dsp.js';

function detectBounds(frames) {
  const dbs = medianFilter(frames.map((frame) => frame.db), 1);
  const noiseFloor = percentile(dbs, 0.14);
  const peakDb = percentile(dbs, 0.98);
  if (peakDb < -55) return null;
  const threshold = Math.max(noiseFloor + 10, peakDb - 28, -58);
  const active = dbs.map((db) => db > threshold);
  let firstActive = -1;
  for (let i = 0; i < active.length - 1; i++) {
    if (active[i] && active[i + 1]) {
      firstActive = i;
      break;
    }
  }
  if (firstActive < 0) {
    firstActive = active.findIndex(Boolean);
    if (firstActive < 0) return null;
  }
  let end = active.length - 1;
  while (end > firstActive && !(active[end] && active[end - 1])) end--;
  if (end <= firstActive) return null;
  return { onset: firstActive, firstActive, end, threshold, noiseFloor, peakDb };
}

function vowelLike(frame, noiseFloor, vowelFloor) {
  return (
    frame.voicing >= 0.5 &&
    frame.db > vowelFloor &&
    frame.lowRatio >= 0.28 &&
    frame.hiRatio <= 0.52 &&
    frame.flatness <= 0.2
  );
}

/**
 * Locate the first stable vowel, not merely the first loud frame.
 * A tap, a breath, or a door click can be the first active frame; requiring
 * three consecutive vowel-like frames prevents those from becoming "the start
 * of the syllable".
 *
 * The search deliberately starts from firstActive, because a recording can
 * have a long hesitation before speech. The release point is found later by
 * backtracking only a short distance from this vowel.
 */
function findVowelOnset(frames, firstActive, end, noiseFloor, peakDb) {
  const start = Math.max(0, firstActive);
  const vowelFloor = Math.max(noiseFloor + 12, peakDb - 25, -55);
  for (let i = start; i <= end - 2; i++) {
    if (vowelLike(frames[i], noiseFloor, vowelFloor) && vowelLike(frames[i + 1], noiseFloor, vowelFloor) && vowelLike(frames[i + 2], noiseFloor, vowelFloor)) {
      return i;
    }
  }
  // A slightly looser two-frame fallback for quiet or breathy child voices.
  for (let i = start; i <= end - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (
      a.voicing >= 0.55 &&
      b.voicing >= 0.55 &&
      a.db > Math.max(vowelFloor - 4, noiseFloor + 10) &&
      a.lowRatio >= 0.24 &&
      a.hiRatio <= 0.48 &&
      b.hiRatio <= 0.48
    ) {
      return i;
    }
  }
  for (let i = start; i <= end; i++) {
    if (frames[i].voicing >= 0.6 && frames[i].db > vowelFloor) return i;
  }
  return null;
}

/**
 * Find the consonant release point by walking backwards from the vowel.
 * The lookback is capped at 300 ms: a click or breath two seconds earlier
 * cannot inflate the measured aspiration interval. This is the key correction
 * for hesitant recordings.
 */
function findReleaseFrame(frames, vowelFrame, noiseFloor) {
  const vowelFrames = frames.slice(vowelFrame, Math.min(frames.length, vowelFrame + 8));
  const vowelDb = percentile(vowelFrames.map((frame) => frame.db), 0.65);
  const releaseFloor = Math.max(noiseFloor + 6, vowelDb - 34, -55);
  const lookbackStart = Math.max(0, vowelFrame - 30); // 300 ms at 10 ms hop
  let release = vowelFrame;
  let gap = 0;
  const releaseLike = (frame) => (
    frame.db > releaseFloor &&
    (frame.hiRatio > 0.12 || frame.flatness > 0.035 || frame.zcr > 0.18)
  );
  for (let i = vowelFrame - 1; i >= lookbackStart; i--) {
    if (releaseLike(frames[i])) {
      release = i;
      gap = 0;
    } else {
      gap++;
      if (gap >= 2) break;
    }
  }
  if (release === vowelFrame && vowelFrame > 0 && releaseLike(frames[vowelFrame - 1])) {
    release = vowelFrame - 1;
  }
  return release;
}

function aggregateDb(frames) {
  if (!frames.length) return -100;
  const power = frames.reduce((sum, frame) => sum + 10 ** (frame.db / 10), 0) / frames.length;
  return 10 * Math.log10(power + 1e-12);
}

/**
 * Analyze one syllable or word beginning with the target initial.
 *
 * The core measure is release-to-voicing time. For stops that is VOT; for
 * affricates it is the frication/aspiration interval before the vowel. We also
 * measure the turbulence of that interval and compare it with the child's own
 * unaspirated baseline, because duration alone is not a complete description
 * of aspiration.
 */
export function analyzeRecording(inputSamples, sourceRate, target = {}) {
  if (!inputSamples || inputSamples.length < 80) {
    return { ok: false, reason: 'no-speech', message: '没有录到声音，再靠近麦克风试一次。' };
  }
  const samples = removeDC(resampleLinear(inputSamples, sourceRate, ANALYSIS_RATE));
  let peak = 0;
  let clippedSamples = 0;
  for (const sample of samples) {
    const absolute = Math.abs(sample);
    if (absolute > peak) peak = absolute;
    if (absolute >= 0.985) clippedSamples++;
  }
  if (peak < 0.002) {
    return { ok: false, reason: 'too-quiet', message: '声音太小了，看看麦克风有没有被挡住。' };
  }

  const extracted = extractFrames(samples);
  const { frames, paddedMs, hopMs } = extracted;
  const bounds = detectBounds(frames);
  if (!bounds) {
    return { ok: false, reason: 'no-speech', message: '没有捕捉到清楚的说话声，再试一次吧。' };
  }
  const { firstActive, end, noiseFloor, peakDb } = bounds;
  const vowelOnset = findVowelOnset(frames, firstActive, end, noiseFloor, peakDb);
  if (vowelOnset === null) {
    return { ok: false, reason: 'no-vowel', message: '没有找准韵母起点。先正常说一个字，不要只吹气或只发出噪音。' };
  }

  const releaseFrame = findReleaseFrame(frames, vowelOnset, noiseFloor);
  const durationMs = (end - releaseFrame) * hopMs;
  if (durationMs < 90) {
    return { ok: false, reason: 'too-short', message: '这个音太短了，完整地读出来再试一次。' };
  }

  const vowelFrame = vowelOnset;
  const noiseFrames = frames.slice(releaseFrame, Math.max(releaseFrame, vowelFrame));
  const vowelFrames = frames.slice(vowelFrame, Math.min(end + 1, vowelFrame + 18));
  const noiseDb = aggregateDb(noiseFrames);
  const vowelDb = percentile(vowelFrames.map((frame) => frame.db), 0.65);
  const prominenceDb = vowelDb - noiseDb;
  const presence = clamp((noiseDb - noiseFloor) / 18, 0, 1);
  const turbulenceFrames = noiseFrames.map((frame) => {
    const turbulence = clamp(frame.flatness * 2.2, 0, 1) * clamp(frame.hiRatio * 2.4, 0, 1) * (1 - clamp(frame.voicing, 0, 1));
    return turbulence;
  });
  const turbulence = turbulenceFrames.length ? turbulenceFrames.reduce((a, b) => a + b, 0) / turbulenceFrames.length : 0;
  const noiseMs = Math.max(0, (vowelFrame - releaseFrame) * hopMs);
  const noiseStrength = clamp(1 - prominenceDb / 36, 0, 1) * clamp(presence / 0.55, 0, 1);
  const burstFlux = percentile(noiseFrames.slice(0, 8).map((frame) => frame.flux), 0.9);

  const toneFrames = frames.slice(vowelFrame, Math.min(end + 1, vowelFrame + 32));
  const f0Values = toneFrames.filter((frame) => frame.voicing >= 0.45 && frame.f0 > 0).map((frame) => frame.f0);
  const tone = scoreTone(f0Values, target.tone || 1);

  const snrDb = vowelDb - noiseFloor;
  const clipping = peak >= 0.985 || clippedSamples > samples.length * 0.001;
  const clarity = scoreClarity({ snrDb, peak, durationMs, clipping, vowelFound: true });
  const confidenceIssues = [];
  if (snrDb < 12) confidenceIssues.push('环境噪音偏大');
  if (peak < 0.035) confidenceIssues.push('录音偏轻');
  if (clipping) confidenceIssues.push('音量过载');
  if (durationMs < 140) confidenceIssues.push('发音太短');
  const confidence = confidenceIssues.length >= 2 ? 'low' : confidenceIssues.length === 1 ? 'medium' : 'high';

  const startMs = Math.max(0, releaseFrame * hopMs - paddedMs);
  const vowelMs = Math.max(0, vowelFrame * hopMs - paddedMs);
  const endMs = Math.max(0, end * hopMs - paddedMs);

  return {
    ok: true,
    target,
    onsetMs: startMs,
    vowelOnsetMs: vowelMs,
    endMs,
    durationMs,
    votMs: Math.round(noiseMs),
    noiseMs: Math.round(noiseMs),
    noiseDb,
    vowelDb,
    prominenceDb,
    noiseStrength,
    turbulence,
    burstFlux,
    tone,
    clarity,
    confidence,
    confidenceIssues,
    snrDb,
    peak,
    clipping,
    noiseFloor,
    threshold: bounds.threshold,
    f0Values: f0Values.slice(0, 64),
    waveform: { samples, sampleRate: ANALYSIS_RATE },
    voicedRatio: toneFrames.length ? f0Values.length / toneFrames.length : 0,
  };
}

export { detectBounds, findVowelOnset, findReleaseFrame };
