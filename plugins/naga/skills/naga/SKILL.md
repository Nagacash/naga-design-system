---
name: naga
description: "Naga, a design system and UI library, is available on this computer through the naga command; use it when building or changing UI, choosing components, layout, styling or theming, working with a design system, or in any project that depends on @nagadesign packages or mentions Naga."
---

<!-- NAGA:START -->
<!-- naga-managed sha256:937ad7a17b55a2113d77a54194242b2328b05ebfc1385477f77e04076699c288 -->
Naga, a design system and UI library, is available on this computer.
Inside a project that has its own Naga text (an `naga-project` skill, or an Naga block in AGENTS.md or CLAUDE.md), follow that text: it knows the project's version and setup.
Use it when you build or change UI, pick components, or style or theme an app.
Its docs, components, templates, and themes are all reachable through `naga`. To make a page, run `naga build "<what the page is for>"` first, as the WORKFLOW below says. Start with `naga search '<what you need>'` for anything else.
Then read `naga component <Name>` or `naga docs <topic>`, not the package's files.
In a project, the project's version of Naga answers automatically.
To build UI, work in a project folder (create one if there is none). In a new project, add `@nagadesign/core` and `@nagadesign/cli`; in an existing app that doesn't use Naga, keep its current UI stack unless the user asks for Naga, and then add both. To a project that already has `@nagadesign/core`, add `@nagadesign/cli` at the same version, pinned exactly when Core is (no `^` or `~`). In a project that has or adds Naga, run `naga init` and follow the agent docs it writes; the WORKFLOW below is for that project.
WORKFLOW — start every page from a template, never from scratch:
1. `naga build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `naga template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `naga component <Name>` to read props before using one; `naga template <Block>` prints a block example to read for a part it lacks. Naga names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Before you deliver an Naga page, re-read each file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token. Then build the project and deliver that build, not a description of it.
If `naga` is not found, run `npm i -g @nagadesign/cli` first.
<!-- NAGA:END -->
