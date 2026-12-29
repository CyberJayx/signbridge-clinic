# SignBridge Clinic

**Sign in ASL, be understood at the clinic.**

A Deaf patient signs to a camera. Sign-Speak **IRIS 5** translates the signing to English, and SignBridge instantly structures it into a clinician handoff card — mentioned symptoms, body area, duration, severity, and red-flag words surfaced first — so care starts in seconds instead of waiting for an interpreter or passing paper notes.

Built new for the Sign-Speak IRIS 5 Hackathon (Dec 2026) by Sahel Finance.

## How it uses the Sign-Speak API
- Browser records (MediaRecorder) or uploads a signing video.
- A serverless proxy (`api/translate.js`, key stays server-side in `SIGN_SPEAK_API_KEY`) calls Sign-Speak REST ASL recognition:
  `POST https://api.sign-speak.com/v1/sign/translations` with `Authorization: Bearer` key and body `{model:"iris.5.glance", input:{data:<base64 video>, mime_type}}`, then polls `GET /v1/sign/translations/{id}` until completed (text, confidence, timed segments).
- Model picker exposes all four IRIS 5 tiers (`iris.5.glimpse/glance/view/gaze`) so clinics can trade speed vs accuracy; glance is the default.
- Returned `text`/`confidence`/`segments` are displayed, read aloud (speech synthesis), and structured by `triage.js`.

## Honest scope
- The handoff structuring is rule-based keyword surfacing of the patient's own words. **It is not a diagnosis** and does not replace an interpreter or emergency procedures.
- Demo phrase buttons are labelled demo input, never presented as API output. Without a configured API key the translate route returns a clear "key not configured" message.
- No video is stored by this prototype; clips go only to the Sign-Speak API for translation.

## Accessibility
Keyboard-operable, high contrast, large-text toggle, ARIA live regions, no audio-only information, large-type clinician replies.

## Run / test
```bash
npm test          # triage unit tests
npx serve .       # static UI (translate needs the serverless route + key)
```
Deploy on Vercel and set env `SIGN_SPEAK_API_KEY` (from client.sign-speak.com; hackathon entrants get $100 credit).

## Roadmap
Real-time WebRTC captions during signing, avatar-signed clinician replies via Sign-Speak generation, multilingual sign languages, EHR handoff export.
