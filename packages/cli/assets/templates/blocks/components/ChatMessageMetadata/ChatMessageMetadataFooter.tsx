// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {
  ChatMessageList,
  ChatMessage,
  ChatMessageBubble,
  ChatMessageMetadata,
} from '@nagadesign/core/Chat';
import {Timestamp} from '@nagadesign/core/Timestamp';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {Text} from '@nagadesign/core/Text';
import {HStack} from '@nagadesign/core/Layout';
import {
  ClipboardIcon,
  RefreshIcon,
  ThumbsUpIcon,
  ThumbsDownIcon,
} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';
import {useClipboard} from '@nagadesign/core/hooks';

const MESSAGE =
  'Q1 revenue reached $2.4B, up 18% year-over-year. Enterprise subscriptions drove 62% of the growth, while ad revenue held steady at $890M.';

export default function ChatMessageMetadataFooter() {
  const showToast = useToast();
  const {copy} = useClipboard();
  return (
    <ChatMessageList style={{maxWidth: 500}}>
      <ChatMessage sender="user">
        <ChatMessageBubble
          metadata={
            <ChatMessageMetadata
              timestamp={
                <Timestamp value="2026-04-29T09:41:00" format="time" />
              }
              status="read"
            />
          }>
          Summarize the Q1 revenue report.
        </ChatMessageBubble>
      </ChatMessage>
      <ChatMessage sender="assistant">
        <ChatMessageBubble
          metadata={
            <ChatMessageMetadata
              timestamp={
                <Timestamp value="2026-04-29T09:42:00" format="time" />
              }
              footer={
                <HStack gap={1}>
                  <Button
                    label="Copy"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={ClipboardIcon} size="sm" />}
                    isIconOnly
                    onClick={() =>
                      void copy(MESSAGE).then(copied =>
                        showToast({body: copied ? 'Copied' : 'Could not copy'}),
                      )
                    }
                  />
                  <Button
                    label="Retry"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={RefreshIcon} size="sm" />}
                    isIconOnly
                    onClick={() =>
                      showToast({
                        body: 'Demo: the answer would be generated again here',
                      })
                    }
                  />
                  <Button
                    label="Good response"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={ThumbsUpIcon} size="sm" />}
                    isIconOnly
                    onClick={() =>
                      showToast({
                        body: 'Demo: your thumbs-up would be sent here',
                      })
                    }
                  />
                  <Button
                    label="Bad response"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={ThumbsDownIcon} size="sm" />}
                    isIconOnly
                    onClick={() =>
                      showToast({
                        body: 'Demo: your thumbs-down would be sent here',
                      })
                    }
                  />
                  <Text type="supporting" color="secondary">
                    GPT-4o
                  </Text>
                </HStack>
              }
            />
          }>
          {MESSAGE}
        </ChatMessageBubble>
      </ChatMessage>
    </ChatMessageList>
  );
}
