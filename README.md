# Portfolio and technical writing

An Astro site for technical articles and machine writeups.

## Documentation

- [Product context](PRODUCT.md): purpose, implemented capabilities, and current content state.
- [Design system](DESIGN.md): current palette, typography, responsive layouts, and component patterns.
- [Component reference](docs/components.md): APIs, route composition, browser behavior, and active versus installed components.
- [Implementation reference](docs/implementation-contract.md): content pipeline, configuration, URL behavior, and verification entry points.
- [Code block authoring](docs/code-blocks.md): fenced code metadata and current rendering behavior.

The design guide and [Impeccable preview data](.impeccable/design.json) describe the implementation as of 2026-10-26. Source styles and component behavior are the evidence for future refreshes.

## Run locally

Requires Node 22.12 or newer and pnpm.

```sh
pnpm install
pnpm exec astro dev --background
```

Use `pnpm exec astro dev status`, `pnpm exec astro dev logs`, and `pnpm exec astro dev stop` to manage the background server. `pnpm check`, `pnpm test`, and `pnpm build` verify the site. `pnpm run verify:browser` checks desktop and mobile routes while the dev server is running; it needs an installed Chrome browser.

## Publish an article

Add an `.md` or `.mdx` file under `src/content/blog/` or `src/content/writeups/`. Its path becomes the article URL. A file at `src/content/blog/example.mdx` becomes `/blog/example/`. Place any local images beside the article and reference them by relative path. The collection schema validates metadata at build time.

Blog example:

```mdx
---
title: "A specific article title"
description: "A concise summary for cards and metadata."
pubDate: 2026-09-26
tags: [Astro, Accessibility]
featured: true
cover: ./cover.png
coverAlt: "Description of the cover image"
---

## First section

Article content goes here.
```

Writeup example:

```mdx
---
title: "A specific machine writeup"
description: "A concise summary of the investigation."
pubDate: 2026-09-26
machine: "Machine name"
platform: "Platform name"
difficulty: "Easy"
tags: [Linux, Web]
---

## Approach

Writeup content goes here.
```

`title`, `description`, and `pubDate` are required for both collections; writeups also require `machine`. `tags`, `featured`, `draft`, `updatedDate`, `cover`, and `coverAlt` are optional, but `coverAlt` becomes required when `cover` is set. Use `draft: true` to exclude an article from generated routes, all listings, featured work, and RSS. Published articles appear automatically in their archive and at their own URL; `featured: true` prioritizes an item on the homepage. When none are featured, the homepage shows the newest published items.

MDX supports headings, tables, fenced code blocks, images, and the local `Callout` component:

```mdx
import Callout from '../../components/article/Callout.astro';

<Callout variant="note">Explain a useful detail here.</Callout>
```

The archive search indexes titles, descriptions, tags, and writeup machine names. It does not search article body text. Filters work from the published card data without editing a page component.

