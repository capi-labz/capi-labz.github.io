# EXPOSED. — The Christmas Edition 2026 (Presented by CAPI)

> **Your friends know too much.**  
> A standalone, mobile-first Christmas social party game built with pure **HTML5, CSS3, and Vanilla JavaScript (ES Modules)** for static hosting at `https://www.capilabz.com/christmas/`.

---

## 1. Local Preview & Static Hosting

Because the app uses native ES modules (`<script type="module">`), open it via a local static HTTP server rather than `file://`.

```bash
# From the repository root:
python3 -m http.server 8000
```

Then visit:
- **Christmas Game:** `http://localhost:8000/christmas/`
- **Main Website (with Floating Santa Bubble):** `http://localhost:8000/`

### Static Hosting
Upload/deploy the repository as usual (GitHub Pages, Cloudflare Pages, Netlify, or any static host). All asset paths inside `christmas/` are relative (`./css/...`, `./js/...`, `./assets/...`), so it works cleanly under `/christmas/` with zero build step.

---

## 2. Architecture Overview

```text
christmas/
  index.html            # Single-page shell (20 screens rendered inside #screen-root)
  widget.js             # Shadow-DOM floating Santa launcher bubble for root index.html
  css/
    variables.css       # Design tokens (palette, fonts, spacing, radii)
    base.css            # Mobile-first shell, ambient snowfall, fairy lights
    components.css      # Duolingo-style tactile buttons, dossier cards, stamps, modals
    screens.css         # Screen-specific layouts
    animations.css      # Compositor-only transform/opacity & reduced-motion animations
    responsive.css      # 320px compact mobile through desktop breakpoints
  js/
    app.js              # Bootstrap, sound & motion toggles
    config.js           # Centralized edition config (URL, palette, rounds, scoring)
    state.js            # Predictable state machine + sessionStorage recovery
    router.js           # All 20 screen renderers (safe textContent rendering)
    players.js          # 3–8 player validation (English & Sinhala 16-grapheme limit)
    scoring.js          # Pure DOM-independent scoring bands & joint rankings
    voting.js           # Anonymous ballot tally & special verdict detection
    rounds.js           # Shuffled non-repeating deck & special round helpers
    awards.js           # Evidence-backed final awards & group roast generator
    solo.js             # Solo mode ("Dear Santa, I Can Explain.") & challenge URL parser
    santa.js            # Modular Duolingo-style animated SVG Santa (8 expressions)
    avatars.js          # 8 flat animated Christmas character avatars
    audio.js            # Procedural Web Audio API SFX & music-box loop
    animations.js       # Ambient snow, fairy lights, confetti, native <dialog> helpers
    certificate.js      # HTML5 Canvas PNG renderer (1080×1920 & 1080×1350 cards)
    sharing.js          # PNG download, Web Share API, WhatsApp, copy link/caption
    storage.js          # Safe sessionStorage & localStorage wrappers
  data/
    questions.js        # 64 original group voting questions
    reactions.js        # Santa verdicts, betrayal/defend copy, analysis log, roasts
    gifts.js            # 7 Mystery Gift outcomes & configurable weights
    awards.js           # 10+ official investigation awards
    solo-questions.js   # 32 Solo Mode multiple-choice questions
  assets/
    branding/
      capi-christmas-icon.png
```

---

## 3. How to Customize

### Editing Questions & Reactions
- **Group questions:** Edit `christmas/data/questions.js`. Each entry has `id`, `text`, `category`, `modes` (`['friendly', 'savage', 'mixed']`), `direction` (`'negative'` or `'positive'`), `awardKey`, `santaMood`, `verdictLines`, and `recordBlurb`.
- **Solo questions:** Edit `christmas/data/solo-questions.js`. Each question has 4 options with `weight` (`0`–`3`), `reaction`, `mood`, and `crime`.
- **Santa reactions & roasts:** Edit `christmas/data/reactions.js`.

### Changing Colours, Branding, or Launching Future Editions
- **Palette:** Update CSS custom properties in `christmas/css/variables.css`.
- **Edition & URL:** Update `EDITION_CONFIG` in `christmas/js/config.js` (`productName`, `editionTitle`, `year`, `websiteUrl`, `displayUrl`, `rounds`, `scoring`, `personalityTitles`).
- **Removing the Floating Santa Bubble after Christmas:** Delete the single `<script src="./christmas/widget.js" defer></script>` line at the bottom of root `index.html`.

---

## 4. Scoring & Special Rounds

- Every player begins at **20 Naughty Points** (clamped `0–100`; `Nice % = 100 - Naughty %`).
- **Voting Rounds:** Points apply to every player by exact vote share (`0% = 0`, `>0–25% = 3`, `>25–50% = 6`, `>50–75% = 10`, `>75–<100% = 12`, `100% = 15`). Negative rounds add points; wholesome finale subtracts points.
- **Round 4 — Mystery Gift:** Each player opens 1 present (locked against rerolls): *Christmas Miracle (-15)*, *Coal Delivery (+10)*, *Santa's Forgiveness (-10)*, *Suspicious Package (+15)*, *Golden Ticket (next negative round immunity)*, *One Potato (0)*, *Secret Blessing (-5)*.
- **Round 7 — Betrayal:** A randomly selected player can **Stay Loyal (-5 pts)** or **Betray a Friend** (transfer up to 15 available points respecting `0–100` bounds).
- **Round 9 — Defend Yourself:** The most-voted suspect from the prior negative round gets a **10-second timer** to plead their case before the group votes **Forgiven (-10)** or **Guilty (+5)**.

---

## 5. Asset Inventory

- **Santa Character (8 expressions):** Inline modular Duolingo-style flat SVGs in `christmas/js/santa.js` (`happy`, `suspicious`, `shocked`, `angry`, `laughing`, `disappointed`, `dossier`, `verdict`).
- **8 Christmas Player Avatars:** Inline flat SVGs in `christmas/js/avatars.js`.
- **CAPI Christmas Icon:** Local copy at `christmas/assets/branding/capi-christmas-icon.png`.
- **Audio:** Synthesized in real time via Web Audio API (`christmas/js/audio.js`) — zero external MP3 dependencies.
