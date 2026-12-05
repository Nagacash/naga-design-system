// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useState} from 'react';
import {Card} from '@nagadesign/core/Card';
import {usePressFeedback} from '@nagadesign/core/hooks';
import {
  focusOutlineStyles,
  interactionOverlayStyles,
} from '@nagadesign/core/utils';
import {DemoHint, PlayingCardContents} from '@naga-docs/demo-content';

export default function UsePressFeedbackHookUsage() {
  const pressable = usePressFeedback();
  const [isFaceUp, setIsFaceUp] = useState(true);
  const flip = () => setIsFaceUp(faceUp => !faceUp);

  return (
    <DemoHint text="Press and hold the card to see the press; tap, click, Enter or Space to flip it.">
      <Card
        {...pressable}
        xstyle={[
          interactionOverlayStyles.backgroundImage,
          focusOutlineStyles.focusVisible,
        ]}
        width={120}
        padding={1}
        role="button"
        tabIndex={0}
        aria-label="Flip card"
        aria-pressed={!isFaceUp}
        onClick={flip}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            flip();
          }
        }}>
        <PlayingCardContents rank="Q" suit="hearts" faceDown={!isFaceUp} />
      </Card>
    </DemoHint>
  );
}
