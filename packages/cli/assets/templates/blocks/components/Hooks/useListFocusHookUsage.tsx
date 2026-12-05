// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Button} from '@nagadesign/core/Button';
import {Card} from '@nagadesign/core/Card';
import {useListFocus} from '@nagadesign/core/hooks';
import {VStack} from '@nagadesign/core/Layout';
import {useToast} from '@nagadesign/core/Toast';

const RECENT_FILES = [
  'Q3 roadmap.pdf',
  'Budget 2026.xlsx',
  'Offsite notes.docx',
  'Launch checklist.md',
];

export default function UseListFocusHookUsage() {
  const showToast = useToast();
  const {listRef, handleKeyDown, handleFocus} = useListFocus({
    itemSelector: 'button',
    orientation: 'vertical',
    wrap: true,
    hasHomeEnd: true,
    hasRovingTabIndex: true,
  });

  return (
    <Card width={320} padding={2}>
      <VStack
        ref={listRef}
        role="toolbar"
        aria-label="Recent files"
        aria-orientation="vertical"
        gap={1}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}>
        {RECENT_FILES.map(name => (
          <Button
            key={name}
            label={name}
            variant="ghost"
            onClick={() => showToast({body: `Demo: ${name} would open here`})}
          />
        ))}
      </VStack>
    </Card>
  );
}
