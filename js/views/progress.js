import { store, formatDate, relativeDate, DAY_LABELS } from '../store.js';
import { SOUNDS, ASPIRATED, PAIRS } from '../data.js';
import { icon } from '../icons.js';
import { starsMarkup, scoreToneClass, ringGauge } from '../ui.js';

export function mountProgress(view, ctx) {
  const state = store.state;
  const sessions = state.sessions || [];
  const assessments = sessions.filter((item) => item.type === 'assessment' && item.algorithmVersion === 6);
  const practices = state.practiceLog || [];
  const streak = store.streak();
  const mastery = state.mastery || {};
  const baseline = state.baseline || {};
  const latest = assessments[0] || null;
  const points = state.points || 0;
  const todayPoints = store.todayPoints();
  const dailyGoal = store.dailyGoal();
  const ledger = state.pointsLedger || [];
  const bestScore = state.assessmentBest;
  const today = new Date();
  const week = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const key = store.dayKey(date);
    const count = (state.activity[key] || 0);
    week.push({ date, key, count, label: DAY_LABELS[date.getDay()] });
  }
  const maxCount = Math.max(1, ...week.map((day) => day.count));
  const trend = assessments.slice(0, 8).reverse();
  const trendPoints = trend.map((item, index) => {
    const x = trend.length === 1 ? 50 : 6 + (index / (trend.length - 1)) * 88;
    const y = 92 - (item.overall / 100) * 78;
    return { x, y, item };
  });
  const trendPath = trendPoints.map((point, index) => (index === 0 ? 'M' : 'L') + point.x.toFixed(1) + ' ' + point.y.toFixed(1)).join(' ');
  const recent = [...assessments.map((item) => ({ ...item, kind: 'assessment' })), ...practices.map((item) => ({ ...item, kind: 'practice' }))].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

  view.innerHTML = '<section class="progress-page">' +
    '<header class="page-head progress-head"><div><span class="kicker">' + icon('chart', 16) + ' 成长记录</span><h1>一点一点，把话说清楚</h1><p class="lede">这里记录的是你自己的变化，不是和别人比较。每一次练习都算数。</p></div><div class="progress-actions"><button class="btn btn-ghost" data-print>' + icon('printer', 17) + '打印</button><a class="btn btn-primary" href="#/assess">' + icon('mic', 18) + '重新测评</a></div></header>' +

    '<div class="stat-cards">' +
    statCard('flame', streak + ' 天', '连续练习', '今天也算哦') +
    statCard('award', points + ' 分', '总积分', todayPoints ? '今天 +' + todayPoints : '练习和进步') +
    statCard('mic', (assessments.length || 0) + ' 次', '完成测评', latest ? '最近 ' + relativeDate(latest.date) : '还没有测评') +
    statCard('sparkles', (practices.length || 0) + ' 次', '专项练习', '吹气、对比、词语') +
    '</div>' +

    '<div class="progress-grid points-overview">' +
    '<div class="card daily-goal-card"><div class="card-topline"><span class="kicker">每日练习目标</span><span class="soft-chip">' + (dailyGoal.awarded ? '已得 +5' : (dailyGoal.met ? '已达成' : '+5 积分')) + '</span></div><h2>' + (dailyGoal.met ? '今天的练习目标完成了' : '再练一点点') + '</h2><div class="goal-count"><strong>' + dailyGoal.count + '</strong><span>/ ' + dailyGoal.targetSessions + ' 次</span><small>覆盖 ' + dailyGoal.types + ' / ' + dailyGoal.targetTypes + ' 类</small></div><div class="goal-progress"><span style="width:' + Math.max(4, Math.min(100, Math.round((dailyGoal.count / dailyGoal.targetSessions) * 100))) + '%"></span></div><p class="tiny">完成 3 次练习、至少覆盖 2 类，得 +5 积分。首次做某类练习还有完成分和高质量奖励。</p></div>' +
    '<div class="card ledger-card"><div class="card-topline"><span class="kicker">积分记录</span><span class="soft-chip">' + (bestScore !== null && bestScore !== undefined ? '最好 ' + bestScore + ' 分' : '还没有测评') + '</span></div><h2>' + (ledger.length ? '最近获得' : '还没有积分') + '</h2>' +
    (ledger.length ? '<div class="points-ledger">' + ledger.slice(0, 6).map((entry) => '<div class="ledger-row"><span class="ledger-mark ' + (entry.points > 0 ? 'plus' : 'minus') + '">' + (entry.points > 0 ? '+' : '') + entry.points + '</span><div><strong>' + entry.reason + '</strong><small>' + relativeDate(entry.date) + (entry.score !== undefined ? ' · ' + entry.score + ' 分' : '') + '</small></div></div>').join('') + '</div>' : '<div class="trend-empty small"><span>' + icon('award', 24) + '</span><p>完成练习或测评进步后，积分会记在这里。</p><a class="btn btn-small btn-primary" href="#/practice">去练习</a></div>') +
    '<p class="points-rules-note">练习：每类第一次完成 +1，75 分以上 +1，90 分以上 +2；每日 3 次、覆盖 2 类再 +5。测评：首次只建基线；之后只有刷新个人最好且进步至少 2 分才计分；低分且没有进步每天最多 −1，积分不低于 0。</p>' +
    '</div>' +
    '</div>' +

    '<div class="progress-grid">' +
    '<div class="card activity-card"><div class="card-topline"><span class="kicker">这一周</span><span class="soft-chip">' + week.reduce((sum, day) => sum + day.count, 0) + ' 次练习</span></div><h2>每天一点点</h2><div class="week-chart">' + week.map((day) => '<div class="week-day ' + (day.count ? 'has-activity' : '') + '"><div class="week-bar-wrap"><span class="week-bar" style="height:' + (day.count ? 18 + (day.count / maxCount) * 62 : 5) + '%"></span></div><strong>' + (day.key === store.dayKey() ? '今' : day.label) + '</strong><small>' + (day.count || '') + '</small></div>').join('') + '</div></div>' +
    '<div class="card trend-card"><div class="card-topline"><span class="kicker">综合分趋势</span><span class="soft-chip">' + (trend.length ? trend.length + ' 次测评' : '等待第一次') + '</span></div><h2>' + (trend.length >= 2 ? '往上走一点点' : '先留下第一个点') + '</h2>' +
    (trend.length >= 2 ? '<div class="trend-wrap"><svg class="trend-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="测评分数趋势"><path d="M6 92H94" class="trend-axis"/><path d="' + trendPath + '" class="trend-line"/>' + trendPoints.map((point) => '<circle cx="' + point.x + '" cy="' + point.y + '" r="2.6" class="trend-dot"/>').join('') + '</svg><div class="trend-labels"><span>' + formatDate(trend[0].date) + '</span><span>' + formatDate(trend[trend.length - 1].date) + '</span></div></div>' : trend.length === 1 ? '<div class="trend-single"><span class="trend-single-score ' + scoreToneClass(trend[0].overall) + '">' + trend[0].overall + '</span><strong>第一次测评</strong><small>' + formatDate(trend[0].date) + ' · 下一次测评后，这里会画出你的变化</small><a class="text-link" href="#/assess">再测一次 ' + icon('arrow', 15) + '</a></div>' : '<div class="trend-empty"><span>' + icon('chart', 28) + '</span><p>完成一次测评后，这里会出现你的分数变化。</p><a class="btn btn-small btn-primary" href="#/assess">去测评</a></div>') +
    '</div>' +
    '</div>' +

    '<div class="progress-grid two">' +
    '<div class="card mastery-card"><div class="card-topline"><span class="kicker">六个送气音</span><span class="soft-chip">最好成绩</span></div><h2>哪一口气最稳</h2><div class="mastery-list">' + ASPIRATED.map((initial) => {
      const item = mastery[initial];
      const value = item?.best || 0;
      return '<div class="mastery-row"><span class="mastery-initial warm">' + initial + '</span><div class="mastery-track"><span class="' + scoreToneClass(value) + '" style="width:' + Math.max(3, value) + '%"></span></div><strong class="' + scoreToneClass(value) + '">' + (value || '--') + '</strong><small>' + (item ? item.attempts + ' 次' : '未练') + '</small></div>';
    }).join('') + '</div><p class="tiny">分数来自送气音的时长、气流强度和与不送气音的对比。</p></div>' +

    '<div class="card baseline-card"><div class="card-topline"><span class="kicker">你的气流标尺</span><span class="soft-chip">不送气基线</span></div><h2>拿自己的声音做比较</h2>' +
    (Object.keys(baseline).length ? '<div class="baseline-list">' + PAIRS.map((pair) => {
      const b = baseline[pair.control];
      return '<div class="baseline-row"><span class="baseline-initial">' + pair.control + '</span><span class="baseline-char">' + pair.items[pair.control].char + '</span><strong>' + (b ? Math.round(b.noiseMs) + ' ms' : '--') + '</strong><small>' + (b ? relativeDate(b.updatedAt) + '更新' : '还没录') + '</small></div>';
    }).join('') + '</div>' : '<div class="trend-empty"><span>' + icon('target', 26) + '</span><p>先做一次测评，或去对比实验室读一组，系统会存下你的不送气音。</p><a class="btn btn-small btn-primary" href="#/practice/pair">去校准</a></div>') +
    '<p class="tiny">基线越稳定，词语练习的评分就越贴合孩子自己的说话习惯。</p></div>' +
    '</div>' +

    '<div class="card recent-card"><div class="card-topline"><span class="kicker">最近发生</span><a class="text-link" href="#/practice">去练习 ' + icon('arrow', 15) + '</a></div><h2>练习脚印</h2>' +
    (recent.length ? '<div class="history-list">' + recent.map((item) => '<div class="history-row"><span class="history-icon">' + icon(item.kind === 'assessment' ? 'mic' : practiceIcon(item.type), 18) + '</span><div class="history-main"><strong>' + (item.kind === 'assessment' ? '送气小测评' : practiceTitle(item.type)) + '</strong><small>' + relativeDate(item.date) + (item.weak?.length ? ' · 重点 ' + item.weak.join('、') : '') + (item.initial && item.kind === 'practice' ? ' · ' + item.initial + ' 组' : '') + '</small></div><span class="history-score ' + scoreToneClass(item.overall ?? item.score) + '">' + (item.overall ?? item.score ?? '—') + '</span></div>').join('') + '</div>' : '<div class="empty-state small-empty"><p>还没有记录。完成一次测评或练习，这里就会长出小脚印。</p></div>') +
    '</div>' +
    '<p class="disclaimer">' + icon('info', 15) + ' 成长记录只保存在这台设备的浏览器里。清理浏览器数据会同时清掉记录。</p>' +
    '</section>';

  view.querySelector('[data-print]')?.addEventListener('click', () => window.print());
  return () => {};
}

function statCard(iconName, value, label, note) {
  return '<div class="stat-card"><span class="stat-icon">' + icon(iconName, 21) + '</span><div><strong>' + value + '</strong><small>' + label + '</small><em>' + note + '</em></div></div>';
}

function practiceIcon(type) {
  return { blow: 'wind', pair: 'wave', words: 'book', ear: 'ear', challenge: 'flag' }[type] || 'sparkles';
}

function practiceTitle(type) {
  return { blow: '吹气热身', pair: '对比实验室', words: '词语闯关', ear: '听辨小游戏', challenge: '绕口令挑战' }[type] || '练习';
}
