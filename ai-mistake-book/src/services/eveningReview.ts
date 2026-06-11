import type { CsmState, EveningReviewPayload, MistakeItem, UserTier } from '@/types';

export function buildEveningReview(
  tier: UserTier,
  csm: CsmState,
  todayMistakes: MistakeItem[]
): EveningReviewPayload {
  if (tier === 'free') {
    return {
      type: 'flashcard_only',
      title: '晚间复习提醒',
      description: '22:30 啦～用 1 分钟闪卡复习今日错题，保持记忆鲜活 ✨',
    };
  }

  if (todayMistakes.length > 0) {
    const weakest = [...todayMistakes].sort((a, b) => a.mastery_level - b.mastery_level)[0];
    return {
      type: 'blank',
      title: '晚间复盘拦截',
      description: `今日高频薄弱点「${weakest.kg_node_name}」— 完成 1 次靶向填空，巩固 ${weakest.error_cause_tags.join('、')} 类错因。`,
      targetMistakeId: weakest.id,
    };
  }

  const lowMastery = csm.kgMasteries.filter((k) => k.mastery_level < 0.6);
  if (lowMastery.length > 0) {
    return {
      type: 'boundary',
      title: '历史薄弱点巩固',
      description: `今日无新录入。推荐边界试探题巩固「${lowMastery[0].kg_node_name}」（掌握度 ${(lowMastery[0].mastery_level * 100).toFixed(0)}%）。`,
      targetPushId: 'push-boundary-1',
    };
  }

  return {
    type: 'consolidate_tip',
    title: '今日学情良好',
    description: '暂无急需巩固的薄弱点，可选择闪卡轻松复习。',
  };
}
