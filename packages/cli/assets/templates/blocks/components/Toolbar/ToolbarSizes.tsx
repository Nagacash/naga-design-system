// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Toolbar} from '@nagadesign/core/Toolbar';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {Heading} from '@nagadesign/core/Text';
import {Stack} from '@nagadesign/core/Layout';
import {Card} from '@nagadesign/core/Card';
import {FunnelIcon, AddIcon} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';

const SIZES = [
  {size: 'sm' as const, label: 'Small'},
  {size: 'md' as const, label: 'Medium'},
  {size: 'lg' as const, label: 'Large'},
];

export default function ToolbarSizes() {
  const showToast = useToast();
  return (
    <Stack direction="vertical" gap={4} style={{width: 500, maxWidth: '100%'}}>
      {SIZES.map(({size, label}) => (
        <Card key={size}>
          <Toolbar
            label={`${label} toolbar`}
            size={size}
            startContent={<Heading level={4}>{label}</Heading>}
            endContent={
              <>
                <Button
                  onClick={() =>
                    showToast({body: 'Demo: filters would open here'})
                  }
                  label="Filter"
                  variant="ghost"
                  icon={<Icon icon={FunnelIcon} />}
                  isIconOnly
                />
                <Button
                  onClick={() =>
                    showToast({body: 'Demo: a new item form would open here'})
                  }
                  label="Add"
                  icon={<Icon icon={AddIcon} />}
                />
              </>
            }
          />
        </Card>
      ))}
    </Stack>
  );
}
