// Copyright (c) Meta Platforms, Inc. and affiliates.
'use client';

import {Avatar} from '@nagadesign/core/Avatar';
import {AvatarGroup, AvatarGroupOverflow} from '@nagadesign/core/AvatarGroup';
import {Stack} from '@nagadesign/core/Layout';
import {Text} from '@nagadesign/core/Text';

const REVIEWERS = [
  {
    name: 'Alex Daniels',
  },
  {
    name: 'Ann Smith',
  },
  {
    name: 'Carol Davis',
  },
];

export default function AvatarGroupOverflowDefault() {
  return (
    <Stack direction="vertical" gap={3}>
      <Text type="supporting" color="secondary">
        Reviewers
      </Text>
      <AvatarGroup size="lg">
        {REVIEWERS.map(reviewer => (
          <Avatar key={reviewer.name} name={reviewer.name} />
        ))}
        <AvatarGroupOverflow count={2} />
      </AvatarGroup>
    </Stack>
  );
}
