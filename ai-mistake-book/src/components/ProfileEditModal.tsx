import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { UserProfile } from '@/types';
import { GRADE_OPTIONS, SUBJECT_OPTIONS } from '@/constants/userProfile';

interface Props {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
}

export function ProfileEditModal({ open, profile, onClose, onSave }: Props) {
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setDraft(profile);
      setError('');
    }
  }, [open, profile]);

  if (!open) return null;

  const handleSave = () => {
    const nickname = draft.nickname.trim();
    if (!nickname) {
      setError('请填写昵称');
      return;
    }
    onSave({
      ...draft,
      nickname: nickname.slice(0, 20),
      school: draft.school.trim().slice(0, 40),
    });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-panel animate-flip-in">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full p-1 hover:bg-macaron-peach/30"
          aria-label="关闭"
        >
          <X className="h-5 w-5 text-ink-muted" strokeWidth={2} />
        </button>

        <h3 className="mb-1 pr-8 text-lg font-extrabold text-ink">编辑个人信息</h3>
        <p className="mb-4 text-xs font-medium text-ink-muted">昵称、年级等将保存在本设备</p>

        <div className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold text-ink-secondary">昵称</span>
            <input
              type="text"
              value={draft.nickname}
              onChange={(e) => setDraft((d) => ({ ...d, nickname: e.target.value }))}
              maxLength={20}
              placeholder="请输入昵称"
              className="input-field mt-2"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-ink-secondary">年级</span>
            <select
              value={draft.grade}
              onChange={(e) => setDraft((d) => ({ ...d, grade: e.target.value }))}
              className="input-field mt-2"
            >
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-ink-secondary">主学科</span>
            <select
              value={draft.subject}
              onChange={(e) => setDraft((d) => ({ ...d, subject: e.target.value }))}
              className="input-field mt-2"
            >
              {SUBJECT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-ink-secondary">学校（选填）</span>
            <input
              type="text"
              value={draft.school}
              onChange={(e) => setDraft((d) => ({ ...d, school: e.target.value }))}
              maxLength={40}
              placeholder="如：某某中学"
              className="input-field mt-2"
            />
          </label>

          {error && <p className="text-xs font-medium text-macaron-deep-pink">{error}</p>}
        </div>

        <div className="mt-5 flex gap-2">
          <button type="button" className="btn-secondary flex-1" onClick={onClose}>
            取消
          </button>
          <button type="button" className="btn-primary flex-1" onClick={handleSave}>
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
