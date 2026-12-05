// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {ButtonGroup} from '@nagadesign/core/ButtonGroup';
import {Button} from '@nagadesign/core/Button';
import {useToast} from '@nagadesign/core/Toast';

export default function ButtonGroupBasic() {
  const showToast = useToast();
  return (
    <ButtonGroup label="Text editing actions">
      <Button
        label="Copy"
        onClick={() =>
          showToast({body: 'Demo: the selection would be copied here'})
        }
      />
      <Button
        label="Cut"
        onClick={() =>
          showToast({body: 'Demo: the selection would be cut here'})
        }
      />
      <Button
        label="Paste"
        onClick={() =>
          showToast({body: 'Demo: the clipboard would be pasted here'})
        }
      />
    </ButtonGroup>
  );
}
