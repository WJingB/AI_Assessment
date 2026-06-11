import { useMemo } from 'react';
import type { BlankStep } from '@/types';
import { MathContent } from '@/components/MathContent';
import {
  composeBlankExercise,
  splitExerciseParts,
} from '@/utils/blankExerciseCompose';

interface Props {
  steps: BlankStep[];
  answers: Record<number, string>;
  submitted: boolean;
  onAnswerChange: (index: number, value: string) => void;
}

export function BlankExerciseContent({
  steps,
  answers,
  submitted,
  onAnswerChange,
}: Props) {
  const parts = useMemo(() => splitExerciseParts(composeBlankExercise(steps)), [steps]);

  return (
    <div className="text-sm leading-relaxed space-y-2">
      {parts.map((part, i) => {
        if (part.type === 'blank') {
          return (
            <div key={`blank-${part.index}-${i}`} className="flex items-center gap-2 my-1">
              <span className="shrink-0 text-xs font-bold text-macaron-deep-peach">填空</span>
              <input
                type="text"
                disabled={submitted}
                value={answers[part.index] ?? ''}
                onChange={(e) => onAnswerChange(part.index, e.target.value)}
                placeholder="填入关键逻辑节点"
                className="input-field flex-1 !py-2 font-semibold text-ink focus:ring-macaron-peach/80"
              />
            </div>
          );
        }
        if (part.type === 'math') {
          return (
            <div key={`math-${i}`} className="my-2 overflow-x-auto w-full">
              <MathContent text={part.content} block />
            </div>
          );
        }
        return (
          <MathContent key={`text-${i}`} text={part.content} className="text-ink-secondary" />
        );
      })}
    </div>
  );
}
