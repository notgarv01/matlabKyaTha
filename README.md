# Matlab Kya Tha? — Pan-India Voice & Script Companion

> Built for the **Scaler × Wispr Flow ("India Runs on Voice") Hackathon**  
> **Track alignment:** Everyday Access / Education

**Matlab Kya Tha?** bridges regional language and script barriers across India (**Tamil, Marathi, Kannada, Telugu, Bengali, Gujarati, Malayalam, Punjabi, Hindi, Hinglish, & English**) — helping students, interns, and newcomers decode confusing messages, hear exact phonetic pronunciations, understand local cultural nuance, and reply respectfully without overthinking or mind-reading.

## Core Loop
**Speak (Any Indian Language) → Decode Script & Nuance → Clarify → Reply (With Pronunciation)**
1. **Multilingual Voice & Script Input:** Speak in `ta-IN`, `mr-IN`, `kn-IN`, `te-IN`, `bn-IN`, `gu-IN`, `ml-IN`, `pa-IN`, `hi-IN`, or `en-IN` (16kHz mono PCM WAV for Wispr Flow REST API + browser Web Speech fallback), or paste regional scripts / upload a screenshot.
2. **Local Privacy Redaction:** Auto-masks top contact headers and lets users redact numbers/names locally on canvas before upload.
3. **Cultural & Pronunciation Bridge + 4-Part Breakdown:**
   - **Detected Language & Cultural Nuance:** Literal translation vs real local usage + Romanized pronunciation guide.
   - **What was actually said** (observed facts only)
   - **Possible meanings** (2–3 plausible interpretations with explicit uncertainty notes)
   - **What is still unclear** (missing context + focused check)
   - **Calm Reply Drafts:** 4 tones including **Reply in Their Language** (with phonetic pronunciation, English meaning, and audio TTS playback).
4. **Follow-up Chat:** Ask follow-ups like *"How do I pronounce this?"* or *"Give a polite reply in their language"*.

## Running Locally
```bash
npm install
cp .env.example .env.local   # Optional: add WISPR_FLOW_API_KEY and GEMINI_API_KEY
npm run dev
```
Open `http://localhost:3000`.
