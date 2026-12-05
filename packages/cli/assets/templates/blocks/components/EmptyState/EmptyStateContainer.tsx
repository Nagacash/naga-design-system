// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {EmptyState} from '@nagadesign/core/EmptyState';
import {Button} from '@nagadesign/core/Button';
import {Card} from '@nagadesign/core/Card';
import {Icon} from '@nagadesign/core/Icon';
import {FolderAddIcon} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';

export default function EmptyStateContainer() {
  const showToast = useToast();
  return (
    <Card>
      <EmptyState
        icon={<Icon icon={FolderAddIcon} size="lg" />}
        title="No projects yet"
        description="Create your first project to start organizing your work. You can invite team members after."
        actions={
          <>
            <Button
              onClick={() =>
                showToast({body: 'Demo: a project import would start here'})
              }
              label="Import"
              variant="secondary"
            />
            <Button
              onClick={() =>
                showToast({body: 'Demo: a new project form would open here'})
              }
              label="Create project"
              variant="primary"
            />
          </>
        }
      />
    </Card>
  );
}
