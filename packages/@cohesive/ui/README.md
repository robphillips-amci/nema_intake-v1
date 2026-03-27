# @cohesive/ui

Shared design system for Cohesive platform applications. Provides consistent styling primitives built on **Tailwind CSS** and **PrimeUI**, enabling rapid UI generation while maintaining enterprise-grade aesthetics.

## Features

- **Global Styles** - Base resets, typography, form controls, component styles
- **Design Tokens** - Consistent colors, spacing, typography, shadows
- **Tailwind Configuration** - Extended theme with Cohesive brand colors
- **PrimeUI Integration** - Styled components via `tailwindcss-primeui` plugin
- **Light Mode Default** - Professional light theme out of the box, dark mode opt-in via `.dark-mode` class
- **Composable** - Import only what you need, override what you want

## Installation

In your application workspace:

```bash
npm install @cohesive/ui --workspace=your-app
npm install tailwindcss tailwindcss-primeui --workspace=your-app
```

## Usage

### Basic Setup

**1. Import global styles in your app entry point:**

```typescript
// apps/your-app/runtime/index.ts
import '@cohesive/ui/styles/index.css';
```

**2. Extend Tailwind config:**

```javascript
// apps/your-app/tailwind.config.js
import cohesiveConfig from '@cohesive/ui/tailwind.config.js';

export default {
  content: [
    './generated/**/*.{vue,ts}',
    './custom/**/*.{vue,ts}',
    './runtime/**/*.{vue,ts}',
  ],
  presets: [cohesiveConfig],
  plugins: [
    require('tailwindcss-primeui')
  ]
};
```

**3. Build Tailwind CSS:**

```bash
# Add to package.json scripts
"build:css": "tailwindcss -i ./styles/input.css -o ./dist/output.css"
```

### With Overrides

If you need custom styles beyond the design system:

```typescript
// Import base styles first
import '@cohesive/ui/styles/global.css';

// Then your overrides
import './custom-styles.css';
```

## Cohesive Logo

The design system includes the official Cohesive logo in both SVG and Vue component formats.

### Vue Component

**Import and use:**

```vue
<script setup>
import CohesiveLogo from '@cohesive/ui/components/CohesiveLogo';
</script>

<template>
  <!-- Default size (48px) -->
  <CohesiveLogo />

  <!-- Preset sizes -->
  <CohesiveLogo size="xs" />  <!-- 24px -->
  <CohesiveLogo size="sm" />  <!-- 32px -->
  <CohesiveLogo size="md" />  <!-- 48px (default) -->
  <CohesiveLogo size="lg" />  <!-- 64px -->
  <CohesiveLogo size="xl" />  <!-- 128px -->

  <!-- Custom pixel size -->
  <CohesiveLogo :size="96" />

  <!-- With Tailwind classes -->
  <CohesiveLogo size="lg" class="mr-3" />
</template>
```

**Props:**
- `size` (optional): `'xs' | 'sm' | 'md' | 'lg' | 'xl' | number` - Default: `'md'`
- `class` (optional): Additional CSS classes

### Raw SVG

**Import in HTML or templates:**

```html
<img src="@cohesive/ui/assets/logo.svg" alt="Cohesive Logo" width="48" height="48" />
```

**Direct file path:**
```
packages/@cohesive/ui/src/assets/cohesive-logo.svg
```

## Tailwind Configuration

The included `tailwind.config.js` extends the default Tailwind theme with:

### Custom Colors

```javascript
colors: {
  primary: {
    50: '#eff6ff',   // Lightest
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',  // Base (Cohesive brand blue)
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',  // Darkest
  }
}
```

**Usage:**
```html
<button class="bg-primary-500 hover:bg-primary-600">
  Primary Action
</button>
```

### Custom Border Radius

```javascript
borderRadius: {
  'card': '16px',     // For card containers
  'callout': '10px',  // For callouts, alerts
}
```

**Usage:**
```html
<div class="rounded-card shadow-lg">Card content</div>
<div class="rounded-callout bg-blue-50">Callout message</div>
```

## Design Tokens

### Typography Scale

| Class | Size | Line Height | Use Case |
|-------|------|-------------|----------|
| `text-xs` | 0.75rem | 1rem | Labels, captions |
| `text-sm` | 0.875rem | 1.25rem | Body text, table cells |
| `text-base` | 1rem | 1.5rem | Default body text |
| `text-lg` | 1.125rem | 1.75rem | Emphasized text |
| `text-xl` | 1.25rem | 1.75rem | Section headings |
| `text-2xl` | 1.5rem | 2rem | Page headings |

### Spacing Scale

Consistent spacing via Tailwind's default scale:
- `p-1` = 0.25rem (4px)
- `p-2` = 0.5rem (8px)
- `p-4` = 1rem (16px) - **Most common**
- `p-6` = 1.5rem (24px)
- `p-8` = 2rem (32px)

### Shadow Utilities

| Class | Use Case |
|-------|----------|
| `shadow-sm` | Subtle elevation (buttons) |
| `shadow` | Cards, panels |
| `shadow-lg` | Modals, dropdowns |
| `shadow-xl` | Popovers, tooltips |

## Component Classes

The design system provides styled base components via `global.css`:

### Buttons

```html
<button class="btn btn-primary">Primary Action</button>
<button class="btn btn-secondary">Secondary Action</button>
<button class="btn btn-danger">Delete</button>
```

Variants: `btn-primary`, `btn-secondary`, `btn-success`, `btn-danger`

### Forms

```html
<input type="text" class="input" placeholder="Enter value">
<textarea class="input" rows="4"></textarea>
<select class="input">
  <option>Option 1</option>
</select>
```

### Cards

```html
<div class="card">
  <h3 class="card-header">Title</h3>
  <div class="card-body">Content here</div>
</div>
```

### Tables

```html
<table class="table">
  <thead>
    <tr>
      <th>Column 1</th>
      <th>Column 2</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Data 1</td>
      <td>Data 2</td>
    </tr>
  </tbody>
</table>
```

## Customization

### Extending Colors

Add app-specific colors while keeping Cohesive defaults:

```javascript
// apps/your-app/tailwind.config.js
export default {
  presets: [cohesiveConfig],
  theme: {
    extend: {
      colors: {
        brand: {
          500: '#your-color',
        }
      }
    }
  }
};
```

### Overriding Components

Create custom styles that override design system defaults:

```css
/* apps/your-app/styles/overrides.css */
.btn-primary {
  @apply bg-brand-500 hover:bg-brand-600;
}
```

### Adding New Components

Use Tailwind utilities to create new component classes:

```css
/* apps/your-app/styles/components.css */
.stat-card {
  @apply bg-white rounded-card shadow p-6;
  @apply border-l-4 border-primary-500;
}
```

## Theme Mode

**Light mode is the default.** The design system uses a professional light theme out of the box, providing optimal readability and enterprise-grade aesthetics.

### Dark Mode (Opt-In)

Dark mode is available as an opt-in feature via the `.dark-mode` class:

```html
<div class="bg-white text-gray-900">
  Light mode content (default)
</div>
```

**Enable dark mode (optional):**
```javascript
// Add .dark-mode class to enable dark theme
document.documentElement.classList.add('dark-mode');

// Toggle between modes
document.documentElement.classList.toggle('dark-mode');
```

All component classes (`.card`, `.btn`, etc.) automatically adapt when `.dark-mode` is present.

**Note:** System preference detection is disabled by default (`color-scheme: light` in base.css). Apps remain in light mode unless explicitly toggled to dark mode by user action.

## Best Practices

1. **Import global styles once** - At the app entry point only
2. **Use design tokens** - Prefer CSS variables over custom hex colors
3. **Compose with Tailwind** - Use utility classes for layout, spacing
4. **Override sparingly** - Extend the design system, don't replace it
5. **Light mode first** - Design and test in light mode (default), add dark mode support only if needed
6. **Keep it DRY** - Extract repeated patterns into component classes

## File Structure

```
@cohesive/ui/
├── styles/
│   ├── global.css           # All styles (imports below)
│   ├── base.css             # Resets, root variables
│   ├── typography.css       # Text styles
│   ├── forms.css            # Input, select, textarea
│   ├── buttons.css          # Button variants
│   ├── cards.css            # Card components
│   ├── tables.css           # Table styles
│   └── primeui-overrides.css # PrimeUI customizations
├── tailwind.config.js       # Shared Tailwind config
├── package.json
└── README.md
```

## License

ISC
