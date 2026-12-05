// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {Overlay} from '@nagadesign/core/Overlay';
import {AspectRatio} from '@nagadesign/core/AspectRatio';
import {Button} from '@nagadesign/core/Button';
import {VStack} from '@nagadesign/core/Layout';
import {Text} from '@nagadesign/core/Text';
import {useToast} from '@nagadesign/core/Toast';

export default function OverlayShowcase() {
  const showToast = useToast();
  return (
    <Overlay
      align="center"
      content={
        <VStack gap={2} style={{textAlign: 'center'}}>
          <Text type="supporting" weight="bold" color="inherit">
            Design system foundations
          </Text>
          <Button
            label="Open gallery"
            variant="secondary"
            size="sm"
            onClick={() =>
              showToast({body: 'Demo: the gallery would open here'})
            }
          />
        </VStack>
      }>
      <AspectRatio
        ratio={16 / 9}
        style={{
          width: 520,
          maxWidth: '100%',
          borderRadius: 16,
          overflow: 'clip',
        }}>
        <img
          src="/template-assets/light-scene-horizontal-1.png"
          alt="Abstract landscape"
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AspectRatio>
    </Overlay>
  );
}
