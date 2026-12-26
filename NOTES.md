# Locker Notes: project notes

Paste this whole file at the start of a chat with any AI (ChatGPT, Claude, Copilot) so it knows how the project works.

## What it is
A free website for school students, built by a student. Students pick their country, board and class, then get an AI Teacher, study tools, homework tips, advice and practice tests.
Live at https://adityashorag-crypto.github.io/Locker-Notes/ (GitHub Pages).
Plain HTML, CSS and JavaScript. No framework, no build step, no accounts. It can be installed as an app (PWA) and works offline for pages opened before.

## What students can do today
**Home page**
- Pick country, board and class. A "Continue studying" button returns to the last class opened.
- Free college course links, share buttons, and a short cinematic intro (plays once per browser session, skipped by tapping, skipped for reduced motion).

**Curriculums and classes**
- General (no class), India (CBSE/State and ICSE/ISC, with Science, Commerce and Arts for Classes 11 and 12), United States, United Kingdom, Canada, IB, and Cambridge (Stage 1 to 9, IGCSE Year 10 and 11, AS Level, A Level).

**Every class page**
- "How to use this page", My Study Plan (daily goals, progress list, mistakes to review), quick answers, homework tips by subject, advice, mock tests.
- AI Teacher with three tabs:
  - Ask Anything: subject and topic choice, Save this answer, Try again on errors.
  - Essay & Email Coach: example draft plus coaching notes.
  - Study Tools: summarize a topic, practice question (hint first, then answer), Explain my mistake, feedback on my own writing.
- Mock tests: instant score, best score, Explain this answer (AI), Retry the ones I missed, flashcards built from the questions, "practice only, not an official exam" note.

**Everywhere**
- A- and A+ text size buttons, keyboard focus outlines, screen readers announce AI answers, offline bar when there is no internet.
- Topic Map (Mathematics, Science, English by age band, with "learn first" hints, a Next up marker, ticks saved in the browser, and Practice this topic which asks the AI for a practice question). Search box on the home page for classes, subjects and topics. An "About this content" note with the update date and official curriculum links.
- Spaced review: missed questions come back after 1, 2, 4, 7 and 14 days ("Review today", schedule saved in the browser).
- Optional study sprint timer, Print my plan (prints only the plan section), My saved data (counts and delete buttons), and a privacy reminder above the AI boxes.
- Everything saved (goals, progress, saved answers, mistakes, recent class, text size) stays in the student's own browser (`localStorage`). Nothing is sent to an account or database.

**Google**
- `sitemap.xml`, canonical address and a "Locker Notes" site name on the home page. Submitted through Google Search Console.

## Files
| File | What it does |
|---|---|
| `index.html` | Home page. |
| `class.html` | One page per class, e.g. `class.html?country=india&level=5`. |
| `style.css` | All styles, shared by both pages (also holds the intro, flashcards and plan styles). |
| `data.js` | All content: `COUNTRIES`, `CONTENT` (homework tips and advice), `MOCK` (mock test questions). Also builds the Cambridge content, the offline bar and the text size buttons. Loads before the page scripts. |
| `index.js` | Home page logic. |
| `class.js` | Class page logic: AI calls, study tools, mock tests, plan, saved notes, flashcards. `SUBJECT_LABELS` (full subject names) lives here. |
| `sw.js` | Service worker (offline). Add new files to `ASSETS` and change `CACHE_NAME` whenever files are added, renamed or deleted. |
| `sitemap.xml` | List of pages for Google. |
| `manifest.json`, `icon-192.png`, `icon-512.png`, `og-image.png` | App name, icons, link preview image. |
| `worker/worker.js` | AI backend, runs on Cloudflare (not GitHub Pages). See `worker/README.md`. |
| `.github/copilot-instructions.md` | Short rules that GitHub Copilot reads automatically. |
| `index-v8.html`, `manifest_1.json`, `og-image_1.png` | Old or unused copies. Nothing links to them. Safe to delete. |

## How the AI works
`class.js` sends JSON to `WORKER_URL`. The Worker asks Google's Gemini model and replies. The API key is a Cloudflare secret (`GEMINI_API_KEY`); the model name can be changed with the `GEMINI_MODEL` setting. Only the live site and `localhost:8000` may call it.

| Request | Reply |
|---|---|
| `{ question, context }` | `{ answer: "ANSWER: ...\nSTEPS: a \|\| b \|\| c" }` |
| `{ mode: "essay", writingType, topic, context }` | `{ draft, notes }` |
| `{ mode: "summary", topic, context }` | `{ answer }` |
| `{ mode: "practice", topic, context }` | `{ practice: { question, hint, answer, explanation } }` |
| `{ mode: "mistake" or "writing", topic, text, context }` | `{ answer }` |
| `{ mode: "explain", topic, text, context }` | `{ answer }` (explains a mock test question) |
| any problem | `{ error: "friendly message (code 429)" }` |

`context` is the class plus optional subject and topic, e.g. "Class 5 | Mathematics | fractions". AI text is always shown as plain text, never as HTML. The Worker's rules keep answers simple, school-safe, and point students to a trusted adult if they seem to be in trouble.

## Content notes
- `CONTENT[country].hw[level]` is a list of subjects, each with a `key`, a full `label` and `tips`. `CONTENT[country].advice[level]` holds advice notes. `MOCK[country][level][subject]` is a list of `{ q, options, correct }` (about five questions each).
- Write subject names in full ("Mathematics", not "Math"), and use "and" instead of "&".
- Cambridge is built at the end of `data.js` from the UK Year 1 to 13 content, with UK-only words swapped (GCSE to IGCSE, SATs to Checkpoint, and so on), plus Cambridge Checkpoint, Global Perspectives, IGCSE and A Level exam-skills tips and a Cambridge Exam Skills practice test.

## Known limits and ideas not built yet
- The AI runs on a free plan, so it can hit daily limits and pause. Students see a friendly message with a Try again button.
- Mock tests have few questions per subject, no topic tags, and no stored explanations (the AI explains on request). Mistakes are grouped by subject, not by topic.
- Cambridge IGCSE and A Level mock questions are still UK-level questions, not Cambridge-syllabus questions.
- Only some content is written by hand: topic maps cover Mathematics, Science and English only, and offline written explanations exist only for the Cambridge Exam Skills questions (other questions use the AI's Explain this answer). Update `CONTENT_UPDATED` in `data.js` when content changes, and check the `OFFICIAL_LINKS` addresses now and then.
- The Worker has a simple in-memory request guard (`RATE_MAX` per 10 minutes per visitor address). It stops fast spamming but is not a perfect limit, and a school sharing one network shares one allowance.
- Not built: topic tests tied to the topic map, adjustable test length, progress charts, translations, a feedback form.
- Check the free college course links now and then, because websites move.

## Rules for any AI helping with this project
- Keep it plain HTML, CSS and JavaScript. No frameworks or new libraries unless the owner asks.
- Never put passwords or API keys in these files. Keys live only in Cloudflare secrets.
- Everything is for school students: simple, friendly, safe language.
- Make one small change at a time. Don't rewrite whole files.
- Don't rename element ids or functions the HTML uses (`onclick="askQuestion()"` and similar).
- After a change, test locally (`python -m http.server 8000`, then open `http://localhost:8000`): home page, pick a class, mock test, AI Teacher.

## Workflow when several AIs help
1. This GitHub repo is the only real copy. Always start from the files in it.
2. Commit before and after every AI change so a bad change can be undone.
3. Give each AI one small job and only the file it needs.
4. Don't let two AIs edit the same file at the same time.

## Ideas wanted
When you read this, suggest new ideas for the site. Keep them realistic: free tools only, plain HTML, CSS and JavaScript, no accounts. For each idea say what it does for students, how hard it is (small, medium, big), and which files would change. Good areas: study features, content quality, safety and privacy for young users, accessibility, making the site easier to find, and keeping the AI within free limits.
