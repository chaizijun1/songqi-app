import { TONGUE_TWISTERS } from '../data.js';
import { store } from '../store.js';
import { icon } from '../icons.js';
import { playModel, stopPlayback, Recorder, successChime } from '../audio.js';

export function mountChallenge(view) {
  document.body.classList.add('focus-mode');
  let activeRecorder = null;
  let activeIndex = null;
  let urls = [];
  const recorded = new Set();

  view.innerHTML = '<section class="challenge-page">' +
    '<div class="page-topbar"><a class="back-link" href="#/practice">' + icon('back', 18) + '练习场</a><span class="soft-chip">' + icon('flag', 14) + ' 绕口令挑战</span></div>' +
    '<header class="page-head compact-head"><div><span class="kicker">不评分 · 只求清楚</span><h1>一口气，说一句</h1><p class="lede">把练好的气流放进句子里。先听示范，再跟着读；可以录下来回放，听听送气音有没有溜走。</p></div><div class="challenge-stamp">' + icon('star', 24) + '<span>每读完一则<br>收集 1 颗星</span></div></header>' +
    '<div class="twister-list">' + TONGUE_TWISTERS.map((twister, index) => '<article class="twister-card card" data-twister="' + index + '">' +
      '<div class="twister-card-head"><span class="twister-index">0' + (index + 1) + '</span><div><h2>' + twister.title + '</h2><small>' + twister.note + '</small></div><span class="twister-icon">' + icon(index === 0 ? 'book' : index === 1 ? 'ear' : 'flame', 22) + '</span></div>' +
      '<p class="twister-text">' + twister.text + '</p>' +
      '<div class="twister-actions"><button class="listen-button" data-listen="' + index + '">' + icon('volume', 17) + '听示范</button><button class="listen-button quiet" data-slow="' + index + '">' + icon('play', 15) + '慢速</button><button class="record-twister" data-record="' + index + '">' + icon('mic', 16) + '录下我读的</button></div>' +
      '<div class="twister-record-status" data-rec-status="' + index + '"></div>' +
      '<div class="twister-audio" data-rec-audio="' + index + '"></div>' +
      '</article>').join('') + '</div>' +
    '<div class="challenge-note card"><span class="note-icon">' + icon('lightbulb', 20) + '</span><div><strong>小提示</strong><p>慢一点没关系。先把每个字读完整，再慢慢加速。如果孩子读得吃力，回到对比实验室，把最难的音单独练一练。</p></div></div>' +
    '<p class="disclaimer">' + icon('info', 15) + ' 挑战页不做自动评分，录音只在本页回放，刷新即清除。</p>' +
    '</section>';

  view.querySelectorAll('[data-listen]').forEach((button) => {
    button.addEventListener('click', () => {
      const twister = TONGUE_TWISTERS[Number(button.dataset.listen)];
      playModel(twister.audio);
    });
  });
  view.querySelectorAll('[data-slow]').forEach((button) => {
    button.addEventListener('click', () => {
      const twister = TONGUE_TWISTERS[Number(button.dataset.slow)];
      playModel(twister.audio, { rate: 0.76 });
    });
  });
  view.querySelectorAll('[data-record]').forEach((button) => {
    button.addEventListener('click', () => toggleRecord(Number(button.dataset.record)));
  });

  async function toggleRecord(index) {
    if (activeRecorder && activeIndex === index) {
      try {
        await activeRecorder.stop();
      } catch (error) {
        showError(index, error);
      }
      return;
    }
    if (activeRecorder) {
      try {
        activeRecorder.cancel();
      } catch {}
      resetButtons();
    }
    startRecord(index);
  }

  async function startRecord(index) {
    stopPlayback();
    activeIndex = index;
    setButtonsDisabled(index);
    const status = view.querySelector('[data-rec-status="' + index + '"]');
    status.innerHTML = '<span class="rec-dot"></span>正在听… 读完自动停';
    const button = view.querySelector('[data-record="' + index + '"]');
    button.classList.add('is-recording');
    button.innerHTML = icon('stop', 16) + '停止';
    const recorder = new Recorder({
      maxDuration: 12000,
      maxSpeechMs: 6000,
      silenceMs: 1200,
      onLevel: ({ level }) => {
        status.style.setProperty('--level', level.toFixed(2));
      },
    });
    activeRecorder = recorder;
    try {
      const result = await recorder.start();
      activeRecorder = null;
      activeIndex = null;
      resetButtons();
      status.innerHTML = '<span class="rec-done">' + icon('check', 14) + '</span>录好了，听一听自己的气流';
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.src = result.url;
      audio.preload = 'metadata';
      const holder = view.querySelector('[data-rec-audio="' + index + '"]');
      holder.replaceChildren(audio);
      urls.push(result.url);
      const buttonAgain = view.querySelector('[data-record="' + index + '"]');
      buttonAgain.innerHTML = icon('rotate', 16) + '再录一次';
      if (!recorded.has(index)) {
        recorded.add(index);
        store.recordPractice({ type: 'challenge', score: null, stars: 1 });
        successChime();
      }
    } catch (error) {
      activeRecorder = null;
      activeIndex = null;
      resetButtons();
      showError(index, error);
    }
  }

  function setButtonsDisabled(active) {
    view.querySelectorAll('[data-record]').forEach((button) => {
      const index = Number(button.dataset.record);
      button.disabled = index !== active;
      button.classList.toggle('is-recording', index === active);
    });
  }

  function resetButtons() {
    view.querySelectorAll('[data-record]').forEach((button) => {
      button.disabled = false;
      button.classList.remove('is-recording');
      if (!recorded.has(Number(button.dataset.record))) {
        button.innerHTML = icon('mic', 16) + '录下我读的';
      }
    });
  }

  function showError(index, error) {
    const status = view.querySelector('[data-rec-status="' + index + '"]');
    status.textContent = error?.message || '录音没有成功，再试一次。';
    status.classList.add('is-error');
    const button = view.querySelector('[data-record="' + index + '"]');
    button.innerHTML = icon('mic', 16) + '重新录';
  }

  return () => {
    try {
      activeRecorder?.cancel();
    } catch {}
    activeRecorder = null;
    for (const url of urls) URL.revokeObjectURL(url);
    urls = [];
    document.body.classList.remove('focus-mode');
    stopPlayback();
  };
}
