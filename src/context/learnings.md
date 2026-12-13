# Learnings

> **Cursor:** This content is injected every Agent session via [`.cursor/rules/project-learnings.mdc`](../../.cursor/rules/project-learnings.mdc) (`alwaysApply: true`). When you edit this file, update that rule so they stay in sync.

## Do not wire what was not asked for

**Rule:** Do not import, render, or wire UI or content the user did not request—heroes, videos, extra sections, or placeholder markup added only to “preview” an effect.

**When something extra seems necessary:** Add only the minimum required for the requested feature, and say so explicitly before doing it. Ask if that minimum is acceptable when it changes what appears on screen.

**Exception:** Fixing broken builds, lint, or dependencies directly tied to the requested change is in scope. Cosmetic or structural page content is not, unless the user asks for it.

### Incident: glass navbar (Velvet pour)

**Asked for:** Scroll-driven glassmorphism on the navbar only.

**What went wrong:** `App.jsx` was expanded with a full hero (noise, leaves, copy), drink video, and multiple placeholder sections so the blur could be demoed.

**Correct approach:** Implement the navbar (glass layer, GSAP/ScrollTrigger, styles). Leave `App.jsx` as the user had it—typically just `<Navbar />`. Scroll-linked frost works once the user mounts their own page content under the fixed bar; that content was not part of the request.

## Easing for entrances (opacity and movement)

**Rule:** Whenever an animation involves **fading** (`opacity`), **moving** (`transform` / position), or both, use **ease-out** motion: **fast at the start, slow at the end**. The element should **settle** into its final place, not snap or feel uniformly rushed. Never use **`ease-in`** on UI entrances (it starts slow where the user is looking).

### Mental model: carrom striker

Think of each animated piece like a **striker on a carrom board**:

1. **Hit hard** — it leaves quickly (strong start).
2. **Friction on the board** — it slows more and more as it travels.
3. **Gentle stop** — it lands in the pocket without a jerk.

If the whole move feels “too fast” end-to-end, lengthen duration slightly and/or use a **stronger** ease-out so the **deceleration at the end** is obvious—not a shorter linear-feeling pop.

### Defaults for this repo (GSAP and CSS)

| Use | Value |
|-----|--------|
| Entrance easing (GSAP timeline `defaults.ease` or per tween) | `cubic-bezier(0.23, 1, 0.32, 1)` — same as strong CSS `--ease-out` in animation review standards |
| Avoid | `ease-in` on enter; weak built-in CSS `ease-out` alone when motion should feel premium |
| Properties | Prefer **opacity** + **transform** only (`y`, `yPercent`, etc.) |
| Reduced motion | Drop movement; keep short **opacity** fades so content still appears legibly |

Tune **duration** by role (e.g. hero lead vs support copy), but keep the **same easing family** across one choreographed intro so it reads as one gesture.

### Reference implementation

Hero first-load intro in [`src/components/Hero.jsx`](../components/Hero.jsx): shared `INTRO_EASE`, `LEAD_DURATION` / `SUPPORT_DURATION`, SplitText reveals with ease-out settle. When adding similar motion elsewhere, match this pattern unless the user specifies otherwise.

## Blending flat video (or image) backgrounds with textured UI

**Problem:** Footage exported with **opaque flat black** (or near-black) on top of a page that uses **noise / grain** (`noise.png`, film grain, speckled dark UI) reads as a visible **rectangle**—especially with `object-contain` letterboxing, where grain shows beside a solid black box.

**Do not rely on lowering opacity of the whole `<video>`** as the main fix. It dims the subject (drink, product, face) and still may not kill the edge; use it only as a small polish dial after blend mode works.

### Recipe (this repo)

1. **Layer stack** inside an isolated stage (keeps blend off the navbar and siblings):
   - `.video-stage` — `absolute inset-0`, `isolation: isolate`, `z-0`
   - `.hero-grain` — same texture as the site (`bg-[url("/images/noise.png")]`), behind the media
   - `<video>` or `<img>` — subject layer
   - `.hero-grain-overlay` (optional) — same texture on top, low opacity, `mix-blend-mode: soft-light`, below typography and PNG UI

2. **Make black “disappear” into the grain:** on the media element, `mix-blend-mode: screen` (try `lighten` if the subject looks washed out). Works when the asset is **dark background + brighter subject** on a **dark** page.

3. **Avoid the vertical seam:** use **`object-cover`** (and anchor e.g. `object-bottom`) so the media is full-bleed; avoid `object-contain` on hero video unless gutters are also grain-filled and blend mode is applied.

4. **Tune with tokens** in `@theme` ([`src/index.css`](../index.css)): `--hero-video-opacity` (default `1`, polish only), `--hero-grain-overlay-opacity` (e.g. `0.35–0.5`).

5. **Z-index:** keep copy, links, and decorative PNGs **above** the top grain overlay (`z-10` on hero UI).

### Reference implementation

Hero pour video in [`src/components/Hero.jsx`](../components/Hero.jsx) (`.video-stage`, grain layers) and [`src/index.css`](../index.css) (`#hero .video`, `.hero-grain`, `.hero-grain-overlay`).

### Limits

- Not true alpha—encoded black is faked away with CSS blend. For perfect edges, use a WebM/ProRes export with **real transparency**; until then, `screen` + grain stack is the pragmatic ~90–95% seamless approach on dark noisy backgrounds.