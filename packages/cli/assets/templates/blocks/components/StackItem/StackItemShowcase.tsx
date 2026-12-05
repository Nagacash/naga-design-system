// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {HStack, StackItem} from '@nagadesign/core/Layout';
import {Card} from '@nagadesign/core/Card';
import {Text} from '@nagadesign/core/Text';

export default function StackItemShowcase() {
  return (
    <HStack gap={3} vAlign="center" width="100%" style={{maxWidth: 500}}>
      <StackItem size="static">
        <Card padding={3}>
          <Text type="supporting" color="secondary">
            Static Width
          </Text>
        </Card>
      </StackItem>
      <StackItem size="fill">
        <Card padding={3}>
          <Text type="supporting" color="secondary">
            Fills remaining space
          </Text>
        </Card>
      </StackItem>
      <StackItem size="static">
        <Card padding={3}>
          <Text type="supporting" color="secondary">
            Static Width
          </Text>
        </Card>
      </StackItem>
    </HStack>
  );
}
