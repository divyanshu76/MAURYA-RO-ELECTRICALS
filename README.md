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
| Phone, email, address, Udyam details, map links | `src/lib/site.ts` |
| Service text and questions | `src/lib/services.ts` |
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

Use only real photographs, with the customer's permission. Reviews follow the same rule.

## Services

The business does installation only: wiring, lighting, plumbing and RO purifiers. Do not add repair wording.
The old addresses `/electrical-repair` and `/ro-repair-servicing` redirect to the installation pages.

## Design system

- Colours, type sizes, radii and shadows: `src/app/globals.css`. On `slate`, use only `frost` or white for normal-sized text.
- Animation timings: `src/lib/motion.ts`. Page elements opt in with `data-reveal`, `data-parallax` and `data-draw` (see `src/components/motion-root.tsx`).
- `Panel` is the rounded, overlapping section used on every page.

## The 3D story

One canvas (`src/components/stage/`) sits behind the first five screens of the home page. Each `data-beat` block is a camera stop, listed in `shots` in `scene.tsx`.

- It starts on the first mouse move, touch or scroll, or after 3.5 seconds. Until then a matching still image is shown. Phones get lighter geometry and materials.
- It lowers its resolution if frames drop, and stops when out of view.
- Reduced motion, data saver, or no graphics acceleration: still images are shown instead.
- The stills are `stage-*.webp` and `still-*.webp` in `public/images/`. To render the `still-*` files again, copy `tools/render-lab/page.tsx` to `src/app/render-lab/page.tsx`, open `/render-lab?still=wiring` (or `lighting`, `plumbing`, `ro`) and save the canvas. Delete the copied folder before you deploy.

Lenis is not installed: native scrolling is lighter on phones and safer for keyboard and screen reader users.

Deployment: see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
