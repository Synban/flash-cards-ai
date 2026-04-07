import type { CardProgress, Deck, Flashcard } from "./types";
import { initialSm2State, scheduleReview } from "./sm2";
import { newId } from "./ids";

export function createDeck(
  title: string,
  sourceNotes: string,
  cards: Flashcard[]
): Deck {
  const progress: Record<string, CardProgress> = {};
  for (const c of cards) {
    progress[c.id] = {
      ...initialSm2State(),
      cardId: c.id,
      lastQuality: null,
      reviews: 0,
    };
  }
  return {
    id: newId(),
    title,
    createdAt: Date.now(),
    sourceNotes,
    cards,
    progress,
  };
}

export function recordReview(
  deck: Deck,
  cardId: string,
  quality: number
): Deck {
  const prev = deck.progress[cardId];
  if (!prev) return deck;
  const nextSm2 = scheduleReview(
    {
      easeFactor: prev.easeFactor,
      intervalDays: prev.intervalDays,
      repetitions: prev.repetitions,
      nextReviewAt: prev.nextReviewAt,
      lapses: prev.lapses,
    },
    quality
  );
  return {
    ...deck,
    progress: {
      ...deck.progress,
      [cardId]: {
        ...nextSm2,
        cardId,
        lastQuality: quality,
        reviews: prev.reviews + 1,
      },
    },
  };
}

export function conceptStats(deck: Deck): { concept: string; avgEase: number; reviews: number }[] {
  const map = new Map<string, { easeSum: number; n: number; reviews: number }>();
  for (const card of deck.cards) {
    const p = deck.progress[card.id];
    if (!p) continue;
    const cur = map.get(card.concept) ?? { easeSum: 0, n: 0, reviews: 0 };
    cur.easeSum += p.easeFactor;
    cur.n += 1;
    cur.reviews += p.reviews;
    map.set(card.concept, cur);
  }
  return [...map.entries()]
    .map(([concept, v]) => ({
      concept,
      avgEase: v.n ? v.easeSum / v.n : 0,
      reviews: v.reviews,
    }))
    .sort((a, b) => a.avgEase - b.avgEase);
}
