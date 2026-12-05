// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {ChatSendButton} from '@nagadesign/core/Chat';
import {Icon} from '@nagadesign/core/Icon';
import {Stack} from '@nagadesign/core/Layout';
import {Text} from '@nagadesign/core/Text';
import {rtlStyles} from '@nagadesign/core/utils';
import {
  CheckIcon,
  SendIcon,
  SparklesIcon,
} from '@nagadesign/template-icons/24/solid';
import {ErrorIcon} from '@nagadesign/template-icons';

export default function ChatSendButtonCustomIcon() {
  return (
    <Stack direction="vertical" gap={4}>
      <Text type="supporting" color="secondary">
        Custom icons for send and stop states
      </Text>
      <Stack direction="horizontal" gap={4} vAlign="center">
        <ChatSendButton
          isDisabled={false}
          onSend={() => {}}
          sendIcon={
            <Icon icon={SendIcon} size="sm" xstyle={rtlStyles.mirror} />
          }
        />
        <ChatSendButton
          isDisabled={false}
          onSend={() => {}}
          sendIcon={<Icon icon={CheckIcon} size="sm" />}
        />
        <ChatSendButton
          isDisabled={false}
          onSend={() => {}}
          sendIcon={<Icon icon={SparklesIcon} size="sm" />}
        />
        <ChatSendButton
          isStopShown
          onStop={() => {}}
          stopIcon={<Icon icon={ErrorIcon} size="sm" />}
        />
      </Stack>
    </Stack>
  );
}
