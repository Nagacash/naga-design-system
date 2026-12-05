// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {
  ChatMessageList,
  ChatMessage,
  ChatMessageBubble,
  ChatMessageMetadata,
} from '@nagadesign/core/Chat';
import {Avatar} from '@nagadesign/core/Avatar';
import {Timestamp} from '@nagadesign/core/Timestamp';
import {Text} from '@nagadesign/core/Text';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {HStack} from '@nagadesign/core/Layout';
import {useToast} from '@nagadesign/core/Toast';
import {useClipboard} from '@nagadesign/core/hooks';

const MESSAGE = 'Your deployment finished successfully. All 14 checks passed.';

export default function ChatMessageBubbleMetadata() {
  const showToast = useToast();
  const {copy} = useClipboard();
  return (
    <ChatMessageList style={{maxWidth: 500}}>
      <ChatMessage
        sender="assistant"
        avatar={<Avatar name="Agent" size="md" />}>
        <ChatMessageBubble
          name={
            <Text type="supporting" weight="semibold" color="secondary">
              Agent
            </Text>
          }
          metadata={
            <ChatMessageMetadata
              timestamp={
                <Timestamp value="2026-04-10T09:15:00" format="time" />
              }
              footer={
                <HStack gap={1}>
                  <Button
                    label="Copy"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon="copy" size="sm" />}
                    isIconOnly
                    onClick={() =>
                      void copy(MESSAGE).then(copied =>
                        showToast({body: copied ? 'Copied' : 'Could not copy'}),
                      )
                    }
                  />
                  <Text type="supporting" color="secondary">
                    Claude Opus 4.6
                  </Text>
                </HStack>
              }
            />
          }>
          {MESSAGE}
        </ChatMessageBubble>
      </ChatMessage>
      <ChatMessage sender="user">
        <ChatMessageBubble
          metadata={
            <ChatMessageMetadata
              timestamp={
                <Timestamp value="2026-04-10T09:16:00" format="time" />
              }
              status="read"
            />
          }>
          Great, can you send me the production URL?
        </ChatMessageBubble>
      </ChatMessage>
    </ChatMessageList>
  );
}
