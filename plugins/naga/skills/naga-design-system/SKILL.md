---
name: naga-design-system
description: Use when building or changing UI for Naga or Castle apps, following their DESIGN.md tokens for color, Fraunces and Geist type, radii, spacing and components.
---

# Naga design system

Source of truth: `DESIGN.md` (YAML tokens plus rules) and `src/app/globals.css` (the runtime CSS variables and their `@theme inline` mapping to Tailwind and shadcn roles). If the two disagree, `globals.css` wins at runtime; update `DESIGN.md` to match.

Creative north star: "The Castle Games Room". A private chess room: quiet, readable controls, one elegant serif headline, and a lit board that keeps its own materials. The interface palette does not change the board.

## Before you write UI

1. Read `DESIGN.md` and the component you touch.
2. Use the existing shadcn components and tokens. Do not hardcode hex values, px sizes or font stacks.
3. Check both themes: dark is the default; light tokens are defined alongside.

## Colour roles (dark / light)

- **Ground, elevated, sunken:** espresso `#151916` / walnut `#1e2420` / cellar `#101410`; light: ivory ground `#f5f4ef`, paper `#fffefa`, vellum `#e9eae2`.
- **Foreground:** ivory `#f0f2e9`; muted parchment `#b2b9ae`; light ink `#1d271f`, umber `#53614f`.
- **Accent (`brass` alias):** sage `#bcccad`, text on it `#1d271f`; light accent `#496545`. Use sparingly: primary actions, focus, selected controls, one italic headline word.
- **Live / success / legal moves:** baize `#3f9b73` (light `#1f6b4d`). Always pair with a label or marker, never colour alone.
- **Danger:** ember `#df745e` (light `#a63d27`).
- **Seams:** `#343c34` (light `#d0d5ca`).
- **Board tokens** (`board-light`, `board-dark`, `board-select`, `board-legal`, `board-capture`, `board-check`) belong to the board only. Never reuse them for UI.

## Typography

- **Display / Headline / Headline SM:** Fraunces, weight 500, with `'opsz'` and `'SOFT' 40, 'WONK' 1` variations. Display 5.5rem (landing, clamp 3rem to 5.5rem), Headline 2.5rem, Headline SM 2rem for overlays and verdicts.
- **Title:** Geist 600, 1.25rem. **Body:** Geist 400, 0.9375rem marketing or 0.875rem app frame, line height 1.6, 46 to 60 characters per line.
- **Label:** Geist 500, 0.8125rem, uppercase, 0.12em tracking (eyebrows, table headers).
- **Data:** Geist Mono 500, 0.8125rem, tabular figures. **Micro:** Geist 500, 0.75rem. Nothing is smaller than micro.

Rules:
- **Scoresheet Rule:** moves, ratings, clocks and coordinates use Geist Mono with tabular figures.
- **One Italic Rule:** a display headline has at most one italic word, in the accent colour.

## Shape and spacing

- Radii: chip 999px, control 0.625rem, panel 0.75rem, card 1rem.
- Spacing scale: xs 4px, sm 8px, md 16px, lg 24px, xl 40px, section 96px (64px on mobile).
- Marketing: 12-column grid, max width 1280px, 24px gutters. The landing hero uses a centred 1600px composition.
- App frame: no page scroll on desktop. 56px header, then the board column and a 380px sidebar (400px from 1440px). The board is square, fitted to the remaining height. Below 1024px: single column with a sticky action bar and a bottom sheet.

## Components (from DESIGN.md)

- Primary button: brass background, brass-ink text, 32px high, 10px horizontal padding, control radius.
- Outline button: walnut background, ivory text. Ghost: ivory text, no background, 8px padding. Danger: walnut background, ember text.
- Text input: ivory text, 32px high, control radius.
- Card: walnut background, card radius, 24px padding.
- Chip: walnut background, parchment label type, pill radius.
- Chat bubbles: AI in walnut with ivory text; the user's message in seam with brass text.

## Avoid

Condensed sports lettering, oversized uppercase slogans, ornamental badges, generic feature grids, stacked podium cards (use one ordered ranking list), and reviving the old brown-and-gold parchment palette.

## Before you deliver

- Re-read each file. Replace raw `<div>`/`<span>` where a shadcn component fits, and hardcoded hex, px or font values with tokens.
- Check light and dark, and check contrast on ground, elevated and sunken surfaces.
- Run the project's build and tests, and deliver that build.
