// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Banner} from '@nagadesign/core/Banner';
import {Button} from '@nagadesign/core/Button';
import {List, ListItem} from '@nagadesign/core/List';
import {Stack} from '@nagadesign/core/Layout';
import {Text} from '@nagadesign/core/Text';
import {useToast} from '@nagadesign/core/Toast';

export default function BannerCollapsibleContent() {
  const showToast = useToast();
  return (
    <Banner
      status="warning"
      title="Configuration changes detected"
      description="Review the changes before they take effect."
      endContent={
        <Button
          label="Review"
          variant="secondary"
          size="sm"
          onClick={() =>
            showToast({
              body: 'Demo: the changed settings would open for review here',
            })
          }
        />
      }
      isDismissable
      collapsible={{defaultIsOpen: true}}>
      <Stack direction="vertical" gap={2}>
        <Text type="supporting" color="secondary">
          Changed settings:
        </Text>
        <List density="compact">
          <ListItem label="Authentication method updated" />
          <ListItem label="Rate limits modified" />
        </List>
      </Stack>
    </Banner>
  );
}
