// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Toolbar} from '@nagadesign/core/Toolbar';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {Heading} from '@nagadesign/core/Text';
import {Card} from '@nagadesign/core/Card';
import {Section} from '@nagadesign/core/Section';
import {FunnelIcon, AddIcon} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';

export default function ToolbarCardHeader() {
  const showToast = useToast();
  return (
    <Card
      style={{width: 500, maxWidth: '100%', height: '100%', marginTop: 260}}>
      <Toolbar
        label="User list actions"
        size="sm"
        dividers={['bottom']}
        startContent={<Heading level={4}>Card title</Heading>}
        endContent={
          <>
            <Button
              onClick={() =>
                showToast({body: 'Demo: user filters would open here'})
              }
              label="Filter"
              variant="ghost"
              icon={<Icon icon={FunnelIcon} />}
              isIconOnly
            />
            <Button
              onClick={() =>
                showToast({body: 'Demo: an add-user form would open here'})
              }
              label="Add user"
              icon={<Icon icon={AddIcon} />}
              isIconOnly
            />
          </>
        }
      />
      <Section />
    </Card>
  );
}
