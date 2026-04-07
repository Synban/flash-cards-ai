"use client";

import type { Deck } from "./types";

const KEY = "adaptive-flashcards-decks-v1";

export function loadDecks(): Deck[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Deck[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDecks(decks: Deck[]): void {
  localStorage.setItem(KEY, JSON.stringify(decks));
}

export function upsertDeck(deck: Deck): void {
  const decks = loadDecks();
  const i = decks.findIndex((d) => d.id === deck.id);
  if (i >= 0) decks[i] = deck;
  else decks.push(deck);
  saveDecks(decks);
}

export function deleteDeck(id: string): void {
  saveDecks(loadDecks().filter((d) => d.id !== id));
}
