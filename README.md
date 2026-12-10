# Her Little Space

A calm, intimate React sanctuary built for **Nazneen** and **Habeeb**, using temporary `sessionStorage` persistence, QuoteSlate reflections, mood-based comfort notes, guided breathing exercises, a session journal, and private EmailJS letter delivery.

## Important Security Limitation

The two-person login gate (`"Who is entering our little space?"`) is a **lightweight personal access gate**, **not production-grade authentication**.

Because Her Little Space is a static React single-page application without a backend server, the client-side validation rules and expected passphrases embedded in the frontend code can be inspected by anyone who accesses the site or reads its JavaScript bundle. Do not treat this gate as secure authentication or place confidential credentials behind it.

## Key Features

- **Two-Person Access Gate**:
  - Choose between `"I'm Nazneen."` and `"I'm Habeeb."`
  - Case-insensitive, whitespace-trimmed validation against the opposite person's name
  - Gentle error feedback that never reveals the expected passphrase
  - Personal welcome message and navigation identity badge
  - Logout button that clears the authenticated session and all temporary session data for the active user
- **Session-Based Persistence (`sessionStorage` only)**:
  - Custom `useSessionStorage(key, initialValue)` hook in [`src/hooks/useSessionStorage.ts`](src/hooks/useSessionStorage.ts)
  - SSR-safe `window.sessionStorage` checks, graceful JSON parse error recovery, no unnecessary writes, and per-key clearing
  - Isolated per-user key namespaces (`hls:nazneen:*` and `hls:habeeb:*`) plus `hls:session:user`
  - No `localStorage`, no `IndexedDB`, no database, and no backend
- **Mood Experiences & Non-Repeating Notes**:
  - Six curated moods with grounding prompts and breathing recommendations
  - Tracks `displayedMessageIds` in `sessionStorage` so page refreshes do not repeat previously shown comforting notes
- **QuoteSlate & Customizable Love Quotes Integration**:
  - Fetches quotes from `https://quoteslate.vercel.app/api/quotes/random` and the free, key-free `https://randomapi.dev/api/quotes` endpoint with CORS enabled
  - Customize love quotes by theme (`Love`), character length (`≤100`, `≤180`, `≤320`), author filter, source preference, and an optional personal dedication line, plus one-click carry into a private letter
  - Tracks `displayedQuoteIds` and customization settings in `sessionStorage` so refreshing does not repeat previously shown quotes
- **Breathe & Play (Merged Calm Activities + 13 English Mini Games)**:
  - Soft Exhale (`4-6`), Box Breathing (`4-4-4-4`), Deep Calm (`4-7-8`), and a Quiet Moment Timer
  - Gentle Worry Bubbles, 5-4-3-2-1 Grounding, and Cozy Prompts for Two
  - 13 self-contained English-only mini games adapted from `hajunho/zeli-web-games` (Apache-2.0, see [`NOTICE`](NOTICE)), including two-player pass-and-play **Connect Four** and **Five in a Row**, plus **Memory Match**, **2048**, **Color Gradient Sort**, **Color Potion Sort**, **Lights Out**, **8-Tile Slide Puzzle**, **Mirror Symmetry Draw**, **RGB Color Mixer**, **Simon Says**, **Color Bubble Pop**, and **Classic Snake**
- **Temporary Journal with WhatsApp Forwarding & Private Email Letters**:
  - Share written journal text directly via WhatsApp (`https://wa.me/?text=...`) to forward to anyone you choose, or carry it into Letters with a `From Journal` heading
- **Temporary Journal & Private Letters via EmailJS**:
  - Unsent letter drafts (`letterSubject`, `letterBody`) survive page refreshes and route changes via `sessionStorage`
  - Recipient email addresses are kept strictly in `.env` variables (`VITE_HABEEB_EMAIL`, `VITE_NAZNEEN_EMAIL`) and never rendered in the UI or stored in `sessionStorage`
  - Clicking **Send Email** sends via `@emailjs/browser`, clears the sent draft from `sessionStorage`, shows confirmation, and stores no sent letter history in the app

## Environment Setup

Copy `.env.example` to `.env` (already created locally) and add your EmailJS credentials:

```env
VITE_HABEEB_EMAIL=habeebpalanthodiyil0@gmail.com
VITE_NAZNEEN_EMAIL=fathimanazneenfazal@gmail.com
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
```

Your EmailJS template can use these parameters passed by [`src/services/emailService.ts`](src/services/emailService.ts):
- `to_email` (set this as **To Email** `{{to_email}}` in your EmailJS template)
- `reply_to` (optional, set as **Reply To** `{{reply_to}}`)
- `to_name`
- `from_name` (or `name`)
- `source_heading` (optional separate heading such as `From Quotes` or `From Journal`)
- `subject` (or `title`)
- `message` (already includes a `[ From Quotes ]` / `[ From Journal ]` heading block when carried from Quotes, Journal, or Cozy Prompts)
- `sent_at`

## Scripts

```bash
npm run dev      # Start Vite development server
npm run build    # Type-check and build production bundle
npm test         # Run all Vitest unit & scenario tests
```
