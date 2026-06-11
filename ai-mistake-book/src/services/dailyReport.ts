import type { CsmState, DailyReportPayload, UserTier } from '@/types';

export function buildDailyReport(
  tier: UserTier,
  csm: CsmState,
  mistakesToday: number
): DailyReportPayload {
  const hasPractice = csm.todayPracticeCount > 0;
  const hasEntry = mistakesToday > 0 || csm.todayEntryCount > 0;

  if (tier === 'free') {
    return {
      template_id: 'free_basic',
      scenario: hasEntry ? 'entry_only' : 'no_data',
      rendered_text: hasEntry
        ? `今日已录入 ${mistakesToday || csm.todayEntryCount} 道错题，本周共 ${csm.weekEntryCount} 道。打开闪卡开始复习吧～`
        : `本周已录入 ${csm.weekEntryCount} 道错题，打开闪卡开始复习吧～`,
      task_ids: { flashcard: 'task-flashcard' },
    };
  }

  if (!hasEntry && !hasPractice) {
    const weak = csm.kgMasteries.filter((k) => k.mastery_level < 0.6);
    const tip = weak[0]?.kg_node_name ?? '薄弱知识点';
    return {
      template_id: 'paid_no_data',
      scenario: 'no_data',
      rendered_text: `今日暂无新录入。建议巩固「${tip}」（掌握度 ${((weak[0]?.mastery_level ?? 0.5) * 100).toFixed(0)}%），约 30 秒靶向填空即可见效～`,
      task_ids: { blank: 'task-blank', flashcard: 'task-flashcard' },
    };
  }

  if (hasPractice) {
    const pending = csm.pendingErrorCauses[0] ?? '薄弱错因';
    const conquered = csm.conqueredNodes[0] ?? '知识点';
    return {
      template_id: 'paid_has_practice',
      scenario: 'has_practice',
      rendered_text: `今日完成 ${csm.todayPracticeCount} 道错题复盘；已攻克「${conquered}」相关练习。尚有 ${csm.pendingErrorCauses.length} 类错因（如${pending}）待巩固，建议进行约 30 秒的靶向填空练习。`,
      task_ids: { blank: 'task-blank', flashcard: 'task-flashcard', push: 'task-push' },
    };
  }

  return {
    template_id: 'paid_entry_only',
    scenario: 'entry_only',
    rendered_text: `今日录入 ${mistakesToday} 道错题，已完成归纳。建议先进行闪卡复习，再尝试靶向填空巩固易错步骤。`,
    task_ids: { blank: 'task-blank', flashcard: 'task-flashcard' },
  };
}
