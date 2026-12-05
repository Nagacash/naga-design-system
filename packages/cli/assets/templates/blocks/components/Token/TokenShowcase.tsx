// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Token} from '@nagadesign/core/Token';
import {Icon} from '@nagadesign/core/Icon';
import {Stack} from '@nagadesign/core/Layout';
import {TagIcon} from '@nagadesign/template-icons';

export default function TokenShowcase() {
  return (
    <Stack direction="horizontal" gap={2} vAlign="center">
      <Token label="Default" />
      <Token label="Removable" color="blue" onRemove={() => {}} />
      <Token
        label="Design"
        color="purple"
        icon={<Icon icon={TagIcon} size="sm" color="inherit" />}
      />
    </Stack>
  );
}
