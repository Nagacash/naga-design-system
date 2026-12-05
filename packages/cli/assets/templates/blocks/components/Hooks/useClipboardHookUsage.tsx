// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Button} from '@nagadesign/core/Button';
import {Card} from '@nagadesign/core/Card';
import {useClipboard} from '@nagadesign/core/hooks';
import {HStack, StackItem, VStack} from '@nagadesign/core/Layout';
import {Text} from '@nagadesign/core/Text';
import {TextInput} from '@nagadesign/core/TextInput';

const INVITE_LINK = 'https://example.com/invite/q7x2k9';

export default function UseClipboardHookUsage() {
  const {copy, isCopied} = useClipboard({announce: 'Link copied'});

  return (
    <Card width={420} maxWidth="100%" padding={4}>
      <VStack gap={3}>
        <Text type="body" weight="bold">
          Share
        </Text>
        <HStack gap={2} vAlign="end">
          <StackItem size="fill">
            <TextInput label="Invite link" value={INVITE_LINK} isReadOnly />
          </StackItem>
          <Button
            label={isCopied ? 'Copied' : 'Copy'}
            onClick={() => void copy(INVITE_LINK)}
          />
        </HStack>
      </VStack>
    </Card>
  );
}
