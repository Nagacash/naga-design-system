// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Link} from '@nagadesign/core/Link';
import {Text} from '@nagadesign/core/Text';

export default function LinkInlineLink() {
  return (
    <Text type="body">
      Read the <Link href="#">documentation</Link> for more information about
      using Naga components.
    </Text>
  );
}
