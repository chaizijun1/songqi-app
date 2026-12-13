import { assessmentAward, dailyGoalStatus, effectivePracticeAward, tierFor, EFFECTIVE_PRACTICE } from './points.js';

const STORAGE_KEY = 'songqi-mandarin-coach-v1';
const BACKUP_KEY = 'songqi-mandarin-coach-v1-backup';
const MAX_SESSIONS = 30;

const defaultState = () => ({
  profile: { name: '', age: '' },
  setupCompleted: false,
  settings: { reduceMotion: false, soundEffects: true, showPinyin: true, autoStopRecording: true, autoNextQuestion: true, effectiveScoreThreshold: EFFECTIVE_PRACTICE.defaultThreshold, parentPinHash: '', pointsPerYuan: 10 },
  latestReport: null,
  sessions: [],
  baseline: {},
  baselineVersion: 6,
  algorithmVersion: 6,
  mastery: {},
  activity: {},
  practiceLog: [],
  points: 0,
  pointsLedger: [],
  redemptions: [],
  assessmentBest: null,
  dailyGoalAwards: {},
  assessmentAwardDays: {},
  assessmentPenaltyDays: {},
  challengeAwards: {},
  blowDaily: { day: '', count: 0 },
  clinical: { activeCaseId: '', cases: [], profile: { initials: '', age: '' }, intake: { hearing: 'unknown', oral: 'unknown', language: 'unknown', redFlags: [] }, targets: [], discrimination: null, probes: {}, screening: null, sessions: [], notes: '' },
  effectivePractice: { count: 0, day: '', dayCount: 0 },
  stars: 0,
  updatedAt: null,
});

function safeParse(value, fallback) {
  try {
    return JSON.parse(value) ?? fallback;
  } catch {
    return fallback;
  }
}

export const store = {
  state: defaultState(),

  load() {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
    const backupRaw = typeof localStorage === 'undefined' ? null : localStorage.getItem(BACKUP_KEY);
    const backup = safeParse(backupRaw, null);
    let parsed = safeParse(raw, {});
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) parsed = {};
    // If the primary record is missing or has no points yet (for example an old
    // tab saved over a newer record), recover the points from the backup.
    if (backup && backup.state && typeof backup.state === 'object') {
      const primaryAt = Date.parse(parsed.updatedAt || 0) || 0;
      const backupAt = Date.parse(backup.state.updatedAt || backup.savedAt || 0) || 0;
      if (!raw || Object.keys(parsed).length === 0) parsed = backup.state;
      else if (backupAt > primaryAt && Number(backup.state.points) > Number(parsed.points)) {
        // A stale tab or old code may have saved a lower-points record over a
        // newer one. Prefer the newer backup if it has more points.
        parsed.points = backup.state.points;
        parsed.pointsLedger = backup.state.pointsLedger || parsed.pointsLedger;
        parsed.updatedAt = backup.state.updatedAt || backup.savedAt;
      } else if (!Number.isFinite(parsed.points) && Number.isFinite(backup.state.points)) {
        parsed.points = backup.state.points;
        if (!Array.isArray(parsed.pointsLedger) || parsed.pointsLedger.length === 0) {
          parsed.pointsLedger = backup.state.pointsLedger || [];
        }
      }
    }
    const ledgerPoints = Array.isArray(parsed.pointsLedger)
      ? parsed.pointsLedger.reduce((sum, entry) => sum + (Number(entry.points) || 0), 0)
      : 0;
    if (!Number.isFinite(parsed.points) || (parsed.points === 0 && ledgerPoints > 0)) {
      parsed.points = ledgerPoints;
    }
    this.state = { ...defaultState(), ...parsed };
    const s = this.state;
    if (typeof s.setupCompleted !== 'boolean') s.setupCompleted = false;
    if (!s.setupCompleted && ((Array.isArray(s.practiceLog) && s.practiceLog.length) || (Array.isArray(s.sessions) && s.sessions.length))) s.setupCompleted = true;
    if (!Array.isArray(s.redemptions)) s.redemptions = [];
    const rate = Number(s.settings?.pointsPerYuan);
    if (!Number.isFinite(rate) || rate < 1 || rate > 1000) s.settings.pointsPerYuan = 10;
    for (const key of ['sessions', 'practiceLog', 'pointsLedger', 'baseline', 'mastery']) {
      if (!Array.isArray(s[key]) && key !== 'baseline' && key !== 'mastery') s[key] = [];
      if ((key === 'baseline' || key === 'mastery') && (!s[key] || typeof s[key] !== 'object')) s[key] = {};
    }
    if (!s.activity || typeof s.activity !== 'object') s.activity = {};
    if (parsed.algorithmVersion !== 6) {
      // Keep the child's baseline across upgrades. It is only replaced by a new
      // explicit calibration, or removed from Settings -> "清除基线".
      s.baselineVersion = 6;
      s.algorithmVersion = 6;
      s.assessmentBest = null;
      s.latestReport = null;
      s.assessmentAwardDays = {};
      s.assessmentPenaltyDays = {};
    }
    for (const key of ['dailyGoalAwards', 'assessmentAwardDays', 'assessmentPenaltyDays', 'challengeAwards']) {
      if (!s[key] || typeof s[key] !== 'object' || Array.isArray(s[key])) s[key] = {};
    }
    if (!s.blowDaily || typeof s.blowDaily !== 'object') s.blowDaily = { day: '', count: 0 };
    if (!s.clinical || typeof s.clinical !== 'object') s.clinical = { profile: { initials: '', age: '' }, intake: { hearing: 'unknown', oral: 'unknown', language: 'unknown', redFlags: [] }, targets: [], discrimination: null, probes: {}, screening: null, sessions: [], notes: '' };
    s.clinical.profile = s.clinical.profile && typeof s.clinical.profile === 'object' ? s.clinical.profile : { initials: '', age: '' };
    s.clinical.intake = s.clinical.intake && typeof s.clinical.intake === 'object' ? s.clinical.intake : { hearing: 'unknown', oral: 'unknown', language: 'unknown', redFlags: [] };
    s.clinical.targets = Array.isArray(s.clinical.targets) ? s.clinical.targets.filter((x) => ['p','t','k','c','ch','q'].includes(x)).slice(0, 2) : [];
    s.clinical.probes = s.clinical.probes && typeof s.clinical.probes === 'object' ? s.clinical.probes : {};
    s.clinical.screening = s.clinical.screening && typeof s.clinical.screening === 'object' ? s.clinical.screening : null;
    s.clinical.sessions = Array.isArray(s.clinical.sessions) ? s.clinical.sessions : [];
    if (!Array.isArray(s.clinical.cases)) s.clinical.cases = [];
    if (!s.clinical.cases.length) {
      s.clinical.cases = [{ id: 'case_' + Date.now(), name: s.clinical.profile?.initials || '个案 1', profile: s.clinical.profile, intake: s.clinical.intake, targets: s.clinical.targets, discrimination: s.clinical.discrimination, probes: s.clinical.probes, screening: s.clinical.screening, sessions: s.clinical.sessions, notes: s.clinical.notes || '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }];
      s.clinical.activeCaseId = s.clinical.cases[0].id;
    }
    if (!s.clinical.cases.some((item) => item.id === s.clinical.activeCaseId)) s.clinical.activeCaseId = s.clinical.cases[0].id;
    const activeCase = s.clinical.cases.find((item) => item.id === s.clinical.activeCaseId);
    if (activeCase) {
      for (const key of ['profile', 'intake', 'targets', 'discrimination', 'probes', 'screening', 'sessions', 'notes']) {
        if (activeCase[key] !== undefined) s.clinical[key] = activeCase[key];
      }
    }
    s.blowDaily.day = typeof s.blowDaily.day === 'string' ? s.blowDaily.day : '';
    s.blowDaily.count = Math.max(0, Number(s.blowDaily.count) || 0);
    if (!s.effectivePractice || typeof s.effectivePractice !== 'object') s.effectivePractice = { count: 0, day: '', dayCount: 0 };
    s.effectivePractice.count = Math.max(0, Number(s.effectivePractice.count) || 0);
    s.effectivePractice.day = typeof s.effectivePractice.day === 'string' ? s.effectivePractice.day : '';
    s.effectivePractice.dayCount = Math.max(0, Number(s.effectivePractice.dayCount) || 0);
    if (s.effectivePractice.day !== this.dayKey()) s.effectivePractice.dayCount = 0;
    const threshold = Number(s.settings?.effectiveScoreThreshold);
    if (!EFFECTIVE_PRACTICE.thresholds.includes(threshold)) s.settings.effectiveScoreThreshold = EFFECTIVE_PRACTICE.defaultThreshold;
    if (!Number.isFinite(parsed.points) || (parsed.points === 0 && Number(parsed.stars) > 0 && !(parsed.pointsLedger || []).length)) {
      s.points = Number(parsed.stars) || 0;
    }
    if (s.assessmentBest === undefined || s.assessmentBest === null) {
      const scores = s.sessions
        .filter((session) => session.type === 'assessment' && session.algorithmVersion === 6 && Number.isFinite(session.overall))
        .map((session) => session.overall);
      s.assessmentBest = scores.length ? Math.max(...scores) : null;
    }
    this.save();
    return s;
  },

  save(options = {}) {
    if (typeof localStorage === 'undefined') return;
    if (!options.force) {
      const current = safeParse(localStorage.getItem(STORAGE_KEY), null);
      const currentAt = Date.parse(current?.updatedAt || 0) || 0;
      const mineAt = Date.parse(this.state.updatedAt || 0) || 0;
      if (currentAt > mineAt) {
        // Never let an older tab overwrite a newer record.
        return;
      }
    }
    this.state.updatedAt = new Date().toISOString();
    const serialized = JSON.stringify(this.state);
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch (error) {
      console.warn('Could not save progress', error);
    }
    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify({ savedAt: this.state.updatedAt, state: this.state }));
    } catch (error) {
      console.warn('Could not save backup', error);
    }
  },

  importJson(value) {
    const parsed = typeof value === 'string' ? safeParse(value, null) : value;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('这个文件不是风声小站的记录。');
    this.state = { ...defaultState(), ...parsed };
    this.save({ force: true });
    return this.state;
  },

  reset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(BACKUP_KEY);
    } catch {}
    this.state = defaultState();
    this.save({ force: true });
  },

  async setParentPin(pin) {
    const raw = String(pin || '');
    if (!/^\d{4,6}$/.test(raw)) throw new Error('家长密码需要 4–6 位数字');
    const bytes = new TextEncoder().encode('songqi-parent:' + raw);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    this.updateSettings({ parentPinHash: hash });
    return hash;
  },

  async verifyParentPin(pin) {
    if (!this.state.settings?.parentPinHash) return false;
    const raw = String(pin || '');
    if (!/^\d{4,6}$/.test(raw)) return false;
    const bytes = new TextEncoder().encode('songqi-parent:' + raw);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    return hash === this.state.settings.parentPinHash;
  },

  async completeSetup({ threshold, pin = '' }) {
    const value = Number(threshold);
    if (!EFFECTIVE_PRACTICE.thresholds.includes(value)) throw new Error('无效的分数线');
    this.updateSettings({ effectiveScoreThreshold: value });
    if (pin) await this.setParentPin(pin);
    this.state.setupCompleted = true;
    this.save();
    return value;
  },

  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    this.save();
  },

  updateProfile(patch) {
    this.state.profile = { ...this.state.profile, ...patch };
    this.save();
  },

  dayKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  },

  touchActivity() {
    const today = this.dayKey();
    this.state.activity[today] = (this.state.activity[today] || 0) + 1;
    const keys = Object.keys(this.state.activity).sort();
    while (keys.length > 90) delete this.state.activity[keys.shift()];
  },

  streak() {
    const today = new Date();
    const todayKey = this.dayKey(today);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayKey = this.dayKey(yesterday);
    let cursor = this.state.activity[todayKey] ? today : this.state.activity[yesterdayKey] ? yesterday : null;
    if (!cursor) return 0;
    let count = 0;
    while (this.state.activity[this.dayKey(cursor)]) {
      count++;
      cursor = new Date(cursor);
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  },

  todayPracticeEntries() {
    const today = this.dayKey();
    return this.state.practiceLog.filter((entry) => this.dayKey(new Date(entry.date)) === today);
  },

  dailyGoal() {
    const today = this.dayKey();
    const status = dailyGoalStatus(this.todayPracticeEntries());
    return { ...status, awarded: Boolean(this.state.dailyGoalAwards[today]) };
  },

  todayPoints() {
    const today = this.dayKey();
    return this.state.pointsLedger
      .filter((entry) => this.dayKey(new Date(entry.date)) === today)
      .reduce((sum, entry) => sum + (entry.points || 0), 0);
  },

  addLedger(kind, points, reason, meta = {}) {
    if (!points) return;
    this.state.pointsLedger.unshift({
      id: 'l-' + Date.now() + '-' + Math.random().toString(16).slice(2, 7),
      date: new Date().toISOString(),
      kind,
      points,
      reason,
      ...meta,
    });
    this.state.pointsLedger = this.state.pointsLedger.slice(0, 120);
  },

  applyPoints(delta) {
    const before = Number(this.state.points) || 0;
    this.state.points = Math.max(0, Math.round(before + delta));
    return this.state.points - before;
  },

  announceAward(award) {
    if (typeof window === 'undefined' || !award) return;
    window.dispatchEvent(new CustomEvent('songqi:points', { detail: award }));
  },

  updateMastery(initial, score) {
    if (!initial || !Number.isFinite(score)) return;
    const existing = this.state.mastery[initial] || { attempts: 0, best: 0, last: 0, sum: 0 };
    existing.attempts += 1;
    existing.last = Math.round(score);
    existing.best = Math.max(existing.best, Math.round(score));
    existing.sum += score;
    existing.average = Math.round(existing.sum / existing.attempts);
    existing.updatedAt = new Date().toISOString();
    this.state.mastery[initial] = existing;
  },

  recordAssessment(report) {
    const today = this.dayKey();
    const previousBest = Number.isFinite(this.state.assessmentBest) ? this.state.assessmentBest : null;
    const award = assessmentAward({
      score: report.overall,
      previousBest,
      sameDayAward: Boolean(this.state.assessmentAwardDays[today]),
      sameDayPenalty: Boolean(this.state.assessmentPenaltyDays[today]),
    });

    if (award.newBest) {
      this.state.assessmentBest = Math.max(previousBest ?? 0, report.overall);
    }

    const before = Number(this.state.points) || 0;
    let applied = 0;
    if (award.points > 0) {
      applied = this.applyPoints(award.points);
      this.state.assessmentAwardDays[today] = true;
    }
    if (award.deduction < 0) {
      applied = this.applyPoints(award.deduction);
      this.state.assessmentPenaltyDays[today] = true;
      if (applied === 0) {
        award.deduction = 0;
        award.reason = '分数偏低，但积分已经是 0，不再倒扣；先练习再测。';
      }
    }
    award.applied = applied;
    award.pointsBefore = before;
    award.pointsAfter = this.state.points;
    award.best = this.state.assessmentBest;
    report.award = award;

    this.state.latestReport = sanitizeReport(report);
    const summary = {
      id: 'a-' + Date.now(),
      type: 'assessment',
      algorithmVersion: 6,
      date: new Date().toISOString(),
      overall: report.overall,
      aspiration: report.aspirationIndex,
      tone: report.tone,
      clarity: report.clarity,
      weak: report.weak.map((item) => item.aspirated),
      initials: report.pairs.map((pair) => pair.initials).flat(),
      points: applied,
      delta: award.delta,
      best: this.state.assessmentBest,
    };
    this.state.sessions.unshift(summary);
    this.state.sessions = this.state.sessions.slice(0, MAX_SESSIONS);

    for (const pair of report.pairs) {
      if (!pair.asp || !pair.unasp) continue;
      this.updateMastery(pair.asp.initial, pair.asp.score);
      this.updateMastery(pair.unasp.initial, pair.unasp.score);
      const baseline = pair.unasp.measurement;
      if (baseline && Number.isFinite(baseline.noiseMs)) {
        const noiseStats = baseline.stats?.noiseMs;
        const samples = Array.isArray(noiseStats?.values) ? noiseStats.values : [baseline.noiseMs];
        this.state.baseline[pair.unasp.initial] = {
          noiseMs: baseline.noiseMs,
          prominenceDb: Number(baseline.prominenceDb?.toFixed?.(2) ?? baseline.prominenceDb),
          samples,
          n: samples.length,
          mad: Number((noiseStats?.mad ?? 0).toFixed?.(2) ?? noiseStats?.mad ?? 0),
          updatedAt: new Date().toISOString(),
        };
      }
    }

    if (applied !== 0) {
      this.addLedger('assessment', applied, award.reason, {
        score: report.overall,
        delta: award.delta,
        tier: tierFor(report.overall).label,
      });
    }
    this.touchActivity();
    this.save();
    this.announceAward({ ...award, kind: 'assessment' });
    if (report.overall >= 100) this.awardPerfectBonus({ type: 'assessment', score: report.overall, label: '测评满分奖励' });
    return award;
  },

  clearBaseline(initial = null) {
    if (initial) delete this.state.baseline[initial];
    else this.state.baseline = {};
    this.save();
  },

  getBaseline(initial) {
    if (!initial) return null;
    return this.state.baseline[initial] || null;
  },

  setBaseline(initial, measurement) {
    if (!initial || !measurement || !Number.isFinite(measurement.noiseMs)) return;
    const previous = this.state.baseline[initial] || {};
    const samples = [...(Array.isArray(previous.samples) ? previous.samples : []), measurement.noiseMs].slice(-12);
    const summary = summarizeSamples(samples);
    this.state.baseline[initial] = {
      noiseMs: summary.median,
      prominenceDb: Number(measurement.prominenceDb?.toFixed?.(2) ?? measurement.prominenceDb),
      samples,
      n: samples.length,
      mad: Number(summary.mad.toFixed?.(2) ?? summary.mad),
      updatedAt: new Date().toISOString(),
    };
    this.save();
  },

  awardChallenge({ mode, count, blockAvg = 0, cumulativeAvg = 0 }) {
    if (!mode || !Number.isFinite(count)) return 0;
    const day = this.dayKey();
    if (!this.state.challengeAwards[day] || typeof this.state.challengeAwards[day] !== 'object') this.state.challengeAwards[day] = {};
    const awards = this.state.challengeAwards[day];
    if (!Array.isArray(awards[mode])) awards[mode] = [];
    let total = 0;
    const reasons = [];
    const mark = (key, points, reason) => {
      if (awards[mode].includes(key)) return;
      awards[mode].push(key);
      total += points;
      reasons.push(reason);
    };
    if (count % 20 === 0 && blockAvg >= 75) mark('block:' + count, 5, '第 ' + count + ' 组达标');
    if (blockAvg >= 100) mark('perfect:' + count, 1, '第 ' + count + ' 组满分 +1');
    if (count === 100 && cumulativeAvg >= 75) mark('bonus:100', 15, '闯关 100 组奖励');
    if (count === 200 && cumulativeAvg >= 75) mark('bonus:200', 30, '闯关 200 组奖励');
    if (count === 200 && cumulativeAvg >= 75) mark('complete:200', 20, '本轮闯关完成');
    if (!total) return 0;
    const applied = this.applyPoints(total);
    this.addLedger('challenge', applied, reasons.join('；'), { mode, count });
    this.save();
    this.announceAward({ kind: 'challenge', mode, count, applied, points: applied, reason: reasons.join('；') });
    return applied;
  },

  syncClinicalCase() {
    const clinical = this.state.clinical;
    if (!Array.isArray(clinical.cases) || !clinical.activeCaseId) return;
    const index = clinical.cases.findIndex((item) => item.id === clinical.activeCaseId);
    if (index < 0) return;
    clinical.cases[index] = {
      ...clinical.cases[index],
      profile: clinical.profile,
      intake: clinical.intake,
      targets: clinical.targets,
      discrimination: clinical.discrimination,
      probes: clinical.probes,
      screening: clinical.screening,
      sessions: clinical.sessions,
      notes: clinical.notes,
      name: clinical.profile?.initials || clinical.cases[index].name || '未命名个案',
      updatedAt: new Date().toISOString(),
    };
  },

  syncClinicalPractice({ type, initial, score, date }) {
    const c = this.state.clinical;
    if (!c || !Array.isArray(c.cases) || !c.cases.length) return;
    if (!initial || !['p','t','k','c','ch','q'].includes(initial)) return;
    if (type === 'blow' || type === 'challenge') return;
    if (!Number.isFinite(score)) return;
    const day = String(date || new Date().toISOString()).slice(0, 10);
    const label = type === 'words' ? '词首' : type === 'pair' ? '对比' : type === 'ear' ? '听辨' : '练习';
    c.sessions = Array.isArray(c.sessions) ? c.sessions : [];
    const manual = c.sessions.some((item) => item.date === day && item.target === initial && item.source !== 'auto');
    if (!manual) {
      let session = c.sessions.find((item) => item.date === day && item.target === initial && item.source === 'auto');
      if (!session) {
        session = { id: 'auto_' + Date.now(), date: day, target: initial, level: label, accuracy: 0, attempts: 0, scoreSum: 0, source: 'auto', note: '' };
        c.sessions.unshift(session);
      }
      session.attempts = (Number(session.attempts) || 0) + 1;
      session.scoreSum = (Number(session.scoreSum) || 0) + Number(score);
      session.accuracy = Math.round(session.scoreSum / session.attempts);
      session.level = label;
      session.note = '自动汇总：' + session.attempts + ' 次练习，平均 ' + session.accuracy + ' 分。';
      c.sessions = c.sessions.slice(0, 60);
    }
    if (type === 'words') {
      const probe = c.probes?.[initial];
      if (!probe || probe.source === 'auto') {
        const total = (Number(probe?.total) || 0) + 1;
        const correct = (Number(probe?.correct) || 0) + (Number(score) >= 80 ? 1 : 0);
        c.probes = { ...(c.probes || {}), [initial]: { total, correct, accuracy: Math.round((correct / total) * 100), date: day, source: 'auto' } };
      }
    }
    this.syncClinicalCase();
  },

  updateClinical(patch = {}) {
    this.state.clinical = { ...this.state.clinical, ...patch, updatedAt: new Date().toISOString() };
    this.syncClinicalCase();
    this.save();
    return this.state.clinical;
  },

  switchClinicalCase(id) {
    const clinical = this.state.clinical;
    if (!Array.isArray(clinical.cases)) return null;
    const target = clinical.cases.find((item) => item.id === id);
    if (!target) return null;
    this.syncClinicalCase();
    clinical.activeCaseId = target.id;
    for (const key of ['profile', 'intake', 'targets', 'discrimination', 'probes', 'screening', 'sessions', 'notes']) {
      if (target[key] !== undefined) clinical[key] = target[key];
    }
    this.save();
    return target;
  },

  createClinicalCase(name = '') {
    const clinical = this.state.clinical;
    if (!Array.isArray(clinical.cases) || clinical.cases.length >= 5) return null;
    this.syncClinicalCase();
    const id = 'case_' + Date.now();
    const item = { id, name: name || '个案 ' + (clinical.cases.length + 1), profile: { initials: name || '', age: '' }, intake: { hearing: 'unknown', oral: 'unknown', language: 'unknown', redFlags: [] }, targets: [], discrimination: null, probes: {}, screening: null, sessions: [], notes: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    clinical.cases.push(item);
    clinical.activeCaseId = id;
    for (const key of ['profile', 'intake', 'targets', 'discrimination', 'probes', 'screening', 'sessions', 'notes']) clinical[key] = item[key];
    this.save();
    return item;
  },

  deleteClinicalCase(id) {
    const clinical = this.state.clinical;
    if (!Array.isArray(clinical.cases) || clinical.cases.length <= 1) return false;
    const index = clinical.cases.findIndex((item) => item.id === id);
    if (index < 0) return false;
    clinical.cases.splice(index, 1);
    clinical.activeCaseId = clinical.cases[0].id;
    const target = clinical.cases[0];
    for (const key of ['profile', 'intake', 'targets', 'discrimination', 'probes', 'screening', 'sessions', 'notes']) clinical[key] = target[key];
    this.save();
    return true;
  },

  addClinicalSession(entry) {
    const clinical = this.state.clinical;
    clinical.sessions = Array.isArray(clinical.sessions) ? clinical.sessions : [];
    clinical.sessions.unshift({ id: 'cs_' + Date.now(), date: new Date().toISOString().slice(0, 10), ...entry });
    clinical.sessions = clinical.sessions.slice(0, 60);
    this.syncClinicalCase();
    this.save();
    return clinical.sessions[0];
  },

  redeemPoints(points) {
    const value = Number(points);
    const balance = Number(this.state.points) || 0;
    const rate = Number(this.state.settings?.pointsPerYuan) || 10;
    if (!Number.isInteger(value) || value <= 0) throw new Error('请输入大于 0 的整数积分');
    if (value > balance) throw new Error('积分不足，当前只有 ' + balance + ' 分');
    const amount = Math.round((value / rate) * 100) / 100;
    this.state.points = balance - value;
    const record = { id: 'r-' + Date.now(), date: new Date().toISOString(), points: value, rate, amount };
    this.state.redemptions.unshift(record);
    this.state.redemptions = this.state.redemptions.slice(0, 120);
    this.addLedger('redeem', -value, '兑换 ' + value + ' 积分为 ¥' + amount.toFixed(2), { rate, amount });
    this.save();
    return record;
  },

  awardPerfectBonus({ type, score, label = '满分奖励' }) {
    if (!Number.isFinite(score) || score < 100) return 0;
    const applied = this.applyPoints(1);
    this.addLedger('perfect', applied, label + ' +1', { type, score });
    this.save();
    this.announceAward({ kind: 'perfect', type, score, applied, points: applied, reason: label + ' +1' });
    return applied;
  },

  awardBlowBonus({ mode, success, score }) {
    const threshold = Number(this.state.settings?.effectiveScoreThreshold) || EFFECTIVE_PRACTICE.defaultThreshold;
    if (!mode || !success || !Number.isFinite(score) || score < threshold) return 0;
    const day = this.dayKey();
    const daily = this.state.blowDaily;
    if (daily.day !== day) {
      daily.day = day;
      daily.count = 0;
    }
    daily.count += 1;
    const points = daily.count === 1 ? 5 : 1;
    const applied = this.applyPoints(points);
    this.addLedger('blow', applied, daily.count === 1 ? '吹气热身今日首次达标 +5' : '吹气热身再次达标 +1', { mode, score, count: daily.count });
    this.touchActivity();
    this.save();
    this.announceAward({ kind: 'blow', mode, applied, points: applied, reason: daily.count === 1 ? '吹气热身今日首次达标 +5' : '吹气热身再次达标 +1' });
    return applied;
  },

  recordPractice({ type, initial = null, score = null }) {
    const day = this.dayKey();
    const beforeEntries = this.todayPracticeEntries();
    const firstOfType = !beforeEntries.some((entry) => entry.type === type);
    this.state.practiceLog.unshift({
      id: 'p-' + Date.now() + '-' + Math.random().toString(16).slice(2, 7),
      type,
      initial,
      score: Number.isFinite(score) ? Math.round(score) : null,
      date: new Date().toISOString(),
    });
    this.state.practiceLog = this.state.practiceLog.slice(0, 120);
    if (initial) this.updateMastery(initial, score);

    const threshold = Number(this.state.settings?.effectiveScoreThreshold) || EFFECTIVE_PRACTICE.defaultThreshold;
    const effective = Number.isFinite(score) && score >= threshold;
    let effectiveAward = { block: 0, bonus: 0, total: 0, reason: '' };
    if (effective) {
      const practice = this.state.effectivePractice;
      if (practice.day !== day) {
        practice.day = day;
        practice.dayCount = 0;
      }
      practice.count += 1;
      practice.dayCount += 1;
      const award = effectivePracticeAward(practice.dayCount);
      // 每天重新累计：同一个 20/50 节点可以在新的一天再次获得。
      award.reason = award.reason ? '今日' + award.reason : '';
      effectiveAward = award;
    }

    const perfect = this.awardPerfectBonus({ type, score, label: '练习满分奖励' });
    const unitPoints = effective ? 1 : 0;
    const effectivePoints = unitPoints + effectiveAward.total;
    if (effective) {
      effectiveAward.reason = [unitPoints ? '有效练习 +1' : '', effectiveAward.reason].filter(Boolean).join('；');
    }

    const afterEntries = this.todayPracticeEntries();
    const goal = dailyGoalStatus(afterEntries);
    let dailyBonus = 0;
    if (goal.met && !this.state.dailyGoalAwards[day]) {
      dailyBonus = goal.bonus;
      this.state.dailyGoalAwards[day] = true;
    }
    const total = effectivePoints + dailyBonus;
    const applied = this.applyPoints(total);
    if (effectivePoints) this.addLedger('practice_effective', effectivePoints, effectiveAward.reason, { type, score, count: this.state.effectivePractice.count });
    if (dailyBonus) this.addLedger('daily', dailyBonus, '今日练习目标达成：3 次 / 2 类');
    this.syncClinicalPractice({ type, initial, score, date: new Date().toISOString() });
    this.touchActivity();
    this.save();

    const award = {
      kind: 'practice',
      points: total,
      applied,
      dailyBonus,
      effective,
      effectiveCount: this.state.effectivePractice.count, effectiveToday: this.state.effectivePractice.dayCount, perfect,
      effectivePoints,
      reason: dailyBonus ? (effectiveAward.reason ? effectiveAward.reason + '；每日目标 +' + dailyBonus : '每日目标 +' + dailyBonus) : (effective ? effectiveAward.reason || '有效练习已记录，尚未到 20 个积分节点' : '这次未达到有效练习分数线，不计积分'),
      goal,
      type,
      score,
    };
    this.announceAward(award);
    return award;
  },

  sessionCount() {
    const assessmentCount = this.state.sessions.filter((session) => session.type === 'assessment').length;
    const practiceCount = this.state.practiceLog.length;
    return { assessmentCount, practiceCount };
  },

  latestAssessment() {
    return this.state.sessions.find((session) => session.type === 'assessment' && session.algorithmVersion === 6) || null;
  },

  exportJson() {
    return JSON.stringify(this.state, null, 2);
  },
};

function sanitizeReport(report) {
  return {
    ...report,
    pairs: report.pairs.map((pair) => ({
      ...pair,
      asp: pair.asp ? sanitizeItem(pair.asp) : null,
      unasp: pair.unasp ? sanitizeItem(pair.unasp) : null,
    })),
  };
}

function sanitizeItem(item) {
  const measurement = item.measurement ? { ...item.measurement } : null;
  if (measurement) {
    delete measurement.waveform;
    delete measurement.f0Values;
    if (measurement.tone) {
      measurement.tone = {
        ...measurement.tone,
        contour: (measurement.tone.contour || []).filter((_, index) => index % 2 === 0),
      };
    }
  }
  const clean = { ...item, measurement };
  delete clean.recording;
  return clean;
}

export const DAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

export function formatDate(iso) {
  const date = new Date(iso);
  return date.getMonth() + 1 + '月' + date.getDate() + '日';
}

export function relativeDate(iso) {
  const date = new Date(iso);
  const now = new Date();
  const days = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(date.getFullYear(), date.getMonth(), date.getDate())) / 86400000);
  if (days <= 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 7) return days + ' 天前';
  return formatDate(iso);
}

function summarizeSamples(values) {
  const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (!sorted.length) return { median: 0, mad: 0 };
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const deviations = sorted.map((value) => Math.abs(value - median)).sort((a, b) => a - b);
  const mad = deviations.length % 2 ? deviations[mid] : (deviations[mid - 1] + deviations[mid]) / 2;
  return { median, mad };
}

