/** 与用户端 src/types/index.ts 字段定义保持一致 */

export type UserTier = 'free' | 'paid';
export type UserStatus = 'active' | 'disabled' | 'frozen';
export type DistillationStatus = 'pending' | 'completed' | 'failed';
export type ColdStartStatus = 'probing' | 'graduated' | 'insufficient';
export type TagSource = 'llm' | 'user_corrected';
export type ErrorCauseTag = '概念模糊' | '运算失误' | '逻辑断层' | '其他';
export type PushQuestionType = 'boundary' | 'variant_trap' | 'probe' | 'history';

export interface UserProfile {
  nickname: string;
  grade: string;
  subject: string;
  school: string;
}

export interface TagCorrectionLog {
  mistakeId: string;
  fromTags: ErrorCauseTag[];
  toTag: ErrorCauseTag;
  timestamp: number;
}

export interface KgMastery {
  kg_node_id: string;
  kg_node_name: string;
  mastery_level: number;
}

export interface MistakeNotebook {
  id: string;
  name: string;
  createdAt: number;
}

export interface MistakeItem {
  id: string;
  title: string;
  subject: string;
  notebookId?: string;
  imageUrl: string;
  userAnswerImageUrl?: string;
  createdAt: number;
  distillation_status: DistillationStatus;
  error_cause_tags: ErrorCauseTag[];
  tag_source: TagSource;
  tag_confidence: number;
  kg_node_id: string;
  kg_node_name: string;
  mastery_level: number;
  knowledgePoints: string[];
  coreHint: string;
  solutionSteps: string[];
  highlightedSteps: string[];
}

export interface CsmState {
  cold_start_status: ColdStartStatus;
  totalMistakes: number;
  kgMasteries: KgMastery[];
  tag_correction_log: TagCorrectionLog[];
  todayEntryCount: number;
  todayPracticeCount: number;
  weekEntryCount: number;
  conqueredNodes: string[];
  pendingErrorCauses: ErrorCauseTag[];
}

export interface DailyReportPayload {
  template_id: string;
  rendered_text: string;
  task_ids: { flashcard?: string; blank?: string; push?: string };
  scenario: 'has_practice' | 'entry_only' | 'no_data';
}

export interface BehaviorLog {
  id: string;
  userId: string;
  action: string;
  detail: string;
  timestamp: number;
}
