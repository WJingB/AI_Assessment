import type { UserProfile } from '@/types';

export const DEFAULT_USER_PROFILE: UserProfile = {
  nickname: '演示同学',
  grade: '高中',
  subject: '数学',
  school: '',
};

export const GRADE_OPTIONS = ['小学', '初中', '高中', '大学', '其他'] as const;

export const SUBJECT_OPTIONS = ['数学', '物理', '化学', '英语', '语文', '生物', '其他'] as const;

export function normalizeUserProfile(raw: Partial<UserProfile> | undefined): UserProfile {
  const nickname = raw?.nickname?.trim() || DEFAULT_USER_PROFILE.nickname;
  return {
    nickname: nickname.slice(0, 20),
    grade: raw?.grade && GRADE_OPTIONS.includes(raw.grade as (typeof GRADE_OPTIONS)[number])
      ? raw.grade
      : DEFAULT_USER_PROFILE.grade,
    subject:
      raw?.subject && SUBJECT_OPTIONS.includes(raw.subject as (typeof SUBJECT_OPTIONS)[number])
        ? raw.subject
        : DEFAULT_USER_PROFILE.subject,
    school: (raw?.school ?? '').trim().slice(0, 40),
  };
}
