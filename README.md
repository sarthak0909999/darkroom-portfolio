# DARKROOM - Sarthak Rawat

Open `index.html` directly. No install, no build, no server.

## What this is

Concept 3 approved: a cinematic dark portfolio with a scroll-driven sequence, a command palette, and a full-screen film mode. It is an original build, not a copy of the reference's artwork or code.

## Original effects

- **Bracket hero** - `I'M [ SARTHAK RAWAT ]` in display type crosses the light-silhouette portrait in `mix-blend-mode: difference`, so it inverts where it overlaps. The name is the page's `h1`; the bracket marks and the `[ 02 / SARTHAK RAWAT ]` counter are decoration.
- **Scanline portrait** - the hero figure is a flat paper-colored silhouette generated at runtime from `assets/sarthak.jpg`: luminance S-curve, 3x3 morphological close, border flood-fill to drop the backdrop, two blur passes for the rim, then an alpha levels curve that solidifies the interior and keeps the edge feathered. The same generated cut-out feeds the film's PORTRAIT scene. If the canvas read fails, the previous brightened-photo treatment stays as the fallback. A true transparent PNG cut-out would make the shape exact; today's figure is a luminance-derived approximation (hood and left arm are approximate). Revealed by a scroll-driven CSS mask - scroll back up and it closes again.
- **Tool-chip field** - twelve stack chips (FIG. / T/ numbers included) float around the hero and drift in parallax against the pointer, layered by depth. Every label is attested in the project files (see the provenance list below); the whole field is `aria-hidden` decoration - the same labels appear as real text in the film's TOOLKIT scene.
- **Watch the film** - `WATCH THE FILM` (hero button or palette command) opens a full-screen seven-scene film: HELLO, IDENTITY, PORTRAIT, TOOLKIT, WORK, MANIFESTO, SIGNATURE. Entry plays a brief pale `HELLO` card before chapter 01, and each chapter change takes a short distortion beat. Scroll, arrow keys, PageUp/Down or the PREV/NEXT buttons advance scenes; a live timecode, progress rail, chapter counter and coordinate readout run while it plays. `SOUND ON` starts a real WebAudio drone (off by default, muted under reduced-motion). ESC or `CLOSE FILM` stops the audio and restores focus to the button that opened the film. Under reduced-motion the curtain is a plain state change and the glitch beat is dropped.

**Media on the bench:** the project contains no video or audio files - `assets/` holds only the portrait and three project screenshots. The film is therefore an original graphic sequence, not footage, and this README does not claim playback. The film's sound button is disabled with a "no soundtrack" label (editor decision, 2026-12-01) - the dormant WebAudio drone code stays in `script.js` and reactivates the moment the button is re-enabled with a real audio file. Drop a real mp4 in `assets/` and the HELLO/PORTRAIT scenes can be rebuilt as true video chapters (with known chapter timings, which no file currently supplies).
- **HUD frame** - corner crosshairs, a timecode driven by scroll position, a chapter/frame counter and a progress rail. The timecode is a scroll readout, not a video.
- **Aperture rows** - project rows tilt in perspective on pointer move and straighten on scroll entry. Each row is a native button (`Open case: <title>`) for keyboard and screen readers.
- **Iris case cut** - opening a case uses the View Transitions API with a clip-path circle expanding from the centre.
- **Command palette** - `Ctrl/Cmd + K` opens a searchable list of chapters, cases and the film command. Arrow keys move, Enter jumps, Escape closes.
- **Lab switches** - toggle scanline, grid and iris cut independently.

## Content

Name, age, email, phone and GitHub are real. Four projects, all with working destinations:

1. APEX / NOCTURNE - live Vercel showroom, screenshot from the rendered site
2. ORBITAL - live Vercel site, screenshot from the rendered site, plus an animated orbit ring on the card
3. NEHA ARORA - live Vercel site, screenshot from the rendered site
4. NEXUS - public GitHub source (the listed Vercel URL showed a Vercel login, so no live link is shown)

No invented metrics, awards or testimonials. Copy for each project is limited to what was verified in the browser or in the GitHub API.

DIC-SITE and SYNOPSIS were removed from the work list on request (2026-12-01). Their cards, palette entries, HUD counters and card CSS rules went with them; nothing else referenced them.

## Figma / design platform handover

Figma desktop is not connected in this environment, so no `.fig` file was generated. `design-tokens.json` is the handover: import its colour, type, spacing and motion values as Figma variables. The SVG-free CSS effects are reproducible in Figma as prototypes using the effect descriptions in that file.

## Files

- `index.html` - semantic structure, chapters, case panel, palette
- `styles.css` - tokens, HUD, scanline portrait, view transitions, responsive rules
- `script.js` - scroll HUD, palette, case transitions, Lab switches
- `assets/sarthak.jpg` - your portrait, copied from the existing portfolio
- `design-tokens.json` - Figma-ready token sheet
- `robots.txt` - allow-all crawl rules for the deploy

## Still to supply

- LinkedIn and X profile URLs (two `href="#"` links remain in the contact section)
- A transparent cut-out of your portrait would sharpen the silhouette effect; the current version uses a duotone treatment of the existing photo
- `Bueno` or another licensed condensed display font would change the type character; this build falls back to Arial Narrow / Impact

## Verified - 2026-12-01

Browser QA pass on the built files (Chromium, `file://` load):

- Clean load: no console errors, every asset resolves
- Palette: opens from the hero button and Ctrl/Cmd+K, text filter narrows, arrow keys move the selection, Enter jumps, Escape closes
- Case panel: opens from the palette and from a focused project row via Enter, live link present and correct, Escape closes, focus returns
- Lab switches: scanline and grid toggle both ways; the iris tile runs both with View Transitions and with the API removed (no error, status line still updates, overlay cleans up)
- Anchor jumps (`See the work`, `BACK TO TOP`) land 64px below the top - clear of the fixed HUD bar
- Tablet breakpoint checked at 969px: project rows and Lab tiles collapse to their single-column rules
- Lighthouse: accessibility 100, best practices 100, SEO 83 - the only SEO flag is "robots.txt fetch failed", a `file://` artifact; `robots.txt` ships at the site root and resolves on deploy

Fixes applied in this pass:

- `script.js` - the iris Lab tile called `document.startViewTransition` unguarded and threw a TypeError on browsers without the API; it now runs through the same guarded `withTransition` helper the case panel uses. Project rows now activate through a native inner button (role="button" on `<article>` is invalid ARIA and failed the audit)
- `index.html` - contact carried two links to the same GitHub URL; replaced with LinkedIn and X placeholders. Each project row gained an inner `.project__hit` button (`aria-label="Open case: <title>"`) that carries click, Enter and Space
- `styles.css` - `.chapter` now sets `scroll-margin-top: 64px` so anchor jumps clear the HUD; the `⌘K` label is paper text on an opaque dark chip (the frosted-bar backdrop-filter reads as light to contrast auditors)

## Verified - 2026-12-01 (v2 pass)

Reference film decoded frame by frame (29s recording sampled at 1fps), then built against it:

- Hero renders `I'M [ SARTHAK RAWAT ]` with the difference-blend crossing, a 12-chip parallax field with FIG./T numbers, the light-silhouette portrait and both hero buttons - screenshot-confirmed
- Film opens from the hero button and the palette command; scene counter reads 01/07 through 07/07; wheel, arrow keys, PageUp/Down and PREV/NEXT all advance; the pulse line draws on the MANIFESTO scene; timecode runs continuously (00:00:12:17 at scene 4) and the progress rail tracks scene index
- TOOLKIT scene lists three live stacks; WORK scene renders the four project rows as film credits with numbers and years
- Sound toggle flips to `SOUND ON` with `aria-pressed` (real WebAudio drone; off by default; closing the film stops it)
- Lighthouse re-audited after all three additions: **a11y 100, best-practices 100, SEO 83** (robots `file://` artifact again)
- Phone-width render checked at rule level only - this bench has no viewport emulation, so the 620px rules (chips hidden, hero scales to 15vw, film meta collapses) are written and parsed but not screenshot-verified

## Verified - 2026-12-01 (hero rebuild against the reference film)

Every chip label was grep-verified against the project's own files before it shipped:

| label | where it is verified |
|---|---|
| TypeScript, WebGL, Motion, Sound | `data-services` copy on the project rows (index.html) |
| JavaScript, CSS | the file itself + footer credit "BUILT WITH NATIVE CSS & JS" |
| Vercel | row copy, README project list, and `site-deploy/deploy.ps1` |
| View Transitions | README effect list + the case-panel implementation |
| Web Audio | `AudioContext` usage in script.js |
| IntersectionObserver, rAF | the observer and rAF calls in script.js |
| GitHub | the real contact link and the repositories named in the README |

Excluded because nothing in the project verifies them: **React, Next.js, GSAP, Node.js, Figma** (the reference film displays those; they stay out until you supply evidence).

Copy sweep on the same pass: the film no longer contains a location claim ("Rotterdam-based") or a tagline adapted from the reference ("Human taste, at AI speed"). Scene subtitles now use only words that exist in this project - "Interfaces with intent", "Contrast floor, retry policy", "Proof, not thumbnails", "Next frame: yours".

## Verified - 2026-12-01 (parity pass against the reference source)

The reference's own built export was inspected (not copied): 156KB stylesheet, four JS bundles, Satoshi/JetBrains Mono, an SDF-silhouette stage and 22 frame webp files. Its font files in the export are 60-byte broken stubs, so nothing shippable came from there either.

Ported to this project, using only verified content:

- Hero discipline strip - WebGL / Motion / Sound / TypeScript / Editorial / E-commerce, every word lifted from the project rows' service copy
- Work rows took the reference card grammar: FIG. 01-04 corner badges, a dimensions + counter line (1000 × 896 etc., measured from the real screenshots), `VIEW CASE →` CTAs; NEXUS keeps VIEW SOURCE because its destination is a repository, not a live site
- About portrait gained a `FIG. 01 — 800 × 1000` label (measured from the file)

Not ported, because the project does not contain the required media: the reference's video case pages, scroll-jacked build sequences, services chapter and turntable/filmstrip interactions. Those need his footage and his service list - both absent, so they were left unimplemented rather than faked.

## Accessibility

Skip link, visible focus rings, keyboard-operable project rows and palette, `aria-live` status, semantic landmarks. Reduced-motion users get no cursor animation, no mask reveal and no view transitions.
