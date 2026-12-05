// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Citation} from '@nagadesign/core/Citation';
import {Stack} from '@nagadesign/core/Layout';
import {Text} from '@nagadesign/core/Text';
import {Icon} from '@nagadesign/core/Icon';
import {BookIcon} from '@nagadesign/template-icons';
import {CodeIcon} from '@nagadesign/template-icons';
import {GlobeIcon} from '@nagadesign/template-icons';

const sources = [
  {
    title: 'React Documentation',
    url: 'https://react.dev',
    icon: <Icon icon={CodeIcon} size="xsm" />,
  },
  {
    title: 'TypeScript Handbook',
    url: 'https://www.typescriptlang.org/docs/handbook/',
    icon: <Icon icon={BookIcon} size="xsm" />,
  },
  {
    title: 'MDN Web Docs',
    url: 'https://developer.mozilla.org',
    icon: <Icon icon={GlobeIcon} size="xsm" />,
  },
  {
    title: 'W3C WAI-ARIA Specification',
    url: 'https://www.w3.org/TR/wai-aria/',
  },
];

export default function CitationSourceList() {
  return (
    <Stack direction="vertical" gap={3}>
      <Text type="supporting" color="secondary">
        Sources
      </Text>
      <Stack direction="horizontal" gap={2} style={{flexWrap: 'wrap'}}>
        {sources.map((source, i) => (
          <Citation
            key={source.title}
            source={source}
            number={i + 1}
            variant="label"
          />
        ))}
      </Stack>
    </Stack>
  );
}
