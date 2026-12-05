// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {TreeList} from '@nagadesign/core/TreeList';
import {Icon} from '@nagadesign/core/Icon';
import {rtlStyles} from '@nagadesign/core/utils';
import {SettingsIcon, ChevronRightIcon} from '@nagadesign/template-icons';

export default function TreeListInteractiveSettings() {
  return (
    <TreeList
      items={[
        {
          id: 'settings',
          label: 'Settings',
          isExpanded: true,
          startContent: <Icon icon={SettingsIcon} size="sm" />,
          children: [
            {
              id: 'general',
              label: 'General',
              onClick: () => {},
            },
            {
              id: 'advanced',
              label: 'Advanced',
              onClick: () => {},
            },
          ],
        },
        {
          id: 'docs',
          label: 'Documentation',
          href: '#',
          endContent: (
            <Icon icon={ChevronRightIcon} size="sm" xstyle={rtlStyles.mirror} />
          ),
        },
      ]}
    />
  );
}
