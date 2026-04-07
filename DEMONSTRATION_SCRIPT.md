# AI Flashcards: Demonstration Script

**Authors:** *[Replace with your full name(s)]*

---

## Problem we are addressing

Turning lecture notes and readings into effective practice is a recurring challenge in **STEM and professional courses**: students know they should self-test, but **writing good questions** is slow, and **generic apps** either require manual card entry or treat every item the same. Learners also struggle to **diagnose mistakes** on open-ended items—seeing “wrong” without an explanation does little for **transfer and repair** of misconceptions. Spaced repetition helps memory, yet many tools do not combine **adaptive scheduling**, **varied question formats**, and **immediate, personalized feedback** in one loop grounded in *their* material.

This project motivates a small system that goes from **your notes → a mixed deck → study sessions** where an LLM **generates** cards, **grades** nuanced free responses, and **explains** errors, while a classical scheduler **tracks** what to review next.

---

## Related work

| Space | Examples (familiar landscape) | How this project differs |
|--------|------------------------------|---------------------------|
| **Spaced repetition** | Anki, SuperMemo, SM-2 family | Same scheduling idea, but cards are **produced from pasted notes** with structured types (MCQ / short / open), not only user-authored. |
| **AI flashcard generators** | Many “paste text → cards” tools | Here generation is **constrained** (JSON schema, mix of types, concept tags) and tied to **local browser storage + SM-2 progress**, not a one-off export. |
| **AI tutoring / chat** | General Q&A tutors | Feedback is **scoped to the item**: wrong MCQ/short → explanation vs model answer; open → rubric-style JSON grade **plus** repair explanation when incorrect—supporting learning without open-ended chat drift. |

**What we emphasize as “better” for a demo:** a **tight loop**—generate → study due cards → self-rated quality updates intervals → analytics by **concept** (ease aggregates)—with **LLM at three API touchpoints** (generate, grade-open, feedback) and **deterministic** local grading where appropriate (MCQ, normalized short answer).

---

## Skills, knowledge, and learning aspects we target

- **Declarative knowledge:** facts, definitions, and procedures drawn from the learner’s own notes (e.g. cache concepts in the default sample).
- **Discrimination & recall:** MCQs and short answers exercise **recognition vs production** at different depths.
- **Explanation quality (open items):** free response pushes **articulation**; the model checks against a rubric-style answer so **partial credit** is possible when understanding is sufficient.
- **Metacognition:** after each item, the learner rates how well they knew it *before* seeing the solution (**Again / Hard / Good / Easy** mapped to SM-2 quality), influencing **when** the card returns—this targets **calibration**, not just correctness.
- **Affective / motivational:** quicker deck creation lowers **friction**; targeted explanations after errors can reduce **helplessness** compared to a bare “Incorrect.”

---

## How learners interact with the system

**Tabs:** **Generate** → **Study** → **Analytics** (with deck selector when multiple decks exist).

1. **Generate**  
   - Paste notes (or load sample notes), set a deck title, click **Generate flashcards**.  
   - The server calls the LLM; cards are validated and saved **in the browser**.

2. **Study**  
   - The app picks a **due** card, prioritizing **lower ease** and **more lapses** among due items.  
   - **MCQ:** choose one option → **Check answer** → see correct/incorrect.  
   - **Short:** type a phrase → **Check answer** (normalized match vs `correctAnswer` and optional `acceptableAnswers`).  
   - **Open:** type a longer answer → **Grade with AI** (LLM returns JSON `correct` + `reason`; on success, the reason may appear; on failure, an explanation is fetched).  
   - **Errors on MCQ/short/open:** optional **AI explanation** connects the mistake to the model answer.  
   - After revealing the answer, the learner picks one of four **confidence / mastery** buttons; that choice **updates SM-2 state** and advances to the next due card.  
   - If nothing is due, a **“You are caught up”** state appears (intervals are in the future).

3. **Analytics**  
   - Card count, **due now**, total reviews, and a **concept** table (average ease, reviews)—surfacing **weaker topics** for reflection or extra study.

**Errors learners can make:** wrong MCQ selection; short answer typos or synonyms (mitigated by `acceptableAnswers` when the model provides them); open answers that are **vague or partially right** (the grader may mark incorrect—worth discussing **trust and limits** of AI grading in the demo).

---

## AI techniques: support and tracking for learning

| Technique | Role | Where in the app |
|-----------|------|------------------|
| **LLM structured generation** | Turn notes into a **validated** set of flashcards (mixed types, concept labels) | `POST /api/generate` — `gpt-4o-mini`, JSON object response, Zod validation |
| **LLM rubric-style classification** | Judge **open-ended** answers vs a model answer with tolerance for wording | `POST /api/grade-open` — returns `{ correct, reason }` |
| **LLM targeted explanation** | **Remediation** after mistakes (or brief confirmation when open answer is correct) | `POST /api/feedback` |
| **SM-2–style scheduling + heuristics** | **Track** forgetting and effort; **select** next card among due items | `src/lib/sm2.ts`, `pickNextCard` in `src/lib/select-next.ts` |
| **Aggregate analytics** | **Surface** difficulty by concept from scheduler state | `conceptStats` in `src/lib/deck.ts`, Analytics tab |

---

## Live demo script (or voice-over for recording)

Use this as a **timed walkthrough**. Replace bracketed cues with screenshots or screen recording if you submit media.

**[OPEN]** Browser at the running app (`npm run dev` → local URL). Header: *“AI flashcards — Generate cards from your notes, study with spaced repetition, and get targeted explanations when you miss a question.”*

**[TAB: Generate]**  
> “I’ll paste notes from a unit I’m actually studying—or use the default CPU caching notes. I give the deck a title and generate. The model doesn’t just dump text: we ask for a **mix** of multiple choice, short answer, and open questions, each tagged with a **concept** for analytics later.”

**[CLICK: Generate flashcards]** — wait for success.  
> “Cards are stored **in this browser** and we land on Study.”

**[TAB: Study]**  
> “The scheduler only shows what’s **due**. I’ll answer an MCQ—if I’m wrong, the app can pull a short **AI explanation** tied to my wrong choice and the right answer.”

**[INTENTIONALLY WRONG MCQ optional]**  
> “Notice the explanation is **localized** to this question, not a generic chat.”

**[SHORT ANSWER]**  
> “Short answers are checked **locally** for speed and consistency—exact match after normalization, with optional synonym lists from generation.”

**[OPEN: Grade with AI]**  
> “For open response, the model compares my answer to a **rubric answer** and returns whether I’m correct enough, plus a one-sentence **reason**. If I’m wrong, we still get a **repair** explanation.”

**[QUALITY BUTTONS]**  
> “After I see the solution, I report how well I **knew** it beforehand. That **quality** drives the **SM-2** update—so the system tracks not only right/wrong but **how hard** the memory was.”

**[TAB: Analytics]**  
> “Here we **aggregate by concept**: lower average ease suggests I should spend more time on those topics. That’s **tracking** learning at the deck level without extra manual tagging during study.”

**[CLOSE]**  
> “The thread through the demo: **AI reduces authoring cost and grades rich answers**, while **SM-2 + self-rated quality** schedules **retrieval practice** and **analytics** highlight **where** to focus next.”

**Optional screenshot placeholders for a PDF/slide deck**

- `[Screenshot 1]` — Generate tab with notes and title.  
- `[Screenshot 2]` — Study: MCQ with one option selected.  
- `[Screenshot 3]` — Answer phase with incorrect result + AI explanation.  
- `[Screenshot 4]` — Open question with “Grade with AI” and result.  
- `[Screenshot 5]` — Analytics concept table with ease and reviews.

---

## What matters most (our best ideas)

1. **Closed loop:** Notes in → diverse cards out → **due-based** study → **self-reported difficulty** updates scheduling → **concept-level** analytics. The learner is not stuck either in “only chat” or “only static decks.”

2. **Right tool for each step:** **Deterministic** checks where the ground truth is fixed (MCQ/short); **LLM** where **semantic** judgment matters (open grading, mistake-specific feedback, generation).

3. **Honest limitations (good to mention in Q&A):** API key and model dependency, possible **hallucinated** cards if notes are thin, open grading is **not** a human rubric, and browser-only storage means **no sync** across devices unless extended.

---

*End of demonstration script.*
