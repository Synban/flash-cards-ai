import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { flashcardSchema, generatedCardSchema } from "@/lib/types";
import { newId } from "@/lib/ids";

export const runtime = "nodejs";

const bodySchema = z.object({
  notes: z.string().min(20, "Provide more note content (at least ~20 characters)."),
  count: z.number().int().min(3).max(30).optional(),
});

const batchSchema = z.object({
  cards: z.array(generatedCardSchema),
});

export async function POST(req: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Missing OPENAI_API_KEY on the server." },
      { status: 500 }
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { notes, count = 12 } = parsed.data;
  const client = new OpenAI({ apiKey: key });

  const system = `You generate flashcards for spaced-repetition study. Output ONLY valid JSON with this exact shape:
{"cards":[{"question":"string","type":"mcq"|"short"|"open","options":["four strings for mcq only"],"correctAnswer":"string","acceptableAnswers":["optional extra acceptable short answers"],"concept":"short topic label"}]}
Rules:
- Include a mix of types: roughly 40% mcq, 35% short, 25% open.
- For mcq: exactly 4 options, unambiguous; correctAnswer must equal one option string exactly.
- For short: correctAnswer is the best short phrase; add acceptableAnswers when synonyms matter.
- For open: correctAnswer is a concise model answer; the learner will self-check with AI help on mistakes.
- Concepts should be specific (e.g. "cache mapping", "MESI") not generic.
- Questions must be answerable from the notes; do not invent unrelated facts.`;

  const user = `Create ${count} flashcards from these notes:\n\n${notes}`;

  let content: string;
  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.35,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });
    content = completion.choices[0]?.message?.content ?? "";
  } catch (e) {
    const msg = e instanceof Error ? e.message : "OpenAI request failed";
    return NextResponse.json({ error: msg }, { status: 502 });
  }

  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch {
    return NextResponse.json(
      { error: "Model did not return valid JSON." },
      { status: 502 }
    );
  }

  const batch = batchSchema.safeParse(raw);
  if (!batch.success) {
    return NextResponse.json(
      { error: "Flashcard JSON failed validation.", details: batch.error.flatten() },
      { status: 502 }
    );
  }

  const cards = batch.data.cards
    .map((c) => {
      const withId = { ...c, id: newId() };
      return flashcardSchema.safeParse(withId);
    })
    .filter((r) => r.success)
    .map((r) => r.data);

  if (cards.length === 0) {
    return NextResponse.json(
      { error: "No valid flashcards could be parsed from the model output." },
      { status: 502 }
    );
  }

  return NextResponse.json({ cards });
}
