import type { Flashcard } from "./types";

function norm(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

export function gradeShortAnswer(card: Flashcard, user: string): boolean {
  const u = norm(user);
  if (!u) return false;
  if (norm(card.correctAnswer) === u) return true;
  for (const alt of card.acceptableAnswers ?? []) {
    if (norm(alt) === u) return true;
  }
  return false;
}

export function gradeMcq(card: Flashcard, selected: string): boolean {
  return norm(selected) === norm(card.correctAnswer);
}
