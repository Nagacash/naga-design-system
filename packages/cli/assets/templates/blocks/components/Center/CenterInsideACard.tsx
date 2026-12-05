// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Center} from '@nagadesign/core/Center';
import {Card} from '@nagadesign/core/Card';
import {Stack} from '@nagadesign/core/Layout';
import {Icon} from '@nagadesign/core/Icon';
import {Text} from '@nagadesign/core/Text';
import {InboxIcon} from '@nagadesign/template-icons';

export default function CenterInsideACard() {
  return (
    <Card width={400} maxWidth="100%">
      <Center height={200}>
        <Stack direction="vertical" gap={2} hAlign="center">
          <Icon icon={InboxIcon} size="lg" color="secondary" />
          <Text type="body" weight="bold">
            No messages yet
          </Text>
          <Text type="supporting" color="secondary">
            Messages from your team will appear here.
          </Text>
        </Stack>
      </Center>
    </Card>
  );
}
