# Naga + Tailwind CSS

This project uses Naga components with Tailwind CSS. Use the CLI to look up component props and usage before writing code:

```bash
npx naga component --list              # list all available components
npx naga component Button              # look up props, variants, and usage
npx naga component IconButton          # each component has its own entry
```

Components use:

- Tailwind CSS utility classes for layout and custom styling
- Naga Tailwind bridge tokens (`bg-surface`, `text-primary`) for design tokens
- React 19

## Import Pattern

Each component is imported from its own subpath:

```tsx
import {Button} from '@nagadesign/core/Button';
import {IconButton} from '@nagadesign/core/IconButton';
import {Card} from '@nagadesign/core/Card';
import {Text, Heading} from '@nagadesign/core/Text';
import {ToggleButton, ToggleButtonGroup} from '@nagadesign/core/ToggleButton';
import {Theme} from '@nagadesign/core/theme';
```

## Event Handlers

Naga is a React DOM library. Use standard React DOM event handler props such as
`onClick`, `onChange`, and `onKeyDown`. For button activation, use `onClick`:

```tsx
<Button label="Save" onClick={() => handleSave()} />
```

Do NOT use cross-platform activation props like `onPress` unless a component
explicitly documents them.
