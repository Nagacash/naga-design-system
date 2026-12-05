// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {EmptyState} from '@nagadesign/core/EmptyState';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {SearchIcon} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';

export default function EmptyStateShowcase() {
  const showToast = useToast();
  return (
    <EmptyState
      icon={<Icon icon={SearchIcon} size="lg" />}
      title="No results found"
      description="Try adjusting your search or filters to find what you need."
      actions={
        <Button
          label="Clear filters"
          variant="secondary"
          onClick={() =>
            showToast({body: 'Demo: your filters would be cleared here'})
          }
        />
      }
    />
  );
}
