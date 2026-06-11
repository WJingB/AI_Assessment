import type { AppUserRecord } from '@/types/admin';
import type { CsmState, MistakeItem, MistakeNotebook } from '@/types/shared';

const now = Date.now();
const day = 86400000;

const demoNotebooks: MistakeNotebook[] = [
  { id: 'nb-math', name: '数学', createdAt: now - day * 30 },
  { id: 'nb-physics', name: '物理', createdAt: now - day * 20 },
];

const baseCsm: Omit<CsmState, 'totalMistakes'> = {
  cold_start_status: 'graduated',
  kgMasteries: [
    { kg_node_id: 'math-calculus-extreme', kg_node_name: '导数与极值', mastery_level: 0.45 },
    { kg_node_id: 'math-vector-angle', kg_node_name: '空间向量', mastery_level: 0.72 },
  ],
  tag_correction_log: [],
  todayEntryCount: 2,
  todayPracticeCount: 5,
  weekEntryCount: 8,
  conqueredNodes: ['math-vector-angle'],
  pendingErrorCauses: ['运算失误'],
};

function mistake(
  id: string,
  title: string,
  subject: string,
  notebookId: string,
  createdAt: number
): MistakeItem {
  return {
    id,
    title,
    subject,
    notebookId,
    imageUrl: '/demo-entry.png',
    createdAt,
    distillation_status: 'completed',
    error_cause_tags: ['运算失误'],
    tag_source: 'llm',
    tag_confidence: 0.85,
    kg_node_id: 'math-calculus-extreme',
    kg_node_name: '导数与极值',
    mastery_level: 0.52,
    knowledgePoints: ['导数应用'],
    coreHint: '先求导再找临界点',
    solutionSteps: ['求导', '令导数为 0', '二阶判别'],
    highlightedSteps: ['令导数为 0'],
  };
}

export function buildSeedUsers(): AppUserRecord[] {
  const u1Mistakes = [
    mistake('m-u1-1', '求函数 f(x)=x³-3x 的极值点', '数学', 'nb-math', now - day),
    mistake('m-u1-2', '空间向量夹角计算', '数学', 'nb-math', now - day * 2),
  ];
  const u2Mistakes = [
    mistake('m-u2-1', '牛顿第二定律应用题', '物理', 'nb-physics', now - day * 3),
  ];

  return [
    {
      id: 'user-demo-001',
      profile: { nickname: '演示同学', grade: '高中', subject: '数学', school: '示范中学' },
      tier: 'paid',
      status: 'active',
      notebooks: demoNotebooks,
      mistakes: u1Mistakes,
      csm: { ...baseCsm, totalMistakes: u1Mistakes.length },
      flashcardQueue: ['m-u1-2'],
      behaviorLogs: [
        {
          id: 'b1',
          userId: 'user-demo-001',
          action: 'upload',
          detail: '录入错题 2 道',
          timestamp: now - day,
        },
        {
          id: 'b2',
          userId: 'user-demo-001',
          action: 'flashcard',
          detail: '闪卡复习 3 次',
          timestamp: now - 3600000,
        },
      ],
      createdAt: now - day * 60,
      lastActiveAt: now - 3600000,
    },
    {
      id: 'user-demo-002',
      profile: { nickname: '小明', grade: '初中', subject: '物理', school: '' },
      tier: 'free',
      status: 'active',
      notebooks: [{ id: 'nb-physics', name: '物理', createdAt: now - day * 10 }],
      mistakes: u2Mistakes,
      csm: {
        ...baseCsm,
        cold_start_status: 'probing',
        totalMistakes: u2Mistakes.length,
        todayEntryCount: 0,
        todayPracticeCount: 1,
      },
      flashcardQueue: [],
      behaviorLogs: [
        {
          id: 'b3',
          userId: 'user-demo-002',
          action: 'blank',
          detail: '靶向填空 1 次',
          timestamp: now - day * 2,
        },
      ],
      createdAt: now - day * 30,
      lastActiveAt: now - day,
    },
    {
      id: 'user-demo-003',
      profile: { nickname: '测试冻结用户', grade: '高中', subject: '数学', school: '' },
      tier: 'free',
      status: 'frozen',
      notebooks: demoNotebooks.slice(0, 1),
      mistakes: [],
      csm: { ...baseCsm, totalMistakes: 0, todayEntryCount: 0, todayPracticeCount: 0 },
      flashcardQueue: [],
      behaviorLogs: [],
      createdAt: now - day * 15,
      lastActiveAt: now - day * 10,
    },
  ];
}
