// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useImperativeAlertDialog} from '@nagadesign/core/AlertDialog';
import * as stylex from '@stylexjs/stylex';
import {useContainerReveal} from '@nagadesign/core/hooks';
import {Button} from '@nagadesign/core/Button';
import {Card} from '@nagadesign/core/Card';
import {Icon} from '@nagadesign/core/Icon';
import {Item} from '@nagadesign/core/Item';
import {Stack} from '@nagadesign/core/Layout';
import {Text} from '@nagadesign/core/Text';
import {useToast} from '@nagadesign/core/Toast';
import {EditIcon, DeleteIcon} from '@nagadesign/template-icons';

const styles = stylex.create({
  intro: {
    paddingInline: 12,
    paddingBottom: 8,
  },
});

function FileRow({
  name,
  onDelete,
}: {
  name: string;
  onDelete: (name: string) => void;
}) {
  // Destructure the two prop getters. Spreading getContainerProps() on the row
  // gives it a scoped hover/focus-within trigger; getContentRevealProps() hides
  // the actions at rest and reveals them when the row is hovered or focused.
  const {getContainerProps, getContentRevealProps} = useContainerReveal();
  const showToast = useToast();

  return (
    <Item
      label={name}
      description="Edited 2 hours ago"
      endContent={
        <Stack direction="horizontal" gap={1} {...getContentRevealProps()}>
          <Button
            label={`Edit ${name}`}
            variant="ghost"
            isIconOnly
            icon={<Icon icon={EditIcon} size="sm" />}
            onClick={() =>
              showToast({body: `Demo: ${name} would open for editing here`})
            }
          />
          <Button
            label={`Delete ${name}`}
            variant="ghost"
            isIconOnly
            icon={<Icon icon={DeleteIcon} size="sm" />}
            onClick={() => onDelete(name)}
          />
        </Stack>
      }
      {...getContainerProps()}
    />
  );
}

export default function UseContainerRevealHookUsage() {
  const showToast = useToast();
  const confirm = useImperativeAlertDialog();
  const deleteFile = (name: string) =>
    confirm.show({
      title: `Delete ${name}?`,
      description: "This demo won't delete anything.",
      actionLabel: 'Delete',
      onAction: () => {
        confirm.hide();
        // Demo only: replace this toast with the call that performs the action.
        showToast({body: `Demo: ${name} would be deleted here`});
      },
    });

  return (
    <Card width={420} maxWidth="100%" padding={2}>
      <Stack gap={0}>
        <Text type="supporting" color="secondary" xstyle={styles.intro}>
          Hover a row — or Tab into it — to reveal its actions. Under a coarse
          primary pointer (a phone or tablet) they stay visible.
        </Text>
        <FileRow name="report.pdf" onDelete={deleteFile} />
        <FileRow name="budget.xlsx" onDelete={deleteFile} />
        <FileRow name="notes.txt" onDelete={deleteFile} />
      </Stack>
      {confirm.element}
    </Card>
  );
}
