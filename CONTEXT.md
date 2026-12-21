# DualSpoke Website: Project Context

Read this and CONTENT.md before changing the site. This file describes the site as it is live now (Motion V2, December 2026).

## Company
- Legal entity: DualScript LLC (Wyoming), co-founded 50/50 by Phil Casalini and Chris.
- Trade name: DualSpoke. Footer reads "© 2026 DualScript LLC d/b/a DualSpoke".
- Canonical domain: https://www.dualspoke.com (dualscript.io redirects here).
- Contact: info@dualspoke.com (email only, no forms).
- Positioning: purpose-built software for professionals. One product, one problem, done well.

## Products
1. StencilMind: live at https://www.stencilmind.com/. Tattoo stencil conversion.
2. Trading System: in development.
3. Field Service: in development.

## Stack
- Next.js 16 App Router, React 19, TypeScript, Node 24.x
- Tailwind CSS v3 (preflight plus utilities on the privacy page; the homepage uses hand-written CSS in globals.css)
- Hosting: Vercel, auto-deploys on push to main
- Repo: DualScript/DualSpoke-Website (private)
- No database, auth, API routes or analytics

## Design system (Motion V2)
- Background (--ink): #080d22. Approach band: #0c152b. Footer: #070c1d
- Accent (--cyan, Electric Cyan): #00e4ec. Hover: #97fbff
- Text: #f7f9ff. Muted: #b7c2d7. Lines (--line): #24304a
- Focus outline: 3px #ffc76f
- Type: Inter for everything, loaded with next/font/google in layout.tsx. Kickers and status labels use a system monospace stack (SFMono-Regular, Consolas, monospace), uppercase, letter-spaced
- Desktop display scale: --display-scale 0.94 at 1024px and up; mobile unchanged
- Logo: Wordmark component (src/app/Wordmark.tsx). Do not alter it

## Motion and artwork (src/app)
- Ribbon: canvas animation in the hero, about 25 fps, pauses when off screen or when the tab is hidden, honors prefers-reduced-motion, has a visible pause/play button
- Artwork.tsx: Ribbon and Threads components, pause and visibility logic, worker startup and fallback
- ribbon.worker.ts: draws the ribbon in a Web Worker with OffscreenCanvas so it never blocks the main thread
- ribbon-draw.ts: drawRibbon, shared by the worker and the fallback. Change the ribbon's look here only
- Fallback: if workers or OffscreenCanvas are unavailable, or the worker fails to load, the ribbon draws on the main thread
- Keep ribbon drawing in the worker. On the main thread, desktop Lighthouse performance scored 70 instead of 100
- Threads: static canvas behind the StencilMind spotlight
- No animation libraries

## Page structure (src/app/page.tsx)
1. Header: wordmark, Products, Our approach, Get in touch (mobile: Menu toggle)
2. Hero: kicker, headline, subtext, Explore products button, Ribbon
3. Products: StencilMind spotlight, In development list
4. Our approach
5. Footer: wordmark, email with copy button, legal line, privacy policy link

## SEO and metadata
- Title, description, Open Graph and Twitter in layout.tsx; OG image is src/app/opengraph-image.png
- Homepage canonical set in page.tsx
- robots.ts and sitemap.ts in src/app

## Security
- Headers in next.config.mjs: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
- CSP: worker-src 'self' blob: is required by the ribbon worker. Do not add 'unsafe-eval' back; production does not need it
- access-control-allow-origin: * is a Vercel platform default, not fixable in the repo

## Compliance rules for copy
- Frame everything as "we build" software, never as operating a trading or financial service
- No email capture or contact forms
- Do not use the word "crypto"
- No em dashes anywhere in copy

## Working rules
- Keep the V2 design system above unless Phil approves a change
- Never install UI or animation libraries
- Never add a database, auth or API routes without approval
