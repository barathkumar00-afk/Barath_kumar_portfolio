# Audit and rebuild record

This file records what was measured, what changed, and how to reproduce the checks. Screenshots and raw reports live in `audit/`, which is gitignored because it contains large binaries.

## Method

- Playwright Chromium at 1440 x 900, 1024 x 768, and 390 x 844.
- Before screenshots and measurements: `audit/before/`.
- After screenshots and measurements: `audit/after/`.
- Desktop Lighthouse 13 with the production preview on port 4173.
- Interaction checks: navigation, gallery keyboard controls, skip link, mobile menu, Escape, reduced motion, and WebGL failure.
- The production preview was used for every final measurement (`npm run build`, then `npm run preview`).

## What the before audit found

The full numbered diagnosis is in `audit/DIAGNOSIS.md`. The main failures were:

1. The hero was two screens tall, pushing the headline below the first viewport.
2. The About heading and every timeline entry were invisible because animations never completed.
3. Text on the cream and sage panels failed contrast at all widths.
4. The video layer never drew because the `<video>` element was never rendered.
5. Project cards reserved media space but rendered nothing.
6. Horizontal clipping was hidden by `overflow-x: hidden`; clipped cards and nav items could not be reached.
7. Mobile navigation had no working menu button.
8. The custom cursor left the native cursor visible and had no view or drag states.
9. The preloader was a timer, and Three.js was imported eagerly.
10. Reduced motion still animated both WebGL scenes, and there was no static scene fallback.
11. Two WebGL contexts plus per-frame canvas work caused long tasks.
12. The pinned gallery left a dead scroll gap and disagreed with anchor positions.
13. Several controls were decorative or misleading.
14. SEO had no Open Graph, Twitter card, share image, or 404 page.
15. The README pointed at deleted files.
16. The timeline said `2027 - present` while the profile implied a different start year.
17. The skills interaction was a decorative 3D cluster plus identical pill tags.
18. The visual language was a template: dark green and cream, serif display type, mono labels, glow dots, gradient scrims, and rounded tags.

## What changed

- Rebuilt the page as one field-survey composition: asymmetric grids, oversized display type, paper About panel, dark instrument sections, and an accent contact inversion.
- Replaced the old 3D scenes with one fixed terrain scene and a custom shader. The terrain heights are computed once on the CPU; the vertex shader only adds a small ripple. This keeps the shader small and makes beacons sit on the surface.
- Added a capability probe. Hardware WebGL gets the live scene; software rasterizers (SwiftShader, llvmpipe) get the static SVG survey instead of a slideshow.
- Added a real preloader that tracks fonts and the lazy scene module, with a short minimum display and a safety timeout.
- Added Lenis plus GSAP ScrollTrigger: pinned projects, scrubbed camera travel, horizontal gallery, split-line hero, clip reveals, underline draw, and timeline path draw.
- Added the custom dot and lerped ring cursor with link, view, drag, pressed, and magnetic states. Touch devices keep the native cursor.
- Added the mobile menu with scroll lock, focus management, Escape to close, and focus return.
- Added the thermal film generator, WebM and MP4 files, poster, and procedural fallback. MP4 is listed first so hardware H.264 decoding is preferred.
- Added keyboard controls for skill tabs and the project gallery.
- Added reduced-motion behavior that removes Lenis, pinning, scrubbing, video playback, and camera drift while keeping all content visible.
- Added static WebGL failure fallback, focus styles, landmarks, labels, real SVG titles and descriptions, SEO metadata, a favicon, a share image, `robots.txt`, and a 404 page.
- Rewrote the README around the current stack and the real content source.

## After measurements

Captured with `node audit/capture.mjs after` against the production preview.

| Viewport | Page height | Horizontal overflow | Page errors | Failed requests | Contrast samples | Text overlaps | Blocked clicks | CLS |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1440 x 900 | 8242 px | none | 0 | 0 | 0 failures | 0 | 0 | 0.0114 |
| 1024 x 768 | 5640 px | none | 0 | 0 | 0 failures | 0 | 0 | 0.0138 |
| 390 x 844 | 6315 px | none | 0 | 0 | 0 failures | 0 | 0 | 0.0026 |

The desktop console has five WebGL driver warnings from Chromium (`KHR_parallel_shader_compile` and GPU readback). They are browser/driver messages, not page errors. The mobile and tablet console have one such warning each.

## Interaction checks

From `audit/after/interactions.json`:

- In-page navigation lands About at 24 px below the fixed header and marks `01 About` current.
- The gallery moves from `01 / 03` to `02 / 03` with ArrowRight while the track keeps focus.
- The skip link becomes visible on focus at y=12 and is the active element.
- The desktop scene reports `data-scene="webgl"`, one canvas, two videos, and the custom cursor class.
- The mobile menu opens with `aria-expanded="true"`, scroll locked, and focus on Close. Escape closes it, unlocks scroll, and returns focus to the menu button. Following a menu link lands Skills at 24 px.
- Reduced motion: `data-reduced="true"`, no Lenis, no videos, posters shown, content visible, no overflow, and no horizontal overflow on mobile.
- WebGL failure: `data-scene-failed="true"`, static fallback present, no canvas, preloader removed, hero title visible, and no overflow.

## Lighthouse

Desktop, production preview, Lighthouse 13:

| Category | Score |
| --- | ---: |
| Performance | 95 |
| Accessibility | 100 |
| Best practices | 100 |
| SEO | 100 |

Performance on this machine is sensitive to host load and to whether Chromium chooses the Intel GPU or SwiftShader. The best clean desktop run measured 97; runs during heavy background CPU load measured lower. The measured runs with the final build are in `audit/after/lighthouse.report.json`.

## Remaining limits

- The degree dates need a final confirmation from Barath. The site currently says `2025 - present` for the degree and `2025 - 2027` for coursework, with graduation in 2029.
- The thermal film is a generated visualization, not thermal-camera footage.
- The project drawings are schematics, labeled as such. They are not screenshots.
- The Smart Queue Management System has no public repository, so it has no repository link.
- There is no resume file.
- The production domain is not fixed, so `og:image` is relative and there is no canonical URL or sitemap.
- Software WebGL gets the static survey scene. This is intentional and documented in the README.
