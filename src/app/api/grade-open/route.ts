import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";

export const runtime = "nodejs";

const bodySchema = z.object({
  question: z.string(),
  rubricAnswer: z.string(),
  userAnswer: z.string(),
  concept: z.string().optional(),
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

  const { question, rubricAnswer, userAnswer, concept } = parsed.data;
  const client = new OpenAI({ apiKey: key });

  const prompt = `You grade a short free-response flashcard answer.
Question: ${question}
Topic: ${concept ?? "general"}
Model answer (rubric): ${rubricAnswer}
Learner answer: ${userAnswer}

Reply with ONLY valid JSON: {"correct":true or false,"reason":"one sentence"}
"correct" is true if the learner demonstrates sufficient understanding vs the rubric (minor wording differences OK).`;

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    });
    const content = completion.choices[0]?.message?.content ?? "{}";
    const out = JSON.parse(content) as { correct?: boolean; reason?: string };
    return NextResponse.json({
      correct: Boolean(out.correct),
      reason: typeof out.reason === "string" ? out.reason : "",
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "OpenAI request failed";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
