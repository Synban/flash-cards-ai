import type { Sm2State } from "./types";

const MIN_EASE = 1.3;
const DEFAULT_EASE = 2.5;

/** SM-2 style update. quality 0–5 (Anki-style). */
export function scheduleReview(
  prev: Sm2State,
  quality: number
): Sm2State {
  let { easeFactor, intervalDays, repetitions } = prev;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(
      MIN_EASE,
      easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    );
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
    easeFactor = Math.max(
      MIN_EASE,
      easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    );
  }

  const next = new Date();
  if (intervalDays === 0) {
    next.setMinutes(next.getMinutes() + 10);
  } else {
    next.setDate(next.getDate() + intervalDays);
  }

  return {
    easeFactor,
    intervalDays,
    repetitions,
    nextReviewAt: next.getTime(),
    lapses: quality < 3 ? prev.lapses + 1 : prev.lapses,
  };
}

export function initialSm2State(): Sm2State {
  const soon = new Date();
  soon.setMinutes(soon.getMinutes() - 1);
  return {
    easeFactor: DEFAULT_EASE,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: soon.getTime(),
    lapses: 0,
  };
}
