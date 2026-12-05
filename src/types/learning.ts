import { z } from 'zod';

export const MasteryStateSchema = z.enum([
  'unseen',
  'learning',
  'familiar',
  'mastered',
]);
export type MasteryState = z.infer<typeof MasteryStateSchema>;

export const ReviewQualitySchema = z.enum(['again', 'good', 'easy']);
export type ReviewQuality = z.infer<typeof ReviewQualitySchema>;

export const WordProgressSchema = z.object({
  entryId: z.number().int().positive(),
  mastery: MasteryStateSchema,
  streak: z.number().int().min(0),
  lapses: z.number().int().min(0),
  reviewCount: z.number().int().min(0),
  intervalDays: z.number().int().min(0),
  lastReviewedAt: z.string().nullable(),
  nextReviewAt: z.string().nullable(),
});
export type WordProgress = z.infer<typeof WordProgressSchema>;

export const DailySessionRecordSchema = z.object({
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  wordIds: z.array(z.number().int().positive()),
  completedIds: z.array(z.number().int().positive()),
  correctIds: z.array(z.number().int().positive()),
  weakIds: z.array(z.number().int().positive()),
  completedAt: z.string().nullable(),
});
export type DailySessionRecord = z.infer<typeof DailySessionRecordSchema>;

export const LearningStateSchema = z.object({
  progressById: z.record(z.string(), WordProgressSchema),
  dailySessions: z.record(z.string(), DailySessionRecordSchema),
});
export type LearningState = z.infer<typeof LearningStateSchema>;

export interface MasteryCounts {
  unseen: number;
  learning: number;
  familiar: number;
  mastered: number;
  due: number;
  weak: number;
  total: number;
}
