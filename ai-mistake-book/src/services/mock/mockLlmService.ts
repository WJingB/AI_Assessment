import type { OcrParseInput } from '@/services/ocrTypes';
import type { OcrParseResult, PushQuestion } from '@/types';
import ocr1 from '@/mock/ocr-result-sample-1.json';
import ocr2 from '@/mock/ocr-result-sample-2.json';
import ocr3 from '@/mock/ocr-result-sample-3.json';
import pushData from '@/mock/push-questions.json';
import { DEMO_ENTRY_IMAGE } from '@/constants/images';
import { isPeakHour } from '@/utils/time';
import type { MistakeItem } from '@/types';

const ocrSamples = [ocr1, ocr2, ocr3];
let ocrIndex = 0;

type OcrSample = typeof ocr1;

function buildFromSample(
  sample: OcrSample,
  id: string,
  imageUrl: string,
  userAnswerImageUrl?: string
): MistakeItem {
  return {
    id,
    title: sample.title,
    subject: sample.subject,
    imageUrl,
    userAnswerImageUrl,
    createdAt: Date.now(),
    distillation_status: isPeakHour() ? 'pending' : 'completed',
    error_cause_tags: sample.error_cause_tags as MistakeItem['error_cause_tags'],
    tag_source: 'llm',
    tag_confidence: 0.82,
    kg_node_id: sample.kg_node_id,
    kg_node_name: sample.kg_node_name,
    mastery_level: 0.4,
    knowledgePoints: sample.knowledgePoints,
    coreHint: sample.coreHint,
    solutionSteps: sample.solutionSteps,
    highlightedSteps: sample.solutionSteps.slice(0, 2),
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

export async function mockOcrParse(input: OcrParseInput = {}): Promise<OcrParseResult> {
  await delay(400);
  const sample = ocrSamples[ocrIndex % ocrSamples.length];
  ocrIndex += 1;
  const id = `mistake-${Date.now()}`;
  const imageUrl = input.questionImageUrl ?? DEMO_ENTRY_IMAGE;
  const mistake = buildFromSample(sample, id, imageUrl, input.answerImageUrl);
  const peak = isPeakHour();
  if (peak) {
    mistake.distillation_status = 'pending';
    return {
      mistake,
      isPeakDegraded: true,
      message: '高峰时段已缓存题目区域，深度解析将于低峰期异步完成（Mock 模拟）',
    };
  }
  return { mistake, isPeakDegraded: false };
}

export async function mockGetPushQuestions(
  coldStart: string,
  tier: 'free' | 'paid'
): Promise<PushQuestion[]> {
  await delay(200);
  const all = pushData as PushQuestion[];
  if (tier === 'free') {
    return all.filter((q) => q.type === 'probe' || q.type === 'history').slice(0, 3);
  }
  if (coldStart === 'probing') {
    return all.filter((q) => q.type === 'probe');
  }
  if (coldStart === 'insufficient') {
    return [];
  }
  if (coldStart !== 'graduated') {
    return all.filter((q) => q.type === 'probe');
  }
  return all.filter((q) => q.type === 'boundary' || q.type === 'variant_trap' || q.type === 'probe');
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
