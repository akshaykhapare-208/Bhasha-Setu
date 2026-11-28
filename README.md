# Bhasha Setu

**Tagline:** Your Voice, Understood Everywhere.  
**Mission:** One India. Many Languages. Equal Access.  
**Competition:** Build for Bharat – India Runs on Voice (Public Infrastructure & Civic Services)

Bhasha Setu is a voice-first, zero-API-key multilingual public-service assistance platform built for urban-to-rural Indian civic desks—police help desks, hospitals, railway stations, and municipal offices.

Its primary scenario empowers a Malayalam-speaking visitor from Kerala in Mumbai to communicate clearly with a Marathi-speaking police officer through two-way voice translation, **Setu Assist** contextual intake intelligence, localized dual-speaker panels, and a **Bilingual Draft Statement**.

---~

## Key Capabilities

- **Two-Way Localized Voice Bridge:** Dual-speaker panels localized into each speaker's selected language across 13 languages (`ml`, `mr`, `hi`, `ta`, `te`, `kn`, `bn`, `gu`, `pa`, `or`, `as`, `ur`, `en`), with Web Speech API dictation, Speech Synthesis playback, adjustable pace, and Counter-Facing Flip Mode.
- **Setu Assist (Deterministic Rule-Based Context Intelligence):**
  - Analyzes verified conversation turns to extract incident category, location, date/time, missing belongings / symptoms / documents, circumstances, and requested assistance—linked directly to each source message quote.
  - Tracks **Confirmed**, **Needs Confirmation**, and **Missing** details separately from translation verification.
  - Dynamically generates contextual follow-up questions that can be translated and spoken in the citizen's preferred language and update as details are confirmed.
  - Auto-populates **Prepare Complaint** fields without overwriting manual edits, while requiring explicit user confirmation for critical details.
- **4 Service-Specific Schemas:** Police Help Desk (`112`), Hospital & Triage Desk (`108`), Railway Station Desk (`139`), and Civic & Govt Counter (`1967`).
- **Bilingual Draft Statement:** Side-by-side Citizen Draft & Desk Draft with explicit verification status badges (`Confirmed` / `Unconfirmed` / `Missing`), Print/PDF, Copy, `.TXT`, and `.JSON` export.
- **Responsible Design & Zero-Key Privacy:**
  - Does **not** file official complaints, issue government approvals, or provide medical or legal advice.
  - Does **not** store personal data in a database or require secret API keys.
  - Clearly discloses external translation processing (Wikimedia MinT / MyMemory failover) and browser Web Speech API usage.

---

## Verified Translation Engine Selection

1. **Primary — Wikimedia MinT (`https://translate.wmcloud.org/api/translate`)**
   - Uses **AI4Bharat IndicTrans2** (`indictrans2-indic-indic`, `indictrans2-indic-en`, `indictrans2-en-indic`) with `nllb200-600M` fallback.
   - MIT-licensed service code and IndicTrans2 models, zero secret API keys required.
2. **Secondary Fallback — MyMemory Translation API (`https://api.mymemory.translated.net/get`)**
   - Failover only if Wikimedia MinT is unreachable.
3. **Offline Safety Net — Verified Civic Phrasebook (`src/lib/offline-phrasebook.ts`)**
   - Deterministic local lookup for critical civic phrases when offline.

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **"Try Sample Demo"** to watch live Malayalam ↔ Marathi translation and Setu Assist extraction end-to-end.

---

## Verification, Test Results & Known Limitations

Run type-check, unit/scenario tests, and production build:

```bash
npm run lint
npm test
npm run build
```

### Known Limitations
- **Web Speech API Browser Support:** Live microphone dictation relies on browser `SpeechRecognition` (supported in Chromium/Edge; unsupported browsers automatically fall back to text input and localized one-tap quick phrases).
- **OS TTS Voice Availability:** `window.speechSynthesis` relies on voices installed on the host OS/browser; if a regional voice pack (e.g., `ml-IN`) is absent on a device, visual translated scripts remain fully readable.
- **Deterministic Extraction Scope:** Setu Assist uses deterministic rule-based pattern matching over confirmed English-bridged/native turns; unusual phrasing not matching schema patterns can be entered or edited manually in **Prepare Complaint**.
- **External Translation Dependency:** Live neural translation calls Wikimedia MinT over HTTPS; if offline, only pre-curated emergency phrases in the offline phrasebook resolve without network access.

---

## Docker & Vercel Deployment

```bash
docker compose up --build
```

Standard Next.js App Router API routes (`nodejs` runtime, zero required env vars) also deploy directly to Vercel.

AUTHOR - AKSHAY BHIKAJI KHAPARE
