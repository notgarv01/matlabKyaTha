# Matlab Kya Tha? — Pan-India Voice & Script Companion

> Built for the **Scaler × Wispr Flow ("India Runs on Voice") Hackathon**  
> **Track alignment:** Everyday Access / Education · [Product Requirements Document](docs/Matlab_Kya_Tha_Product_Requirements_Document.pdf)

**Matlab Kya Tha?** bridges regional language and script barriers across India (**Tamil, Marathi, Kannada, Telugu, Bengali, Gujarati, Malayalam, Punjabi, Hindi, Hinglish, & English**) — helping students, interns, and newcomers decode confusing messages, hear exact phonetic pronunciations, understand local cultural nuance, and reply respectfully without overthinking or mind-reading.

## Core Loop
**Speak (Any Indian Language) → Decode Script & Nuance → Clarify → Reply (With Pronunciation)**
1. **Multilingual Voice & Script Input:** Speak in `ta-IN`, `mr-IN`, `kn-IN`, `te-IN`, `bn-IN`, `gu-IN`, `ml-IN`, `pa-IN`, `hi-IN`, or `en-IN` (16kHz mono PCM WAV for Wispr Flow REST API, Gemini Native Audio fallback, + Web Speech API preview), or paste regional scripts / upload a screenshot.
2. **Local Privacy Redaction:** Auto-masks top contact headers and lets users redact numbers/names locally on canvas before upload.
3. **Cultural & Pronunciation Bridge + 4-Part Breakdown:**
   - **Detected Language & Cultural Nuance:** Literal translation vs real local usage + Romanized pronunciation guide.
   - **What was actually said** (observed facts only)
   - **Possible meanings** (2–3 plausible interpretations with explicit uncertainty notes)
   - **What is still unclear** (missing context + focused check)
   - **Calm Reply Drafts:** 4 tones including **Reply in Their Language** (with phonetic pronunciation, English meaning, and audio TTS playback).
4. **Follow-up Chat:** Ask follow-ups like *"How do I pronounce this?"* or *"Give a polite reply in their language"*.

## Architecture & Folder Structure
```text
├── docs/                  # Product Requirements Document (PDF)
├── src/
│   ├── app/               # Next.js App Router pages & thin API routes
│   ├── components/        # Modular UI components & ErrorBoundary
│   ├── hooks/             # Session & workflow state management hooks
│   ├── lib/               # Env config, types, constants, speech & audio utils
│   └── services/          # AI providers, guardrails, & regional context engine
└── tests/                 # Node unit tests for core invariants
```

## Running Locally
```bash
npm install
cp .env.example .env.local   # Add GEMINI_API_KEY and optional WISPR_FLOW_API_KEY
npm test                     # Run core invariant unit tests
npm run dev
```
Open `http://localhost:3000`.

## Deployment (Vercel & Render)
### Vercel (Recommended)
1. Import `notgarv01/matlabKyaTha` in Vercel (`vercel.json` is preconfigured with Next.js + 30s API timeout).
2. Add `GEMINI_API_KEY` (and optional `WISPR_FLOW_API_KEY`) in **Project Settings → Environment Variables**.
3. Deploy.

### Render (Blueprint)
1. In Render Dashboard, choose **New → Blueprint** and connect `notgarv01/matlabKyaTha` (`render.yaml` is preconfigured with `/api/health`).
2. Enter your `GEMINI_API_KEY` (and optional `WISPR_FLOW_API_KEY`) when prompted.
3. Click **Apply**.
