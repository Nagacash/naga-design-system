// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {NavIcon} from '@nagadesign/core/NavIcon';
import {Icon} from '@nagadesign/core/Icon';
import {HStack} from '@nagadesign/core/Layout';

export default function NavIconShowcase() {
  return (
    <HStack gap={4} vAlign="center">
      <NavIcon icon={<Icon icon="search" />} />
      <NavIcon icon={<Icon icon="calendar" />} />
      <NavIcon icon={<Icon icon="wrench" />} />
    </HStack>
  );
}
