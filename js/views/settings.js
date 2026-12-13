import { store } from '../store.js';
import { icon } from '../icons.js';
import { toast, confirmDanger } from '../ui.js';
import { setSoundEnabled, stopPlayback } from '../audio.js';
import { PRACTICE_GOAL, ASSESSMENT_TIERS, EFFECTIVE_PRACTICE } from '../points.js';
import { APP_VERSION_LABEL } from '../version.js';

export function mountSettings(view, ctx) {
  const state = store.state;
  const settings = state.settings || {};
  const threshold = Number(settings.effectiveScoreThreshold) || EFFECTIVE_PRACTICE.defaultThreshold;
  const effectiveCount = Number(state.effectivePractice?.count) || 0;
  const effectiveToday = Number(state.effectivePractice?.dayCount) || 0;
  let parentUnlocked = false;
  const redeemRate = Number(settings.pointsPerYuan) || 10;
  const redemptions = Array.isArray(state.redemptions) ? state.redemptions : [];
  const redemptionHtml = '<div class="redeem-box"><div class="redeem-head"><b>积分兑换</b><span data-redeem-balance>余额 ' + (Number(state.points) || 0) + ' 分</span></div><p class="tiny">汇率 <input type="number" min="1" max="1000" step="1" value="' + redeemRate + '" data-redeem-rate ' + (parentUnlocked ? '' : 'disabled') + '> 积分 = ¥1。兑换只做记录，不自动打款。</p><div class="redeem-row"><input type="number" min="1" step="1" max="' + (Number(state.points) || 0) + '" data-redeem-points placeholder="兑换多少积分"><span data-redeem-amount>¥0.00</span><button class="btn btn-small btn-primary" data-redeem disabled>兑换</button></div><small data-redeem-status>解锁家长密码后可兑换</small><div class="redeem-history" data-redeem-history>' + (redemptions.length ? redemptions.slice(0, 5).map((item) => '<div><span>' + String(item.date || '').slice(0, 10) + '</span><b>' + item.points + ' 积分</b><em>¥' + Number(item.amount || 0).toFixed(2) + '</em></div>').join('') : '<p class="tiny">还没有兑换记录。</p>') + '</div></div>';
  const baselineEntries = Object.entries(state.baseline || {}).filter(([, item]) => Number.isFinite(item?.noiseMs));
  const baselineText = baselineEntries.length
    ? baselineEntries.map(([initial, item]) => initial + ' ' + Math.round(item.noiseMs) + ' ms' + (item.n > 1 ? ' · ' + item.n + ' 次' : '')).join('、')
    : '还没有建立基线';
  view.innerHTML = '<section class="settings-page">' +
    '<div class="page-topbar"><a class="back-link" href="#/">' + icon('back', 18) + '首页</a><span class="soft-chip">' + icon('settings', 14) + ' 设置</span></div>' +
    '<header class="page-head compact-head"><div><span class="kicker">把这里变成你的小站</span><h1>设置与说明</h1><p class="lede">麦克风、数据、练习偏好都在这里。所有声音都只在当前设备上处理。</p></div></header>' +
    '<div class="settings-grid">' +
    '<div class="card settings-card"><div class="card-topline"><span class="kicker">小档案</span><span class="soft-chip">只存在本机</span></div><h2>怎么称呼你？</h2><label class="field"><span>名字或昵称</span><input data-name maxlength="16" placeholder="例如：小雨" value="' + escapeAttr(state.profile?.name || '') + '"></label><p class="tiny">名字会出现在首页问候里，只保存在这台设备上。</p></div>' +
    '<div class="card settings-card"><div class="card-topline"><span class="kicker">体验</span><span class="soft-chip">按你的习惯</span></div><h2>让练习更舒服</h2>' +
    toggle('reduceMotion', '减少动画', '如果孩子容易分心，可以关掉漂浮和脉冲动画。', settings.reduceMotion) +
    toggle('soundEffects', '提示音', '答对、完成时播放轻轻的提示音。', settings.soundEffects !== false) +
    toggle('autoStopRecording', '自动停录', '读完停顿约 0.3 秒自动结束；关掉后需要再点一次麦克风结束。', settings.autoStopRecording !== false) +
    toggle('autoNextQuestion', '测评自动下一题', '录音完成后自动进入下一个音；关掉后手动点“下一个”。', settings.autoNextQuestion !== false) +
    '<p class="tiny">麦克风处理：为了保留气流的高频细节，工具会请求关闭降噪和自动增益。不同浏览器可能不完全支持。</p></div>' +
    '<div class="card settings-card"><div class="card-topline"><span class="kicker">积分</span><span class="soft-chip">可兑换家庭奖励</span></div><h2>积分怎么来？</h2><p class="tiny">积分鼓励持续练习和真实进步，可兑换为家庭奖励记录；兑换只做记录，不自动打款，也不会因为版本升级清空。</p>' +
      '<div class="effective-control"><div class="effective-head"><b>有效练习分数线</b><span>当前 ' + threshold + ' 分 · 今日有效 ' + effectiveToday + ' 个 / 累计 ' + effectiveCount + ' 个</span></div><p class="tiny">只有达到这条线的练习才计入有效练习。建议：刚接触 60–70，能稳定完成 80，大多数练习稳定 85，要求较高 90。</p><div class="threshold-row">' + EFFECTIVE_PRACTICE.thresholds.map((n) => '<button class="threshold-chip ' + (n === threshold ? 'is-active' : '') + '" data-effective-threshold="' + n + '" ' + (parentUnlocked ? '' : 'disabled') + '>' + n + ' 分</button>').join('') + '</div><div class="parent-control"><input type="password" inputmode="numeric" maxlength="6" data-parent-pin placeholder="' + (settings.parentPinHash ? '输入家长密码解锁' : '设置 4–6 位家长密码') + '"><button class="btn btn-small btn-ghost" data-parent-action>' + (settings.parentPinHash ? '解锁修改' : '设置家长密码') + '</button><small data-parent-status>家长密码保护，孩子不能直接改分数线。</small></div><button class="text-link setup-reopen" data-open-setup>重新打开设置向导 ' + icon('arrow', 15) + '</button></div>' +
      '<div class="points-rule-list">' +
      '<div class="points-rule"><b>有效练习</b><span>达到分数线才算，按天重新累计；每个有效练习 +1，另外每 20 个 +5，每 50 个额外 +10，100 个再 +20，150 个再 +30。昨天拿过的节点，今天可以再拿。</span></div>' +
      '<div class="points-rule"><b>满分奖励</b><span>练习子项、吹气、测评或闯关单次达到 100 分，每次额外 +1 分；低于 100 不给。</span></div>' +
      '<div class="points-rule"><b>吹气热身</b><span>达到家长设置的有效练习分数线才计分（默认 85）；每天第一次达标 +5 分，之后每次达标 +1 分，次日重置。蜡烛要气量够大才会灭。</span></div>' +
      '<div class="points-rule"><b>每日目标</b><span>一天完成 ' + PRACTICE_GOAL.sessions + ' 次练习，并覆盖至少 ' + PRACTICE_GOAL.types + ' 类：额外 +' + PRACTICE_GOAL.bonus + '。</span></div>' +
      '<div class="points-rule"><b>测评</b><span>首次只建立基线，不加分；之后刷新个人最好且进步 ≥2 分，按档位 +' + ASSESSMENT_TIERS.filter((tier) => tier.points > 0).map((tier) => tier.min + '分档+' + tier.points).join(' / ') + '，再加最多 15 分进步奖励。每天只领一次；低于 40 且无进步最多扣 1 分。</span></div>' +
      '<div class="points-rule"><b>无限闯关</b><span>每 20 题块均分 ≥75：+5；100 题再 +15；200 题再 +30；完成本轮再 +20。每个模式每天的每个里程碑只计一次。</span></div>' +
      '<div class="points-rule muted"><b>不计分</b><span>重录、跳过、低于当前分数线的练习不计入有效练习。达到分数线的重复练习可以继续累计；每天重新累计，第二天同一个节点可以再次获得。</span></div>' +
    '</div>' + redemptionHtml + '</div>' +
    '<div class="card settings-card"><div class="card-topline"><span class="kicker">麦克风</span><span class="soft-chip">一拳距离</span></div><h2>先让麦克风听清楚</h2><ul class="check-list compact"><li>' + icon('check', 16) + '<span>把麦克风放在嘴巴前方约一拳远，不要正对着吹气口。</span></li><li>' + icon('check', 16) + '<span>先安静两秒，让页面完成环境校准。</span></li><li>' + icon('check', 16) + '<span>如果一直听不到，检查地址栏旁的麦克风权限。</span></li></ul><div class="settings-inline"><a class="btn btn-small btn-primary" href="#/practice/blow">' + icon('wind', 16) + '去吹气测试</a><a class="text-link" href="#/practice/pair">校准不送气基线 ' + icon('arrow', 15) + '</a></div></div>' +
    '<div class="card settings-card"><div class="card-topline"><span class="kicker">气流基线</span><span class="soft-chip">自动保存</span></div><h2>基线会一直保留</h2><p class="tiny">当前：' + baselineText + '。刷新页面、关闭浏览器或应用升级都不会清空它；只有你重新校准，或点下面的“清除基线”才会替换/删除。</p><div class="settings-inline"><a class="btn btn-small btn-primary" href="#/practice/pair?focus=p&recalibrate=1">' + icon('target', 16) + '重新校准</a><button class="btn btn-small btn-danger" data-clear-baseline' + (baselineEntries.length ? '' : ' disabled') + '>' + icon('trash', 15) + '清除基线</button></div></div>' +
    '<div class="card settings-card"><div class="card-topline"><span class="kicker">数据</span><span class="soft-chip">' + (state.sessions?.length || 0) + ' 次测评</span></div><h2>你的记录，你说了算</h2><p class="tiny">分数、积分、练习记录和基线保存在浏览器的 localStorage 里，并自动保留一份本机备份。录音不保存；换设备或清理站点数据前建议先“导出记录”。</p><div class="settings-inline"><button class="btn btn-small btn-ghost" data-import>' + icon('upload', 16) + '导入记录</button><input type="file" accept=".json,application/json" data-import-file hidden><button class="btn btn-small btn-ghost" data-export>' + icon('download', 16) + '导出记录</button><button class="btn btn-small btn-danger" data-reset>' + icon('trash', 15) + '清空所有数据</button></div></div>' +
    '</div>' +
    '<div class="card about-card"><span class="kicker">关于评分</span><h2>它测什么，不测什么</h2><div class="about-grid"><div><h3>会测</h3><p>送气音从“放开”到“出声”的长度、气流噪声的强度、送气与不送气之间的差、声调轮廓和录音清晰度。</p></div><div><h3>不会测</h3><p>它不做完整的普通话水平测试，也不替代言语治疗。构音器官、听力、语言理解等问题需要专业评估。</p></div></div><p class="tiny">评分是基于声学特征的参考值，会受麦克风、环境噪音和当天状态影响。看趋势比看单次分数更重要。</p><p class="tiny version-line">当前版本 ' + APP_VERSION_LABEL + '</p></div>' +
    '<p class="disclaimer">' + icon('lock', 15) + ' 隐私：不上传音频，不做声纹识别，不把录音写到磁盘。关闭页面后，本次录音即消失。</p>' +
    '</section>';

  const nameInput = view.querySelector('[data-name]');
  nameInput?.addEventListener('change', () => {
    store.updateProfile({ name: nameInput.value.trim() });
    toast('名字记住了');
  });
  view.querySelectorAll('[data-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.toggle;
      const current = key === 'soundEffects' ? settings.soundEffects !== false : Boolean(settings[key]);
      const next = !current;
      store.updateSettings({ [key]: next });
      settings[key] = next;
      button.classList.toggle('is-on', next);
      button.setAttribute('aria-pressed', String(next));
      applyPreferences();
    });
  });
  const pinInput = view.querySelector('[data-parent-pin]');
  const parentStatus = view.querySelector('[data-parent-status]');
  const thresholdButtons = view.querySelectorAll('[data-effective-threshold]');
  function refreshThresholdUI() {
    thresholdButtons.forEach((button) => {
      const value = Number(button.dataset.effectiveThreshold);
      button.classList.toggle('is-active', value === (Number(settings.effectiveScoreThreshold) || EFFECTIVE_PRACTICE.defaultThreshold));
      button.disabled = !parentUnlocked;
    });
  }
  view.querySelector('[data-open-setup]')?.addEventListener('click', () => window.dispatchEvent(new CustomEvent('songqi:open-setup')));
  view.querySelector('[data-parent-action]')?.addEventListener('click', async () => {
    const pin = pinInput?.value?.trim() || '';
    try {
      if (!settings.parentPinHash) {
        settings.parentPinHash = await store.setParentPin(pin);
        parentUnlocked = true;
        if (parentStatus) parentStatus.textContent = '家长密码已设置，可以调整分数线和兑换。';
        if (pinInput) pinInput.value = '';
        refreshThresholdUI();
        refreshRedeemUI();
      } else if (await store.verifyParentPin(pin)) {
        parentUnlocked = true;
        if (parentStatus) parentStatus.textContent = '已解锁，可以调整分数线和兑换。';
        if (pinInput) pinInput.value = '';
        refreshThresholdUI();
        refreshRedeemUI();
      } else {
        if (parentStatus) parentStatus.textContent = '密码不对，分数线保持锁定。';
      }
    } catch (error) {
      if (parentStatus) parentStatus.textContent = error.message || '设置失败';
    }
  });
  thresholdButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (!parentUnlocked) return;
      const value = Number(button.dataset.effectiveThreshold);
      store.updateSettings({ effectiveScoreThreshold: value });
      settings.effectiveScoreThreshold = value;
      refreshThresholdUI();
      if (parentStatus) parentStatus.textContent = '分数线已设为 ' + value + ' 分。';
    });
  });
  const redeemPointsInput = view.querySelector('[data-redeem-points]');
  const redeemAmount = view.querySelector('[data-redeem-amount]');
  const redeemButton = view.querySelector('[data-redeem]');
  const redeemRateSelect = view.querySelector('[data-redeem-rate]');
  const redeemStatus = view.querySelector('[data-redeem-status]');
  const redeemBalance = view.querySelector('[data-redeem-balance]');
  const redeemHistory = view.querySelector('[data-redeem-history]');
  function updateRedeemAmount() {
    const points = Number(redeemPointsInput?.value) || 0;
    const rate = Number(settings.pointsPerYuan) || 10;
    if (redeemAmount) redeemAmount.textContent = '¥' + (points / rate).toFixed(2);
  }
  function refreshRedeemUI() {
    const balance = Number(store.state.points) || 0;
    if (redeemBalance) redeemBalance.textContent = '余额 ' + balance + ' 分';
    if (redeemRateSelect) redeemRateSelect.disabled = !parentUnlocked;
    if (redeemButton) redeemButton.disabled = !parentUnlocked || balance <= 0;
    if (redeemPointsInput) redeemPointsInput.max = String(balance);
    if (redeemStatus) redeemStatus.textContent = parentUnlocked ? '已解锁，可以兑换。' : '解锁家长密码后可兑换';
    updateRedeemAmount();
  }
  function renderRedeemHistory() {
    if (!redeemHistory) return;
    const list = Array.isArray(store.state.redemptions) ? store.state.redemptions : [];
    redeemHistory.innerHTML = list.length ? list.slice(0, 5).map((item) => '<div><span>' + String(item.date || '').slice(0, 10) + '</span><b>' + item.points + ' 积分</b><em>¥' + Number(item.amount || 0).toFixed(2) + '</em></div>').join('') : '<p class="tiny">还没有兑换记录。</p>';
  }
  redeemPointsInput?.addEventListener('input', updateRedeemAmount);
  redeemRateSelect?.addEventListener('change', () => {
    if (!parentUnlocked) return;
    const rate = Number(redeemRateSelect.value);
    if (!Number.isFinite(rate) || rate < 1 || rate > 1000) {
      redeemRateSelect.value = String(settings.pointsPerYuan || 10);
      return;
    }
    settings.pointsPerYuan = Math.round(rate);
    store.updateSettings({ pointsPerYuan: Math.round(rate) });
    if (redeemStatus) redeemStatus.textContent = '汇率已设为 ' + Math.round(rate) + ' 积分 = ¥1。';
    updateRedeemAmount();
  });
  redeemButton?.addEventListener('click', () => {
    if (!parentUnlocked) return;
    try {
      const record = store.redeemPoints(Number(redeemPointsInput?.value));
      if (redeemStatus) redeemStatus.textContent = '已兑换 ' + record.points + ' 积分，记录 ¥' + record.amount.toFixed(2);
      if (redeemPointsInput) redeemPointsInput.value = '';
      document.querySelectorAll('[data-point-counter] strong').forEach((node) => { node.textContent = String(store.state.points); });
      renderRedeemHistory();
      refreshRedeemUI();
      toast('已记录兑换：' + record.points + ' 积分 = ¥' + record.amount.toFixed(2));
    } catch (error) {
      if (redeemStatus) redeemStatus.textContent = error.message || '兑换失败';
    }
  });
  refreshRedeemUI();

  refreshThresholdUI();

  view.querySelector('[data-clear-baseline]')?.addEventListener('click', async () => {
    const confirmed = await confirmDanger({
      title: '清除气流基线？',
      message: '清除后，词语练习会重新提示“还没有基线”，直到你重新校准。',
      detail: '不会删除积分、练习记录或测评记录。',
      requireCheckbox: '我确认要清除当前气流基线',
      confirmLabel: '确认清除基线',
    });
    if (!confirmed) return;
    store.clearBaseline();
    toast('基线已清除');
    mountSettings(view, ctx);
  });
  const importFile = view.querySelector('[data-import-file]');
  view.querySelector('[data-import]')?.addEventListener('click', () => importFile?.click());
  importFile?.addEventListener('change', async () => {
    const file = importFile.files?.[0];
    if (!file) return;
    let text = '';
    try {
      text = await file.text();
    } catch {
      toast('读取文件失败');
      return;
    }
    const confirmed = await confirmDanger({
      title: '导入成长记录？',
      message: '这会用备份文件替换当前浏览器里的测评、练习、积分和基线。',
      detail: '请确认文件来自你自己的“导出记录”。',
      requireCheckbox: '我确认用这个文件替换当前数据',
      confirmLabel: '确认导入',
    });
    if (!confirmed) return;
    try {
      store.importJson(text);
      toast('记录已导入');
      window.setTimeout(() => { window.location.hash = '/'; }, 300);
    } catch (error) {
      toast(error.message || '导入失败');
    } finally {
      importFile.value = '';
    }
  });
  view.querySelector('[data-export]')?.addEventListener('click', exportData);
  view.querySelector('[data-reset]')?.addEventListener('click', async () => {
    const confirmed = await confirmDanger({
      title: '清空所有本机数据？',
      message: '测评记录、练习记录、积分、基线和设置都会被删除，无法恢复。',
      detail: '录音本来就不会保存；这个操作只会清除当前浏览器里的数据。',
      requireText: '删除',
      confirmLabel: '确认清空所有数据',
    });
    if (!confirmed) return;
    store.reset();
    toast('已清空本机数据');
    window.setTimeout(() => {
      window.location.hash = '/';
    }, 300);
  });
  applyPreferences();
  return () => stopPlayback();
}

function toggle(key, title, note, on) {
  return '<div class="setting-row"><div><strong>' + title + '</strong><small>' + note + '</small></div><button class="toggle ' + (on ? 'is-on' : '') + '" data-toggle="' + key + '" aria-pressed="' + Boolean(on) + '" aria-label="' + title + '"><span></span></button></div>';
}

function applyPreferences() {
  const settings = store.state.settings || {};
  document.documentElement.dataset.reduceMotion = settings.reduceMotion ? 'true' : 'false';
  setSoundEnabled(settings.soundEffects !== false);
}

function exportData() {
  const blob = new Blob([store.exportJson()], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = '风声小站-成长记录.json';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('成长记录已导出');
}

function escapeAttr(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}
