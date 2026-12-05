// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Layout, LayoutContent} from '@nagadesign/core';
import {Text} from '@nagadesign/core';

export default function Page() {
  return (
    <Layout
      content={
        <LayoutContent role="main">
          <Text as="h1" type="large">
            New Page
          </Text>
        </LayoutContent>
      }
    />
  );
}
