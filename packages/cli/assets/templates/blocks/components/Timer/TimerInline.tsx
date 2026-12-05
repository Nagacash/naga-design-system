// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Timer} from '@nagadesign/core/Timer';
import {Text} from '@nagadesign/core/Text';

export default function TimerInline() {
  return (
    <Text type="body" color="primary">
      Processing for <Timer type="inherit" color="inherit" />
    </Text>
  );
}
