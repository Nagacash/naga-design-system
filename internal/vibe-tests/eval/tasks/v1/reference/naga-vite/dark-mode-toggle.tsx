// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState} from 'react';
import {AppShell} from '@nagadesign/core/AppShell';
import {Card} from '@nagadesign/core/Card';
import {Switch} from '@nagadesign/core/Switch';
import {Heading} from '@nagadesign/core/Text';
import {Theme} from '@nagadesign/core/theme';
import {VStack} from '@nagadesign/core/VStack';
import {themes, defaultThemeSlug} from './naga-themes';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  return (
    <Theme theme={themes[defaultThemeSlug]} mode={isDark ? 'dark' : 'light'}>
      <AppShell variant="surface" height="auto" contentPadding={6}>
        <Card maxWidth={480}>
          <VStack gap={4}>
            <Heading level={2}>Appearance</Heading>
            <Switch label="Dark mode" value={isDark} onChange={setIsDark} />
          </VStack>
        </Card>
      </AppShell>
    </Theme>
  );
}
