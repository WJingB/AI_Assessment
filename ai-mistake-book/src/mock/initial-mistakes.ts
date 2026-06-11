import { DEMO_ENTRY_IMAGE } from '@/constants/images';
import type { MistakeItem } from '@/types';
import sample1 from './ocr-result-sample-1.json';
import sample2 from './ocr-result-sample-2.json';

const now = Date.now();
const day = 86400000;

function buildMistake(
  id: string,
  sample: typeof sample1,
  createdAt: number,
  status: MistakeItem['distillation_status'] = 'completed'
): MistakeItem {
  return {
    id,
    title: sample.title,
    subject: sample.subject,
    imageUrl: DEMO_ENTRY_IMAGE,
    createdAt,
    distillation_status: status,
    error_cause_tags: sample.error_cause_tags as MistakeItem['error_cause_tags'],
    tag_source: 'llm',
    tag_confidence: 0.85,
    kg_node_id: sample.kg_node_id,
    kg_node_name: sample.kg_node_name,
    mastery_level: 0.5,
    knowledgePoints: sample.knowledgePoints,
    coreHint: sample.coreHint,
    solutionSteps: sample.solutionSteps,
    highlightedSteps: [sample.solutionSteps[1] ?? sample.solutionSteps[0]],
    blankExercise: {
      mistakeId: id,
      error_cause_tags: sample.error_cause_tags as MistakeItem['error_cause_tags'],
      steps: sample.blankSteps.map((s, index) => ({
        index,
        prefix: s.prefix,
        answer: s.answer,
        suffix: s.suffix,
        isBlank: s.isBlank,
      })),
    },
  };
}

export const initialMistakes: MistakeItem[] = [
  buildMistake('mistake-demo-1', sample1, now - day),
  buildMistake('mistake-demo-2', sample2, now - day * 2),
];
