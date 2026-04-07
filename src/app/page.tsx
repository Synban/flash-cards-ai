"use client";

import { useEffect, useMemo, useState } from "react";
import type { Deck } from "@/lib/types";
import { loadDecks } from "@/lib/deck-storage";
import { GeneratePanel } from "@/components/generate-panel";
import { StudyPanel } from "@/components/study-panel";
import { AnalyticsPanel } from "@/components/analytics-panel";

type Tab = "study" | "generate" | "analytics";

export default function Home() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("generate");

  useEffect(() => {
    const list = loadDecks();
    setDecks(list);
    setActiveId((prev) => prev ?? (list.length ? list[list.length - 1].id : null));
  }, []);

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === activeId) ?? null,
    [decks, activeId]
  );

  function handleDeckCreated(id: string) {
    const list = loadDecks();
    setDecks(list);
    setActiveId(id);
    setTab("study");
  }

  function handleDeckChange(updated: Deck) {
    setDecks((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  }

  function handleSelectDeck(id: string) {
    setActiveId(id);
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 pt-10 md:pt-14">
      <header className="mb-10 border-b border-ink-200/80 pb-8">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">
          Adaptive learning
        </p>
        <h1 className="mt-2 font-display text-4xl text-ink-950 md:text-5xl">
          AI flashcards
        </h1>
        <p className="mt-3 max-w-xl text-ink-600">
          Generate cards from your notes, study with spaced repetition, and get targeted
          explanations when you miss a question.
        </p>
      </header>

      {decks.length > 0 && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="text-sm text-ink-600">
            Active deck{" "}
            <select
              className="ml-2 rounded-lg border border-ink-200 bg-white px-3 py-2 text-ink-900"
              value={activeId ?? ""}
              onChange={(e) => handleSelectDeck(e.target.value)}
            >
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      <nav className="mb-8 flex gap-2 border-b border-ink-200">
        {(
          [
            ["generate", "Generate"],
            ["study", "Study"],
            ["analytics", "Analytics"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`relative -mb-px border-b-2 px-4 py-3 text-sm font-medium transition ${
              tab === id
                ? "border-accent text-ink-900"
                : "border-transparent text-ink-500 hover:text-ink-800"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "generate" && <GeneratePanel onDeckCreated={handleDeckCreated} />}
      {tab === "study" && (
        <StudyPanel deck={activeDeck} onDeckChange={handleDeckChange} />
      )}
      {tab === "analytics" && <AnalyticsPanel deck={activeDeck} />}
    </main>
  );
}
