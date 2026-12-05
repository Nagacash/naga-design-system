// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Avatar} from '@nagadesign/core/Avatar';
import {Stack} from '@nagadesign/core/Layout';
import {Text} from '@nagadesign/core/Text';
import {useToast} from '@nagadesign/core/Toast';

export default function AvatarInteractive() {
  const showToast = useToast();
  return (
    <Stack direction="horizontal" gap={6} vAlign="start">
      <Stack direction="vertical" gap={2} hAlign="center">
        <Avatar
          src="/template-assets/DATA-Itai-Jordaan.png"
          name="Itai Jordaan"
          size="xl"
          href="https://example.com/people/itai-jordaan"
        />
        <Text type="supporting" color="secondary">
          Link (href)
        </Text>
      </Stack>
      <Stack direction="vertical" gap={2} hAlign="center">
        <Avatar
          src="/template-assets/DATA-Margot-Schroder.png"
          name="Margot Schroder"
          size="xl"
          onClick={() =>
            // Demo only: replace this toast with the call that performs the action.
            showToast({body: 'Demo: Margot Schroder’s profile would open here'})
          }
        />
        <Text type="supporting" color="secondary">
          Button (onClick)
        </Text>
      </Stack>
    </Stack>
  );
}
