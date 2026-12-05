// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useState} from 'react';
import {SelectableCard} from '@nagadesign/core/SelectableCard';
import {Grid} from '@nagadesign/core/Grid';
import {Text} from '@nagadesign/core/Text';

const UPDATES = [
  {id: 'email', name: 'Email updates'},
  {id: 'digest', name: 'Weekly digest'},
];

export default function SelectableCardElevated() {
  const [selected, setSelected] = useState(new Set(['digest']));

  return (
    <Grid columns={2} gap={3} width={420} maxWidth="100%">
      {UPDATES.map(update => (
        <SelectableCard
          key={update.id}
          label={update.name}
          isSelected={selected.has(update.id)}
          onChange={isNow => {
            setSelected(prev => {
              const next = new Set(prev);
              if (isNow) {
                next.add(update.id);
              } else {
                next.delete(update.id);
              }
              return next;
            });
          }}
          elevation="low">
          <Text type="body" weight="bold">
            {update.name}
          </Text>
          <Text type="supporting" color="secondary">
            The resting shadow stays put — the selection ring layers on top.
          </Text>
        </SelectableCard>
      ))}
    </Grid>
  );
}
