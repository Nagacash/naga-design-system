// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {IconButton} from '@nagadesign/core/IconButton';
import {Icon} from '@nagadesign/core/Icon';
import {useToast} from '@nagadesign/core/Toast';

export default function IconButtonShowcase() {
  const showToast = useToast();
  return (
    <IconButton
      label="Settings"
      icon={<Icon icon="wrench" color="inherit" />}
      onClick={() => showToast({body: 'Demo: settings would open here'})}
    />
  );
}
