// Lightweight, dependency-free DSP for the aspiration coach.
// Everything here is deterministic and runs locally in the browser.

export const ANALYSIS_RATE = 16000;
export const FRAME_MS = 25;
export const HOP_MS = 10;
const FFT_SIZE = 1024;
const SILENCE_PAD_MS = 120;

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (a, b, t) => a + (b - a) * t;

export function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = clamp((sorted.length - 1) * p, 0, sorted.length - 1);
  const lo = Math.floor(index);
  const hi = Math.ceil(index);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (index - lo);
}

export function median(values) {
  return percentile(values, 0.5);
}

export function medianFilter(values, radius = 1) {
  return values.map((_, i) => {
    const start = Math.max(0, i - radius);
    const end = Math.min(values.length, i + radius + 1);
    return median(values.slice(start, end));
  });
}

export function resampleLinear(samples, sourceRate, targetRate = ANALYSIS_RATE) {
  if (sourceRate === targetRate) return Float32Array.from(samples);
  const ratio = sourceRate / targetRate;
  const length = Math.max(1, Math.round(samples.length / ratio));
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const i1 = Math.min(samples.length - 1, i0 + 1);
    const t = pos - i0;
    out[i] = samples[i0] * (1 - t) + samples[i1] * t;
  }
  return out;
}

export function removeDC(samples) {
  let mean = 0;
  for (let i = 0; i < samples.length; i++) mean += samples[i];
  mean /= Math.max(1, samples.length);
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] - mean;
  return out;
}

export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const angle = (-2 * Math.PI) / len;
    const wRe = Math.cos(angle);
    const wIm = Math.sin(angle);
    for (let i = 0; i < n; i += len) {
      let curRe = 1;
      let curIm = 0;
      for (let j = 0; j < len / 2; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + len / 2] * curRe - im[i + j + len / 2] * curIm;
        const vIm = re[i + j + len / 2] * curIm + im[i + j + len / 2] * curRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + len / 2] = uRe - vRe;
        im[i + j + len / 2] = uIm - vIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe;
        curRe = nextRe;
      }
    }
  }
}

function hannWindow(size) {
  const window = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    window[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1));
  }
  return window;
}

const HANN = hannWindow(FFT_SIZE);
const FRAME_SIZE = Math.round((ANALYSIS_RATE * FRAME_MS) / 1000);

function frameSpectrum(frame) {
  const re = new Float32Array(FFT_SIZE);
  const im = new Float32Array(FFT_SIZE);
  for (let i = 0; i < frame.length; i++) re[i] = frame[i] * HANN[i];
  fft(re, im);
  const power = new Float32Array(FFT_SIZE / 2 + 1);
  const magnitude = new Float32Array(FFT_SIZE / 2 + 1);
  for (let i = 0; i < power.length; i++) {
    power[i] = re[i] * re[i] + im[i] * im[i];
    magnitude[i] = Math.sqrt(power[i]);
  }
  return { power, magnitude };
}

function voicingAndPitch(frame) {
  // Normalized autocorrelation. Direct evaluation is plenty fast for 25 ms frames.
  const minLag = Math.floor(ANALYSIS_RATE / 600);
  const maxLag = Math.min(Math.floor(ANALYSIS_RATE / 70), Math.floor(frame.length * 0.72));
  let best = 0;
  let bestLag = 0;
  let energy = 0;
  for (let i = 0; i < frame.length; i++) energy += frame[i] * frame[i];
  if (energy < 1e-10) return { voicing: 0, f0: 0 };
  for (let lag = minLag; lag <= maxLag; lag++) {
    let dot = 0;
    let e1 = 0;
    let e2 = 0;
    const end = frame.length - lag;
    for (let i = 0; i < end; i++) {
      const a = frame[i];
      const b = frame[i + lag];
      dot += a * b;
      e1 += a * a;
      e2 += b * b;
    }
    const denom = Math.sqrt(e1 * e2) + 1e-12;
    const corr = dot / denom;
    if (corr > best) {
      best = corr;
      bestLag = lag;
    }
  }
  return { voicing: clamp(best, 0, 1), f0: bestLag ? ANALYSIS_RATE / bestLag : 0 };
}

/**
 * Extract interpretable frame-level features.
 * @param {Float32Array} input samples at ANALYSIS_RATE
 */
export function extractFrames(input) {
  const samples = new Float32Array(input.length + Math.round((ANALYSIS_RATE * SILENCE_PAD_MS) / 1000));
  samples.set(input, Math.round((ANALYSIS_RATE * SILENCE_PAD_MS) / 1000));
  const hop = Math.round((ANALYSIS_RATE * HOP_MS) / 1000);
  const frameCount = Math.max(1, 1 + Math.floor((samples.length - FRAME_SIZE) / hop));
  const frames = [];
  const freqs = Array.from({ length: FFT_SIZE / 2 + 1 }, (_, i) => (i * ANALYSIS_RATE) / FFT_SIZE);
  let previousMagnitude = null;

  for (let index = 0; index < frameCount; index++) {
    const start = index * hop;
    const raw = samples.subarray(start, start + FRAME_SIZE);
    let sumSquares = 0;
    let zeroCrossings = 0;
    let previousSign = raw[0] >= 0 ? 1 : -1;
    for (let i = 0; i < raw.length; i++) {
      sumSquares += raw[i] * raw[i];
      const sign = raw[i] >= 0 ? 1 : -1;
      if (sign !== previousSign) zeroCrossings++;
      previousSign = sign;
    }
    const rms = Math.sqrt(sumSquares / raw.length);
    const db = 20 * Math.log10(rms + 1e-9);
    const { power, magnitude } = frameSpectrum(raw);

    let total = 0;
    let high = 0;
    let low = 0;
    let weighted = 0;
    let logSum = 0;
    let spectralBins = 0;
    for (let i = 1; i < power.length; i++) {
      const p = power[i] + 1e-12;
      total += p;
      logSum += Math.log(p);
      spectralBins++;
      weighted += freqs[i] * p;
      if (freqs[i] >= 2000 && freqs[i] < 7500) high += p;
      if (freqs[i] >= 80 && freqs[i] < 1200) low += p;
    }
    const flatness = Math.exp(logSum / Math.max(1, spectralBins)) / (total / Math.max(1, spectralBins) + 1e-12);
    let flux = 0;
    if (previousMagnitude) {
      let numerator = 0;
      let denominator = 0;
      for (let i = 1; i < magnitude.length; i++) {
        numerator += Math.max(0, magnitude[i] - previousMagnitude[i]);
        denominator += previousMagnitude[i];
      }
      flux = numerator / (denominator + 1e-9);
    }
    previousMagnitude = magnitude;

    const { voicing, f0 } = voicingAndPitch(raw);
    frames.push({
      index,
      tMs: index * HOP_MS,
      db,
      rms,
      zcr: zeroCrossings / Math.max(1, raw.length - 1),
      centroid: weighted / (total + 1e-12),
      flatness: clamp(flatness, 0, 1),
      hiRatio: high / (total + 1e-12),
      lowRatio: low / (total + 1e-12),
      flux: clamp(flux, 0, 4),
      voicing,
      f0,
    });
  }

  return {
    frames,
    durationMs: Math.max(0, input.length / ANALYSIS_RATE * 1000),
    paddedMs: SILENCE_PAD_MS,
    sampleRate: ANALYSIS_RATE,
    hopMs: HOP_MS,
  };
}

export function medianTrack(frames, key = 'f0') {
  return medianFilter(frames.map((f) => f[key]), 1);
}

export function semitone(value, reference) {
  if (!value || !reference) return 0;
  return 12 * Math.log2(value / reference);
}

/**
 * Analyse F0 movement and compare against a Mandarin tone target.
 * Absolute register is not graded; the shape is. Octave jumps and creaky
 * outliers are removed because children's voices produce many of them.
 */
export function scoreTone(f0Values, expectedTone) {
  const raw = [];
  for (const value of f0Values) {
    if (Number.isFinite(value) && value >= 60 && value <= 800) raw.push(value);
  }
  if (raw.length < 5) {
    return { score: null, detected: null, contour: [], features: null, reason: 'pitch-too-short' };
  }
  const roughMedian = median(raw);
  let clean = raw.filter((value) => value >= roughMedian * 0.56 && value <= roughMedian * 1.78);
  if (clean.length < 5) clean = raw;
  clean = medianFilter(clean, 1);
  if (clean.length > 7) clean = clean.slice(2, -1);
  if (clean.length < 4) clean = medianFilter(raw, 1);
  const reference = median(clean);
  let st = clean.map((value) => clamp(semitone(value, reference), -8, 8));
  const n = st.length;
  const times = st.map((_, i) => i / Math.max(1, n - 1));
  const meanT = times.reduce((a, b) => a + b, 0) / n;
  const meanY = st.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (times[i] - meanT) * (st[i] - meanY);
    den += (times[i] - meanT) ** 2;
  }
  const slope = num / (den + 1e-9);
  const slopePerSec = slope / Math.max(0.08, (n - 1) * 0.01);
  const range = percentile(st, 0.9) - percentile(st, 0.1);
  const mean = (values) => values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
  const head = st.slice(0, Math.max(1, Math.round(n * 0.3)));
  const middle = st.slice(Math.round(n * 0.28), Math.max(Math.round(n * 0.28) + 1, Math.round(n * 0.72)));
  const tail = st.slice(Math.max(0, n - Math.max(1, Math.round(n * 0.3))));
  const start = mean(head);
  const mid = mean(middle);
  const end = mean(tail);
  const rise = end - start;
  const dip = (start + end) / 2 - mid;
  const minIndex = st.indexOf(Math.min(...st)) / Math.max(1, n - 1);

  const scores = {
    1: 100 * (
      0.4 * clamp(1 - Math.max(0, Math.abs(rise) - 1.8) / 3.4, 0, 1) +
      0.3 * clamp(1 - Math.max(0, range - 2.4) / 4.4, 0, 1) +
      0.3 * clamp(1 - Math.max(0, Math.abs(slopePerSec) - 10) / 25, 0, 1)
    ),
    2: 100 * (
      0.55 * clamp((rise - 0.7) / 3.0, 0, 1) +
      0.25 * clamp((end - mid + 1.0) / 2.2, 0, 1) +
      0.2 * clamp((end - start + 0.5) / 3.0, 0, 1)
    ),
    3: 100 * (
      0.5 * clamp((dip - 0.2) / 1.8, 0, 1) +
      0.25 * clamp((0.5 - mid) / 1.8, 0, 1) +
      0.25 * clamp((end - mid + 0.5) / 2.0, 0, 1)
    ),
    4: 100 * (
      0.55 * clamp((-rise - 0.3) / 2.6, 0, 1) +
      0.25 * clamp((mid - end + 0.5) / 2.2, 0, 1) +
      0.2 * clamp((start - end + 0.5) / 3.0, 0, 1)
    ),
  };
  let detected = 1;
  let best = -Infinity;
  for (const tone of [1, 2, 3, 4]) {
    if (scores[tone] > best) {
      best = scores[tone];
      detected = tone;
    }
  }
  const expected = Number(expectedTone);
  const score = scores[expected] === undefined ? null : Math.round(clamp(scores[expected], 0, 100));
  const contour = st.map((value, index) => ({ t: times[index], st: value }));
  return {
    score,
    detected,
    expected,
    contour,
    features: { slope, slopePerSec, range, start, mid, end, rise, dip, minIndex },
  };
}

export function scoreClarity({ snrDb, peak, durationMs, clipping, vowelFound }) {
  const snrScore = clamp((snrDb - 5) / 25, 0, 1);
  const levelScore = peak < 0.025 ? 0.15 : peak > 0.985 ? 0.35 : clamp((peak - 0.02) / 0.3, 0.2, 1);
  const durationScore = durationMs < 120 ? 0.2 : durationMs > 2600 ? 0.65 : 1;
  const vowelScore = vowelFound ? 1 : 0.3;
  const clipPenalty = clipping ? 0.72 : 1;
  return Math.round(100 * (0.45 * snrScore + 0.2 * levelScore + 0.15 * durationScore + 0.2 * vowelScore) * clipPenalty);
}
