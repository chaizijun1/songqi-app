import { Recorder, stopPlayback } from './audio.js';
import { store } from './store.js';
import { analyzeRecording } from './analyzer.js';
import { icon } from './icons.js';

export function micMarkup(options = {}) {
  const hint = options.hint || '按一下，准备好再读';
  return '<div class="mic-block" data-mic-block>' +
    '<div class="mic-orbit">' +
    '<span class="orbit-ring" aria-hidden="true"></span>' +
    '<button class="mic-button" type="button" data-mic-button aria-label="开始录音">' +
    '<span class="mic-wave" aria-hidden="true"></span>' +
    '<span class="mic-icon" data-mic-icon>' + icon('mic', 30) + '</span>' +
    '</button>' +
    '</div>' +
    '<p class="mic-hint" data-mic-hint>' + hint + '</p>' +
    '<p class="mic-error" data-mic-error hidden></p>' +
    '</div>';
}

export class MicRecorder {
  constructor(root, options = {}) {
    this.root = root;
    this.target = options.target || null;
    this.onResult = options.onResult || (() => {});
    this.onError = options.onError || (() => {});
    this.onState = options.onState || (() => {});
    this.maxDuration = options.maxDuration || 12000;
    this.maxSpeechMs = options.maxSpeechMs || 3500;
    this.autoStop = options.autoStop ?? (store.state.settings?.autoStopRecording !== false);
    this.button = root.querySelector('[data-mic-button]');
    this.hint = root.querySelector('[data-mic-hint]');
    this.error = root.querySelector('[data-mic-error]');
    this.icon = root.querySelector('[data-mic-icon]');
    this.state = 'idle';
    this.recorder = null;
    this.disposed = false;
    this.handleClick = this.handleClick.bind(this);
    this.button?.addEventListener('click', this.handleClick);
    this.setEnabled(options.enabled !== false);
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.button) this.button.disabled = !enabled;
  }

  setState(state, text) {
    this.state = state;
    if (!this.button) return;
    this.button.dataset.state = state;
    this.button.setAttribute('aria-label', state === 'recording' ? '停止录音' : state === 'done' ? '重新录音' : '开始录音');
    this.button.classList.toggle('is-recording', state === 'recording');
    this.button.classList.toggle('is-processing', state === 'processing');
    this.button.classList.toggle('is-done', state === 'done');
    if (this.icon) {
      this.icon.innerHTML = state === 'recording' ? icon('stop', 27) : state === 'done' ? icon('rotate', 27) : icon('mic', 30);
    }
    if (text && this.hint) this.hint.textContent = text;
    this.root.dataset.state = state;
    this.onState(state);
  }

  showError(message) {
    if (!this.error) return;
    this.error.textContent = message;
    this.error.hidden = !message;
  }

  async handleClick() {
    if (!this.enabled) return;
    if (this.state === 'recording') {
      try {
        await this.recorder?.stop();
      } catch (error) {
        this.fail(error);
      }
      return;
    }
    if (this.state === 'processing') return;
    await this.begin();
  }

  async begin() {
    if (this.disposed) return;
    stopPlayback();
    this.showError('');
    this.setState('recording', this.autoStop ? '正在听… 读完会自动停' : '正在听… 读完再点一下麦克风');
    this.button?.style.setProperty('--level', '0');
    const recorder = new Recorder({
      maxDuration: this.maxDuration,
      maxSpeechMs: this.maxSpeechMs,
      autoStop: this.autoStop,
      onState: (state) => {
        if (state === 'processing') this.setState('processing', '录音完成，正在分析…');
      },
      onLevel: ({ level }) => {
        this.button?.style.setProperty('--level', String(level.toFixed(3)));
      },
    });
    this.recorder = recorder;
    this.onState('started');
    try {
      const result = await recorder.start();
      if (this.disposed) return;
      this.setState('processing', '录音完成，正在分析…');
      if (!this.target) throw new Error('没有设置要练习的音。');
      const measurement = analyzeRecording(result.samples, result.sampleRate, this.target);
      if (!measurement.ok) {
        // Keep the recording so a parent can still listen to it.
        this.last = { recording: result, measurement };
        throw new Error(measurement.message || '没有捕捉到清楚的读音，再试一次。');
      }
      this.last = { recording: result, measurement };
      this.setState('done', '录音完成，已记录。点一下麦克风可以重录');
      this.onResult(this.last);
    } catch (error) {
      if (this.disposed) return;
      this.fail(error);
    } finally {
      this.recorder = null;
    }
  }

  fail(error) {
    const message = error?.message || '录音没有成功，再试一次。';
    this.showError(message);
    this.setState('error', '再试一次，读得慢一点也没关系');
    this.onError(error);
  }

  setBusy(busy) {
    this.setEnabled(!busy);
  }

  dispose() {
    this.disposed = true;
    this.button?.removeEventListener('click', this.handleClick);
    try {
      this.recorder?.cancel();
    } catch {}
    this.recorder = null;
  }
}
