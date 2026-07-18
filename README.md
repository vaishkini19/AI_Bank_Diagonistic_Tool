Registration failure diagnosis — starter scaffold

A working proof-of-concept of the matching engine from the build guide, scoped to
mobile banking registration failures. Zero dependencies — runs with plain Python 3.


Files


schema.py — the FailureSignature data model (stdlib dataclass, no pydantic needed)

knowledge_base.json — 5 seed signatures covering SMS/OTP, SIM, backend, and app-version failures

matcher.py — the weighted-scoring matching engine (match(symptoms) → ranked candidates)

test_matcher.py — runs 4 scenarios through the matcher, including the Union Bank case

wizard.py — interactive CLI that asks the diagnostic questions and prints a live diagnosis

explainer.py — wraps the top match in a conversational Claude response, and asks a clarifying question instead of guessing when the top two candidates score close together

app.py — the full pipeline: wizard → matcher → explainer, with a fallback to the plain structured diagnosis if no API key is set

api.py — FastAPI wrapper exposing the same engine as a /diagnose HTTP endpoint

requirements.txt — anthropic, fastapi, uvicorn


Run it

python3 test_matcher.py

You should see the Union Bank scenario (working SIM, active card, working phone, still
"SMS Sending Failed") correctly match sms-001 — the SMS/DLT gateway signature — ahead
of the backend-linking and rate-limit alternatives.


How symptom matching works

Each signature's symptoms dict has keys that map to how they're compared:



foo_contains: ["a", "b"] → matches if the user's foo text contains "a" or "b" (case-insensitive)

foo_min: 2 → matches if the user's foo value is >= 2

anything else → exact equality


symptom_weights controls how much each key contributes to the match score (0-1, should
sum to ≤1 per signature). The top-scoring signature above 0 is returned first.


Run the full pipeline (with the LLM explainer)

pip install -r requirements.txt
export ANTHROPIC_API_KEY=your_key_here
python3 app.py

This runs the wizard, matches your symptoms, then asks Claude to explain the diagnosis
conversationally. If two candidate causes score close together, it asks a clarifying
question instead of guessing which one is right. Without an API key set, app.py falls
back to the plain structured diagnosis from wizard.py -- no key required to try the core
matching engine.


Run it as an API

pip install -r requirements.txt
uvicorn api:app --reload

Then POST symptoms to http://localhost:8000/diagnose:


curl -X POST http://localhost:8000/diagnose \
  -H "Content-Type: application/json" \
  -d '{"error_text": "SMS Sending Failed", "sim_status": "active", "other_sms_working": true, "retry_count": 3, "card_status": "active"}'

You get back structured JSON: top cause, confidence %, evidence matched/contradicted,
recommended action, estimated resolution time, other candidates considered, and (if
ANTHROPIC_API_KEY is set) a conversational explanation. This is the same engine as
wizard.py/app.py — just callable over HTTP instead of interactively, so a real frontend
can talk to it. FastAPI also gives you interactive API docs for free at
http://localhost:8000/docs.


Next steps (from the build guide)


Grow the knowledge base to 10 signatures — done. 10 signatures across SIM & Mobile, OTP & SMS, Bank Backend, and Device, each tested against a scenario built specifically to trigger it, plus a regression check that the original Union Bank scenario still resolves correctly. Continue expanding toward the full ~35 from here, a batch at a time.

Build the symptom collection flow — done, see wizard.py.

Add the LLM explainer layer — done, see explainer.py and app.py.

Wrap it as an API — done, see api.py.

Add the escalation report as a distinct staff-facing output (Phase 6) — right now the escalation target is included in the diagnosis, but there's no separate structured report format specifically for handing off to support/branch staff.

Build a frontend — even a simple form that POSTs to /diagnose and renders the confidence-meter report would make this demoable end-to-end.


A note on weight tuning

Right now weights are hand-picked and untested against real data — that's fine for a
prototype, but if you get access to real (anonymized) support tickets later, you can
validate and adjust weights by checking whether the matcher's top pick actually matches
what the ticket's root cause turned out to be.



Registration diagnosis — frontend

A Vite + React app that calls the FastAPI /diagnose endpoint and renders the confidence-meter
report: diagnosis, a gauge-style confidence dial, evidence matched/ruled out, recommended action,
and estimated resolution time.


Setup

npm install
npm run dev

Opens at http://localhost:5173. Make sure the backend is running first:


# in the backend project directory
uvicorn api:app --reload

The frontend expects the API at http://localhost:8000 (see src/api.js — change API_BASE
there if you run the backend elsewhere).


Structure


src/App.jsx — top-level state: form vs. report view, loading, error handling, staged loading label

src/components/SymptomForm.jsx — the intake form, mirrors the 10 questions from wizard.py

src/components/ConfidenceGauge.jsx — the dial/gauge visual for the confidence score

src/components/DiagnosisReport.jsx — renders the full report, severity badge, copy/download buttons

src/reportText.js — formats a result as plain text, shared by copy and download

src/api.js — the diagnose() fetch call to the backend


Features added after the initial scaffold


Severity badge — green "Self-fixable" vs. amber "Needs escalation," based on user_fixable

Copy / download report — resultToText() formats the full diagnosis as plain text; "Copy report" uses the Clipboard API, "Download .txt" triggers a file download

Staged loading label — the button text switches from "Matching evidence…" to "Consulting Claude for an explanation…" partway through the request. Note: the backend does both steps in one HTTP call, so this is a timed UI cue (switches after 900ms), not real progress tracking — it just makes the two-stage pipeline visible during a demo instead of hiding it in one spinner.


Design notes

Dark diagnostic-instrument palette (deep teal-ink background, IBM Plex Mono for data/labels,
Inter for body text) rather than a generic light/cream AI-app look — meant to read like reading
a signal off an instrument, which fits the "diagnosing a failure from evidence" framing of the
project. The confidence score is a gauge/dial rather than a progress bar for the same reason.


Not yet built (per the project roadmap)


A distinct staff-facing escalation report (a second "view" of the same diagnosis, reframed for someone triaging rather than the end user)

Deployment config (this just needs npm run build + any static host, e.g. Vercel/Netlify, once you're ready for Phase 4)


A note on testing

This was built and reviewed by hand but not run — the sandbox that built it has no network
access to install npm packages. Double-check npm run dev works cleanly on your machine before
relying on it, and let me know if anything breaks.