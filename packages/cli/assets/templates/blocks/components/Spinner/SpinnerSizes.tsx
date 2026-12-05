// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Spinner} from '@nagadesign/core/Spinner';
import {HStack} from '@nagadesign/core/Layout';

export default function SpinnerSizes() {
  return (
    <HStack gap={4} vAlign="center">
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
      <Spinner size="xl" />
    </HStack>
  );
}
