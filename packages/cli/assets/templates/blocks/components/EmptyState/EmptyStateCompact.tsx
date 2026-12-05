// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {EmptyState} from '@nagadesign/core/EmptyState';
import {Button} from '@nagadesign/core/Button';
import {HStack} from '@nagadesign/core/Layout';
import {Icon} from '@nagadesign/core/Icon';
import {InboxIcon} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';

export default function EmptyStateCompact() {
  const showToast = useToast();
  return (
    <EmptyState
      icon={<Icon icon={InboxIcon} size="lg" />}
      title="No notifications"
      description="You're all caught up. New notifications will appear here."
      actions={
        <HStack gap={2}>
          <Button
            onClick={() =>
              showToast({body: 'Demo: notification settings would open here'})
            }
            label="Settings"
            variant="secondary"
            size="sm"
          />
          <Button
            onClick={() =>
              showToast({
                body: 'Demo: notifications would be checked again here',
              })
            }
            label="Refresh"
            variant="primary"
            size="sm"
          />
        </HStack>
      }
      isCompact
    />
  );
}
