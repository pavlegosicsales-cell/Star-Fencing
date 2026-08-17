# Site Teardown: Harmone

**URL:** https://harmone.framer.ai/
**Built by:** RedDevs (footer credit), template sold via Framer marketplace
**Platform:** Framer (generator meta `Framer d039229`, published Aug 12 2026)
**Date analyzed:** 2026-08-18
**Source:** raw HTML pasted by user. Framer inlines its full compiled CSS in a `<style data-framer-css-ssr-minified>` block, so the complete design system was extractable from the paste alone. No JS fetch was needed for the design tokens; behaviour is inferred from Framer's runtime attributes plus the inline appear-animation payload.

---

## Tech Stack (Confirmed from Source)

| Technology | Evidence | Purpose |
|---|---|---|
| Framer | `<meta name="generator" content="Framer d039229">`, `data-framer-*` attributes throughout | Whole site: build, hosting, component system |
| React 19 | `modulepreload` of `react.C-ElAfOR.mjs`, `data-framer-hydrate-v2` | Hydration of the SSR'd markup |
| Motion (Framer Motion) | `motion.DUlVs-3E.mjs` modulepreload, inline `animator` bundle with `spring`, `animateAppearEffects` | All entry and hover animation |
| Lenis | `.lenis`, `.lenis-smooth`, `.lenis-stopped` rules in the inline CSS | Smooth scrolling |
| Framer optimized appear | `<script type="framer/appear">` + `animator.startOptimizedAppearAnimation` | Runs hero/header entry animations before hydration, via WAAPI |
| Manrope + Inter | `@font-face` blocks pointing at `framerusercontent.com/third-party-assets/fontshare/...` (Manrope) and `/assets/*.woff2` (Inter) | Manrope is the whole visible type system; Inter is the bold/italic fallback face |
| Framer CMS | `framer/handover` JSON with collections for services, projects, blogs | Card content is CMS-driven, not hardcoded |

---

## Design System

### Colors

All defined as CSS custom properties on `body`. Token IDs kept so you can trace them in the source.

| Name / Usage | Value | Token |
|---|---|---|
| Page background (warm cream) | `#f4f3ea` | `--token-3bb15940` |
| Secondary cream (cards, process cards) | `#eae8d8` | `--token-31ea78ab` |
| Dark section background (near-black) | `#1a1a17` | `--token-237b74c7` |
| Dark card (olive-black) | `#343429` | `--token-9958da3b` |
| **Lime accent** (focus rings, link hover) | `#b6e400` | `--token-5e7d8d37` |
| Secondary button on dark | `#48483d` | `--token-523636d6` |
| Border on dark sections | `#45453a` | `--token-9e0c5b11` |
| Muted body text on light | `#575757` | `--token-6f154685` |
| Muted body text on dark | `#c5c5c5` | `--token-eabdb7b5` |
| Dashed border, light sections | `#c8c8c8` | `--token-3fc167e1` |
| Dashed border, cards | `#a3a3a3` | `--token-f190c336` |
| Dashed divider, footer columns | `#7e7e7e` | `--token-f3dc8ecc` |
| Logo-cell border | `#dedede` | `--token-8ee9cb0d` |
| Footer input background | `#595959` | `--token-d8fa2ec7` |
| Header backdrop tint | `rgba(0,0,0,0.1)` | `--token-a5bebb85` |
| Glass button fill | `rgba(234,232,216,0.2)` | `--token-e05b67c2` |
| Icon wrapper fill on dark | `rgba(255,255,255,0.2)` | `--token-68215b12` |

The palette is essentially **three neutrals plus one accent**: cream, near-black, olive-black, and lime. There is no second hue anywhere.

### Typography

Manrope for everything visible. Inter only appears as the `-bold` / `-italic` companion face inside rich text.

| Role | Preset | Weight | Line-height | Desktop / Tablet / Mobile | Transform |
|---|---|---|---|---|---|
| Display H1 | `10suiqf` | 700 | 90% | **279px** / 130px / 62px | uppercase |
| Section H2 | `1s9wtym` | 400 (bold 700) | 110% | 72px / 60px / 42px | none |
| Large H4 | `zr91ga` | 400 | 120% | 44px / 36px / 28px | none |
| Card title H5 | `244gus` | 400 | 125% | 32px / 28px / 24px | none |
| Small title H6 | `i1dgzz` | 400 | 130% | 24px / 22px / 22px | none |
| Body / button label | `e29bbp` | 500 | 150% | 16px | none |
| Body muted | `1qdym17` | 400 | 150% | 16px, colour `#575757` | none |
| Small / caption | `93jotg` | 400 | 150% | 14px | none |
| Eyebrow chip label | `1hbbm2v` | 400 | 150% | 14px | **uppercase** |

Letter-spacing is `0em` on every single preset. The drama comes from size and weight, never tracking.

Note the H1 jump: 279px to 62px is a 4.5x reduction. That is a deliberate breakpoint swap, not a fluid clamp.

### Spacing System

Fixed values at three breakpoints, no fluid sizing.

- **Section padding:** `130px 30px` desktop, `100px 30px` tablet, `80px 20px` mobile
- **Container:** `max-width: 1400px`, flex-centred
- **Content stack gaps:** 60px desktop, 50px tablet, 40px mobile
- **Card padding:** 30px desktop, 20px mobile
- **Grid gutters:** 20px throughout

### Radii

| Element | Desktop | Tablet | Mobile |
|---|---|---|---|
| Cards, image wrappers | 20px | 15px | 10px |
| Inner image inside card | 15px | 10px | 8px |
| Buttons | 35px (pill) | 35px | 35px |
| Eyebrow chip | 40px (pill) | 40px | 40px |
| Text inputs | 45px (pill) | 45px | 45px |
| Avatars, icon circles | 100px | 100px | 100px |

### Responsive Approach

Three hard breakpoints with class-based hiding rather than pure CSS reflow. Framer ships **all three variants in the DOM** and hides the wrong ones:

```css
@media(min-width: 1460px){ .hidden-72rtr7{display:none!important} }
@media(min-width: 810px) and (max-width: 1459.98px){ .hidden-bbuxzv{display:none!important} }
@media(max-width: 809.98px){ .hidden-3i8p8c{display:none!important} }
```

So breakpoints are **1460px** and **810px**. This triples the HTML weight and is the one thing not worth copying.

---

## Effects Breakdown

| Effect | Implementation | Complexity | Cloneable? |
|---|---|---|---|
| Header slide-in on load | Optimized appear: `translateY(-400px) → 0`, spring `{stiffness:200, damping:40}` | Low | Yes |
| Frosted header | `backdrop-filter: blur(20px)` over `rgba(0,0,0,0.1)`, `position:fixed` | Low | Yes |
| Per-character hero reveal | Each letter in its own span, `opacity:.001; filter:blur(10px); translateY(10px)` staggered to 0 | Medium | Yes |
| Per-word heading reveal | Same as above but split on words instead of characters | Low | Yes |
| Hero video background | `<video loop muted playsinline preload=none>` + separate overlay div at `rgba(0,0,0,0.1)` | Low | Yes |
| Button label swap | Two copies of the label stacked; default one at `top:-50px`, hover swaps their positions | Low | Yes |
| Nav underline grow | 1px line at `left:-5px; width:1px; opacity:0` → `left:0; width:100%` on hover | Low | Yes |
| Card image zoom | Image starts `perspective(1200px) scale(1.25)`, settles to `scale(1)` on scroll-in | Low | Yes |
| Slideshow 3D entry | Cards enter from `translateX(-190px) scale(0.6) rotateY(-80deg)`, `perspective:1200px` on the track | Medium | Yes |
| Logo ticker | Infinite horizontal marquee, `translateX` loop over duplicated `<li>` set | Low | Yes |
| Scale-in reveal | `opacity:.6; scale(.4)` → `opacity:1; scale(1)` | Low | Yes |
| Parallax leaf decorations | Absolutely positioned PNGs, rotated `-146deg`, drift on scroll | Low | Yes |
| Smooth scroll | Lenis, default config | Low | Yes |

---

## Implementation Details

### 1. The per-character heading reveal

This is the signature effect and it is far simpler than it looks. Framer splits the H1 into one `<span>` per character and applies an identical initial state to each, then staggers them:

```html
<h1>
  <span style="white-space:nowrap">
    <span style="display:inline-block; opacity:0.001; filter:blur(10px);
                 transform:translateX(0px) translateY(10px) scale(1)">H</span>
    <span style="...same...">a</span>
    <span style="...same...">r</span>
    ...
  </span>
</h1>
```

The reveal is: `opacity .001 → 1`, `filter: blur(10px) → blur(0)`, `translateY(10px) → 0`, staggered ~20-30ms per character. The `blur` is what makes it read as premium rather than a generic fade-up. `white-space:nowrap` on the wrapper stops mid-word breaks.

For H2s and H4s the split is on **words**, not characters, which keeps long headings from feeling twitchy.

### 2. The button label swap

Every button contains its label twice. The wrapper is `overflow:hidden`, the first copy is parked above the visible area:

```css
.btn__label--a { position:absolute; top:-50px; left:0; z-index:1; }
.btn__label--b { position:relative; }

.btn:hover .btn__label--a { position:relative; top:unset; left:unset; }
.btn:hover .btn__label--b { position:absolute; bottom:-50px; left:0; z-index:1; }
```

On hover the two swap roles, so one label rises in from the top while the other drops out the bottom. No keyframes, no JS. The same pattern drives the icon buttons (`left:-50px` / `right:-50px` for a horizontal version).

### 3. The header entry, confirmed from source

Straight out of the inline `framer/appear` payload:

```json
{"1ypq8iu":{"default":{
  "initial":{"opacity":0.001,"x":0,"y":-400},
  "animate":{"opacity":1,"x":0,"y":0,
    "transition":{"type":"spring","stiffness":200,"damping":40,"mass":1,"delay":0}},
  "transformTemplate":"translateX(-50%) __Appear_Animation_Transform__"
}}}
```

Note `opacity: 0.001` rather than `0` throughout. Framer does this so the compositor keeps the layer alive and does not re-rasterise on the first frame.

### 4. Framer's optimized-appear trick

Worth understanding even if you do not copy it. Framer starts a 10-second dummy WAAPI animation on each appear element **before React hydrates**, records the start time, then swaps in the real animation once the JS lands:

```js
K = W(e, r, [t[0], t[0]], { duration: 1e4, ease: "linear" });
b.set(n, { animation: K, startTime: null });
```

This means entry animations play correctly even if hydration is slow. Clever, and unnecessary for a static site.

### 5. Card image zoom

The image sits inside an `overflow:hidden` wrapper with a radius, and enters pre-scaled:

```css
.card__img { transform: perspective(1200px) scale(1.25); }
/* on scroll-in → */ .card__img.is-in { transform: perspective(1200px) scale(1); }
```

The `perspective()` is cosmetic here since there is no rotation, but it forces GPU compositing.

---

## Assets Needed to Recreate

1. **Hero video** — looping, muted, ~10s, garden/landscape drone or slow pan. Framer serves `.mp4` at `framerusercontent.com/assets/`. A static image with a Ken Burns pan is an acceptable substitute.
2. **Leaf/foliage PNGs with transparency** — 2 or 3, used rotated `-146deg` as corner decorations. Cut-outs from stock, or generate.
3. **Line icons, 24px and 30px, single-colour SVG** — roughly 10, one per service and process step.
4. **Client logo strip** — 5 unique SVG wordmarks, duplicated to 8 cells for the ticker loop.
5. **Round avatars, 512px** — 5 for the "trusted by" stack, 2 for testimonials.
6. **Card imagery** — projects at 1454x1160, blog at 866x560, portrait feature shots at ~1340x1600.
7. **Giant footer wordmark** — one wide SVG of the brand name, `1351x210`, sitting at the very bottom edge.

---

## Build Plan

### Recommended Stack

Framer itself is not worth reproducing. For a static clone:

- **Plain HTML + CSS** — the entire design system is tokens, flexbox and three breakpoints. A framework buys nothing here.
- **CSS custom properties** — map the token table above one-to-one.
- **Motion One or vanilla IntersectionObserver** — the reveals are all "add a class when it enters the viewport". No need for GSAP.
- **Lenis** (optional, ~3kb) — only if you want the smooth scroll.

```bash
npm install lenis        # optional
npm install motion       # optional, IntersectionObserver is enough
```

### Section-by-Section Build Order

**1. Header** — fixed, `backdrop-filter: blur(20px)`, `rgba(0,0,0,0.1)`. Logo left, links centre-right at 25px gap, phone + pill CTA far right. Slides down from `-400px` on load. Mobile collapses to logo + a two-line burger that morphs to an X.

**2. Hero** — `110vh`, video background, dark overlay, huge uppercase H1 revealed per character, subtitle at H5, then an inline email capture pill plus a solid pill button.

**3. Logo ticker** — full-bleed row of bordered cells (`1px solid #dedede`, `aspect-ratio: 2.66`), scrolling infinitely.

**4. About** — eyebrow chip, centred H4 revealed per word, avatar stack with a "trusted by" line, then a two-up: tall image left, testimonial card right on `#eae8d8`.

**5. Services** — dark section `#1a1a17`. Eyebrow chip, H2, pill button top-right. Horizontal slideshow of `#343429` cards, each with a 45-60px icon, H5 title and muted description.

**6. Process** — cream section. Video left, portrait image right, then three dashed-border cards on `#eae8d8`, each with a 30px icon, H6 title, muted copy.

**7. Values** — 2x2 grid of white cards with concentric-circle icon compositions built from bordered divs.

**8. Projects** — dark section, wide slideshow cards: large image left, title + description + "View details" pill right.

**9. Testimonials** — cream. Three-up: tall image, light card, dark card. Quote at 16px muted, name at 16px, role at 14px.

**10. Benefits** — dark. Two-up: list of icon + title + description separated by dashed 1px rules, tall image right.

**11. Blog** — cream. One wide card plus two stacked cards. Author, bullet, date, then title. Arrow icon bottom-right with the diagonal swap hover.

**12. CTA** — full-bleed image background with a linear-gradient overlay, centred chip, H2, pill button.

**13. Footer** — `#1a1a17`. Logo and newsletter left, three link columns separated by vertical dashed 1px borders, social circles and copyright bottom, giant brand wordmark spanning the full width at the very bottom.

---

## Notes

- **The three-variant DOM is the main thing not to copy.** Framer ships desktop, tablet and phone markup simultaneously and hides two thirds with `!important`. Use real responsive CSS instead.
- **The 279px H1 needs a short word.** "Harmone" is seven characters. A longer brand name at that size will not fit and the breakpoint jump to 62px on mobile will look broken. Cap around 180px for anything longer.
- **`opacity: 0.001` is deliberate**, not a typo, and worth keeping if you hand-roll the reveals.
- **Licensing:** Manrope is free via Fontshare, Inter is OFL. The template layout itself is a paid Framer template, so reproduce the system, not the page.
- **Performance:** the appear-animation preamble is inlined as a ~15kb script in `<body>`. Unnecessary for a static build.
