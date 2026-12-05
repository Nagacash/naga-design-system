# @nagadesign/richtext

Naga rich text — a Lexical-based rich text editor and read-only viewer, styled
with Naga design tokens.

```tsx
import {RichTextEditor, RichTextView} from '@nagadesign/richtext';

<RichTextEditor label="Notes" onChange={setState} />;
<RichTextView value={serializedState} />;
```

The editor is deliberately minimal and extensible: pass `nodes` and `plugins` to
layer richer behaviour (toolbars, mentions, hover cards) on top without forking.
`RichTextEditorToolbar` is a composable formatting toolbar for the editor's
`toolbar` slot, and `markdownToEditorStateJSON` / `editorStateJSONToMarkdown`
convert Markdown to and from serialized editor state headlessly (no mounted
editor required). The server-safe serializers are also available from
`@nagadesign/richtext/markdown`.

`RichTextView` and core `Markdown` render the same document the same way, and
Markdown imported into the editor exports back byte for byte when nothing was
edited.

Server rendering outputs no document content: `RichTextView` and
`RichTextEditor` fill their blocks on the client. For content that must be in
the server HTML, render it with core `Markdown`, which renders the same
Markdown document on the server (affordances only RichText draws appear in
their Markdown form), or convert it with `@nagadesign/richtext/markdown`.

## Built on Lexical

RichText is built on [Lexical](https://lexical.dev) and does not hide it:
`nodes` and `transformers` take Lexical types, `plugins` takes Lexical React
plugins, and `onChange(editorState, editor)` and the editor ref's
`getEditorState()` report Lexical types, so you extend the editor with Lexical
directly. The value you store is serialized Lexical editor state;
`markdownToEditorStateJSON` and `editorStateJSONToMarkdown` convert it to and
from Markdown.

RichText supports one Lexical minor at a time, named by its `lexical` and
`@lexical/*` peer ranges. Those are **optional** peer dependencies, so your
package manager does not add them: install them at that minor alongside
richtext. See the RFC:
[meta/naga#3899](https://github.com/Nagacash/naga-design-system/issues/3899).

## Install

```bash
npm install @nagadesign/richtext @nagadesign/core
```

Then install every `lexical` and `@lexical/*` package listed in richtext's
`peerDependencies`, at the range shown there (`npm view @nagadesign/richtext
peerDependencies` prints them).

`@nagadesign/richtext` is released together with `@nagadesign/core` at the
same version; install matching versions. `lexical` and the `@lexical/*` packages
are optional peer dependencies, so a project that only uses the headless
Markdown serializers installs just those.

RichText ships prebuilt CSS and JS, like `@nagadesign/core`: import its
stylesheet beside Core's and your theme's, with no StyleX or Babel setup. Never
compile richtext's source.

```tsx
import '@nagadesign/core/reset.css';
import '@nagadesign/core/naga.css';
import '@nagadesign/theme-neutral/theme.css'; // or your theme's CSS
import '@nagadesign/richtext/richtext.css';
```

`richtext.css` emits into `@layer naga-base`, the layer `naga.css` opens,
so your theme's token overrides (`@layer naga-theme`) win over it, as long
as Core's `reset.css` (or a `@layer reset, naga-base, naga-theme;` line,
if your app has its own reset) loads first.

## Editing code blocks

In a code block, Tab and Shift+Tab indent and outdent every line the selection
touches, by the indent the block already uses: a tab when one of its lines
starts with a tab, otherwise the fewest leading spaces of any indented line,
kept between 2 and 8, otherwise 2 spaces. Press Escape, then Tab, to move focus
out of the editor.

Backspace at the very start of a code block turns it into a paragraph of its
lines, instead of merging the code into the block above.

Pasting rich content into a code block inserts its plain text, one line per
block: headings, lists, tables, and formatting never land inside the code.

## Examples

Interactive examples live in Storybook under **RichText/RichTextEditor**
(`apps/storybook/stories/RichTextEditor.stories.tsx`).
