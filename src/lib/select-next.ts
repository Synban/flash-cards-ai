import type { Deck, Flashcard } from "./types";

/** Prefer due cards with lower ease (harder) and more lapses. */
export function pickNextCard(deck: Deck): Flashcard | null {
  const now = Date.now();
  const due: { card: Flashcard; priority: number }[] = [];

  for (const card of deck.cards) {
    const p = deck.progress[card.id];
    const isDue = !p || p.nextReviewAt <= now;
    if (!isDue) continue;
    const ease = p?.easeFactor ?? 2.5;
    const lapses = p?.lapses ?? 0;
    const priority = ease - lapses * 0.15;
    due.push({ card, priority });
  }

  if (due.length === 0) return null;
  due.sort((a, b) => a.priority - b.priority);
  return due[0].card;
}

export function countDue(deck: Deck): number {
  const now = Date.now();
  return deck.cards.filter((c) => {
    const p = deck.progress[c.id];
    return !p || p.nextReviewAt <= now;
  }).length;
}
