// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {AspectRatio} from '@nagadesign/core/AspectRatio';
import {Skeleton} from '@nagadesign/core/Skeleton';
import {Center} from '@nagadesign/core/Center';

export default function AspectRatioWithSkeleton() {
  return (
    <Center width={600} maxWidth="100%">
      <AspectRatio ratio={16 / 9}>
        <Skeleton width="100%" height="100%" />
      </AspectRatio>
    </Center>
  );
}
