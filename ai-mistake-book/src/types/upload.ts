import type { ErrorCauseTag } from '@/types';

/** 错题录入：题目原图 + 可选的用户作答/正确答案图 */
export interface MistakeUploadInput {
  questionFile?: File;
  answerFile?: File;
  notebookId: string;
  /** 用户自选的错因标签（可选，最多 2 项） */
  errorCauseTags?: ErrorCauseTag[];
}
