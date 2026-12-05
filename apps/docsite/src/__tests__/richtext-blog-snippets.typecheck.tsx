// Copyright (c) Meta Platforms, Inc. and affiliates.

// The code samples in the "Introducing Naga RichText" blog post
// (src/content/blog/posts/introducing-naga-richtext.md), kept here so
// `pnpm typecheck` fails if the published API they show changes.

import {RichTextEditor, RichTextEditorToolbar} from '@nagadesign/richtext';
import {
  editorStateJSONToMarkdown,
  markdownToEditorStateJSON,
} from '@nagadesign/richtext/markdown';

declare function save(value: string): void;
declare const markdown: string;

export function ReleaseNotesField() {
  return (
    <RichTextEditor
      label="Release notes"
      description="Capture formatted context for your team."
      toolbar={<RichTextEditorToolbar />}
      onChange={editorState => save(JSON.stringify(editorState.toJSON()))}
    />
  );
}

export function roundTrip(): boolean {
  const editorState = markdownToEditorStateJSON(markdown); // pass to defaultValue
  return editorStateJSONToMarkdown(editorState) === markdown;
}
