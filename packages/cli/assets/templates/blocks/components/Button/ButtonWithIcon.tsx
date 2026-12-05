// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {Stack} from '@nagadesign/core/Layout';
import {Text} from '@nagadesign/core/Text';
import {useToast} from '@nagadesign/core/Toast';
import {useImperativeAlertDialog} from '@nagadesign/core/AlertDialog';
import {
  DownloadIcon,
  ComposeIcon,
  AddIcon,
  DeleteIcon,
} from '@nagadesign/template-icons';

export default function ButtonWithIcon() {
  const showToast = useToast();
  const confirm = useImperativeAlertDialog();
  return (
    <Stack direction="vertical" gap={4}>
      <Text type="supporting" color="secondary">
        Icons reinforce the action
      </Text>
      <Stack direction="horizontal" gap={3} vAlign="center">
        <Button
          label="New item"
          variant="primary"
          icon={<Icon icon={AddIcon} />}
          onClick={() =>
            showToast({body: 'Demo: a new item would be created here'})
          }
        />
        <Button
          label="Edit"
          variant="secondary"
          icon={<Icon icon={ComposeIcon} />}
          onClick={() =>
            showToast({body: 'Demo: the item would open for editing here'})
          }
        />
        <Button
          label="Download"
          variant="ghost"
          icon={<Icon icon={DownloadIcon} />}
          onClick={() =>
            showToast({body: 'Demo: the file would download here'})
          }
        />
        <Button
          label="Delete"
          variant="destructive"
          icon={<Icon icon={DeleteIcon} />}
          onClick={() =>
            confirm.show({
              title: 'Delete this item?',
              description: "This demo won't delete anything.",
              actionLabel: 'Delete',
              onAction: () => {
                confirm.hide();
                // Demo only: replace this toast with the call that performs the action.
                showToast({body: 'Demo: the item would be deleted here'});
              },
            })
          }
        />
      </Stack>
      {confirm.element}
    </Stack>
  );
}
