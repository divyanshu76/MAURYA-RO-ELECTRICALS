# MAURYA RO & ELECTRICALS website

Next.js 16, React 19, TypeScript (strict), Tailwind CSS 4, React Three Fiber, GSAP ScrollTrigger and Framer Motion.

## Run it

Needs Node.js 20.9 or newer.

    npm install
    npm run dev        # http://localhost:3000
    npm run build      # production build
    npm run start      # serve the build
    npm run typecheck
    npm run lint

The scripts call Node directly because the `&` in this folder's name breaks npm's usual Windows shortcuts.
For the same reason use these scripts, not `npx next ...`.

## Change the content

| To change | Edit |
| --- | --- |
| Phone, email, address, opening hours, Udyam details, map links | `src/lib/site.ts` |
| Service text, tables and questions | `src/lib/services.ts` |
| Quotation options, checks and WhatsApp message | `src/lib/quote.ts` |
| Customer reviews | `src/lib/testimonials.ts` |
| Navbar logo (transparent PNG) | `public/images/logo.png` |
| Owner photo | `public/images/ram-bhavan-maurya.webp` |
| Work and shop photos | `public/photos/` (below) |

### Add job photos

1. Name the file as you want its caption to read, such as `kitchen-wiring-ratanpura.jpg`.
2. Put it in the matching folder of `public/photos/`: `electrical`, `lighting`, `plumbing`, `ro` or `shop`.
3. Build and deploy again.

Photos appear on the home page, Work and the matching service page. Shop photos appear on About and Work.
Next.js converts them to AVIF or WebP. Around 2000 px wide is plenty.

Until a folder has a photo, the Work page shows an empty frame for it (`src/components/photo-slots.tsx`).

Use only real photographs, with the customer's permission. Reviews follow the same rule.

### Opening hours

`business.hours` feeds the footer, the contact card and structured data. If the hours change, edit `open` and `lines` together, and update Google too.
Set `confirmed` to `false` to hide them everywhere.

## Quotation requests

`src/components/quote/` holds the dialog. `QuoteButton` opens it from anywhere, and the form code downloads on first use.
There is no server or database: the visitor checks the details, then sends them from their own WhatsApp.
Photos are added in the WhatsApp chat, because the site has no secure upload.

## Hindi answers

`content/hi/faq.json` is an unpublished Hindi question bank. The public site is English only, so nothing imports this file.
Do not add its text to pages as hidden content, or to structured data.

## Services

The business does installation only: wiring, lighting, plumbing and RO purifiers. Do not add repair wording.
The old addresses `/electrical-repair` and `/ro-repair-servicing` redirect to the installation pages.

## Design system

- Colours, type sizes, radii and shadows: `src/app/globals.css`. On `slate`, use only `frost` or white for normal-sized text.
- Animation timings: `src/lib/motion.ts`. Page elements opt in with `data-reveal`, `data-parallax` and `data-draw` (see `src/components/motion-root.tsx`).
- `Panel` is the rounded, overlapping section used on every page.

## The 3D story

One canvas (`src/components/stage/`) sits behind the opening and the four service chapters of the home page. The camera moves along one long wall, so the scenes join up as a single film.

- `film.ts` holds the camera shots, the position of each set and the lighting changes. Film position 0 is the opening; each service then has one unit of travel and one unit pinned in place.
- `sets/` holds one file per scene. Each builds its parts once and moves them from a progress value (0 to 1). `kit.ts` has the shared shapes and `materials.ts` the shared materials.
- `world.ts` owns the lights, walls and clean-up. `scene.tsx` turns scroll into film position and draws.
- Text steps beside a scene are in `stage.tsx`, with the position at which each one lights up.
- Each service page can play its own scene. That 3D code is only downloaded when the visitor presses the button.
- On the home page the film starts on the first mouse move, touch or scroll, or after 3.5 seconds. Until then a matching still image is shown.
- `quality.ts` picks one of three detail levels. The resolution also drops if frames are slow, and drawing stops when out of view.
- Reduced motion, data saver, or no graphics acceleration: still images are shown and the chapters are shorter.
- The stills are `stage-*.webp` and `still-*.webp` in `public/images/`. To render the `still-*` files again, copy `tools/render-lab/page.tsx` to `src/app/render-lab/page.tsx`, open `/render-lab?still=wiring` (or `lighting`, `plumbing`, `ro`) in a 1000 by 1000 window and take a screenshot. Delete the copied folder before you deploy.

Lenis is not installed: native scrolling is lighter on phones and safer for keyboard and screen reader users.

Deployment: see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
