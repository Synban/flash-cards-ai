"use client";

import { useCallback, useEffect, useState } from "react";
import type { Deck, Flashcard } from "@/lib/types";
import { QUALITY } from "@/lib/types";
import { recordReview } from "@/lib/deck";
import { upsertDeck } from "@/lib/deck-storage";
import { gradeMcq, gradeShortAnswer } from "@/lib/grade-local";
import { pickNextCard } from "@/lib/select-next";

type Props = {
  deck: Deck | null;
  onDeckChange: (deck: Deck) => void;
};

type Phase = "question" | "answer" | "graded";

export function StudyPanel({ deck, onDeckChange }: Props) {
  const [card, setCard] = useState<Flashcard | null>(null);
  const [phase, setPhase] = useState<Phase>("question");
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [gradingOpen, setGradingOpen] = useState(false);

  const refreshCard = useCallback(
    (d: Deck | null) => {
      if (!d) {
        setCard(null);
        return;
      }
      const next = pickNextCard(d);
      setCard(next);
      setPhase("question");
      setInput("");
      setSelected(null);
      setWasCorrect(null);
      setAiNote(null);
      setGradingOpen(false);
    },
    []
  );

  useEffect(() => {
    refreshCard(deck);
  }, [deck, refreshCard]);

  function persist(next: Deck) {
    upsertDeck(next);
    onDeckChange(next);
  }

  async function maybeFetchFeedback(
    question: string,
    userAnswer: string,
    correctAnswer: string,
    concept: string
  ) {
    setLoadingAi(true);
    setAiNote(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, userAnswer, correctAnswer, concept }),
      });
      const data = await res.json();
      if (res.ok && data.explanation) setAiNote(data.explanation);
      else setAiNote(null);
    } catch {
      setAiNote(null);
    } finally {
      setLoadingAi(false);
    }
  }

  async function submitMcq() {
    if (!deck || !card || !selected) return;
    const ok = gradeMcq(card, selected);
    setWasCorrect(ok);
    setPhase("answer");
    if (!ok) void maybeFetchFeedback(card.question, selected, card.correctAnswer, card.concept);
  }

  async function submitShort() {
    if (!deck || !card || !input.trim()) return;
    setGradingOpen(true);
    try {
      const res = await fetch("/api/grade-open", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: card.question,
          rubricAnswer: card.correctAnswer,
          userAnswer: input,
          concept: card.concept,
        }),
      });
      const data = await res.json();
      const ok = Boolean(data.correct);
      setWasCorrect(ok);
      setPhase("answer");
      if (!ok) {
        setAiNote(null);
        void maybeFetchFeedback(card.question, input, card.correctAnswer, card.concept);
      } else {
        setAiNote(typeof data.reason === "string" ? data.reason : null);
      }
    } catch {
      // Fallback to deterministic local grading if AI grading is unavailable.
      const ok = gradeShortAnswer(card, input);
      setWasCorrect(ok);
      setPhase("answer");
      if (!ok) void maybeFetchFeedback(card.question, input, card.correctAnswer, card.concept);
    } finally {
      setGradingOpen(false);
    }
  }

  async function submitOpen() {
    if (!deck || !card || !input.trim()) return;
    setGradingOpen(true);
    try {
      const res = await fetch("/api/grade-open", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: card.question,
          rubricAnswer: card.correctAnswer,
          userAnswer: input,
          concept: card.concept,
        }),
      });
      const data = await res.json();
      const ok = Boolean(data.correct);
      setWasCorrect(ok);
      setPhase("answer");
      if (!ok) {
        setAiNote(null);
        void maybeFetchFeedback(card.question, input, card.correctAnswer, card.concept);
      } else {
        setAiNote(typeof data.reason === "string" ? data.reason : null);
      }
    } catch {
      setWasCorrect(false);
      setPhase("answer");
    } finally {
      setGradingOpen(false);
    }
  }

  function finishWithQuality(q: number) {
    if (!deck || !card) return;
    const next = recordReview(deck, card.id, q);
    persist(next);
    refreshCard(next);
  }

  if (!deck) {
    return <p className="text-ink-500">Generate a deck to start studying.</p>;
  }

  if (!card) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-6 py-10 text-center shadow-card">
        <p className="font-display text-xl text-emerald-900">You are caught up</p>
        <p className="mt-2 text-emerald-800/90">
          No cards are due right now. Come back after intervals or review early from analytics
          by waiting — new due items appear as the scheduler matures.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
        <span className="rounded-full bg-ink-100 px-2 py-0.5 text-ink-700">{card.concept}</span>
        <span className="rounded-full bg-ink-100 px-2 py-0.5 capitalize text-ink-700">
          {card.type}
        </span>
      </div>

      <div className="rounded-2xl border border-ink-200 bg-white p-8 shadow-card">
        <p className="font-display text-xl leading-snug text-ink-900 md:text-2xl">
          {card.question}
        </p>

        {card.type === "mcq" && card.options && phase === "question" && (
          <ul className="mt-6 space-y-3">
            {card.options.map((opt) => (
              <li key={opt}>
                <button
                  type="button"
                  onClick={() => setSelected(opt)}
                  className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                    selected === opt
                      ? "border-accent bg-accent/10 text-ink-900"
                      : "border-ink-200 hover:border-ink-300"
                  }`}
                >
                  {opt}
                </button>
              </li>
            ))}
          </ul>
        )}

        {card.type === "short" && phase === "question" && (
          <div className="mt-6">
            <input
              className="w-full rounded-xl border border-ink-200 px-4 py-3 text-ink-900 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Short answer…"
            />
          </div>
        )}

        {card.type === "open" && phase === "question" && (
          <div className="mt-6">
            <textarea
              className="min-h-[120px] w-full rounded-xl border border-ink-200 px-4 py-3 text-ink-900 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write your answer…"
            />
          </div>
        )}

        {phase === "question" && (
          <div className="mt-8 flex flex-wrap gap-3">
            {card.type === "mcq" && (
              <button
                type="button"
                disabled={!selected}
                onClick={() => void submitMcq()}
                className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800 disabled:opacity-50"
              >
                Check answer
              </button>
            )}
            {card.type === "short" && (
              <button
                type="button"
                disabled={!input.trim() || gradingOpen}
                onClick={() => void submitShort()}
                className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800 disabled:opacity-50"
              >
                {gradingOpen ? "Grading…" : "Check answer"}
              </button>
            )}
            {card.type === "open" && (
              <button
                type="button"
                disabled={!input.trim() || gradingOpen}
                onClick={() => void submitOpen()}
                className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800 disabled:opacity-50"
              >
                {gradingOpen ? "Grading…" : "Grade with AI"}
              </button>
            )}
          </div>
        )}

        {phase === "answer" && (
          <div className="mt-8 space-y-4 border-t border-ink-100 pt-6">
            <p className="text-sm text-ink-600">
              Result:{" "}
              <strong className={wasCorrect ? "text-emerald-700" : "text-red-700"}>
                {wasCorrect ? "Correct" : "Incorrect"}
              </strong>
            </p>
            <div className="rounded-xl bg-ink-50 px-4 py-3 text-sm text-ink-800">
              <span className="font-medium text-ink-600">Model answer: </span>
              {card.correctAnswer}
            </div>
            {!wasCorrect && (
              <div className="text-sm text-ink-700">
                {loadingAi && <p className="text-ink-500">Fetching explanation…</p>}
                {aiNote && <p className="leading-relaxed">{aiNote}</p>}
              </div>
            )}
            {wasCorrect && aiNote && (
              <p className="text-sm text-ink-600">{aiNote}</p>
            )}
            <p className="text-xs text-ink-500">
              How confident were you before seeing the model answer? This updates when this
              card appears again.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ["Needs relearn", "I did not know it", QUALITY.again],
                  ["Almost there", "I knew part of it", QUALITY.hard],
                  ["Solid", "I knew it with minor effort", QUALITY.good],
                  ["Mastered", "I knew it instantly", QUALITY.easy],
                ] as const
              ).map(([label, hint, q]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setPhase("graded");
                    finishWithQuality(q);
                  }}
                  className="rounded-lg border border-ink-200 bg-white px-4 py-2 text-left text-sm font-medium text-ink-800 hover:border-accent hover:bg-accent/5"
                >
                  <div>{label}</div>
                  <div className="text-xs font-normal text-ink-500">{hint}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
