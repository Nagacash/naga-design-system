// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {
  Layout,
  LayoutHeader,
  LayoutContent,
  Card,
  HStack,
} from '@nagadesign/core/Layout';
import {Center} from '@nagadesign/core/Center';
import {Heading} from '@nagadesign/core/Text';
import {Button} from '@nagadesign/core/Button';
import {useToast} from '@nagadesign/core/Toast';

export default function LayoutHeaderWithActions() {
  const showToast = useToast();
  return (
    <Center width={400} maxWidth="100%">
      <Layout
        style={{width: '100%'}}
        height="fill"
        header={
          <LayoutHeader hasDivider>
            <HStack gap={2} vAlign="center" hAlign="between">
              <Heading level={4}>Dashboard</Heading>
              <Button
                onClick={() =>
                  showToast({body: 'Demo: a new item form would open here'})
                }
                label="New Item"
                variant="primary">
                New Item
              </Button>
            </HStack>
          </LayoutHeader>
        }
        content={
          <LayoutContent>
            <Card variant="muted" />
          </LayoutContent>
        }
      />
    </Center>
  );
}
