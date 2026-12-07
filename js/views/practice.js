import { store } from '../store.js';
import { SOUNDS, ASPIRATED, WORDS } from '../data.js';
import { icon } from '../icons.js';
import { scoreToneClass, starsMarkup } from '../ui.js';

export function mountPractice(view) {
  const latest = store.state.latestReport;
  const weak = latest?.weak?.[0]?.aspirated || null;
  const focus = weak || 'p';
  const sound = SOUNDS[focus];
  const mastery = store.state.mastery;
  const practiced = store.state.practiceLog.length;
  const recent = store.state.practiceLog.slice(0, 4);

  view.innerHTML = '<section class="page-head practice-head">' +
    '<div><span class="kicker">' + icon('sparkles', 16) + ' 练习场</span><h1>把气，练成自己的小本领</h1><p class="lede">先吹，再听，再对比，最后放进词语里。每次 2–5 分钟，短一点更容易坚持。</p></div>' +
    '<div class="practice-head-card">' +
    '<span class="kicker">今日建议</span><strong>' + (weak ? '重点照顾 ' + focus : '从吹气开始') + '</strong>' +
    '<small>' + (weak ? sound.place + ' · ' + sound.cue : '先找到气流，再练字音') + '</small>' +
    '<a href="' + (weak ? '#/practice/pair?focus=' + focus : '#/practice/blow') + '">' + icon('arrow', 18) + '</a>' +
    '</div>' +
    '</section>' +

    '<section class="sound-strip card">' +
    '<div class="sound-strip-text"><span class="kicker">六个送气音</span><h2>今天想练哪一个？</h2><p>点一个音，直接进入对比练习。没有测评也可以练。</p></div>' +
    '<div class="sound-picker">' + ASPIRATED.map((initial) => {
      const item = mastery[initial];
      return '<a class="sound-pick ' + (initial === focus ? 'is-focus' : '') + '" href="#/practice/pair?focus=' + initial + '"><span class="sound-pick-letter">' + initial + '</span><span class="sound-pick-meta">' + (item ? item.best + ' 分' : '未练') + '</span></a>';
    }).join('') + '</div>' +
    '</section>' +

    '<section class="practice-grid">' +
    practiceCard('blow', '吹气热身', '让纸条飞起来', '用 2 秒稳稳的气流，把纸条吹起来。气流是送气音的地基。', '#/practice/blow', 'wind', 'sun', '1 分钟', ['气流', '热身']) +
    practiceCard('pair', '对比实验室', '听出那一口气', '八 / 趴、狗 / 口……先听，再录，看看自己两个音差多少。', '#/practice/pair?focus=' + focus, 'wave', 'teal', '三档 · 自选 1–90 组', ['对比', '核心']) +
    practiceCard('words', '词语闯关', '把气带进词语里', '从“苹果”到“气球”，一次读一个词。系统会用你的基线来评分。', '#/practice/words?focus=' + focus, 'book', 'coral', '三档 · 自选 4–20 词', ['词语', '迁移']) +
    practiceCard('ear', '听辨小游戏', '耳朵先过关', '听一个音，选出是 b 还是 p。先听得出，才更容易说得对。', '#/practice/ear', 'ear', 'violet', '2 分钟', ['听辨', '游戏']) +
    '</section>' +

    '<section class="section challenge-strip">' +
    '<div class="challenge-copy"><span class="kicker">挑战一下</span><h2>一口气，说一句绕口令</h2><p>把练好的气流放进句子里。这里不评分，只求慢、清楚、好玩。</p><a class="btn btn-ghost" href="#/practice/challenge">' + icon('flag', 18) + '去挑战</a></div>' +
    '<div class="twister-preview">' +
    '<span class="twister-num">01</span><p>吃葡萄不吐葡萄皮。</p><small>ch · p · t</small>' +
    '<span class="twister-num">02</span><p>七加一，七减一，加完减完等于几？</p><small>q · j</small>' +
    '</div>' +
    '</section>' +

    '<section class="section recent-practice">' +
    '<div class="section-head"><div><span class="kicker">练习记录</span><h2>最近练过</h2></div><a class="text-link" href="#/progress">全部记录 ' + icon('arrow', 16) + '</a></div>' +
    (recent.length ? '<div class="recent-list">' + recent.map((item) => '<div class="recent-item"><span class="recent-icon">' + icon(practiceIcon(item.type), 18) + '</span><span><strong>' + practiceTitle(item.type) + '</strong><small>' + (item.initial ? item.initial + ' 组 · ' : '') + relative(item.date) + '</small></span><span class="recent-score ' + scoreToneClass(item.score) + '">' + (item.score ?? '—') + '</span></div>').join('') + '</div>' : '<div class="card empty-state small-empty"><p>还没有练习记录。从吹气热身开始，先让纸条飞起来。</p><a class="btn btn-small btn-primary" href="#/practice/blow">开始第一次</a></div>') +
    '</section>' +
    '<p class="disclaimer">' + icon('info', 15) + ' 练习分数来自声学特征，主要用于比较孩子自己的变化。若孩子持续发音不清、伴随听力或构音问题，建议咨询言语治疗师或耳鼻喉科医生。</p>';

  return () => {};
}

function practiceCard(id, title, subtitle, text, href, iconName, color, time, tags) {
  return '<a class="practice-card ' + color + '" href="' + href + '">' +
    '<div class="practice-card-top"><span class="practice-icon">' + icon(iconName, 25) + '</span><span class="time-chip">' + icon('clock', 13) + time + '</span></div>' +
    '<span class="kicker">' + subtitle + '</span><h2>' + title + '</h2><p>' + text + '</p>' +
    '<div class="practice-card-foot"><span class="tag-row">' + tags.map((tag) => '<span>' + tag + '</span>').join('') + '</span><span class="go-arrow">' + icon('arrow', 19) + '</span></div>' +
    '</a>';
}

function relative(iso) {
  const date = new Date(iso);
  const now = new Date();
  const days = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(date.getFullYear(), date.getMonth(), date.getDate())) / 86400000);
  if (days <= 0) return '今天';
  if (days === 1) return '昨天';
  return days + ' 天前';
}

function practiceIcon(type) {
  return { blow: 'wind', pair: 'wave', words: 'book', ear: 'ear', challenge: 'flag' }[type] || 'sparkles';
}

function practiceTitle(type) {
  return { blow: '吹气热身', pair: '对比实验室', words: '词语闯关', ear: '听辨小游戏', challenge: '绕口令挑战' }[type] || '练习';
}
