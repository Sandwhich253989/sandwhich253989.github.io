---
name: Sandwhich253989
description: A dark technical publishing system with focused reading and expressive discovery.
colors:
  canvas: "#000000"
  surface: "#1a1b1f"
  surface-strong: "#29292f"
  border: "#34343b"
  text: "#f5f5f7"
  muted: "#bfc1cc"
  prose: "#d7d8e0"
  purple: "#8b5cf6"
  teal: "#2dd4bf"
  action: "#ffffff"
  action-text: "#16161a"
  link: "#b8a4ff"
  card-accent: "#b6a1ff"
  gradient-purple: "#9c71ff"
  gradient-blue: "#5367e9"
  gradient-teal: "#27aaa9"
typography:
  display:
    fontFamily: "Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif"
    fontSize: "clamp(3rem, 4vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  archive-display:
    fontFamily: "Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif"
    fontSize: "clamp(3.1rem, 7vw, 5.8rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  article-title:
    fontFamily: "Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif"
    fontSize: "clamp(2.35rem, 5vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.045em"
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
    fontSize: "clamp(1.12rem, 1.2vw, 1.35rem)"
    fontWeight: 750
    lineHeight: 1.35
    letterSpacing: "-0.025em"
  metadata:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.015em"
  code:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "0.875rem"
    lineHeight: 1.65
rounded:
  base: "0.625rem"
  card: "12px"
  input: "0.7rem"
  callout: "0.65rem"
  badge: "3px"
  pill: "999px"
spacing:
  container-desktop: "48px"
  container-mobile: "32px"
  card-body: "20px"
  card-grid: "1.4rem"
  format-card: "26px"
  post-nav-card: "22px"
  article-rail: "14rem"
  article-gutter: "1.75rem"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-text}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  content-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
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

# Design System: Sandwhich253989

## Overview

**Creative North Star: "Work in focus."**

The site puts technical writing and machine investigations on a black canvas. Large, tightly tracked sans-serif headings establish the hierarchy; monospaced dates, labels, and code provide a technical rhythm. Dark panels and fine borders organize discovery, while article pages leave the prose in an open reading track.

The current implementation includes deliberate movement: a homepage star field, a slowly shifting hero gradient, card lift and pointer spotlights, archive filtering transitions, article image enlargement, and a lost-route robot. These treatments belong to their implemented components. Reading surfaces retain a still background, with violet, blue, and teal heading accents and vivid syntax highlighting.

This is an as-built reference refreshed on 2026-10-26, not a redesign proposal or an accessibility certification. Tokens above describe current source values. The [component reference](docs/components.md) records APIs, consumers, runtime behavior, and installed components that are not used by routes. The [preview sidecar](.impeccable/design.json) adds motion, breakpoints, and isolated visual samples; its generated tonal ramps are preview aids, not additional shipped tokens.

**Key Characteristics:**

- Black canvas, charcoal surfaces, and fine neutral borders.
- Heavy discovery headings paired with lighter article titles.
- Violet, blue, and teal emphasis with clear teal focus outlines.
- Expressive discovery feedback and a dedicated technical reading layout.

## Colors

Violet leads emphasis, teal signals focus and interaction, and neutral layers carry prose and controls. The frontmatter is the value reference; the names below describe their uses.

### Primary

- **Violet Emphasis** (`purple`): navigation underlines, list markers, contents indicators, and the archive heading gradient.
- **White Action** (`action`, `action-text`): principal pill actions, including the homepage and 404 recovery action.
- **Lavender Links** (`link`, `card-accent`): prose links, card category badges, and card footer actions.

### Secondary

- **Teal Focus** (`teal`): keyboard outlines, article category labels, link interaction, and reading progress.
- **Display Gradient** (`gradient-purple`, `gradient-blue`, `gradient-teal`): the homepage's three-stop gradient and aurora scrollbars. Archive headings instead use the direct violet-to-teal pair.
- **Article Heading Accents:** when enabled, h1 uses a gradient, h2 uses `color-mix(in srgb, var(--color-purple) 75%, white)`, h3 uses `color-mix(in srgb, #5367e9 65%, white)`, and h4 uses teal. These are scoped derivations in [post-accent.css](src/styles/post-accent.css).

### Neutral

- **Black Canvas** (`canvas`): the rendered page background across routes.
- **Card Charcoal** (`surface`): content cards, archive inputs, mobile contents disclosure, and code backgrounds.
- **Raised Charcoal** (`surface-strong`): interactive and nested surfaces; also inline code.
- **Fine Divider** (`border`): panels, control borders, and separators.
- **Reading White** (`text`): primary UI text; **Soft Slate** (`muted`): metadata and supporting copy; **Prose Grey** (`prose`): long-form article text.

**The Scoped Accent Rule.** Keep heading color derivations inside the article accent selector. Code syntax colors come from the selected Expressive Code theme, not from recoloring the entire prose surface.

Current defaults are `headings: true`, `codeTokens: 'vivid'`, and the enabled `aurora` scrollbar in [site.ts](src/config/site.ts). The vivid theme is [code-theme-vivid.json](src/styles/code-theme-vivid.json); the base theme remains in [astro.config.mjs](astro.config.mjs).

## Typography

**Display and body:** Plus Jakarta Sans Variable, with Plus Jakarta Sans and sans-serif fallbacks. **Metadata and code:** IBM Plex Mono, with monospace fallback. Both are imported locally in [global.css](src/styles/global.css). Geist is installed as a dependency but is not imported by the current styles.

- **Homepage display:** the `display` role above; at 650px and below it switches to `clamp(2.5rem, 10vw, 3rem)`. The whole heading and author introduction stay horizontally centered, with balanced responsive space above and below the intro block. See the [homepage brief](.impeccable/surface-briefs/homepage.md).
- **Archive display:** the `archive-display` role; the final word receives a violet-to-teal gradient.
- **Article title:** the `article-title` role. It currently computes to regular weight; do not infer the homepage's heavy weight from its h1 semantics.
- **Prose:** `article-body`, reduced to 1rem / 1.75 at 580px and below. Most direct prose children have a 50rem maximum and start at the reading track's left edge. This is not a 65ch centered text column.
- **Article headings:** h1 / h2 / h3 / h4 sizes are 2rem / 1.75rem / 1.35rem / 1.1rem, with 1.25 leading. Mobile h2 reduces to 1.5rem.
- **Cards:** `card-title`; summaries use .9rem / 1.58 and clamp to three lines. Card metadata uses the `metadata` role. Category badges use 600 12px / 1.4 mono, uppercase, with .05em tracking.
- **Code:** the `code` role, rendered by Expressive Code. Inline code uses .88em / 1.5 mono.

## Layout

| Surface | Current geometry | Responsive behavior |
| --- | --- | --- |
| Shared shell | `min(100% - 48px, 1160px)` | At 640px and below, total horizontal allowance becomes 32px. |
| Header | 70px high; normal document flow | 64px high at 760px and below; desktop links and GitHub pill give way to the mobile sheet. The header is not sticky. |
| Homepage | Three selected-work columns (22px gaps); two format cards (20px gaps) | Selected work becomes two columns at 800px; both grids become one column at 650px. |
| Archives | `min(100% - 2.5rem, 1170px)`; three columns (1.4rem gaps) | At 960px, two columns and search above tags; at 620px, one column, 1rem gaps, and 2rem total outer allowance. |
| Article shell | `min(100% - 6rem, 96rem)` | At 580px and below, width is `100% - 2.2rem`. |
| Desktop article | Equal 14rem rails and 1.75rem gutters around the reading track | At 1319px and below, a single track capped at 60rem replaces the rails. |
| Adjacent posts | Two equal columns; 16px gap | One column at 639px and below. |

The article header, cover, return link, and adjacent-post navigation align with the central track. Prose begins at that track's left edge; code and tables may use its available width, subject to the direct-child selector described in the component reference. The desktop contents rail is sticky and can scroll internally. A native disclosure appears above the prose below the rail breakpoint.

Tables wrap text and long values. On phones, tables with at least four columns receive a 36rem minimum width; JavaScript adds a local focusable scroll region and visible hint only when they overflow. The [404 brief](.impeccable/surface-briefs/not-found.md) records its separate height-sensitive layout.

## Elevation & Depth

Cards rest on tonal surfaces with one-pixel borders and no box shadow. On fine-pointer hover or keyboard focus they lift 2px and strengthen the border; pressed cards scale to .99. Content cards also expose a masked violet-to-teal radial border spotlight and a subtle radial surface tint. The pointer position comes from [card-interactions.ts](src/scripts/card-interactions.ts); focus uses the centered fallback.

The Radix mobile sheet retains its utility shadow, translucent blurred overlay, and slide/fade states. The homepage canvas uses a particle glow. These are local exceptions to otherwise flat panels, so the system cannot accurately be described as universally shadow-free or motion-free.

**The Local Feedback Rule.** Preserve the scope of implemented effects: card feedback stays on cards, stars stay on the homepage, and the robot stays on the 404 surface.

Motion durations are 100 / 150 / 250 / 400 / 300ms for instant / fast / base / slow / page. The shared easing curves and shift values are recorded in the sidecar and defined in global CSS. Additional local timing includes the 16s hero gradient and 9s robot loop. Reduced-motion styles stop hero, card, TOC, and route-transition animation; archive and lightbox scripts also check the preference. The current gravity-star canvas has no reduced-motion or visibility guard, and the sheet has its own utility durations: do not claim a universal motion guarantee.

## Shapes

Content, format, and adjacent-post cards share soft 12px corners. Search fields use the `input` radius; callouts and the mobile contents disclosure use the `callout` radius. Expressive Code receives the `base` radius through its configuration. Category badges use the tighter `badge` radius; actions and filter chips are full pills. Article tag labels use a 99px radius.

Primary and secondary action classes have a 44px minimum height, with compact 36px header and back-link variants. The mobile menu trigger is a separate 36px square React button. Global focus uses a 3px teal outline with a 3px offset; individual controls sometimes use 2px or a different offset. Do not infer a universal 44px target from the hero actions.

## Components

### Actions and shared navigation

The primary action is a white pill; the companion action is charcoal with a fine border. Their hover states change fill and border without moving their boxes. Desktop navigation uses a violet underline and `aria-current="page"`; mobile navigation uses a right-hand Radix sheet with a maximum width of 360px or 88vw. Header and footer share the site identity and archive links. See [shell and navigation APIs](docs/components.md#shell-and-navigation).

### Content and format cards

`ContentCard` is one whole-card link with a 15:8 image, overlaid category badge, mono date and reading time, title, clamped summary, and divided action footer. Its body has 20px padding; the card itself does not. A dark illustrated placeholder occupies the same image geometry when no cover is available. Cover wrappers participate in Astro view transitions when `morph` is enabled; the homepage and archives avoid duplicate transition names per destination. Format cards are inline homepage markup, not a separate component. See [discovery APIs](docs/components.md#discovery).

### Archive controls

Search uses a charcoal field with an inset icon, visible placeholder, and visually hidden label. Tag filters are pills, with a light selected fill and `aria-pressed`. Search and one selected tag persist in `q` and `tag` query parameters. Results announce updates; clear and no-result states provide recovery. The cards remain rendered when JavaScript is unavailable; enhanced controls begin hidden. Filtering may animate repositioning and fades for up to 50 original cards, with a 120ms typing delay for grid updates.

### Reading tools

The article layout composes the back link, fixed reading-progress strip, nested h2/h3 contents links, adjacent-post cards, and native image dialog. The TOC's active marker moves along its desktop rail. Eligible prose images receive a keyboard-accessible enlargement action; linked images, small images, and explicit opt-outs are excluded. The cover is outside the enhanced prose area. See [article APIs](docs/components.md#article-components).

### Technical content

Expressive Code owns code frames, automatic language titles, terminal dots, copy feedback, optional line numbers, text markers, and collapsible sections. Wrapping is enabled in configuration; there is no current Wrap / No wrap button. Native tables and blockquotes are styled by the article layout. `Callout` supplies note, tip, and warning variants with a colored edge and tinted background, but current content does not import it. See [code authoring](docs/code-blocks.md).

### Lost-route illustration

The 404 page uses the `lost-route-robot` browser custom element, a jointed inline SVG, and normal recovery links. Its loop searches, shrugs, then points toward home with a resting interval. A full-scene button pauses/resumes, and reduced-motion or no-JavaScript rendering keeps the final pose. The loop also pauses offscreen and when the document is hidden. See [404 surface details](.impeccable/surface-briefs/not-found.md).

### Installed React primitives

Route usage currently reaches `MobileNav`, `Button`, `Sheet`, and `GravityStarsBackground`. Other shadcn and Animate UI files are present but have no route consumers. They are documented separately in the [installed component inventory](docs/components.md#installed-react-components), so their variants are not mistaken for the site's active visual patterns. The website does not ship a public custom-element component library; the robot is its one explicitly registered application element.

## Do's and Don'ts

### Do:

- Do derive visual values from the current styles and scoped overrides, using the frontmatter as the documentation value reference.
- Do preserve whole-card links, accurate archive search scope, real TOC anchors, and native recovery links.
- Do retain local reduced-motion handling and Astro navigation cleanup where implemented.
- Do keep stars, spotlights, heading accents, and the robot attached to their existing surfaces.

### Don't:

- Don't reinstate the old near-black canvas or lighter card surface from superseded documentation.
- Don't describe cards as motionless, prohibit their existing spotlights, or claim the entire site has no shadows.
- Don't document installed primitives as route features or advertise a nonexistent code-wrap toggle.
- Don't treat visual reference images as evidence of the author's identity, credentials, or claims.
