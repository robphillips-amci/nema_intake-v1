# Shared Design System Architecture

**Date:** 2026-02-03
**Status:** Approved for Implementation

## Overview

Create a shared design system package (`@cohesive/ui`) that provides base styling for all generated applications, with a clear mechanism for per-app overrides and customization.

## Problem Statement

Currently, each generated app has minimal styling. We want to:
1. Apply AMCI project's professional design tokens across all apps
2. Maintain consistency across the Cohesive platform
3. Allow per-app customization (colors, branding, components)
4. Avoid code duplication

## Design

### Architecture

```
packages/@cohesive/ui/              ← Shared design system
  ├── package.json
  ├── styles/
  │   ├── base.css                  ← Design tokens, CSS variables, resets
  │   ├── components.css            ← Reusable component patterns
  │   ├── utilities.css             ← Custom utility classes
  │   └── index.css                 ← Main export (imports all)
  ├── tailwind.config.js            ← Base Tailwind config
  └── README.md                     ← Design system documentation

apps/{app-name}/
  ├── custom/
  │   └── styles/
  │       ├── theme.css             ← Override CSS variables
  │       └── components.css        ← App-specific components
  ├── tailwind.config.js            ← Extends @cohesive/ui config
  └── generated/runtime/ui/
      └── main.ts                   ← Import order: base → overrides
```

### CSS Variable System

**Base tokens** (defined in `@cohesive/ui/styles/base.css`):
```css
:root {
  /* Primitive tokens */
  --primary-hue: 220;
  --primary-saturation: 85%;

  /* Semantic tokens */
  --bg-primary: #fafbfc;
  --bg-card: #ffffff;
  --text-primary: #1e293b;
  --text-muted: #64748b;

  /* Quality scales (3-point, 5-point, 10-point) */
  --quality-critical: #ef4444;
  --quality-warning: #eab308;
  --quality-success: #22c55e;
}
```

**App overrides** (in `apps/{app}/custom/styles/theme.css`):
```css
:root {
  /* Override base tokens */
  --primary-hue: 0;  /* Emergency red instead of blue */
  --bg-primary: #f8f9fa;

  /* Add app-specific tokens */
  --incident-critical: #dc2626;
  --incident-high: #ea580c;
}
```

### Import Order (Critical)

```typescript
// main.ts
import '@cohesive/ui/styles/index.css';      // 1. Base (first)
import '../../../custom/styles/theme.css';   // 2. Overrides (second)
import 'primeicons/primeicons.css';          // 3. Icons (last)
```

CSS cascade ensures overrides take precedence.

### Tailwind Configuration

**Base config** exports shareable configuration:
```javascript
// packages/@cohesive/ui/tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        primary: 'hsl(var(--primary-hue) var(--primary-saturation) 55%)'
      }
    }
  },
  plugins: [require('tailwindcss-primeui')]
};
```

**App config** extends base:
```javascript
// apps/{app}/tailwind.config.js
import baseConfig from '@cohesive/ui/tailwind.config.js';

export default {
  ...baseConfig,
  content: [
    './generated/web/**/*.{vue,js,ts}',
    './custom/**/*.{vue,js,ts}'
  ]
};
```

## Design Tokens from AMCI

Extract the following from AMCI project:
- Color system (slate, primary, accent colors)
- Quality status scales (3/5/10 point gradients)
- Dark mode variables
- Typography tokens
- Spacing and layout patterns
- Component patterns (cards, hero, callouts, steps)

## Generator Changes

**UIGenerator updates:**
1. Add `@cohesive/ui` dependency to generated `package.json`
2. Generate `custom/styles/theme.css` with placeholder overrides
3. Generate `tailwind.config.js` extending base config
4. Inject correct import order in `main.ts`

**Bootstrap/init updates:**
1. Create `custom/styles/` directory during app init
2. Copy placeholder `theme.css` template

## Benefits

✅ **Consistency** - All apps share base design system
✅ **Maintainability** - Update base, all apps benefit
✅ **Customization** - Clear override mechanism per app
✅ **No duplication** - Shared styles via workspace package
✅ **Type-safe** - Proper npm workspace dependencies
✅ **Professional** - Battle-tested AMCI design tokens

## Implementation Plan

1. Create `packages/@cohesive/ui` package structure
2. Extract AMCI design tokens into `base.css`
3. Set up Tailwind config in base package
4. Add component patterns from AMCI (cards, hero, etc.)
5. Update emergency-mgmt app to use new system
6. Update UIGenerator to inject correct imports
7. Test styling in emergency-mgmt app
8. Document usage in `packages/@cohesive/ui/README.md`

## Testing Strategy

- Visual regression testing with emergency-mgmt app
- Verify override mechanism works (change theme.css, see changes)
- Test dark mode support
- Verify Tailwind + PrimeVue integration
- Check responsive layouts

## Future Enhancements

- Component library (Vue components, not just CSS)
- Design tokens as TypeScript types
- Storybook for component documentation
- Automated visual regression tests
