import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import '@nagadesign/core/reset.css';
import '@nagadesign/core/naga.css';
import './index.css';
import {Theme} from '@nagadesign/core/theme';
import {themes, defaultThemeSlug} from './naga-themes';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme theme={themes[defaultThemeSlug]}>
      <App />
    </Theme>
  </StrictMode>,
);
