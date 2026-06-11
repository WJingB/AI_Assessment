export type UserTier = 'free' | 'paid';

export interface UserProfile {
  nickname: string;
  grade: string;
  subject: string;
  school: string;
}
export type DistillationStatus = 'pending' | 'completed' | 'failed';
export type ColdStartStatus = 'probing' | 'graduated' | 'insufficient';
export type TagSource = 'llm' | 'user_corrected';
export type ErrorCauseTag = '概念模糊' | '运算失误' | '逻辑断层' | '其他';
export type PushQuestionType = 'boundary' | 'variant_trap' | 'probe' | 'history';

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
  blankExercise?: BlankExercise;
}

export interface BlankStep {
  index: number;
  prefix: string;
  answer: string;
  suffix: string;
  isBlank: boolean;
}

export interface BlankExercise {
  mistakeId: string;
  steps: BlankStep[];
  error_cause_tags: ErrorCauseTag[];
}

export interface PushQuestion {
  id: string;
  type: PushQuestionType;
  title: string;
  subject: string;
  difficulty: number;
  kg_node_id: string;
  kg_node_name: string;
  error_cause_tags: ErrorCauseTag[];
  options?: string[];
  correctOption?: number;
}

export interface DailyReportPayload {
  template_id: string;
  rendered_text: string;
  task_ids: {
    flashcard?: string;
    blank?: string;
    push?: string;
  };
  scenario: 'has_practice' | 'entry_only' | 'no_data';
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

export interface EveningReviewPayload {
  type: 'blank' | 'boundary' | 'flashcard_only' | 'consolidate_tip';
  title: string;
  description: string;
  targetMistakeId?: string;
  targetPushId?: string;
}

export interface OcrParseResult {
  mistake: MistakeItem;
  isPeakDegraded: boolean;
  message?: string;
}

export interface ApiError {
  code: 'UPGRADE_REQUIRED' | 'QUOTA_EXCEEDED' | 'PARSE_FAILED';
  message: string;
}
