# Barath Kumar / portfolio

A scroll-driven portfolio for Barath Kumar, a second-year B.Tech student in Artificial Intelligence and Machine Learning. The site is built as a field survey: a 3D terrain, instrument-like labels, three project case files, and a contact section that inverts the palette.

The design concept, palette, type scale, and motion rules are documented in `DESIGN.md`. The pre-rebuild audit is in `audit/DIAGNOSIS.md` with screenshots under `audit/before/`.

## Stack

- Vite 8, React 19, TypeScript
- Three.js for one fixed WebGL scene with a custom terrain shader
- GSAP + ScrollTrigger for pinned sections, scrubbed reveals, and the horizontal project gallery
- Lenis for smooth scrolling
- Bricolage Grotesque (display), Instrument Sans (text), IBM Plex Mono (data)

## Run locally

```sh
npm install
npm run dev
```

The dev server prints a local URL, usually `http://localhost:5173/`.

```sh
npm run build      # type-check and production build to dist/
npm run preview    # serve the production build, usually on port 4173
npm run lint       # oxlint
```

## Deploy

The output is a static site in `dist/`. Deploy it to any static host: Netlify, Vercel, Cloudflare Pages, GitHub Pages, or an S3 bucket behind a CDN. No server-side runtime is required.

- Serve `dist/` at the domain root so `/media/*`, `/og.png`, and `/favicon.svg` resolve.
- `public/404.html` is a standalone not-found page. Most hosts pick it up automatically; on GitHub Pages it is used as-is.
- Set long cache headers for `/assets/*` because Vite fingerprints those files. Keep `index.html` short-lived.
- Replace the relative `og:image` value in `index.html` with an absolute URL once the production domain is fixed. Social crawlers expect `https://your-domain/og.png`.
- `robots.txt` allows crawling. Add a sitemap and canonical URL when the domain is final.

## Edit content

All facts, copy, navigation, skills, timeline entries, projects, and media paths live in `src/content.js`. Components read from it; they do not invent project names, numbers, employers, or testimonials.

`src/content.d.ts` gives the components a typed shape for that JavaScript file. When adding a field, update both files.

Keep these rules when editing:

- Only add facts that are true and verifiable.
- Keep the research disclaimer on the Brain Disease AI project. It is not a clinical product.
- Do not add a repository link to the Smart Queue Management System until one exists.
- The project visuals are schematic drawings, not screenshots. Do not label them as screenshots.
- No resume file is linked. Add one only when a real PDF exists.

## Replace the thermal film

The hero and project field use a generated thermal film at:

- `public/media/thermal.webm`
- `public/media/thermal.mp4`
- `public/media/thermal-poster.jpg`

Paths are set in `media.heroVideo` in `src/content.js`. The film loops, autoplays muted, uses `playsInline`, and has a poster. Both video formats should stay under 3 MB.

To regenerate the checked-in film:

```sh
npm run media
```

That script renders a canvas film in Playwright, records it with MediaRecorder, and transcodes the MP4 with ffmpeg. Set `FFMPEG_PATH` if ffmpeg is not on `PATH`:

```powershell
$env:FFMPEG_PATH = 'C:\path\to\ffmpeg.exe'; npm run media
```

To use a real thermal camera clip, replace the three files and keep the same names, or change the paths in `content.js`. Keep the poster in sync with the first frame.

If the video fails, is blocked, or reduced motion is requested, `VideoLayer` draws a procedural thermal field on a canvas instead. Mobile skips the second project-field video and uses the poster. The site does not depend on the film to be readable.

## The 3D scene

`src/scene/terrain.ts` creates one fixed WebGL canvas behind the content:

- Custom vertex and fragment shaders build the terrain, contour lines, survey grid, scan line, and focus rings.
- Scroll progress moves the camera along two Catmull-Rom curves.
- Pointer movement adds parallax; the camera also drifts slowly.
- Hovering or focusing a project highlights its site ring and nudges the camera.
- The scene module is dynamically imported after fonts are ready, so it stays out of the first paint.
- The pixel ratio is capped at 2 on desktop and 1.5 on mobile.
- Rendering pauses when the tab is hidden or the scene is off screen.
- Geometries, materials, textures, event listeners, and the renderer are disposed on unmount.
- If WebGL fails, a static SVG survey scene is shown instead.

To change the terrain, edit the shader strings and the camera curves in `terrain.ts`. Keep the palette values aligned with `src/index.css`.

## Preloader, cursor, and motion

- The preloader tracks real work: document fonts, the lazily imported scene module, and the first compiled frame. It has a 2.6-second safety race so a slow GPU cannot trap the page.
- The custom cursor is a dot plus a lerped ring. It has link, view, and drag states, magnetic buttons, and a native cursor on touch devices.
- `prefers-reduced-motion: reduce` disables Lenis, scroll pinning, scrubbed timelines, video playback, and camera drift. Content remains visible and in normal document flow.
- Keyboard users can skip to content, tab through every link and control, switch skill groups, move the project gallery with arrow keys, and close the mobile menu with Escape.
- Focus styles are visible, and the mobile menu locks scroll while open.

## Accessibility and metadata

- Semantic landmarks, one `h1`, labeled sections, and a labeled tab list.
- Real alt text on the poster images; the WebGL canvas is hidden from assistive technology.
- Color contrast is checked against the accent and dark surfaces in the audit. The contact section uses near-black text on the accent background.
- `index.html` includes title, description, Open Graph, Twitter card, theme color, favicon, and a `<noscript>` fallback with the email address.
- `public/og.png` is a 1200 x 630 share image. Regenerate it with `npm run og` after changing the name, palette, or poster.

## Audit and verification

Local audit artifacts are kept under `audit/` and are gitignored. Captured viewports are 1440 x 900, 1024 x 768, and 390 x 844.

Start the production preview first:

```sh
npm run build
npm run preview
```

Then run:

```sh
npm run audit              # screenshots + report.json for all viewports
npm run audit:interactions # nav, keyboard, menu, skip link, reduced motion
npm run audit:lighthouse   # desktop Lighthouse JSON + HTML
```

`audit/after/report.json` records page height, horizontal overflow, console and page errors, failed requests, layout shift, contrast samples, text overlaps, blocked clicks, and section offsets.

Latest desktop Lighthouse result: performance 88-96, accessibility 100, best practices 100, SEO 100. Performance varies with the GPU and headless Chrome; the target is 85 or higher.

## Known limits

- The heat film is a generated visualization, not footage from a thermal camera.
- The timeline uses `2025 - present` for the degree and `2025 - 2027` for coursework. Confirm these dates before publishing if the academic record uses different ranges.
- The Smart Queue Management System has no public repository, so the card states that instead of linking elsewhere.
- There is no resume download and no invented testimonial section.
- The production domain is not set, so `og:image` is relative and there is no canonical URL or sitemap yet.
