# naga-design-system

An agent skill for building UI with the Naga and Castle design tokens.

It tells a coding agent where the design source of truth lives (`DESIGN.md` and `src/app/globals.css`) and how to apply the colour roles, type scale, spacing, radii and components defined there.

## Install

Copy `SKILL.md` into your agent's skills folder, for example:

```sh
mkdir -p ~/.claude/skills/naga-design-system && cp SKILL.md ~/.claude/skills/naga-design-system/
```

## Source

Derived from the `DESIGN.md` of the Naga-IQ (Castle) app. Update the skill when that spec changes.
