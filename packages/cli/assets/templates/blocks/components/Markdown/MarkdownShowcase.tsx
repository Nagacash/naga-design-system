// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Markdown} from '@nagadesign/core/Markdown';
import {Center} from '@nagadesign/core/Center';

const content = [
  '# Markdown Demo',
  '',
  'Renders **markdown** with *design-system-consistent* styling.',
  '',
  '## Features',
  '',
  '- Headings mapped to the Naga type scale',
  '- **Bold**, *italic*, and ~~strikethrough~~ text',
  '- [Links](https://example.com) with external detection',
  '',
  '> Block quote indented text',
].join('\n');

export default function MarkdownShowcase() {
  return (
    <Center width={400} maxWidth="100%">
      <Markdown>{content}</Markdown>
    </Center>
  );
}
