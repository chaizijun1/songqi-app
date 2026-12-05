import { clamp } from './dsp.js';

let sharedContext = null;
let currentAudio = null;
let currentObjectUrl = null;
let soundEnabled = true;

export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
}

export function getAudioContext() {
  if (!sharedContext) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error('这个浏览器不支持 Web Audio');
    sharedContext = new Ctx();
  }
  return sharedContext;
}

export async function ensureAudioRunning() {
  const context = getAudioContext();
  if (context.state === 'suspended') await context.resume();
  return context;
}

export async function acquireMicrophone() {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('这个浏览器不能使用麦克风。请用最新版 Chrome、Edge 或 Safari 打开。');
  }
  const wanted = {
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      channelCount: 1,
    },
  };
  try {
    return await navigator.mediaDevices.getUserMedia(wanted);
  } catch (error) {
    try {
      return await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      throw new Error(
        error?.name === 'NotAllowedError'
          ? '麦克风被关掉了。点地址栏旁边的麦克风图标，允许后再试。'
          : '没有找到可用的麦克风。检查一下设备，再试一次。',
      );
    }
  }
}

function releaseStream(stream) {
  if (!stream) return;
  for (const track of stream.getTracks()) track.stop();
}

function pickMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac', 'audio/wav'];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

function decodeAudio(context, arrayBuffer) {
  return new Promise((resolve, reject) => {
    const promise = context.decodeAudioData(arrayBuffer.slice(0), resolve, reject);
    if (promise?.then) promise.then(resolve).catch(reject);
  });
}

// Some tablets (especially iPad Safari) deliver a much lower input level than
// desktop microphones even at the same distance. Normalize only quiet clips;
// this preserves the noise-to-speech ratio and avoids boosting already-hot
// desktop recordings.
function normalizeInput(samples) {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]));
  if (peak <= 0.005 || peak >= 0.18) return { samples, gain: 1, peak };
  const gain = Math.min(4, 0.42 / peak);
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = Math.max(-1, Math.min(1, samples[i] * gain));
  return { samples: out, gain, peak };
}

export class Recorder {
  constructor(options = {}) {
    this.options = { maxDurationMs: 12000, silenceMs: 300, maxSpeechMs: 2400, autoStop: true, ...options };
    this.stream = null;
    this.recorder = null;
    this.chunks = [];
    this.analyser = null;
    this.source = null;
    this.raf = 0;
    this.startedAt = 0;
    this.autoStopped = false;
    this.finishing = false;
    this.hasSpeech = false;
    this.aboveCount = 0;
    this.vowelCount = 0;
    this.belowSince = 0;
    this.lastStrongVowelAt = 0;
    this.speechStartedAt = 0;
    this.peakDb = -90;
    this.belowSince = 0;
    this.baselineDb = -75;
    this.freq = null;
    this.context = null;
    this.resolveRecording = null;
    this.rejectRecording = null;
    this.onLevel = options.onLevel || null;
    this.onState = options.onState || null;
  }

  async start() {
    await ensureAudioRunning();
    this.stream = await acquireMicrophone();
    this.chunks = [];
    this.autoStopped = false;
    this.finishing = false;
    this.hasSpeech = false;
    this.aboveCount = 0;
    this.vowelCount = 0;
    this.belowSince = 0;
    this.lastStrongVowelAt = 0;
    this.speechStartedAt = 0;
    this.peakDb = -90;
    this.belowSince = 0;
    const mimeType = pickMimeType();
    try {
      this.recorder = new MediaRecorder(this.stream, mimeType ? { mimeType } : undefined);
    } catch (error) {
      releaseStream(this.stream);
      throw new Error('这个浏览器无法录音，换用 Chrome 或 Safari 再试。');
    }
    this.recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) this.chunks.push(event.data);
    };
    this.recorder.onerror = (event) => {
      this.rejectRecording?.(event.error || new Error('录音失败'));
      this.cleanup();
    };
    this.recorder.start(120);

    const context = getAudioContext();
    this.context = context;
    this.source = context.createMediaStreamSource(this.stream);
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.35;
    this.source.connect(this.analyser);
    this.data = new Float32Array(this.analyser.fftSize);
    this.freq = new Uint8Array(this.analyser.frequencyBinCount);
    this.startedAt = performance.now();
    this.calibrate();
    this.loop();
    this.onState?.('recording');
    this.resultPromise = new Promise((resolve, reject) => {
      this.resolveRecording = resolve;
      this.rejectRecording = reject;
    });
    this.maxTimer = window.setTimeout(() => {
      this.autoStopped = true;
      this.stop().catch(() => {});
    }, this.options.maxDurationMs);
    return this.resultPromise;
  }

  calibrate() {
    const samples = [];
    const begin = performance.now();
    const tick = () => {
      if (!this.analyser) return;
      this.analyser.getFloatTimeDomainData(this.data);
      let sum = 0;
      for (const sample of this.data) sum += sample * sample;
      const db = 20 * Math.log10(Math.sqrt(sum / this.data.length) + 1e-8);
      samples.push(db);
      if (performance.now() - begin < 220) requestAnimationFrame(tick);
      else {
        samples.sort((a, b) => a - b);
        this.baselineDb = Math.min(samples[Math.floor(samples.length * 0.5)] + 3, -45);
      }
    };
    requestAnimationFrame(tick);
  }

  loop = () => {
    if (!this.analyser || this.finishing) return;
    this.analyser.getFloatTimeDomainData(this.data);
    let sum = 0;
    for (const sample of this.data) sum += sample * sample;
    const db = 20 * Math.log10(Math.sqrt(sum / this.data.length) + 1e-8);
    this.peakDb = Math.max(this.peakDb, db);
    const range = Math.max(24, this.peakDb - this.baselineDb);
    const level = clamp((db - (this.baselineDb + 4)) / range, 0, 1);
    this.onLevel?.({ db, level });
    const threshold = Math.max(-46, this.baselineDb + 8);

    // Do not treat a click, breath, or room noise as "speech has started".
    // A stable vowel has substantial energy below ~1.2 kHz; a tap/breath is
    // mostly broadband high frequency. We wait for a few vowel-like frames
    // before arming the silence-based auto stop.
    this.analyser.getByteFrequencyData(this.freq);
    const binHz = this.context.sampleRate / 2 / this.freq.length;
    let lowBand = 0;
    let allBand = 0;
    for (let i = 1; i < this.freq.length; i++) {
      const value = this.freq[i] / 255;
      allBand += value;
      const hz = i * binHz;
      if (hz >= 100 && hz <= 1200) lowBand += value;
    }
    const lowRatio = lowBand / (allBand + 1e-6);
    const vowelLike = db > threshold && lowRatio >= 0.14;
    const strongVowel = vowelLike && db > threshold + 6 && lowRatio >= 0.18;
    if (vowelLike) {
      this.vowelCount++;
      if (this.vowelCount >= 3) this.hasSpeech = true;
    } else {
      this.vowelCount = 0;
    }
    if (strongVowel) {
      this.lastStrongVowelAt = performance.now();
      this.peakDb = Math.max(this.peakDb, db);
    }
    if (this.options.autoStop && this.hasSpeech) {
      const now = performance.now();
      if (!this.speechStartedAt) this.speechStartedAt = now;
      // A pause after a word should release the recording quickly. Use both
      // the last strong vowel and a peak-relative quiet gate so steady room
      // noise does not keep the recorder open.
      const quiet = db < Math.max(threshold, this.peakDb - 14);
      if (quiet) {
        if (!this.belowSince) this.belowSince = now;
      } else {
        this.belowSince = 0;
      }
      const silenceDone = (this.lastStrongVowelAt && now - this.lastStrongVowelAt > this.options.silenceMs)
        || (this.belowSince && now - this.belowSince > this.options.silenceMs);
      const speechTooLong = now - this.speechStartedAt > this.options.maxSpeechMs;
      if ((silenceDone || speechTooLong) && now - this.startedAt > 500) {
        this.autoStopped = true;
        this.stop().catch(() => {});
        return;
      }
    }
    this.raf = requestAnimationFrame(this.loop);
  };

  async stop() {
    if (this.finishing) return this.resultPromise || Promise.reject(new Error('录音正在结束'));
    this.finishing = true;
    window.clearTimeout(this.maxTimer);
    cancelAnimationFrame(this.raf);
    this.onState?.('processing');
    if (!this.recorder || this.recorder.state === 'inactive') {
      const error = new Error('没有开始录音。按一下麦克风按钮再试。');
      this.rejectRecording?.(error);
      this.cleanup();
      throw error;
    }
    const stopped = new Promise((resolve) => {
      this.recorder.addEventListener('stop', resolve, { once: true });
    });
    this.recorder.stop();
    await stopped;
    try {
      const blob = new Blob(this.chunks, { type: this.recorder.mimeType || 'audio/webm' });
      if (!blob.size) throw new Error('没有录到声音，靠近麦克风再试。');
      const arrayBuffer = await blob.arrayBuffer();
      const context = getAudioContext();
      const audioBuffer = await decodeAudio(context, arrayBuffer);
      const normalized = normalizeInput(audioBuffer.getChannelData(0));
      const copy = new Float32Array(normalized.samples.length);
      copy.set(normalized.samples);
      const url = URL.createObjectURL(blob);
      const result = {
        samples: copy,
        sampleRate: audioBuffer.sampleRate,
        duration: audioBuffer.duration,
        blob,
        url,
        mimeType: blob.type,
        autoStopped: this.autoStopped,
        hadSpeech: this.hasSpeech,
        inputGain: normalized.gain,
        inputPeak: normalized.peak,
      };
      this.resolveRecording?.(result);
      this.finishing = false;
      this.onState?.('done');
      this.cleanup();
      return result;
    } catch (error) {
      this.rejectRecording?.(error);
      this.finishing = false;
      this.onState?.('error');
      this.cleanup();
      throw error;
    }
  }

  cleanup() {
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.maxTimer);
    releaseStream(this.stream);
    this.stream = null;
    this.analyser = null;
    this.source = null;
    this.recorder = null;
  }

  cancel() {
    try {
      if (this.recorder && this.recorder.state !== 'inactive') this.recorder.stop();
    } catch {}
    this.cleanup();
  }
}

export function stopPlayback() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = '';
    currentAudio = null;
  }
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

export function playUrl(url, options = {}) {
  stopPlayback();
  currentObjectUrl = options.revoke ? url : null;
  currentAudio = new Audio(url);
  currentAudio.playbackRate = options.rate || 1;
  currentAudio.volume = options.volume ?? 1;
  const promise = currentAudio.play();
  if (promise?.catch) {
    return promise.catch(() => {
      if (options.fallbackText) return speak(options.fallbackText, options);
      throw new Error('音频没有播放成功');
    });
  }
  return Promise.resolve();
}

export function playModel(name, options = {}) {
  const base = window.__SONGQI_AUDIO_BASE__ || 'assets/audio/';
  return playUrl(base + encodeURIComponent(name) + '.mp3', options);
}

export function speak(text, options = {}) {
  if (typeof speechSynthesis === 'undefined') return Promise.resolve();
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = options.rate || 0.86;
  utterance.pitch = 1;
  const voices = speechSynthesis.getVoices();
  const chinese = voices.find((voice) => /zh[-_]CN/i.test(voice.lang)) || voices.find((voice) => /zh/i.test(voice.lang));
  if (chinese) utterance.voice = chinese;
  speechSynthesis.speak(utterance);
  return Promise.resolve();
}

export function playTone(frequency = 660, durationMs = 90, type = 'sine', volume = 0.035) {
  try {
    const context = getAudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.value = volume;
    oscillator.connect(gain);
    gain.connect(context.destination);
    const now = context.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    oscillator.start(now);
    oscillator.stop(now + durationMs / 1000 + 0.02);
  } catch {}
}

export function successChime() {
  if (!soundEnabled) return;
  playTone(660, 90, 'sine', 0.03);
  setTimeout(() => playTone(880, 140, 'sine', 0.028), 110);
}

export function softChime() {
  if (!soundEnabled) return;
  playTone(520, 100, 'sine', 0.02);
}

export class AirflowMeter {
  constructor() {
    this.stream = null;
    this.source = null;
    this.analyser = null;
    this.data = null;
    this.freq = null;
    this.context = null;
    this.baseline = 0;
    this.calibrated = false;
  }

  async start() {
    await ensureAudioRunning();
    this.stream = await acquireMicrophone();
    this.context = getAudioContext();
    this.source = this.context.createMediaStreamSource(this.stream);
    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.55;
    this.source.connect(this.analyser);
    this.data = new Float32Array(this.analyser.fftSize);
    this.freq = new Uint8Array(this.analyser.frequencyBinCount);
    await this.calibrate();
  }

  async calibrate(ms = 700) {
    const values = [];
    const begin = performance.now();
    return new Promise((resolve) => {
      const tick = () => {
        const sample = this.sample(true);
        values.push(sample.highDb);
        if (performance.now() - begin < ms) requestAnimationFrame(tick);
        else {
          values.sort((a, b) => a - b);
          this.baseline = values[Math.floor(values.length * 0.6)] ?? -80;
          this.calibrated = true;
          resolve();
        }
      };
      requestAnimationFrame(tick);
    });
  }

  sample(raw = false) {
    if (!this.analyser) return { level: 0, highDb: -100, totalDb: -100 };
    this.analyser.getByteFrequencyData(this.freq);
    const nyquist = this.context.sampleRate / 2;
    const binHz = nyquist / this.freq.length;
    let highSum = 0;
    let highCount = 0;
    let totalSum = 0;
    for (let i = 1; i < this.freq.length; i++) {
      const hz = i * binHz;
      const value = this.freq[i] / 255;
      totalSum += value;
      if (hz >= 1400 && hz <= 6500) {
        highSum += value;
        highCount++;
      }
    }
    const highAvg = highSum / Math.max(1, highCount);
    const totalAvg = totalSum / Math.max(1, this.freq.length - 1);
    const highDb = 20 * Math.log10(highAvg + 1e-5);
    const totalDb = 20 * Math.log10(totalAvg + 1e-5);
    const level = this.calibrated && !raw ? clamp((highDb - this.baseline - 1) / 17, 0, 1) : 0;
    return { level, highDb, totalDb };
  }

  stop() {
    releaseStream(this.stream);
    this.stream = null;
    this.analyser = null;
    this.source = null;
  }
}

export function formatDb(value) {
  return (value || 0).toFixed(1) + ' dB';
}
