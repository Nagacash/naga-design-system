// Copyright (c) Meta Platforms, Inc. and affiliates.

import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {nagaStylex} from '@nagadesign/build/vite';

export default defineConfig({
  plugins: [...nagaStylex(), react()],
});
