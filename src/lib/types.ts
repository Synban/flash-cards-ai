import { z } from "zod";

export const cardTypeSchema = z.enum(["mcq", "short", "open"]);
export type CardType = z.infer<typeof cardTypeSchema>;

export const flashcardSchema = z.object({
  id: z.string(),
  question: z.string(),
  type: cardTypeSchema,
  /** MCQ only */
  options: z.array(z.string()).optional(),
  /** Canonical correct answer (must match an option exactly for mcq) */
  correctAnswer: z.string(),
  /** Extra acceptable strings for short-answer checks */
  acceptableAnswers: z.array(z.string()).optional(),
  /** Topic label for analytics */
  concept: z.string(),
});

export type Flashcard = z.infer<typeof flashcardSchema>;

export const generatedCardSchema = flashcardSchema.omit({ id: true });
export type GeneratedCard = z.infer<typeof generatedCardSchema>;

export interface Sm2State {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number;
  lapses: number;
}

export interface CardProgress extends Sm2State {
  cardId: string;
  lastQuality: number | null;
  reviews: number;
}

export interface Deck {
  id: string;
  title: string;
  createdAt: number;
  sourceNotes: string;
  cards: Flashcard[];
  progress: Record<string, CardProgress>;
}

export const QUALITY = {
  again: 0,
  hard: 2,
  good: 4,
  easy: 5,
} as const;
