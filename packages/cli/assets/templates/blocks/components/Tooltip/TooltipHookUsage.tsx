// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useTooltip} from '@nagadesign/core/Tooltip';
import {Button} from '@nagadesign/core/Button';
import {Center} from '@nagadesign/core/Center';

export default function TooltipHookUsage() {
  const tooltip = useTooltip({
    placement: 'above',
    delay: 100,
  });

  return (
    <Center>
      <Button
        label="Using hook directly"
        ref={tooltip.ref}
        aria-describedby={tooltip.describedBy}
      />
      {tooltip.renderTooltip('Tooltip via hook')}
    </Center>
  );
}
