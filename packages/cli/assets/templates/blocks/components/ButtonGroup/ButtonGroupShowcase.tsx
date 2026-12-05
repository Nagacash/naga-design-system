// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {ButtonGroup} from '@nagadesign/core/ButtonGroup';
import {Button} from '@nagadesign/core/Button';
import {IconButton} from '@nagadesign/core/IconButton';
import {Stack} from '@nagadesign/core/Layout';
import {Icon} from '@nagadesign/core/Icon';
import {useToast} from '@nagadesign/core/Toast';
import {
  CopyTextIcon,
  CutIcon,
  PasteIcon,
  ChevronDownIcon,
} from '@nagadesign/template-icons';

export default function ButtonGroupShowcase() {
  const showToast = useToast();
  return (
    <Stack direction="horizontal" gap={6} vAlign="center">
      <ButtonGroup label="Clipboard actions">
        <Button
          label="Copy"
          icon={<Icon icon={CopyTextIcon} />}
          onClick={() =>
            showToast({body: 'Demo: the selection would be copied here'})
          }
        />
        <Button
          label="Cut"
          icon={<Icon icon={CutIcon} />}
          onClick={() =>
            showToast({body: 'Demo: the selection would be cut here'})
          }
        />
        <Button
          label="Paste"
          icon={<Icon icon={PasteIcon} />}
          onClick={() =>
            showToast({body: 'Demo: the clipboard would be pasted here'})
          }
        />
      </ButtonGroup>
      <ButtonGroup label="Save options">
        <Button
          label="Save"
          variant="primary"
          onClick={() =>
            showToast({body: 'Demo: your changes would be saved here'})
          }
        />
        <IconButton
          label="Save options"
          variant="primary"
          icon={<Icon icon={ChevronDownIcon} />}
          onClick={() =>
            showToast({body: 'Demo: more ways to save would open here'})
          }
        />
      </ButtonGroup>
    </Stack>
  );
}
