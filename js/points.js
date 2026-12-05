export const PRACTICE_GOAL = { sessions: 3, types: 2, bonus: 5 };

export const EFFECTIVE_PRACTICE = {
  defaultThreshold: 85,
  thresholds: [60, 70, 80, 85, 90],
  blockSize: 20,
  blockPoints: 5,
  bonusEvery: 50,
  bonusPoints: 10,
};

// Effective practice points: every 20 valid practice units gives 5 points;
// every 50 valid units gives an additional 10-point bonus. The parent can
// lower the valid-score threshold (60/70/80/85/90) for a beginner.
export function effectivePracticeAward(count) {
  const block = count > 0 && count % EFFECTIVE_PRACTICE.blockSize === 0 ? EFFECTIVE_PRACTICE.blockPoints : 0;
  const bonus = count > 0 && count % EFFECTIVE_PRACTICE.bonusEvery === 0 ? (count / EFFECTIVE_PRACTICE.bonusEvery) * EFFECTIVE_PRACTICE.bonusPoints : 0;
  return {
    block,
    bonus,
    total: block + bonus,
    reason: [block ? '有效练习 ' + count + ' 个：+'+block : '', bonus ? '有效练习 ' + count + ' 个里程碑：+'+bonus : ''].filter(Boolean).join('；'),
  };
}

export const ASSESSMENT_TIERS = [
  { min: 90, points: 30, label: '优秀' },
  { min: 80, points: 22, label: '很好' },
  { min: 70, points: 15, label: '不错' },
  { min: 60, points: 8, label: '继续' },
  { min: 50, points: 4, label: '起步' },
  { min: 0, points: 0, label: '先练习' },
];

export function tierFor(score) {
  return ASSESSMENT_TIERS.find((tier) => score >= tier.min) || ASSESSMENT_TIERS[ASSESSMENT_TIERS.length - 1];
}

export function practiceAward(score, firstOfType) {
  if (!firstOfType) {
    return { base: 0, quality: 0, total: 0, reason: '今天这个练习已经计过分，继续练会记录但不重复得分' };
  }
  const base = 1;
  let quality = 0;
  if (Number.isFinite(score)) {
    if (score >= 90) quality = 2;
    else if (score >= 75) quality = 1;
  }
  return {
    base,
    quality,
    total: base + quality,
    reason: quality === 2 ? '完成了一次高质量练习' : quality === 1 ? '完成练习并达到良好水平' : '完成练习',
  };
}

export function dailyGoalStatus(entries) {
  const types = new Set(entries.map((entry) => entry.type).filter(Boolean));
  const count = entries.length;
  return {
    count,
    types: types.size,
    met: count >= PRACTICE_GOAL.sessions && types.size >= PRACTICE_GOAL.types,
    targetSessions: PRACTICE_GOAL.sessions,
    targetTypes: PRACTICE_GOAL.types,
    bonus: PRACTICE_GOAL.bonus,
  };
}

/**
 * Assessment points are gated by progress, not by taking the test.
 * The comparison is against the personal best, so oscillating around the
 * same score cannot farm points. A first assessment only establishes a baseline.
 */
export function assessmentAward({ score, previousBest, sameDayAward = false, sameDayPenalty = false }) {
  const first = previousBest === null || previousBest === undefined;
  if (first) {
    return {
      first: true,
      newBest: true,
      previousBest: null,
      delta: null,
      tier: 0,
      improvement: 0,
      points: 0,
      deduction: 0,
      reason: '首次测评，建立个人基线；积分从下一次进步开始。',
      bestAfter: score,
    };
  }

  const delta = Math.round(score - previousBest);
  const newBest = score > previousBest;
  const tier = tierFor(score);

  if (newBest) {
    if (sameDayAward) {
      return {
        first: false,
        newBest: true,
        previousBest,
        delta,
        tier: tier.points,
        improvement: 0,
        points: 0,
        deduction: 0,
        reason: '今天已经领取过测评积分；本次刷新了最好成绩，明天再挑战。',
        bestAfter: score,
      };
    }
    if (delta < 2) {
      return {
        first: false,
        newBest: true,
        previousBest,
        delta,
        tier: tier.points,
        improvement: 0,
        points: 0,
        deduction: 0,
        reason: '进步小于 2 分，先记为新的最好成绩，不重复计分。',
        bestAfter: score,
      };
    }
    const improvement = Math.min(15, Math.max(1, Math.round(delta / 2)));
    return {
      first: false,
      newBest: true,
      previousBest,
      delta,
      tier: tier.points,
      improvement,
      points: tier.points + improvement,
      deduction: 0,
      reason: '刷新个人最好成绩，' + tier.label + '档 + 进步奖励',
      bestAfter: score,
    };
  }

  let deduction = 0;
  let reason = '没有超过个人最好成绩，本次不增加积分。';
  if (score < 40 && !sameDayPenalty) {
    deduction = -1;
    reason = '低于 40 分且没有进步，扣 1 分提醒先练习；明天再来挑战。';
  }
  return {
    first: false,
    newBest: false,
    previousBest,
    delta,
    tier: 0,
    improvement: 0,
    points: 0,
    deduction,
    reason,
    bestAfter: previousBest,
  };
}
