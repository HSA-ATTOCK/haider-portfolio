# Haider Sajjad — Portfolio

A futuristic, animated Next.js portfolio (dark neon cyberpunk theme) built with:

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** for styling
- **GSAP + ScrollTrigger** for scroll reveal animations
- **Lenis** for buttery smooth scrolling
- **lucide-react** for icons
- **Three.js** scenes: hero particle core, morphing particles, automation workflow, scroll tunnel, liquid orb, contact wave grid, thinking network and block name (loaded only when near the screen, paused off screen)
- **Particle portrait**: dots build the hero photo, then blend into the real one
- **Colour switcher** with four themes, remembered between visits. Colours live in `src/app/globals.css` (CSS) and `src/components/theme.ts` (canvas and WebGL): change both
- CSS 3D effects: skills globe, hologram service cards, a revolving project ring, raised buttons, an app that comes apart into its layers and a laptop that opens with the scroll
- **Warp jump** between sections from the menu, and a paper plane when a contact message is sent
- **Logo opening animation** on every page load (skipped for visitors who prefer reduced motion) and a light trail behind the mouse
- A floating **AI assistant chat widget** with real webhook messaging + email transcripts
- A **working contact form** that sends real emails via Nodemailer (Zoho SMTP)

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in your real values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables (required for email + chat to work)

Copy `.env.local.example` to `.env.local` and fill in:

- `EMAIL_USER` / `EMAIL_PASS` — a Zoho Mail address + app-specific password (Zoho: Settings > Security > App Passwords). Used to send both contact-form emails and chat transcripts. If you use a different provider, change the `host` in `src/app/api/send-email/route.ts` and `src/app/api/send-chat-transcript/route.ts`.
- `EMAIL_TO` — where you want to receive notifications (can be the same as `EMAIL_USER`).
- `NEXT_PUBLIC_CHAT_WEBHOOK_URL` — the webhook (e.g. an n8n workflow) that powers the AI assistant's replies. Without this set, the widget still works but tells visitors the assistant isn't connected yet.

`.env.local` is already git-ignored — never commit real credentials.

## Before you deploy — things to personalize

1. **Contact email** — `me@haidersajjad.com` appears in `src/components/Contact.tsx` and the transcript email templates. Update it if needed.
2. **Project screenshots** — project cards currently use stylized icon placeholders (`src/components/Projects.tsx`). Drop real screenshots into `/public` and swap in `<Image>` if you'd like actual thumbnails.
3. **Resume link** — verify the Google Drive resume link in `src/components/Hero.tsx` is current, or swap for a hosted PDF in `/public`.
4. **When deploying** (e.g. Vercel), add the same environment variables from `.env.local` in your host's dashboard — they don't get deployed automatically.

## Deploy

Push to GitHub and import into [Vercel](https://vercel.com/new) — zero config needed.

## Project structure

```
src/
  app/
    layout.tsx      # fonts + global smooth scroll wrapper
    page.tsx         # assembles all sections
    globals.css       # theme tokens, glow/gradient utilities
    api/
      send-email/route.ts             # contact form → Nodemailer (Zoho SMTP)
      send-chat-transcript/route.ts    # emails chat transcripts to owner + visitor
  components/
    Intro.tsx            # logo opening animation
    Navbar.tsx
    ThemeSwitcher.tsx    # colour choices in the menu
    theme.ts             # theme colours for canvas and WebGL
    WarpJump.tsx         # star flight between sections
    scrollControl.ts     # instant jumps for the warp
    Hero.tsx           # 3D particle core + decoding role text
    About.tsx
    Laptop3D.tsx         # laptop that opens with the scroll
    Services.tsx
    Pipeline.tsx         # example automation section
    automation.ts        # its steps, links and example leads
    Skills.tsx          # skill categories on a 3D globe
    Projects.tsx        # project list, shown on the 3D ring
    AppLayers.tsx        # app that comes apart into layers
    Assistant.tsx        # liquid orb section that opens the chat
    Contact.tsx
    Button3D.tsx         # raised 3D button or link
    CursorTrail.tsx      # light trail behind the mouse
    Footer.tsx
    ChatWidget.tsx       # floating AI assistant UI
    DecodeText.tsx       # unscrambling text effect
    HologramCard.tsx     # tilting service card
    ProjectRing.tsx      # revolving 3D project ring
    SkillGlobe.tsx       # draggable skills sphere
    three/               # Three.js scenes + shared stage helper
    SmoothScroll.tsx     # Lenis + GSAP ticker setup
    RevealOnScroll.tsx   # reusable scroll-reveal wrapper
```
