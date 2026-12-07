import { store } from '../store.js';
import { PAIRS, SOUNDS, WORDS, ENCOURAGEMENTS, ASPIRATED } from '../data.js';
import { icon } from '../icons.js';
import { IS_PAID, PRO_URL } from '../edition.js';
import { mascotSvg, starsMarkup, scoreToneClass } from '../ui.js';

export function mountHome(view) {
  const latest = store.state.latestReport;
  const summary = store.latestAssessment();
  const streak = store.streak();
  const counts = store.sessionCount();
  const today = store.dayKey();
  const todayPractices = store.state.practiceLog.filter((item) => store.dayKey(new Date(item.date)) === today).length;
  const dailyGoal = store.dailyGoal();
  const todayPoints = store.todayPoints();
  const hasWeak = Boolean(latest?.weak?.length);
  const focus = latest?.weak?.[0]?.aspirated || 'p';
  const focusSound = SOUNDS[focus];
  const quote = ENCOURAGEMENTS[new Date().getDate() % ENCOURAGEMENTS.length];
  const name = store.state.profile?.name?.trim();
  const eyebrow = name ? name + ' · 普通话送气音专项' : '普通话 · 送气音专项';

  view.innerHTML = '<section class="hero" data-page-title="孩子发音不准？p/b、t/d、g/k 送气音测评与练习｜风声小站">' +
    '<div class="hero-copy">' +
    '<span class="eyebrow"><span class="eyebrow-dot"></span>' + eyebrow + '</span>' +
    '<h1>孩子发音不清，<br><span class="headline-mark">差在这一口气。</span></h1>' +
    '<p class="lede">孩子把“兔子”说成“肚子”，把“开门”说成“该门”，常与送气不足有关。先判断气流，再选择练习组。</p>' +
    '<div class="hero-actions">' +
    '<a class="btn btn-primary btn-large" href="#/assess">' + icon('mic', 21) + '先做 2–3 分钟测评</a>' +
    '<a class="btn btn-ghost btn-large" href="#/practice/blow">' + icon('wind', 21) + '先做吹气热身</a>' +
    '</div>' +
    '<ul class="trust-list"><li>' + icon('lock', 15) + '本地分析，不上传</li><li>' + icon('clock', 15) + '12 个音，约 2–3 分钟</li><li>' + icon('ear', 15) + '听得见的进步</li></ul>' +
    '</div>' +
    '<div class="hero-art">' +
    '<div class="hero-glow"></div>' +
    mascotSvg() +
    '<div class="float-tag tag-p"><span class="tag-letter">p</span><span><b>72 ms</b><small>一股清楚的气</small></span></div>' +
    '<div class="float-tag tag-q"><span class="tag-letter">q</span><span><b>气流条</b><small>比 j 长一点</small></span></div>' +
    '<div class="float-dots"><i></i><i></i><i></i></div>' +
    '</div>' +
    '</section>' +
    '<section class="mini-stats">' +
    '<div class="mini-stat"><span class="mini-icon warm">' + icon('flame', 20) + '</span><div><strong>' + (streak || 0) + ' 天</strong><small>连续练习</small></div></div>' +
    '<div class="mini-stat"><span class="mini-icon sun">' + icon('award', 20) + '</span><div><strong>' + (store.state.points || 0) + ' 分</strong><small>当前积分' + (todayPoints ? ' · 今日 +' + todayPoints : '') + '</small></div></div>' +
    '<div class="mini-stat"><span class="mini-icon teal">' + icon('wave', 20) + '</span><div><strong>' + (counts.assessmentCount || 0) + ' 次</strong><small>完成测评</small></div></div>' +
    '<div class="mini-quote">“' + quote + '”</div>' +
    '</section>' +
    (IS_PAID ? '' : '<section class="pro-cta"><div><span class="kicker">免费体验版</span><h2>完整题库与无限闯关见专业版。</h2><p>专业版包含 600 个词、90 对练习和无限闯关，一次购买支持 2 台设备。</p></div><div class="pro-cta-actions"><a class="btn btn-primary" href="' + PRO_URL + '">了解专业版 ' + icon('arrow', 17) + '</a><a class="text-link" href="/flagship.html">旗舰版 · 临床协作</a></div></section>') +
    '<section class="symptom-strip"><div class="symptom-head"><strong>家长常这样描述，不一定用“送气音”</strong><span>点一个最像的，直接去听差别</span></div><div class="symptom-chips"><a href="#/practice/pair?focus=t"><b>兔子→肚子</b> t/d</a><a href="#/practice/pair?focus=p"><b>苹果→饼果</b> p/b</a><a href="#/practice/pair?focus=k"><b>开门→该门</b> k/g</a><a href="#/practice/pair?focus=ch"><b>吃饭→知饭</b> ch/zh</a><a href="#/practice/pair?focus=q"><b>七→机</b> q/j</a><a href="#/practice/pair?focus=c"><b>菜→在</b> c/z</a></div></section>' +
    '</section>' +
    (summary ? renderProgressBanner(summary, latest) : renderFirstBanner()) +
    renderDailyGoal(dailyGoal) +
    '<section class="section">' +
    '<div class="section-head"><div><span class="kicker">今天想怎么练</span><h2>四扇小门，选一扇进去</h2></div><a class="text-link" href="#/practice">全部练习 ' + icon('arrow', 17) + '</a></div>' +
    '<div class="feature-grid">' +
    featureCard('assess', '测评', '2–3 分钟 · 12 个音', '看看你的送气音和不送气音分不分得开。', '#/assess', 'mic', 'coral') +
    featureCard('blow', '吹气热身', '1 分钟 · 让纸条飞', '先学会把气稳稳送出来，再放进字里。', '#/practice/blow', 'wind', 'sun') +
    featureCard('pair', '对比实验室', '90 组 · 三档', '八 / 趴、狗 / 口……自选组数，听一听差在哪。', '#/practice/pair', 'wave', 'teal') +
    featureCard('ear', '听辨小游戏', '5–90 轮 · 三档', '先听得出，才更容易说得对。', '#/practice/ear', 'ear', 'violet') +
    '</div>' +
    '</section>' +
    '<section class="split-section">' +
    '<div class="card plan-card">' +
    '<div class="card-topline"><span class="kicker">今日 5 分钟</span>' + (todayPractices ? '<span class="done-chip">' + icon('check', 14) + '今天已练 ' + todayPractices + ' 次</span>' : '<span class="soft-chip">还没开始</span>') + '</div>' +
    '<h2>' + (latest ? (hasWeak ? '把“' + focus + '”的气流再练稳一点' : '保持手感，把气流放进词语里') : '先找到自己的气流标尺') + '</h2>' +
    '<p class="muted">' + (latest ? (hasWeak ? '上一次测评里，' + focus + ' 组还有进步空间。今天不贪多，三小步就好。' : '这次六组都分得开。今天试试把清楚的气流带进词语和句子里。') : '测评会用孩子自己的不送气音做标尺，比死记毫秒数更公平。') + '</p>' +
    '<ol class="plan-list">' +
    '<li><span class="plan-num">1</span><div><strong>吹 3 口气</strong><small>纸条放在嘴前，每次 2 秒</small></div><a href="#/practice/blow">' + icon('chevron', 18) + '</a></li>' +
    '<li><span class="plan-num">2</span><div><strong>对比 ' + (focus || 'p') + ' 组</strong><small>' + (focusSound ? focusSound.cue : '先听再读') + '</small></div><a href="#/practice/pair?focus=' + focus + '">' + icon('chevron', 18) + '</a></li>' +
    '<li><span class="plan-num">3</span><div><strong>读 3 个词</strong><small>把气流带进词语里</small></div><a href="#/practice/words?focus=' + focus + '">' + icon('chevron', 18) + '</a></li>' +
    '</ol>' +
    '</div>' +
    '<div class="card why-card">' +
    '<span class="kicker">为什么是“送气”</span>' +
    '<h2>一口气，让字站起来</h2>' +
    '<p>普通话的 b / p、d / t、g / k、z / c、zh / ch、j / q，口型差不多，区别在放开时有没有一股气。气短了，两个音就黏在一起。</p>' +
    '<div class="sound-line">' +
    ['p', 't', 'k', 'c', 'ch', 'q'].map((initial) => '<span class="sound-token warm">' + initial + '</span>').join('') +
    '<span class="sound-arrow">送气</span>' +
    ['b', 'd', 'g', 'z', 'zh', 'j'].map((initial) => '<span class="sound-token">' + initial + '</span>').join('') +
    '</div>' +
    '<p class="tiny">小提示：把手背放在嘴前，读送气音时应该能感到一小股风。不是喊得更大声，而是把气送出来。</p>' +
    '</div>' +
    '</section>' +
    '<section class="section how-section">' +
    '<div class="section-head"><div><span class="kicker">我们怎么判断</span><h2>不看“像不像”，只看气够不够</h2></div></div>' +
    '<div class="how-grid">' +
    '<div class="how-card"><span class="how-icon">01</span><h3>先听自己的不送气音</h3><p>系统记录 b / d / g / z / zh / j 的“放开到出声”时间，当作孩子自己的标尺。</p></div>' +
    '<div class="how-card"><span class="how-icon">02</span><h3>再看送气音多出多少</h3><p>p / t / k / c / ch / q 应该明显更长、更有气流。我们比较同一个人两个音的差。</p></div>' +
    '<div class="how-card"><span class="how-icon">03</span><h3>最后给一个能练的动作</h3><p>每次反馈只给一个动作：吹纸条、摸手背、慢一点读。</p></div>' +
    '</div>' +
    '<p class="disclaimer">' + icon('info', 15) + ' 这是一个送气音专项练习工具，不是普通话水平测试（PSC）。分数用于观察变化和选择练习，不替代老师或言语治疗师的专业评估。</p>' +
    '</section>';
  return () => {};
}

function renderProgressBanner(summary, latest) {
  const weak = summary.weak || [];
  const weakText = weak.length ? weak.map((initial) => SOUNDS[initial]?.short || initial).join('、') : '都很稳';
  return '<a class="progress-banner" href="#/report">' +
    '<span class="progress-orb ' + scoreToneClass(summary.overall) + '"><strong>' + summary.overall + '</strong><small>上次</small></span>' +
    '<span class="progress-copy"><span class="kicker">上次测评 · ' + relative(summary.date) + '</span><strong>送气清晰度 ' + summary.aspiration + ' 分</strong><small>重点练：' + weakText + '。看看完整报告和练习计划。</small></span>' +
    '<span class="progress-arrow">' + icon('arrow', 21) + '</span>' +
    '</a>';
}

function renderFirstBanner() {
  return '<div class="first-banner">' +
    '<span class="first-icon">' + icon('target', 24) + '</span>' +
    '<div><strong>第一次来？先做一次小测评。</strong><small>不用准备，读 12 个字就好。系统会记住你的不送气音，作为以后的标尺。</small></div>' +
    '<a class="btn btn-small btn-primary" href="#/assess">开始测评</a>' +
    '</div>';
}

function featureCard(id, title, meta, text, href, iconName, color) {
  return '<a class="feature-card ' + color + '" href="' + href + '">' +
    '<div class="feature-top"><span class="feature-icon">' + icon(iconName, 24) + '</span><span class="feature-meta">' + meta + '</span></div>' +
    '<h3>' + title + '</h3><p>' + text + '</p><span class="feature-link">进去看看 ' + icon('arrow', 16) + '</span>' +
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

function renderDailyGoal(goal) {
  const pct = Math.min(100, Math.round((goal.count / goal.targetSessions) * 100));
  const text = goal.met
    ? (goal.awarded ? '今日目标已达成，+5 积分已到账。' : '今日目标已达成，继续保持。')
    : '完成 3 次练习，覆盖至少 2 类，得 +5 积分。';
  return '<div class="daily-goal-strip">' +
    '<div class="daily-goal-copy"><span class="kicker">今日练习目标</span><strong>' + goal.count + ' / ' + goal.targetSessions + ' 次 · ' + goal.types + ' / ' + goal.targetTypes + ' 类</strong><small>' + text + '</small></div>' +
    '<div class="daily-goal-progress" aria-hidden="true"><span style="width:' + Math.max(4, pct) + '%"></span></div>' +
    '<a class="btn btn-small btn-ghost" href="#/practice">' + (goal.met ? '继续练' : '去完成') + '</a>' +
    '</div>';
}

