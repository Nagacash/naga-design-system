// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {TreeList} from '@nagadesign/core/TreeList';
import {Icon} from '@nagadesign/core/Icon';
import {FolderIcon, FileIcon} from '@nagadesign/template-icons';

export default function TreeListFileTreeWithIcons() {
  return (
    <TreeList
      items={[
        {
          id: 'src',
          label: 'src',
          isExpanded: true,
          startContent: <Icon icon={FolderIcon} size="sm" />,
          children: [
            {
              id: 'app',
              label: 'App.tsx',
              onClick: () => {},
              startContent: <Icon icon={FileIcon} size="sm" />,
            },
            {
              id: 'index',
              label: 'index.tsx',
              onClick: () => {},
              startContent: <Icon icon={FileIcon} size="sm" />,
            },
          ],
        },
        {
          id: 'pkg',
          label: 'package.json',
          onClick: () => {},
          startContent: <Icon icon={FileIcon} size="sm" />,
        },
      ]}
    />
  );
}
