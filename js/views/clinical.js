import { store } from '../store.js';
import { WORDS, SOUNDS, ASPIRATED } from '../data.js';
import { icon } from '../icons.js';
import { toast } from '../ui.js';
import { IS_FLAGSHIP } from '../edition.js';

const TARGETS = ['p', 't', 'k', 'c', 'ch', 'q'];
const LEVELS = ['音素', '音节', '词首', '短语', '句子', '对话'];
const DRILLS = {
  p: { syllables: 'pa · pi · pu', words: '泡泡 · 苹果 · 皮球', phrase: '我要吹泡泡。', cue: '双唇闭合，放开时把手背吹凉。' },
  t: { syllables: 'ta · ti · tu', words: '兔子 · 糖 · 土豆', phrase: '兔子在跳。', cue: '舌尖抵上齿龈，突然放开送气。' },
  k: { syllables: 'ka · ki · ku', words: '开门 · 口渴 · 苦瓜', phrase: '请开门。', cue: '舌根抬起，放开时送出一口气。' },
  c: { syllables: 'ca · ci · cu', words: '菜 · 草 · 擦手', phrase: '菜在桌上。', cue: '先做 t+s 的慢速合并，保持摩擦。' },
  ch: { syllables: 'cha · chi · chu', words: '吃饭 · 车 · 尺子', phrase: '我要吃饭。', cue: '舌尖后部抬起，放开时送气摩擦。' },
  q: { syllables: 'qa · qi · qu', words: '七 · 气球 · 骑车', phrase: '气球飞了。', cue: '舌面抬起，气流从舌面挤出。' },
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function mountClinical(view, ctx) {
  const demo = ctx?.query?.get('demo') === '1';
  const demoState = demo ? demoClinical() : null;
  const current = () => (demo ? demoState : store.state.clinical);
  if (!IS_FLAGSHIP && !demo) {
    view.innerHTML = '<section class="clinical-page"><div class="clinical-gate card"><span class="kicker">旗舰版 · 临床协作</span><h1>构音训练工作台</h1><p>这一部分包含个案信息、目标音选择、听辨门槛、家庭词表探测、8 周计划和复诊记录，属于旗舰版功能。</p><a class="btn btn-primary" href="/flagship.html">了解旗舰版</a><p class="tiny">如果你已经有旗舰版激活码，可以在专业版入口选择“恢复购买”。</p></div></section>';
    return;
  }

  let probeTarget = current().targets[0] || 'p';
  let probeMarks = {};
  let screeningWords = [];
  let screeningIndex = 0;
  let screeningResults = [];

  function save(patch) {
    if (demo) {
      Object.assign(demoState, patch);
      render();
      return;
    }
    store.updateClinical(patch);
  }

  function targetLabel(initial) {
    return SOUNDS[initial]?.label || initial;
  }

  function buildScreeningWords() {
    const list = [];
    TARGETS.forEach((initial) => {
      list.push(...WORDS.filter((word) => word.initial === initial).slice(0, 8));
    });
    ['b', 'd'].forEach((initial) => {
      const word = WORDS.find((item) => item.initial === initial);
      if (word) list.push(word);
    });
    return list.slice(0, 50);
  }

  function startScreening() {
    screeningWords = buildScreeningWords();
    screeningIndex = 0;
    screeningResults = [];
    render();
  }

  function markScreening(type) {
    const word = screeningWords[screeningIndex];
    if (!word) return;
    screeningResults[screeningIndex] = { wordId: word.id, result: type === 'correct' ? 'correct' : 'error', errorType: type === 'correct' ? '' : type };
    if (screeningIndex + 1 >= screeningWords.length) {
      finishScreening();
    } else {
      screeningIndex += 1;
      render();
    }
  }

  function finishScreening() {
    const items = screeningWords.map((word, index) => ({ wordId: word.id, word: word.word, initial: word.initial, ...(screeningResults[index] || { result: 'error', errorType: 'omission' }) }));
    const correct = items.filter((item) => item.result === 'correct').length;
    const errors = { substitution: 0, omission: 0, distortion: 0, addition: 0 };
    items.forEach((item) => { if (item.errorType && errors[item.errorType] !== undefined) errors[item.errorType] += 1; });
    const run = { id: 'scr_' + Date.now(), date: new Date().toISOString().slice(0, 10), total: items.length, correct, accuracy: Math.round((correct / items.length) * 100), errors, items };
    const screening = current().screening || {};
    screening.baseline = screening.baseline || run;
    screening.latest = run;
    screening.history = [...(screening.history || []), run].slice(-6);
    save({ screening });
    screeningWords = [];
    screeningIndex = 0;
    screeningResults = [];
    toast('50 词筛查已保存');
    render();
  }

  function screeningCard(c) {
    const screening = c.screening || {};
    const baseline = screening.baseline;
    const latest = screening.latest;
    if (screeningWords.length) {
      const word = screeningWords[screeningIndex];
      const pct = Math.round((screeningIndex / screeningWords.length) * 100);
      return '<section class="card clinical-card clinical-screening"><div class="card-topline"><span class="kicker">05 · 50 词筛查</span><span class="soft-chip">进行中</span></div><h2>目标音 50 词筛查</h2><div class="screening-progress"><span>第 ' + (screeningIndex + 1) + ' / ' + screeningWords.length + ' 词</span><span>' + pct + '%</span></div><div class="screening-bar"><i style="width:' + pct + '%"></i></div><div class="screening-word"><b>' + esc(word.word) + '</b><small>' + esc(word.pinyin || '') + ' · ' + word.initial + '</small></div><div class="screening-buttons"><button data-screen-mark="correct">正确</button><button data-screen-mark="substitution">替代</button><button data-screen-mark="omission">遗漏</button><button data-screen-mark="distortion">歪曲</button><button data-screen-mark="addition">添加</button></div><p class="tiny">替代：说成另一个音；遗漏：没读；歪曲：音不对；添加：多音。按你听到的选。</p><button class="text-link" data-screen-abort>退出本次筛查</button></section>';
    }
    const delta = baseline && latest ? latest.accuracy - baseline.accuracy : null;
    return '<section class="card clinical-card clinical-screening"><div class="card-topline"><span class="kicker">05 · 50 词筛查</span><span class="soft-chip">家庭筛查</span></div><h2>目标音 50 词筛查</h2><p class="tiny">6 个目标音各 8 词，加 2 个对照词；共 50 词。它是家庭筛查，不是标准化诊断。</p>' + (latest ? '<div class="screening-summary"><div><b>' + latest.accuracy + '%</b><span>最近一次 · ' + latest.date + '</span></div><div><b>' + latest.correct + '/' + latest.total + '</b><span>正确词数</span></div><div><b>' + (delta === null ? '—' : (delta >= 0 ? '+' : '') + delta) + '</b><span>相对基线</span></div></div><div class="screening-errors">' + ['substitution','omission','distortion','addition'].map((key) => '<span>' + ({substitution:'替代',omission:'遗漏',distortion:'歪曲',addition:'添加'}[key]) + ' ' + (latest.errors?.[key] || 0) + '</span>').join('') + '</div>' : '<p class="tiny">还没有筛查记录。第一次完成后会作为基线，之后可复测比较。</p>') + '<button class="btn btn-small btn-primary" data-start-screening>' + (latest ? '再做一次复测' : '开始 50 词筛查') + '</button></section>';
  }

  function render() {
    const c = current();
    const targets = c.targets || [];
    const intake = c.intake || {};
    const redFlag = intake.hearing === 'issue' || intake.oral === 'issue' || intake.language === 'issue' || (intake.redFlags || []).length > 0;
    const probeWords = WORDS.filter((word) => word.initial === probeTarget).slice(0, 10);
    const probe = c.probes?.[probeTarget];

    view.innerHTML = '<section class="clinical-page">' +
      '<header class="page-head clinical-head"><div><span class="kicker">' + icon('heart', 16) + ' 旗舰版 · 临床协作</span><h1>构音训练工作台</h1><p class="lede">把治疗师布置的家庭练习，做得更有反馈、更容易坚持。这里记录的是训练过程，不替代医学评估、诊断或治疗。</p></div><div class="clinical-actions"><a class="btn btn-ghost" href="#/practice/ear">听辨练习</a><button class="btn btn-ghost" data-clinical-export>导出个案</button><button class="btn btn-primary" data-clinical-print>' + icon('printer', 17) + '打印报告</button></div></header>' +
      (demo ? '<div class="clinical-demo">演示模式：下面是示例个案，操作不会写入正式记录。要保存自己的个案，请用旗舰版激活码进入。</div>' : '') +
      '<div class="clinical-note">' + icon('info', 16) + ' 本工作台不采集或上传录音。个案信息、探测和记录只保存在这台设备的浏览器里。</div>' +
      (!demo && Array.isArray(c.cases) && c.cases.length ? '<div class="clinical-casebar"><label>当前个案<select data-case-switch>' + c.cases.map((item) => '<option value="' + esc(item.id) + '" ' + (item.id === c.activeCaseId ? 'selected' : '') + '>' + esc(item.profile?.initials || item.name || '未命名') + '</option>').join('') + '</select></label><button class="btn btn-small btn-primary" data-case-new>+ 新个案</button><button class="btn btn-small btn-ghost" data-case-delete>删除当前</button><span>最多 5 个</span></div>' : '') +
      '<div class="clinical-grid">' +
      '<section class="card clinical-card"><div class="card-topline"><span class="kicker">01 · 个案</span><span class="soft-chip">本机</span></div><h2>先记录，不急着下结论</h2><div class="clinical-fields"><label class="field"><span>称呼/缩写</span><input data-clinical-field="initials" maxlength="16" value="' + esc(c.profile?.initials) + '" placeholder="例如：小雨"></label><label class="field"><span>年龄</span><input data-clinical-field="age" maxlength="8" value="' + esc(c.profile?.age) + '" placeholder="例如：5 岁 3 个月"></label></div><div class="clinical-fields three"><label class="field"><span>听力</span><select data-intake="hearing">' + intakeOption(intake.hearing) + '</select></label><label class="field"><span>口腔结构</span><select data-intake="oral">' + intakeOption(intake.oral) + '</select></label><label class="field"><span>语言理解</span><select data-intake="language">' + intakeOption(intake.language) + '</select></label></div><div class="clinical-redflags"><span>需要先转介的情况</span>' + ['听力异常','腭裂/结构','舌系带','语言理解','其他'].map((label) => '<label><input type="checkbox" data-redflag="' + label + '" ' + ((intake.redFlags || []).includes(label) ? 'checked' : '') + '> ' + label + '</label>').join('') + '</div>' + (redFlag ? '<p class="clinical-alert">' + icon('info', 15) + ' 存在需要专业评估的情况。建议先完成听力、口腔结构或语言评估，再进入训练。</p>' : '<p class="tiny">如果听力、口腔结构或语言理解有问题，先转介专业评估，不要只用练习工具。</p>') + '</section>' +

      '<section class="card clinical-card"><div class="card-topline"><span class="kicker">02 · 目标</span><span class="soft-chip">一次 1–2 个</span></div><h2>先攻哪个音？</h2><p class="tiny">建议顺序：p → t → k → c → ch → q。先选孩子能模仿、日常影响最大的 1–2 个。</p><div class="clinical-targets">' + TARGETS.map((initial) => '<button class="clinical-target ' + (targets.includes(initial) ? 'is-active' : '') + '" data-clinical-target="' + initial + '"><b>' + initial + '</b><span>' + esc(targetLabel(initial)) + '</span></button>').join('') + '</div><p class="tiny">当前：' + (targets.length ? targets.map((x) => x + ' ' + targetLabel(x)).join(' / ') : '还没有选择目标音') + '</p></section>' +

      '<section class="card clinical-card clinical-drills"><div class="card-topline"><span class="kicker">训练卡</span><span class="soft-chip">音位诱导</span></div><h2>今天先练这几句</h2>' + (targets.length ? targets.map((initial) => { const d = DRILLS[initial] || DRILLS.p; return '<div class="clinical-drill"><b>' + initial + ' · ' + esc(targetLabel(initial)) + '</b><p><span>音节</span>' + d.syllables + '</p><p><span>词</span>' + d.words + '</p><p><span>句子</span>' + d.phrase + '</p><p class="cue">' + d.cue + '</p></div>'; }).join('') : '<p class="tiny">先在左侧选 1–2 个目标音，训练卡会按目标音生成。</p>') + '</section>' +
'<section class="card clinical-card"><div class="card-topline"><span class="kicker">03 · 听辨门槛</span><span class="soft-chip">90% 再发音</span></div><h2>先听得出，再要求说</h2><p class="tiny">用最小对立对做指认。正确率达到 90% 再进入发音，避免“听不出却硬说”。</p><div class="clinical-inline"><input type="number" min="0" max="100" data-discrimination value="' + (c.discrimination ?? '') + '" placeholder="正确率 %"><button class="btn btn-small btn-primary" data-save-discrimination>保存</button><a class="text-link" href="#/practice/ear">去听辨 ' + icon('arrow', 15) + '</a></div>' + (c.discrimination !== null && c.discrimination !== undefined ? '<p class="clinical-result ' + (c.discrimination >= 90 ? 'good' : 'warn') + '">当前听辨：' + c.discrimination + '%' + (c.discrimination >= 90 ? '，可以进入发音。' : '，还没到 90%，先继续听。') + '</p>' : '') + '</section>' +

      '<section class="card clinical-card"><div class="card-topline"><span class="kicker">04 · 词表探测</span><span class="soft-chip">10 词/音</span></div><h2>家庭词表探测</h2><p class="tiny">这是训练用的小样本探测，不是标准化诊断。每次只测一个目标音，记录“对/错”。</p><div class="clinical-probe-head"><select data-probe-target>' + TARGETS.map((initial) => '<option value="' + initial + '" ' + (initial === probeTarget ? 'selected' : '') + '>' + initial + ' · ' + targetLabel(initial) + '</option>').join('') + '</select><span>' + (probe ? '上次：' + probe.correct + '/' + probe.total + '（' + probe.accuracy + '%）' + (probe.source === 'auto' ? ' · 自动估算' : '') : '还没有记录') + '</span></div><div class="clinical-probe-list">' + (probeWords.length ? probeWords.map((word) => '<div class="clinical-probe-row" data-probe-row="' + word.id + '"><span><b>' + esc(word.word) + '</b><small>' + esc(word.pinyin || '') + '</small></span><div><button data-probe-mark="correct" data-word="' + word.id + '">对</button><button data-probe-mark="wrong" data-word="' + word.id + '">错</button></div></div>').join('') : '<p class="tiny">这个音暂时没有词表数据。</p>') + '</div><button class="btn btn-small btn-primary" data-save-probe>保存探测结果</button></section>' +

      screeningCard(c) +
      '<section class="card clinical-card"><div class="card-topline"><span class="kicker">06 · 8 周计划</span><span class="soft-chip">家庭练习</span></div><h2>把目标拆成 8 周</h2><div class="clinical-plan">' + planRows(targets) + '</div><p class="tiny">每天 2–3 次，每次 5–10 分钟；先听辨，再发音，再游戏。每 4 周复评一次。</p></section>' +

      '<section class="card clinical-card"><div class="card-topline"><span class="kicker">07 · 训练记录</span><span class="soft-chip">复诊用</span></div><h2>这次练了什么</h2><p class="tiny">练习会自动汇总到这里；自动记录可点“修改”，改成手动值。</p><form class="clinical-session-form" data-session-form><label class="field"><span>日期</span><input type="date" name="date" value="' + new Date().toISOString().slice(0, 10) + '"></label><label class="field"><span>目标音</span><select name="target">' + TARGETS.map((initial) => '<option value="' + initial + '">' + initial + '</option>').join('') + '</select></label><label class="field"><span>层级</span><select name="level">' + LEVELS.map((level) => '<option>' + level + '</option>').join('') + '</select></label><label class="field"><span>正确率 %</span><input type="number" name="accuracy" min="0" max="100" value=""></label><label class="field wide"><span>备注</span><input name="note" maxlength="120" placeholder="例如：pa/ta 稳定，句子还差一点"></label><button class="btn btn-small btn-primary" type="submit">添加记录</button></form><div class="clinical-session-list">' + (c.sessions.length ? c.sessions.slice(0, 8).map((session) => '<div class="clinical-session"><span><b>' + esc(session.date) + '</b> · ' + esc(session.target) + ' · ' + esc(session.level) + ' <em class="clinical-source ' + (session.source === 'auto' ? 'auto' : '') + '">' + (session.source === 'auto' ? '自动估算' : '手动') + '</em></span><span>' + (session.accuracy !== '' && session.accuracy !== null && session.accuracy !== undefined ? session.accuracy + '%' : '—') + '</span><small>' + esc(session.note || '') + ' <button class="text-link" data-edit-session="' + session.id + '">修改</button></small></div>').join('') : '<p class="tiny">还没有训练记录。</p>') + '</div></section>' +

      '<section class="card clinical-card clinical-report"><div class="card-topline"><span class="kicker">08 · 复评摘要</span><span class="soft-chip">可打印</span></div><h2>带给治疗师的一页</h2><p><b>个案：</b>' + esc(c.profile?.initials || '未填写') + ' · ' + esc(c.profile?.age || '年龄未填') + '</p><p><b>目标：</b>' + (targets.length ? targets.map((x) => x + ' ' + targetLabel(x)).join(' / ') : '未选择') + '</p><p><b>听辨：</b>' + (c.discrimination !== null && c.discrimination !== undefined ? c.discrimination + '%' : '未记录') + '</p><p><b>筛查：</b>' + (c.screening?.latest ? c.screening.latest.correct + '/' + c.screening.latest.total + '（' + c.screening.latest.accuracy + '%）' + (c.screening.baseline ? '，基线 ' + c.screening.baseline.accuracy + '%' : '') : '未记录') + '</p><p><b>探测：</b>' + (Object.keys(c.probes || {}).length ? Object.entries(c.probes).map(([k, v]) => k + ' ' + v.correct + '/' + v.total).join('；') : '未记录') + '</p><p><b>最近记录：</b>' + (c.sessions[0] ? c.sessions[0].date + ' · ' + c.sessions[0].target + ' · ' + c.sessions[0].level + ' · ' + (c.sessions[0].accuracy ?? '—') + '%' : '未记录') + '</p><p class="tiny">本页是家庭训练记录，不是诊断报告，也不能替代言语治疗师评估。</p></section>' +
      '</div></section>';

    bind();
  }

  function intakeOption(value) {
    return [['normal', '已排查正常'], ['unknown', '未排查'], ['issue', '有异常/需转介']].map(([key, label]) => '<option value="' + key + '" ' + (value === key ? 'selected' : '') + '>' + label + '</option>').join('');
  }

  function planRows(targets) {
    const label = targets.length ? targets.join(' / ') : '待定目标音';
    const rows = [
      ['1–2 周', '听辨 ' + label + '，气流和手背感受'],
      ['3–4 周', '音节诱导：' + label + ' + 韵母，稳定 80%'],
      ['5–6 周', '词首和最小对立对，进入词语'],
      ['7–8 周', '短语、句子、生活场景泛化；复评'],
    ];
    return rows.map(([week, text]) => '<div class="clinical-plan-row"><b>' + week + '</b><span>' + text + '</span></div>').join('');
  }

  function bind() {
    view.querySelectorAll('[data-clinical-field]').forEach((input) => input.addEventListener('change', () => {
      save({ profile: { ...current().profile, [input.dataset.clinicalField]: input.value.trim() } });
    }));
    view.querySelectorAll('[data-intake]').forEach((select) => select.addEventListener('change', () => {
      save({ intake: { ...current().intake, [select.dataset.intake]: select.value } });
      render();
    }));
    view.querySelectorAll('[data-redflag]').forEach((input) => input.addEventListener('change', () => {
      const redFlags = Array.from(view.querySelectorAll('[data-redflag]:checked')).map((item) => item.dataset.redflag);
      save({ intake: { ...current().intake, redFlags } });
      render();
    }));
    view.querySelectorAll('[data-clinical-target]').forEach((button) => button.addEventListener('click', () => {
      const initial = button.dataset.clinicalTarget;
      const currentTargets = current().targets || [];
      let next = currentTargets.includes(initial) ? currentTargets.filter((x) => x !== initial) : [...currentTargets, initial];
      if (next.length > 2) { toast('一次只选 1–2 个目标音'); next = next.slice(-2); }
      save({ targets: next });
      probeTarget = next[0] || 'p';
      render();
    }));
    view.querySelector('[data-save-discrimination]')?.addEventListener('click', () => {
      const value = Number(view.querySelector('[data-discrimination]')?.value);
      if (!Number.isFinite(value) || value < 0 || value > 100) { toast('请输入 0–100 的正确率'); return; }
      save({ discrimination: value });
      toast('听辨正确率已记录');
      render();
    });
    view.querySelector('[data-probe-target]')?.addEventListener('change', (event) => {
      probeTarget = event.target.value;
      probeMarks = {};
      render();
    });
    view.querySelectorAll('[data-probe-mark]').forEach((button) => button.addEventListener('click', () => {
      const id = button.dataset.word;
      probeMarks[id] = button.dataset.probeMark === 'correct';
      const row = view.querySelector('[data-probe-row="' + id + '"]');
      row?.classList.toggle('is-correct', probeMarks[id] === true);
      row?.classList.toggle('is-wrong', probeMarks[id] === false);
    }));
    view.querySelector('[data-save-probe]')?.addEventListener('click', () => {
      const words = WORDS.filter((word) => word.initial === probeTarget).slice(0, 10);
      const total = words.length;
      const correct = words.filter((word) => probeMarks[word.id] === true).length;
      if (!total) return;
      save({ probes: { ...current().probes, [probeTarget]: { total, correct, accuracy: Math.round((correct / total) * 100), date: new Date().toISOString().slice(0, 10), source: 'manual' } } });
      toast('词表探测已保存');
      render();
    });
    view.querySelector('[data-session-form]')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = new FormData(event.target);
      const accuracy = form.get('accuracy');
      const entry = { target: form.get('target'), level: form.get('level'), accuracy: accuracy === '' ? null : Number(accuracy), note: form.get('note') || '', date: form.get('date') };
      if (demo) { demoState.sessions.unshift({ id: 'demo_' + Date.now(), ...entry }); } else { store.addClinicalSession(entry); }
      toast('训练记录已添加');
      render();
    });
    view.querySelector('[data-clinical-export]')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(current(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '风声小站-临床个案-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('个案已导出');
    });
    view.querySelector('[data-case-switch]')?.addEventListener('change', (event) => {
      store.switchClinicalCase(event.target.value);
      render();
    });
    view.querySelector('[data-case-new]')?.addEventListener('click', () => {
      const item = store.createClinicalCase();
      if (!item) { toast('最多 5 个案例'); return; }
      toast('已新建个案');
      render();
    });
    view.querySelector('[data-case-delete]')?.addEventListener('click', () => {
      const c = current();
      if (!Array.isArray(c.cases) || c.cases.length <= 1) { toast('至少保留一个案例'); return; }
      if (!window.confirm('删除当前个案？此操作不可撤销。')) return;
      store.deleteClinicalCase(c.activeCaseId);
      toast('个案已删除');
      render();
    });
    view.querySelectorAll('[data-edit-session]').forEach((button) => button.addEventListener('click', () => {
      const sessions = current().sessions || [];
      const session = sessions.find((item) => item.id === button.dataset.editSession);
      if (!session) return;
      const accuracy = window.prompt('正确率/平均分（0–100）', session.accuracy ?? '');
      if (accuracy === null) return;
      const note = window.prompt('备注', session.note || '');
      if (note === null) return;
      const next = sessions.map((item) => item.id === session.id ? { ...item, accuracy: accuracy === '' ? null : Number(accuracy), note, source: 'manual', manualOverride: true } : item);
      if (demo) { demoState.sessions = next; } else { store.updateClinical({ sessions: next }); }
      toast('已改为手动记录');
      render();
    }));

    view.querySelector('[data-start-screening]')?.addEventListener('click', startScreening);
    view.querySelectorAll('[data-screen-mark]').forEach((button) => button.addEventListener('click', () => markScreening(button.dataset.screenMark)));
    view.querySelector('[data-screen-abort]')?.addEventListener('click', () => { screeningWords = []; screeningIndex = 0; screeningResults = []; render(); });
    view.querySelector('[data-clinical-print]')?.addEventListener('click', () => window.print());
  }

  render();
  return () => {};
}

function demoClinical() {
  return {
    profile: { initials: '演示个案', age: '5 岁 3 个月' },
    intake: { hearing: 'normal', oral: 'normal', language: 'normal', redFlags: [] },
    targets: ['p'],
    discrimination: 92,
    probes: { p: { total: 10, correct: 8, accuracy: 80, date: new Date().toISOString().slice(0, 10) } },
    sessions: [
      { id: 'demo_1', date: new Date().toISOString().slice(0, 10), target: 'p', level: '词首', accuracy: 80, note: '泡泡、皮球基本稳定，句子还要提示。' },
    ],
    notes: '演示数据，不会保存。',
  };
}
