// Copyright (c) Meta Platforms, Inc. and affiliates.

// Hand-written Castle palette for the stops used by Castle's
// theme source. Neutral is the Castle forest-charcoal and stone ramp.
// Keep the complete palette available for authoring and audits without
// making consumers pay for unused palette stops.
// prettier-ignore
export const castlePaletteRefs = {
  purple: {
    light: {25: '#5c0e6c', 30: '#6b187c', 70: '#d885eb', 75: '#e496f6', 80: '#efa8ff', 85: '#f3bfff', 90: '#f7d5ff'},
    dark: {25: '#4a2f51', 80: '#eaacf8'},
  },
  green: {
    light: {25: '#00490b', 30: '#0b5615', 45: '#2f7d33', 65: '#6ab26b', 75: '#90ca90', 80: '#a4d6a3'},
    dark: {25: '#2b422b', 80: '#aad4a9', 85: '#bce0bb'},
  },
  neutral: {
    light: {0: '#0f1511', 5: '#151b17', 10: '#1d271f', 30: '#53614f', 35: '#5d6b59', 45: '#75826f', 55: '#8f9b89', 60: '#a0ab9a', 85: '#d0d5ca', 90: '#e9eae2', 95: '#f5f4ef', 100: '#fffefa'},
    dark: {0: '#0a0d0a', 5: '#101410', 10: '#151916', 15: '#1e2420', 20: '#262e28', 30: '#343c34', 35: '#3f483f', 50: '#6b756a', 65: '#929a8f', 75: '#b2b9ae', 80: '#c0c7bc', 85: '#d0d5ca', 90: '#e1e4da', 95: '#f0f2e9', 100: '#fafbf6'},
  },
  orange: {
    light: {25: '#622700', 30: '#733100', 75: '#ff9e55', 85: '#ffc7a1'},
    dark: {25: '#503424', 65: '#df843f', 80: '#ffb37e'},
  },
  blue: {
    light: {25: '#003978', 30: '#00458c', 45: '#0067ce', 50: '#0074e2', 80: '#a1caff', 85: '#b9d7ff'},
    dark: {25: '#253c5a', 65: '#5aa0f8', 75: '#88bcff', 80: '#a1caff'},
  },
  red: {
    light: {25: '#76000c', 30: '#8a0011', 45: '#c0262c', 55: '#de4745', 65: '#fa6762', 80: '#ffaea7', 85: '#ffc4be'},
    dark: {25: '#5b2b28', 75: '#ff9890', 80: '#ffaea7'},
  },
  yellow: {
    light: {25: '#4b3900', 30: '#584400', 45: '#836700', 65: '#c29900', 75: '#e2b623', 80: '#eec448', 85: '#f8d36a'},
    dark: {25: '#453a1c', 80: '#e3c36c', 90: '#fae19e'},
  },
  teal: {
    light: {25: '#00463d', 30: '#005348', 80: '#90d7c8', 85: '#a9e2d6'},
    dark: {25: '#28413c', 65: '#4fb1a0', 75: '#81c9bb'},
  },
  cyan: {
    dark: {25: '#274046', 65: '#49adc4', 75: '#71c7dd', 80: '#85d5e9', 85: '#9ae2f4'},
    light: {25: '#004351'},
  },
  pink: {
    light: {25: '#70003f', 70: '#fc78b1', 85: '#ffc0d7'},
    dark: {25: '#572b3d', 75: '#fd92bd', 80: '#ffa9ca'},
  },
} as const;

export default castlePaletteRefs;
