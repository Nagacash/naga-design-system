// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {SyntaxTheme} from '@nagadesign/core/theme';
import {githubDark} from '@nagadesign/core/theme/syntax';
import {CodeBlock} from '@nagadesign/core/CodeBlock';

const commands = `$ naga init --features agents
[ok] AI agent docs: AGENTS.md created (Naga 0.7.17)
$ pnpm naga component CodeBlock --dense`;

export default function CodeBlockTerminal() {
  return (
    <SyntaxTheme theme={githubDark}>
      <CodeBlock
        code={commands}
        language="bash"
        hasCopyButton
        style={{width: '100%', maxWidth: 480}}
      />
    </SyntaxTheme>
  );
}
