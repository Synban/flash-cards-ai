"use client";

import type { Deck } from "@/lib/types";
import { conceptStats } from "@/lib/deck";
import { countDue } from "@/lib/select-next";

type Props = {
  deck: Deck | null;
};

export function AnalyticsPanel({ deck }: Props) {
  if (!deck) {
    return (
      <p className="text-ink-500">Create a deck first to see analytics.</p>
    );
  }

  const stats = conceptStats(deck);
  const due = countDue(deck);
  const totalReviews = Object.values(deck.progress).reduce((a, p) => a + p.reviews, 0);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink-200 bg-white p-5 shadow-card">
          <p className="text-sm text-ink-500">Cards</p>
          <p className="font-display text-3xl text-ink-900">{deck.cards.length}</p>
        </div>
        <div className="rounded-2xl border border-ink-200 bg-white p-5 shadow-card">
          <p className="text-sm text-ink-500">Due now</p>
          <p className="font-display text-3xl text-accent">{due}</p>
        </div>
        <div className="rounded-2xl border border-ink-200 bg-white p-5 shadow-card">
          <p className="text-sm text-ink-500">Total reviews</p>
          <p className="font-display text-3xl text-ink-900">{totalReviews}</p>
        </div>
      </div>

      <div>
        <h3 className="font-display text-lg text-ink-900">Concepts (lower ease = needs more work)</h3>
        <p className="mb-4 text-sm text-ink-500">
          Ease factor comes from the SM-2 scheduler; lapses and low ease surface weaker areas.
        </p>
        <div className="overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink-50 text-ink-600">
              <tr>
                <th className="px-4 py-3 font-medium">Concept</th>
                <th className="px-4 py-3 font-medium">Avg ease</th>
                <th className="px-4 py-3 font-medium">Reviews</th>
              </tr>
            </thead>
            <tbody>
              {stats.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-ink-500">
                    No reviews yet — start studying to populate this table.
                  </td>
                </tr>
              ) : (
                stats.map((row) => (
                  <tr key={row.concept} className="border-t border-ink-100">
                    <td className="px-4 py-3 text-ink-900">{row.concept}</td>
                    <td className="px-4 py-3 tabular-nums text-ink-700">
                      {row.avgEase.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-ink-700">{row.reviews}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
