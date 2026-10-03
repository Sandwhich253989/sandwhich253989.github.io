---
name: Portfolio
description: A restrained dark system for technical work and long-form reading.
colors:
  canvas: "#0a0a0a"
  surface: "#232327"
  surface-strong: "#29292f"
  border: "#34343b"
  text: "#f5f5f7"
  muted: "#bfc1cc"
  purple: "#8b5cf6"
  teal: "#2dd4bf"
  action: "#ffffff"
  action-text: "#16161a"
typography:
  display:
    fontFamily: "Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  article-body:
    fontFamily: "Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 400
    lineHeight: 1.8
  card-title:
    fontFamily: "Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif"
    fontWeight: 750
    lineHeight: 1.35
    letterSpacing: "-0.025em"
  metadata:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  card: "12px"
  input: "0.7rem"
  code: "0.65rem"
  badge: "3px"
  pill: "999px"
spacing:
  container-desktop: "48px"
  container-mobile: "32px"
  card-body: "20px"
  card-grid: "1.4rem"
  article-rail: "14rem"
  article-gutter: "1.75rem"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-text}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    height: "44px"
  content-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-body}"
  search-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.input}"
    padding: "0.65rem 0.9rem 0.65rem 2.7rem"
  tag-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    padding: "0.56rem 0.95rem"
  tag-chip-selected:
    backgroundColor: "{colors.text}"
    textColor: "{colors.action-text}"
    rounded: "{rounded.pill}"
    padding: "0.56rem 0.95rem"
---

# Design System: Portfolio

## Overview

**Creative North Star: "Work in focus."**

The site is restrained, precise, and calm. A uniform near-black canvas gives technical writing and documented work room to lead. Strong sans-serif headings establish the hierarchy; compact monospaced metadata gives dates, labels, and code a technical rhythm. Dark cards and fine borders organize discovery without making reading pages feel boxed in.

Violet-to-teal type is the strongest accent on the homepage and indexes. The homepage alone carries a sparse interactive star field behind its content. Article pages return to a still canvas and a centered reading track. The same card language connects blog posts and machine writeups.

**Key Characteristics:**

- Large, tightly tracked headings against generous negative space.
- Tonal dark surfaces, thin separators, and restrained accents.
- Quiet, precise, responsive controls with visible focus.
- A dedicated technical reading layout for long-form content.

## Colors

Violet gives emphasis, teal marks focus and selected technical details, and neutral layers carry almost all reading content.

### Primary

- **Violet Emphasis** (purple, #8b5cf6): active navigation underline, compact labels, article markers, and the opening hue of display gradients. Lighter local tints keep smaller links legible.
- **White Action** (action, #ffffff): the principal pill action when a page needs an unmistakable next step.

### Secondary

- **Teal Focus** (teal, #2dd4bf): keyboard focus outlines, article categories, interactive link states, and the closing hue of display gradients.

### Neutral

- **Near-black Canvas** (canvas, #0a0a0a): the shared background across routes and breakpoints.
- **Card Charcoal** (surface, #232327): cards, search fields, mobile sheet, and inset article controls.
- **Raised Charcoal** (surface-strong, #29292f): modest hover and nested surface differentiation.
- **Fine Divider** (border, #34343b): borders and separators between dark planes.
- **Reading White** (text, #f5f5f7): headings and primary text.
- **Soft Slate** (muted, #bfc1cc): supporting copy, metadata, and placeholders.
- **Action Ink** (action-text, #16161a): text on white actions and selected chips.

**The Accent Rule.** Concentrate saturated color in display gradients, links, small labels, active markers, and focus. Keep article prose predominantly neutral.

**The Readability Rule.** Use light text for primary prose and muted text for supporting information. Keep normal text and placeholders at least 4.5:1 against their surfaces, and large text at least 3:1.

## Typography

**Display and body:** Plus Jakarta Sans Variable, falling back to Plus Jakarta Sans and sans-serif. **Metadata and code:** IBM Plex Mono, falling back to monospace. The pairing feels contemporary and direct; mono is reserved for information that benefits from a measured technical cadence.

- **Display:** heavy (800), fluid on the homepage and indexes, tight tracking and near-solid leading. Use it for one dominant page heading.
- **Article title:** fluid from 2.35rem to 4.5rem, with 1.08 line height and -0.045em tracking; it is visually lighter than the homepage display.
- **Section and card titles:** bold, compact sans headings. Card titles use weight 750, 1.35 line height, and -0.025em tracking.
- **Body:** 16px with 1.6 line height for general interface copy. Article prose opens to 1.05rem with 1.8 line height and a centered measure.
- **Metadata:** IBM Plex Mono for dates, read times, category labels, and code. Card metadata is 11px; article labels and metadata scale slightly larger.

**The One Display Rule.** Let one heading dominate each page; supporting headings should make scanning easy without repeating hero scale.

## Layout

The shared site container caps at 1160px. It leaves 48px total horizontal space on desktop and 32px on small screens. Indexes use a similar 1170px cap. Homepage selected cards and archive cards reduce from three columns to two and then one; archive search moves above filters on narrow screens. Desktop navigation becomes a mobile sheet below 760px.

Article pages use an outer shell capped at 96rem. At 1320px and above, equal 14rem side rails and 1.75rem gutters center the reading track while a sticky table of contents occupies the right rail. Paragraphs and headings have a narrower 50rem maximum inside that track; code and tables can use the track's full width. Below 1320px, the article becomes one centered column and a native "On this page" disclosure replaces the rail. The mobile shell keeps approximately 1.1rem on each side.

The table of contents stays below the site header and scrolls inside its rail when long. Heading links remain real anchors; the active item gets a slim violet indicator and aria-current="location". Nested level-three headings stay nested on desktop and mobile. Code wraps by default, with a local No wrap control. Wide tables scroll inside a keyboard-accessible region when needed.

## Elevation & Depth

**The Tonal Depth Rule.** The system is flat: tonal surfaces and fine borders establish depth, with no card shadow vocabulary. Hover states strengthen the surface or border slightly. The homepage star field is a sparse atmospheric exception behind content; it does not become a general page background or a component effect. Decorative grids, glowing card edges, and large shadows are outside this system.

## Shapes

Content and format cards use gently rounded 12px corners. Search fields and article code containers have similarly soft corners; small overlaid category badges are tighter. Actions and filter chips are full pills. Main hero actions have a 44px minimum height, while the desktop header uses a compact 36px pill. Focus outlines are teal and offset from the control so they remain visible on dark surfaces.

## Components

- **Primary and secondary actions:** white and charcoal pills with modest color changes on hover. Both carry a clear teal focus outline. Reserve the white pill for the principal action.
- **Content card:** the whole card is a link. A 15:8 image area, overlaid category badge, mono date and reading time, title, clamped summary, and separated action footer form the shared pattern for blog posts and writeups. A subdued gradient placeholder stands in when no cover exists.
- **Archive controls:** pill tag filters show selection with a light fill; the search field uses an inline search icon, charcoal surface, and visible placeholder. A clear-filter link and count explain the current result set.
- **Site navigation:** compact desktop links show hover and current page with a violet underline. On mobile, a bordered menu button opens a charcoal sheet with clear current-page styling.
- **Article navigation:** a sticky desktop contents rail tracks the current heading; a native disclosure exposes the same links on smaller screens.
- **Article content:** violet links can turn teal on interaction. Quotes use a quiet inset surface and colored edge. Code blocks use a darker inset, language label, copy action, and keyboard-accessible Wrap / No wrap control. Tables keep semantic cells and allow local horizontal scrolling when necessary.

**The Quiet Response Rule.** Hover, active, and focus states should confirm interaction without moving the layout. Respect reduced-motion preference by suppressing decorative transitions.

## Do's and Don'ts

- Do preserve the dark canvas, legible text, and consistent card hierarchy across routes.
- Do use violet for emphasis and teal for focus; leave long-form prose mostly neutral.
- Do keep search, tags, cards, and article navigation keyboard accessible.
- Do use the homepage star field only as a sparse background behind content.
- Don't carry stars, particles, decorative grids, or animated backgrounds onto reading and archive pages.
- Don't add large shadows, glowing edges, marquees, or animated borders to fill space.
- Don't use visual reference screenshots as published portfolio content or infer author claims from them.

## Motion

- Duration tokens: `--duration-instant` 100ms, `--duration-fast` 150ms, `--duration-base` 250ms, `--duration-slow` 400ms, `--duration-page` 300ms.
- Easing tokens: `--ease-out-quint` for settling motion and `--ease-in-out-cubic` for balanced motion.
- Shift tokens: `--motion-shift-sm` 8px and `--motion-shift-md` 16px.
- Animate transforms and opacity only; keep layout and article text stable.
- Honor `prefers-reduced-motion`: duration tokens become 0ms, page transitions stop, and scroll behavior is instant. Scroll-linked reading progress remains functional.
- Never gate text on JavaScript or animation completion.
- Hydrate islands only when needed, preferring `client:visible` or `client:idle` where interaction allows.
- Reinitialize page scripts on `astro:page-load` and clean up listeners on `astro:before-swap`.

## Post styling & scrollbar

- Live surfaces are canvas `#000000` and code/card surface `#1a1b1f`; these override the older palette values above.
- `src/styles/post-accent.css` colors article h1–h4 only: purple/blue/teal gradient, then purple, blue, teal; typography stays unchanged.
- Heading tints derive from `--color-purple`, existing gradient blue `#5367e9`, and `--color-teal`, targeting at least 7:1 on the live canvas.
- `src/styles/code-theme-vivid.json` maps syntax roles to purple, teal, blue, amber, lavender, cyan, teal-blue and muted lavender; rose is reserved for escapes, regex and errors.
- The vivid theme changes token colors only; backgrounds, frames, dots, copy controls, selections and line markers retain the base theme styling.
- Revert in `src/config/site.ts`: `ui.postAccent.headings: false` and `ui.postAccent.codeTokens: 'base'`; restart/rebuild after changing the code theme.
- Disable scrollbars with `ui.scrollbar.enabled: false` in `src/config/site.ts`.
- Swap `ui.scrollbar.variant` between `'aurora'` and `'minimal'`; both use native browser scrolling.
- Add a variant in a new attribute-scoped CSS file, import it from `src/styles/scrollbars/index.css`, and extend the config variant type.
