// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useState, type CSSProperties} from 'react';
import {Toolbar} from '@nagadesign/core/Toolbar';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {TabList, Tab} from '@nagadesign/core/TabList';
import {Card} from '@nagadesign/core/Card';
import {Section} from '@nagadesign/core/Section';
import {useToast} from '@nagadesign/core/Toast';
import {AddIcon} from '@nagadesign/template-icons';

const card: CSSProperties = {
  width: '100%',
  maxWidth: 500,
  height: '100%',
  marginTop: 200,
};

export default function ToolbarWithTabs() {
  const showToast = useToast();
  const [tab, setTab] = useState('overview');
  return (
    <Card style={card}>
      <Toolbar
        label="Section navigation"
        dividers={['bottom']}
        startContent={
          <TabList value={tab} onChange={setTab}>
            <Tab value="overview" label="Overview" />
            <Tab value="analytics" label="Analytics" />
            <Tab value="settings" label="Settings" />
          </TabList>
        }
        endContent={
          <Button
            label="New item"
            icon={<Icon icon={AddIcon} />}
            isIconOnly
            onClick={() =>
              showToast({body: 'Demo: a new item would be created here'})
            }
          />
        }
      />
      <Section />
    </Card>
  );
}
