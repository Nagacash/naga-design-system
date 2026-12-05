// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Toolbar} from '@nagadesign/core/Toolbar';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {Heading} from '@nagadesign/core/Text';
import {Card} from '@nagadesign/core/Card';
import {Section} from '@nagadesign/core/Section';
import {ArrowLeftIcon} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';
import {rtlStyles} from '@nagadesign/core/utils';

export default function ToolbarThreeSlot() {
  const showToast = useToast();
  return (
    <Card
      style={{width: 600, maxWidth: '100%', height: '100%', marginTop: 260}}>
      <Toolbar
        label="Document toolbar"
        dividers={['bottom']}
        startContent={
          <Button
            label="Back"
            variant="ghost"
            icon={<Icon icon={ArrowLeftIcon} xstyle={rtlStyles.mirror} />}
            isIconOnly
            onClick={() =>
              showToast({body: 'Demo: the previous page would open here'})
            }
          />
        }
        centerContent={<Heading level={4}>Title</Heading>}
        endContent={
          <>
            <Button
              onClick={() =>
                showToast({body: 'Demo: your changes would be discarded here'})
              }
              label="Discard"
              variant="secondary"
            />
            <Button
              onClick={() =>
                showToast({body: 'Demo: your changes would be saved here'})
              }
              label="Save"
              variant="primary"
            />
          </>
        }
      />
      <Section />
    </Card>
  );
}
