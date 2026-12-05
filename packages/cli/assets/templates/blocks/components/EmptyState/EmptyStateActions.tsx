// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {EmptyState} from '@nagadesign/core/EmptyState';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {SearchIcon} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';

export default function EmptyStateActions() {
  const showToast = useToast();
  return (
    <EmptyState
      icon={<Icon icon={SearchIcon} size="lg" />}
      title="No results found"
      description="Try adjusting your search terms or clearing filters to see more results."
      actions={
        <>
          <Button
            onClick={() =>
              showToast({
                body: 'Demo: you would go back to the previous page here',
              })
            }
            label="Go back"
            variant="secondary"
          />
          <Button
            onClick={() =>
              showToast({body: 'Demo: your filters would be cleared here'})
            }
            label="Clear filters"
            variant="primary"
          />
        </>
      }
    />
  );
}
