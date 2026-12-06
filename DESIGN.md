# Design brief — Early Warning

## Concept

Barath's work is about reading conditions early: fire risk from sensor data, patterns in medical research data, queues that need a clear order. The portfolio is built as the instrument panel for a small, honest early-warning system. A 3D probability terrain runs behind the page. Contour lines mark risk bands, a scan line sweeps the field, and sensor beacons mark points of interest. Scroll moves the camera across the survey; hovering a project focuses one site on the terrain.

Sections are survey stations, not generic page blocks:

- 00 Signal — hero
- 01 Ground — about
- 02 Instruments — skills
- 03 Record — education timeline
- 04 Fieldwork — projects
- 05 Transmit — contact

## Palette

| Role | Hex | Use |
| --- | --- | --- |
| Background | `#0B0C0A` | page, 3D scene, dark sections |
| Text | `#EDE7DA` | body and headings on dark |
| Accent | `#F0562B` | scan line, active states, one display moment, contact panel |

The contact station inverts the field: the accent becomes the surface and the background becomes the text. No other hues. Muted text is the same text color at reduced alpha, not a new tint.

## Type

- Display: **Bricolage Grotesque Variable** — angular, idiosyncratic, tight at large sizes. Never a default sans.
- Text: **Instrument Sans Variable** — quiet, slightly editorial, readable at 15–18px.
- Data: **IBM Plex Mono** — station numbers, dates, coordinates, technical labels.

Scale: display `clamp(4rem, 13vw, 12rem)`, section title `clamp(2.8rem, 7vw, 6.4rem)`, card title `clamp(1.4rem, 2.4vw, 2.2rem)`, body `1rem–1.125rem`, data `0.7rem–0.8rem` with wide tracking.

## Grid and spacing

Twelve columns, fluid page margins (`clamp(20px, 4vw, 72px)`), max width 1680px, gutters `clamp(12px, 1.8vw, 28px)`. Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160. Sections breathe at 96–160px vertical rhythm. Asymmetry is structural: a 7/4 split, a card that sits lower than its neighbours, a heading that runs past the grid line.

## Motion language

Instrument sweep: slow, mechanical, precise. One deliberate spring for the cursor and small controls. Reusable tokens:

- `--ease-out`: `cubic-bezier(0.16, 1, 0.3, 1)`
- `--ease-in-out`: `cubic-bezier(0.65, 0, 0.35, 1)`
- `--ease-snap`: `cubic-bezier(0.22, 1.35, 0.36, 1)`

Distinct idea per station:

- Hero: masked line reveal for the name, slow camera settle, scan sweep.
- Ground: cream survey sheet tears over the scene; heading clip reveal; hand-drawn underline draws.
- Instruments: three channels; active channel brightens, its waveform changes, its list opens; keyboard operable.
- Record: a seismograph path draws down the page; entries anchor to it.
- Fieldwork: pinned horizontal case files with staggered vertical offsets; project hover nudges the 3D camera and brightens a site ring.
- Transmit: accent panel wipes in; oversized email is magnetic; local time runs live.

Scroll: Lenis with GSAP ScrollTrigger. Native scroll fallback and no pin under `prefers-reduced-motion`.

## 3D scene

A single fixed WebGL layer, not two. Custom GLSL terrain: layered value noise, contour bands, a moving scan line, and a focus ring. Camera keyframes travel over the terrain as page progress goes 0 to 1. Mouse parallax is damped. Mobile reduces segments and pixel ratio; reduced motion renders one static frame; WebGL failure shows a static contour drawing.

## Live video

A thermal-scan film layer: muted, looped, autoplay, playsinline, with WebM and MP4 sources under 3 MB each and a poster. It is blended over the hero and over the project field. If the assets are missing, a working 2D thermal canvas runs instead; reduced motion freezes the poster. Paths live in `src/content.js` under `media`.

## Cursor and controls

Custom dot plus lerped ring. States: default, link, View, Drag, magnetic, pressed. Native cursor is hidden only on fine pointers and restored on touch. Magnetic pull on the email and primary links. The gallery is keyboard scrollable and focus moves a case file into view.

## Craft details

Film grain over the whole page, custom selection color, hand-drawn SVG underline, hairline rules, tabular numerals, a torn paper edge, and a live local clock with timezone. No emojis, no glass cards, no gradient text, no glow, no rounded card grid, no filler copy.
