"use client";

import { useState } from "react";
import { DEFAULT_NOTES } from "@/lib/default-notes";
import type { Flashcard } from "@/lib/types";
import { createDeck } from "@/lib/deck";
import { upsertDeck } from "@/lib/deck-storage";

type Props = {
  onDeckCreated: (id: string) => void;
};

export function GeneratePanel({ onDeckCreated }: Props) {
  const [notes, setNotes] = useState(DEFAULT_NOTES);
  const [title, setTitle] = useState("CPU caching");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, count: 12 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Generation failed");
        return;
      }
      const cards = data.cards as Flashcard[];
      const deck = createDeck(title.trim() || "Untitled deck", notes, cards);
      upsertDeck(deck);
      onDeckCreated(deck.id);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="mb-2 block text-sm font-medium text-ink-600">
          Deck title
        </label>
        <input
          className="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-ink-900 shadow-sm outline-none ring-accent/0 transition focus:border-accent focus:ring-2 focus:ring-accent/20"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. CPU caching"
        />
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-ink-600">Notes or slide text</label>
          <button
            type="button"
            className="text-sm text-accent hover:underline"
            onClick={() => setNotes(DEFAULT_NOTES)}
          >
            Load default notes
          </button>
        </div>
        <textarea
          className="min-h-[280px] w-full rounded-xl border border-ink-200 bg-white px-4 py-3 font-mono text-sm leading-relaxed text-ink-800 shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          spellCheck={false}
        />
      </div>
      <button
        type="button"
        disabled={loading || notes.trim().length < 20}
        onClick={() => void generate()}
        className="rounded-xl bg-ink-900 px-6 py-3 font-medium text-white shadow-card transition hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Generating…" : "Generate flashcards"}
      </button>
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <p className="text-sm text-ink-500">
        The model returns a mix of multiple-choice, short answer, and open-ended cards. A new
        deck is saved in this browser with spaced-repetition scheduling.
      </p>
    </div>
  );
}
