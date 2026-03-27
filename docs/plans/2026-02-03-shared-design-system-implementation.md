# Shared Design System Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create a shared design system package (`@cohesive/ui`) that provides base styling for all generated applications with per-app override capability.

**Architecture:** Monorepo workspace package pattern - shared base CSS variables and Tailwind config in `packages/@cohesive/ui`, apps extend base and override via CSS cascade. Import order ensures overrides take precedence.

**Tech Stack:** Tailwind CSS, PrimeUI plugin, CSS Custom Properties, npm workspaces

---

## Task 1: Create Base Design System Package Structure

**Files:**
- Create: `packages/@cohesive/ui/package.json`
- Create: `packages/@cohesive/ui/styles/base.css`
- Create: `packages/@cohesive/ui/styles/components.css`
- Create: `packages/@cohesive/ui/styles/utilities.css`
- Create: `packages/@cohesive/ui/styles/index.css`
- Create: `packages/@cohesive/ui/README.md`
- Modify: `package.json` (root - add workspace)

**Step 1: Create package directory structure**

```bash
mkdir -p packages/@cohesive/ui/styles
```

**Step 2: Create package.json for @cohesive/ui**

File: `packages/@cohesive/ui/package.json`

```json
{
  "name": "@cohesive/ui",
  "version": "1.0.0",
  "description": "Shared design system for Cohesive platform applications",
  "type": "module",
  "main": "styles/index.css",
  "exports": {
    "./styles/*": "./styles/*",
    "./tailwind.config.js": "./tailwind.config.js"
  },
  "files": [
    "styles/**/*.css",
    "tailwind.config.js",
    "README.md"
  ],
  "keywords": ["design-system", "css", "tailwind"],
  "license": "MIT"
}
```

**Step 3: Add @cohesive/ui to root workspaces**

File: `package.json` (root)

Add to workspaces array:
```json
"workspaces": [
  "packages/*",
  "apps/*"
]
```

**Step 4: Verify workspace linking**

Run: `npm install`
Expected: Installs dependencies and links workspace packages

**Step 5: Commit**

```bash
git add packages/@cohesive/ui/package.json package.json
git commit -m "feat(ui): create @cohesive/ui design system package structure

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: Extract AMCI Design Tokens to Base CSS

**Files:**
- Create: `packages/@cohesive/ui/styles/base.css`
- Reference: `/Users/jasonsoares/dev/amci/src/client/styles/main.css`

**Step 1: Create base.css with CSS reset and design tokens**

File: `packages/@cohesive/ui/styles/base.css`

```css
/* ==========================================
   Cohesive Platform Design System - Base
   Source: AMCI project design tokens
   ========================================== */

html {
  font-size: 14px;
}

:root {
  /* ==========================================
     Raw RGB values for opacity composition
     Usage: rgba(var(--slate-400-rgb), 0.1)
     ========================================== */
  --slate-400-rgb: 148, 163, 184;
  --slate-900-rgb: 15, 23, 42;
  --slate-100-rgb: 241, 245, 249;
  --white-rgb: 255, 255, 255;

  /* Light mode (default) */
  --bg-primary: #fafbfc;
  --bg-card: #ffffff;
  --bg-card-hover: #f8f9fa;
  --border-color: rgba(var(--slate-900-rgb), 0.12);
  --text-primary: #1e293b;
  --text-secondary: #334155;
  --text-muted: #64748b;
  --accent-green: #16a34a;
  --accent-green-dark: #15803d;
  --accent-blue: #2563eb;
  --accent-yellow: #ca8a04;
  --accent-red: #dc2626;

  /* Quality status scales - 3-point (coarse) */
  --quality-3-1: #ef4444;
  --quality-3-2: #eab308;
  --quality-3-3: #22c55e;
  --quality-3-1-bg: rgba(239, 68, 68, 0.12);
  --quality-3-2-bg: rgba(234, 179, 8, 0.12);
  --quality-3-3-bg: rgba(34, 197, 94, 0.12);
  --quality-3-1-border: rgba(239, 68, 68, 0.5);
  --quality-3-2-border: rgba(234, 179, 8, 0.5);
  --quality-3-3-border: rgba(34, 197, 94, 0.5);

  /* Quality status scales - 5-point */
  --quality-5-1: #ef4444;
  --quality-5-2: #f97316;
  --quality-5-3: #eab308;
  --quality-5-4: #84cc16;
  --quality-5-5: #22c55e;
  --quality-5-1-bg: rgba(239, 68, 68, 0.12);
  --quality-5-2-bg: rgba(249, 115, 22, 0.12);
  --quality-5-3-bg: rgba(234, 179, 8, 0.12);
  --quality-5-4-bg: rgba(132, 204, 22, 0.12);
  --quality-5-5-bg: rgba(34, 197, 94, 0.12);
  --quality-5-1-border: rgba(239, 68, 68, 0.5);
  --quality-5-2-border: rgba(249, 115, 22, 0.5);
  --quality-5-3-border: rgba(234, 179, 8, 0.5);
  --quality-5-4-border: rgba(132, 204, 22, 0.5);
  --quality-5-5-border: rgba(34, 197, 94, 0.5);

  /* Semantic quality aliases for common use cases */
  --quality-excellent: var(--quality-5-5);
  --quality-excellent-bg: var(--quality-5-5-bg);
  --quality-excellent-border: var(--quality-5-5-border);
  --quality-above-target: var(--quality-5-4);
  --quality-above-target-bg: var(--quality-5-4-bg);
  --quality-above-target-border: var(--quality-5-4-border);
  --quality-on-target: var(--quality-5-3);
  --quality-on-target-bg: var(--quality-5-3-bg);
  --quality-on-target-border: var(--quality-5-3-border);
  --quality-below-target: var(--quality-5-2);
  --quality-below-target-bg: var(--quality-5-2-bg);
  --quality-below-target-border: var(--quality-5-2-border);
  --quality-critical: var(--quality-5-1);
  --quality-critical-bg: var(--quality-5-1-bg);
  --quality-critical-border: var(--quality-5-1-border);
}

/* Dark mode variables - using neutral dark grays */
.dark-mode {
  --bg-primary: #18181b;
  --bg-card: #27272a;
  --bg-card-hover: #3f3f46;
  --border-color: rgba(var(--white-rgb), 0.1);
  --text-primary: #fafafa;
  --text-secondary: #d4d4d8;
  --text-muted: #a1a1aa;
  --accent-green: #22c55e;
  --accent-green-dark: #16a34a;
  --accent-blue: #3b82f6;
  --accent-yellow: #eab308;
  --accent-red: #ef4444;

  /* Quality status - slightly brighter for dark backgrounds */
  --quality-3-1: #f87171;
  --quality-3-2: #facc15;
  --quality-3-3: #4ade80;
  --quality-3-1-bg: rgba(248, 113, 113, 0.15);
  --quality-3-2-bg: rgba(250, 204, 21, 0.15);
  --quality-3-3-bg: rgba(74, 222, 128, 0.15);
  --quality-3-1-border: rgba(248, 113, 113, 0.6);
  --quality-3-2-border: rgba(250, 204, 21, 0.6);
  --quality-3-3-border: rgba(74, 222, 128, 0.6);

  --quality-5-1: #f87171;
  --quality-5-2: #fb923c;
  --quality-5-3: #facc15;
  --quality-5-4: #a3e635;
  --quality-5-5: #4ade80;
  --quality-5-1-bg: rgba(248, 113, 113, 0.15);
  --quality-5-2-bg: rgba(251, 146, 60, 0.15);
  --quality-5-3-bg: rgba(250, 204, 21, 0.15);
  --quality-5-4-bg: rgba(163, 230, 53, 0.15);
  --quality-5-5-bg: rgba(74, 222, 128, 0.15);
  --quality-5-1-border: rgba(248, 113, 113, 0.6);
  --quality-5-2-border: rgba(251, 146, 60, 0.6);
  --quality-5-3-border: rgba(250, 204, 21, 0.6);
  --quality-5-4-border: rgba(163, 230, 53, 0.6);
  --quality-5-5-border: rgba(74, 222, 128, 0.6);
}

/* Base styles - global reset */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  transition: background-color 0.2s ease, color 0.2s ease;
}

/* Horizontal divider - full width separator */
.divider {
  height: 1px;
  background: var(--border-color);
}

/* Vertical divider - for inline toolbar separation */
.divider-v {
  width: 1px;
  height: 1.5rem;
  background: var(--border-color);
}

#app {
  min-height: 100vh;
}
```

**Step 2: Commit**

```bash
git add packages/@cohesive/ui/styles/base.css
git commit -m "feat(ui): add base CSS design tokens from AMCI project

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Add Component Patterns from AMCI

**Files:**
- Create: `packages/@cohesive/ui/styles/components.css`

**Step 1: Create components.css with reusable patterns**

File: `packages/@cohesive/ui/styles/components.css`

```css
/* ==========================================
   Cohesive Platform - Component Patterns
   Source: AMCI registration pages
   ========================================== */

/* Card Pattern */
.card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 1.1rem 1rem;
  border: 1px solid var(--border-color);
  box-shadow: 0 8px 16px color-mix(in srgb, var(--slate-900-rgb) 3%, transparent);
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.card:hover {
  border-color: var(--accent-blue);
  box-shadow: 0 12px 24px color-mix(in srgb, var(--slate-900-rgb) 8%, transparent);
}

.card-title {
  font-weight: 600;
  margin-bottom: 0.25rem;
  font-size: 1rem;
}

.card-body {
  font-size: 1rem;
  color: var(--text-muted);
  margin: 0;
}

/* Hero Section Pattern */
.hero {
  padding-top: 2rem;
  padding-bottom: 2.5rem;
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2.5fr);
  gap: 2.3rem;
  align-items: center;
}

.hero-title {
  font-size: clamp(1.8rem, 3vw, 2.3rem);
  line-height: 1.2;
  margin-bottom: 0.6rem;
  text-wrap: balance;
}

.hero-body {
  font-size: 1rem;
  color: var(--text-muted);
  max-width: 34rem;
  margin-bottom: 1.25rem;
}

/* Callout Card Pattern */
.callout-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 0.875rem 1rem;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
  transition: all 0.2s ease;
}

.callout-card:hover {
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.06);
  border-color: var(--accent-blue);
  transform: translateX(2px);
}

.callout-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--accent-blue) 15%, transparent);
  color: var(--accent-blue);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.callout-title {
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-primary);
  line-height: 1.2;
}

.callout-text {
  font-size: 0.8rem;
  color: var(--text-muted);
  line-height: 1.3;
}

/* Step Card Pattern */
.step-card {
  background: transparent;
  border-radius: 8px;
  padding: 1.5rem;
  border: 1px solid var(--border-color);
  font-size: 1rem;
  color: var(--text-muted);
}

.step-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: .9rem;
  text-transform: uppercase;
  font-weight: 600;
  padding: 0 0.5rem;
  color: var(--text-muted);
}

.step-number {
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 999px;
  background: var(--accent-blue);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
  color: white;
}

/* Section Pattern */
.section {
  margin-bottom: 2.5rem;
}

.section-header {
  margin-bottom: 1rem;
}

.section-title {
  font-size: 1.15rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.section-subtitle {
  font-size: 0.9rem;
  color: var(--text-muted);
  max-width: 32rem;
}

/* Grid Patterns */
.card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.2rem;
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.9rem;
}

/* Responsive breakpoints */
@media (max-width: 960px) {
  .card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 840px) {
  .hero {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

@media (max-width: 780px) {
  .steps-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
}
```

**Step 2: Commit**

```bash
git add packages/@cohesive/ui/styles/components.css
git commit -m "feat(ui): add component patterns from AMCI project

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Add Utility Classes

**Files:**
- Create: `packages/@cohesive/ui/styles/utilities.css`

**Step 1: Create utilities.css with helper classes**

File: `packages/@cohesive/ui/styles/utilities.css`

```css
/* ==========================================
   Cohesive Platform - Utility Classes
   ========================================== */

/* Link styles */
.link {
  color: var(--accent-blue);
  text-decoration: none;
  transition: color 0.2s ease;
}

.link:hover {
  text-decoration: underline;
}

/* Entity list pattern (for generated CRUD views) */
.entity-list {
  padding: 1.5rem;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.list-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  text-transform: capitalize;
}

/* Form utilities */
.form-section {
  margin-bottom: 2rem;
}

.form-section-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: var(--text-primary);
}

/* Status badges using quality colors */
.status-critical {
  background: var(--quality-critical-bg);
  color: var(--quality-critical);
  border: 1px solid var(--quality-critical-border);
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-warning {
  background: var(--quality-on-target-bg);
  color: var(--quality-on-target);
  border: 1px solid var(--quality-on-target-border);
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-success {
  background: var(--quality-excellent-bg);
  color: var(--quality-excellent);
  border: 1px solid var(--quality-excellent-border);
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 500;
}

/* Loading state */
.loading-spinner {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 3rem;
  color: var(--text-muted);
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: 3rem 1.5rem;
  color: var(--text-muted);
}

.empty-state-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-primary);
}

.empty-state-text {
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}
```

**Step 2: Commit**

```bash
git add packages/@cohesive/ui/styles/utilities.css
git commit -m "feat(ui): add utility classes for common patterns

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Create Main Index File

**Files:**
- Create: `packages/@cohesive/ui/styles/index.css`

**Step 1: Create index.css that imports all styles**

File: `packages/@cohesive/ui/styles/index.css`

```css
/* ==========================================
   Cohesive Platform Design System
   Main Entry Point
   ========================================== */

@import './base.css';
@import './components.css';
@import './utilities.css';
```

**Step 2: Commit**

```bash
git add packages/@cohesive/ui/styles/index.css
git commit -m "feat(ui): add main index file for design system

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: Add Tailwind Configuration

**Files:**
- Create: `packages/@cohesive/ui/tailwind.config.js`
- Modify: `packages/@cohesive/ui/package.json` (add Tailwind peer dependency)

**Step 1: Install Tailwind as dev dependency**

```bash
cd packages/@cohesive/ui
npm install --save-peer tailwindcss tailwindcss-primeui
cd ../..
```

**Step 2: Create base Tailwind config**

File: `packages/@cohesive/ui/tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        }
      },
      borderRadius: {
        'card': '16px',
        'callout': '10px',
      }
    }
  },
  plugins: []
};
```

**Step 3: Update package.json with peer dependencies**

File: `packages/@cohesive/ui/package.json`

Add peerDependencies section:
```json
{
  "name": "@cohesive/ui",
  "version": "1.0.0",
  "description": "Shared design system for Cohesive platform applications",
  "type": "module",
  "main": "styles/index.css",
  "exports": {
    "./styles/*": "./styles/*",
    "./tailwind.config.js": "./tailwind.config.js"
  },
  "files": [
    "styles/**/*.css",
    "tailwind.config.js",
    "README.md"
  ],
  "peerDependencies": {
    "tailwindcss": "^3.4.0",
    "tailwindcss-primeui": "^0.3.0"
  },
  "keywords": ["design-system", "css", "tailwind"],
  "license": "MIT"
}
```

**Step 4: Run npm install to update lockfile**

Run: `npm install`
Expected: Updates package-lock.json with new peer dependencies

**Step 5: Commit**

```bash
git add packages/@cohesive/ui/tailwind.config.js packages/@cohesive/ui/package.json package-lock.json
git commit -m "feat(ui): add Tailwind configuration with peer dependencies

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Write Design System Documentation

**Files:**
- Create: `packages/@cohesive/ui/README.md`

**Step 1: Create comprehensive README**

File: `packages/@cohesive/ui/README.md`

```markdown
# @cohesive/ui - Cohesive Platform Design System

Shared design system for all Cohesive platform applications. Provides base styling, component patterns, and design tokens extracted from the AMCI project.

## Features

- **CSS Custom Properties** - Design tokens for colors, typography, spacing
- **Quality Status Scales** - 3-point, 5-point semantic color systems
- **Dark Mode Support** - CSS variable-based theming
- **Component Patterns** - Cards, hero sections, callouts, steps
- **Tailwind Integration** - Base config for apps to extend
- **Override Mechanism** - Per-app customization via CSS cascade

## Installation

This package is part of the Cohesive monorepo and installed automatically via npm workspaces.

For apps generated by the Cohesive platform:

```json
{
  "dependencies": {
    "@cohesive/ui": "workspace:*"
  }
}
```

## Usage

### Basic Setup

Import the base design system in your app's main entry point:

```typescript
// apps/your-app/generated/runtime/ui/main.ts
import '@cohesive/ui/styles/index.css';
import 'primeicons/primeicons.css';
```

### With App Overrides

To customize the design system for your app:

```typescript
// apps/your-app/generated/runtime/ui/main.ts
import '@cohesive/ui/styles/index.css';      // 1. Base (first)
import '../../../custom/styles/theme.css';   // 2. Overrides (second)
import 'primeicons/primeicons.css';          // 3. Icons (last)
```

### Tailwind Configuration

Extend the base Tailwind config:

```javascript
// apps/your-app/tailwind.config.js
import baseConfig from '@cohesive/ui/tailwind.config.js';

export default {
  ...baseConfig,
  content: [
    './generated/web/**/*.{vue,js,ts}',
    './custom/**/*.{vue,js,ts}'
  ],
  theme: {
    extend: {
      ...baseConfig.theme.extend,
      // App-specific extensions
      colors: {
        ...baseConfig.theme.extend.colors,
        incident: {
          critical: 'var(--incident-critical)',
          high: 'var(--incident-high)'
        }
      }
    }
  }
};
```

## Design Tokens

### Colors

**Semantic Colors:**
```css
--bg-primary       /* Primary background */
--bg-card          /* Card/surface background */
--text-primary     /* Primary text color */
--text-secondary   /* Secondary text */
--text-muted       /* Muted text */
--accent-blue      /* Primary accent */
--accent-green     /* Success/positive */
--accent-red       /* Error/critical */
--accent-yellow    /* Warning/caution */
```

**Quality Status Scales:**
```css
/* 3-point scale */
--quality-3-1      /* Critical (red) */
--quality-3-2      /* Warning (yellow) */
--quality-3-3      /* Success (green) */

/* 5-point scale */
--quality-5-1      /* Critical */
--quality-5-2      /* Below target */
--quality-5-3      /* On target */
--quality-5-4      /* Above target */
--quality-5-5      /* Excellent */

/* Semantic aliases */
--quality-critical
--quality-below-target
--quality-on-target
--quality-above-target
--quality-excellent
```

Each quality level includes background and border variants:
```css
--quality-5-1-bg
--quality-5-1-border
```

### Component Classes

**Cards:**
```html
<div class="card">
  <div class="card-title">Title</div>
  <div class="card-body">Content</div>
</div>
```

**Callout Cards:**
```html
<div class="callout-card">
  <div class="callout-icon">Icon</div>
  <div>
    <div class="callout-title">Title</div>
    <div class="callout-text">Description</div>
  </div>
</div>
```

**Hero Sections:**
```html
<section class="hero">
  <div>
    <h1 class="hero-title">Title</h1>
    <p class="hero-body">Description</p>
  </div>
</section>
```

**Step Cards:**
```html
<fieldset class="step-card">
  <legend class="step-label">
    <span class="step-number">1</span>
    Step Name
  </legend>
  Content
</fieldset>
```

## Customization

### Override Design Tokens

Create `custom/styles/theme.css` in your app:

```css
:root {
  /* Override base colors */
  --bg-primary: #f8f9fa;
  --accent-blue: #2563eb;

  /* Add app-specific tokens */
  --incident-critical: #dc2626;
  --incident-high: #ea580c;
}
```

### Override Components

Create `custom/styles/components.css` in your app:

```css
.card {
  border-radius: 12px;  /* Override base card radius */
}

.app-specific-component {
  /* Your custom component styles */
}
```

## Dark Mode

The design system includes dark mode support via `.dark-mode` class:

```javascript
// Toggle dark mode
document.documentElement.classList.toggle('dark-mode');
```

All color tokens automatically adjust for dark mode.

## Best Practices

1. **Import Order Matters** - Always import base styles before overrides
2. **Use CSS Variables** - Reference tokens, don't hardcode colors
3. **Extend, Don't Replace** - Override specific tokens, keep base intact
4. **Quality Scales** - Use semantic names for status colors
5. **Component Classes** - Use provided patterns before creating new ones

## Source

Design tokens and component patterns extracted from the AMCI project registration pages. Refined for platform-wide reuse across all Cohesive applications.

## License

MIT
```

**Step 2: Commit**

```bash
git add packages/@cohesive/ui/README.md
git commit -m "docs(ui): add comprehensive design system documentation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: Update Emergency-Mgmt App Dependencies

**Files:**
- Modify: `apps/emergency-mgmt/package.json`

**Step 1: Add @cohesive/ui dependency**

File: `apps/emergency-mgmt/package.json`

Add to dependencies:
```json
{
  "dependencies": {
    "@cohesive/ui": "workspace:*",
    "@primeuix/themes": "^2.0.3",
    "axios": "^1.6.0",
    "cors": "^2.8.5",
    "dotenv": "^17.2.3",
    "express": "^5.2.1",
    "pg": "^8.17.2",
    "primeicons": "^7.0.0",
    "primevue": "^4.5.4",
    "uuid": "^13.0.0",
    "vue": "^3.4.0",
    "vue-router": "^4.3.0",
    "zod": "^4.3.5"
  },
  "devDependencies": {
    "@types/cors": "^2.8.19",
    "@types/express": "^5.0.6",
    "@types/node": "^25.0.10",
    "@types/pg": "^8.16.0",
    "@vitejs/plugin-vue": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "tailwindcss-primeui": "^0.3.0",
    "tsx": "^4.21.0",
    "typescript": "^5.9.3",
    "vite": "^5.4.21",
    "vue-tsc": "^1.8.27"
  }
}
```

**Step 2: Install dependencies**

Run: `npm install`
Expected: Installs @cohesive/ui and Tailwind dependencies

**Step 3: Commit**

```bash
git add apps/emergency-mgmt/package.json package-lock.json
git commit -m "feat(emergency-mgmt): add @cohesive/ui and Tailwind dependencies

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: Create App Theme Override Structure

**Files:**
- Create: `apps/emergency-mgmt/custom/styles/theme.css`
- Create: `apps/emergency-mgmt/custom/styles/components.css`

**Step 1: Create custom styles directory**

```bash
mkdir -p apps/emergency-mgmt/custom/styles
```

**Step 2: Create theme overrides**

File: `apps/emergency-mgmt/custom/styles/theme.css`

```css
/* ==========================================
   Emergency Management App - Theme Overrides
   ========================================== */

:root {
  /* Emergency-specific color scheme */
  --accent-blue: #2563eb;

  /* Incident severity colors */
  --incident-critical: #dc2626;
  --incident-high: #ea580c;
  --incident-medium: #ca8a04;
  --incident-low: #65a30d;
  --incident-minimal: #16a34a;

  /* Map quality scales to incident severity */
  --severity-critical: var(--quality-5-1);
  --severity-critical-bg: var(--quality-5-1-bg);
  --severity-critical-border: var(--quality-5-1-border);

  --severity-high: var(--quality-5-2);
  --severity-high-bg: var(--quality-5-2-bg);
  --severity-high-border: var(--quality-5-2-border);

  --severity-medium: var(--quality-5-3);
  --severity-medium-bg: var(--quality-5-3-bg);
  --severity-medium-border: var(--quality-5-3-border);

  --severity-low: var(--quality-5-4);
  --severity-low-bg: var(--quality-5-4-bg);
  --severity-low-border: var(--quality-5-4-border);

  --severity-minimal: var(--quality-5-5);
  --severity-minimal-bg: var(--quality-5-5-bg);
  --severity-minimal-border: var(--quality-5-5-border);
}

/* Dark mode overrides for emergency theme */
.dark-mode {
  --bg-primary: #0f172a;  /* Darker for emergency operations */
}
```

**Step 3: Create component overrides placeholder**

File: `apps/emergency-mgmt/custom/styles/components.css`

```css
/* ==========================================
   Emergency Management App - Component Overrides
   ========================================== */

/* Add app-specific component styles here */

/* Example: Custom incident card styling */
.incident-card-critical {
  border-left: 4px solid var(--incident-critical);
}

.incident-card-high {
  border-left: 4px solid var(--incident-high);
}

.incident-card-medium {
  border-left: 4px solid var(--incident-medium);
}
```

**Step 4: Commit**

```bash
git add apps/emergency-mgmt/custom/styles/
git commit -m "feat(emergency-mgmt): add theme and component override structure

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: Create Tailwind Config for Emergency-Mgmt

**Files:**
- Create: `apps/emergency-mgmt/tailwind.config.js`

**Step 1: Create Tailwind config extending base**

File: `apps/emergency-mgmt/tailwind.config.js`

```javascript
import baseConfig from '@cohesive/ui/tailwind.config.js';

/** @type {import('tailwindcss').Config} */
export default {
  ...baseConfig,
  content: [
    './generated/web/**/*.{vue,js,ts}',
    './generated/runtime/ui/**/*.{vue,js,ts}',
    './custom/**/*.{vue,js,ts}'
  ],
  theme: {
    extend: {
      ...baseConfig.theme.extend,
      colors: {
        ...baseConfig.theme.extend.colors,
        incident: {
          critical: 'var(--incident-critical)',
          high: 'var(--incident-high)',
          medium: 'var(--incident-medium)',
          low: 'var(--incident-low)',
          minimal: 'var(--incident-minimal)'
        }
      }
    }
  },
  plugins: [
    require('tailwindcss-primeui')
  ]
};
```

**Step 2: Commit**

```bash
git add apps/emergency-mgmt/tailwind.config.js
git commit -m "feat(emergency-mgmt): add Tailwind config extending base design system

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 11: Update Emergency-Mgmt main.ts with Design System Imports

**Files:**
- Modify: `apps/emergency-mgmt/generated/runtime/ui/main.ts`

**Step 1: Update main.ts with correct import order**

File: `apps/emergency-mgmt/generated/runtime/ui/main.ts`

```typescript
import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';

// Import order is critical: base → overrides → icons
// 1. Base design system (FIRST)
import '@cohesive/ui/styles/index.css';

// 2. App overrides (SECOND - overwrites base)
import '../../../custom/styles/theme.css';
import '../../../custom/styles/components.css';

// 3. PrimeIcons (LAST)
import 'primeicons/primeicons.css';

import App from './App.vue';
import router from '../../web/router/index.js';

const app = createApp(App);
app.use(PrimeVue, {
  theme: {
    preset: Aura
  }
});
app.use(router);
app.mount('#app');
```

**Step 2: Commit**

```bash
git add apps/emergency-mgmt/generated/runtime/ui/main.ts
git commit -m "feat(emergency-mgmt): integrate design system with correct import order

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 12: Update Emergency-Mgmt App.vue to Remove Redundant Styles

**Files:**
- Modify: `apps/emergency-mgmt/generated/runtime/ui/App.vue`

**Step 1: Simplify App.vue (base styles now in design system)**

File: `apps/emergency-mgmt/generated/runtime/ui/App.vue`

```vue
<template>
  <router-view />
</template>

<script setup lang="ts">
// Root app component
// Global styles provided by @cohesive/ui design system
</script>

<style>
/* App-specific global styles only (base styles in @cohesive/ui) */
</style>
```

**Step 2: Commit**

```bash
git add apps/emergency-mgmt/generated/runtime/ui/App.vue
git commit -m "refactor(emergency-mgmt): remove redundant styles (now in design system)

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 13: Test Design System Integration

**Files:**
- Test: `apps/emergency-mgmt/generated/web/components/incidents/IncidentList.vue`

**Step 1: Start dev server**

```bash
cd apps/emergency-mgmt
npm run dev
```

Expected: Server starts without CSS errors

**Step 2: Open browser and verify styling**

Navigate to: `http://localhost:5173/incidents`

Expected:
- Page loads with new design system styles
- Cards have proper border-radius and shadows
- Colors match AMCI design tokens
- Text is readable with proper contrast
- No flash of unstyled content

**Step 3: Test override mechanism**

Edit: `apps/emergency-mgmt/custom/styles/theme.css`

Change:
```css
:root {
  --bg-primary: #fffacd;  /* Light yellow - easy to spot */
}
```

Expected: Background color changes to light yellow (confirms overrides work)

**Step 4: Revert test change**

Change back:
```css
:root {
  --bg-primary: #fafbfc;  /* Original */
}
```

**Step 5: Stop dev server**

Press: `Ctrl+C`

---

## Task 14: Update UIGenerator to Inject Design System Imports

**Files:**
- Modify: `src/generators/ui.ts` (or appropriate generator file)
- Reference existing UIGenerator implementation

**Step 1: Find UIGenerator file**

Run: `find src -name "*ui*generator*.ts" -o -name "*ui*.ts" | grep -i generator`
Expected: Shows path to UIGenerator

**Step 2: Read current UIGenerator implementation**

Run: `cat <path-to-ui-generator>`
Expected: Shows current generator code

**Step 3: Update main.ts generation to include design system imports**

Modify the `generateMainTs()` method (or equivalent) to output:

```typescript
import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';

// Import order is critical: base → overrides → icons
// 1. Base design system (FIRST)
import '@cohesive/ui/styles/index.css';

// 2. App overrides (SECOND - overwrites base)
import '../../../custom/styles/theme.css';
import '../../../custom/styles/components.css';

// 3. PrimeIcons (LAST)
import 'primeicons/primeicons.css';

import App from './App.vue';
import router from '../../web/router/index.js';

const app = createApp(App);
app.use(PrimeVue, {
  theme: {
    preset: Aura
  }
});
app.use(router);
app.mount('#app');
```

**Step 4: Update package.json generation to include dependencies**

Ensure generated `package.json` includes:
```json
{
  "dependencies": {
    "@cohesive/ui": "workspace:*"
  },
  "devDependencies": {
    "tailwindcss": "^3.4.0",
    "tailwindcss-primeui": "^0.3.0"
  }
}
```

**Step 5: Run generator tests**

Run: `npm test -- src/generators/ui.test.ts`
Expected: Tests pass with new import structure

**Step 6: Commit**

```bash
git add src/generators/ui.ts src/generators/ui.test.ts
git commit -m "feat(generator): inject design system imports in generated UI

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 15: Update App Bootstrap to Create Custom Styles Directory

**Files:**
- Modify: `src/cli/init-app.ts` (or bootstrap script)

**Step 1: Find app initialization script**

Run: `find src -name "*init*.ts" -o -name "*bootstrap*.ts" | grep -E "(init|bootstrap)"`
Expected: Shows app initialization script

**Step 2: Read current initialization logic**

Run: `cat <path-to-init-script>`
Expected: Shows current bootstrap code

**Step 3: Add custom/styles directory creation**

Add after package.json creation:

```typescript
// Create custom styles directory structure
const customStylesDir = join(appDir, 'custom', 'styles');
await mkdir(customStylesDir, { recursive: true });

// Create placeholder theme.css
const themeCss = `/* ==========================================
   ${appName} - Theme Overrides
   ========================================== */

:root {
  /* Override design tokens here */
  /* Example: --bg-primary: #f0f0f0; */
}
`;
await writeFile(join(customStylesDir, 'theme.css'), themeCss);

// Create placeholder components.css
const componentsCss = `/* ==========================================
   ${appName} - Component Overrides
   ========================================== */

/* Add app-specific component styles here */
`;
await writeFile(join(customStylesDir, 'components.css'), componentsCss);
```

**Step 4: Commit**

```bash
git add src/cli/init-app.ts
git commit -m "feat(bootstrap): create custom/styles directory during app init

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 16: Update Root Package Workspaces

**Files:**
- Modify: `package.json` (root)

**Step 1: Verify workspaces includes packages/***

File: `package.json` (root)

Ensure workspaces array includes:
```json
{
  "workspaces": [
    "packages/*",
    "apps/*"
  ]
}
```

**Step 2: Run npm install to link workspaces**

Run: `npm install`
Expected: Links @cohesive/ui to all apps

**Step 3: Verify workspace linking**

Run: `npm ls @cohesive/ui --workspace=emergency-mgmt`
Expected: Shows @cohesive/ui linked via workspace

**Step 4: Commit if changes made**

```bash
git add package.json package-lock.json
git commit -m "chore: verify workspace configuration for design system

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 17: Update CLAUDE.md with Design System Documentation

**Files:**
- Modify: `CLAUDE.md`

**Step 1: Add design system section to CLAUDE.md**

Add after "Monorepo Structure" section:

```markdown
## Design System (@cohesive/ui)

This platform includes a shared design system package that provides base styling for all generated applications.

### Architecture

```
packages/@cohesive/ui/              # Shared design system
  ├── styles/
  │   ├── base.css                  # Design tokens, CSS variables
  │   ├── components.css            # Reusable patterns (cards, hero, etc.)
  │   ├── utilities.css             # Utility classes
  │   └── index.css                 # Main export
  └── tailwind.config.js            # Base Tailwind config

apps/{app}/custom/styles/           # Per-app overrides
  ├── theme.css                     # Override CSS variables
  └── components.css                # App-specific components
```

### Import Order (Critical)

```typescript
// Generated apps/*/generated/runtime/ui/main.ts
import '@cohesive/ui/styles/index.css';      // 1. Base (first)
import '../../../custom/styles/theme.css';   // 2. Overrides (second)
import 'primeicons/primeicons.css';          // 3. Icons (last)
```

CSS cascade ensures overrides take precedence.

### Design Tokens

**Key Variables:**
- `--bg-primary`, `--bg-card` - Background colors
- `--text-primary`, `--text-muted` - Text colors
- `--accent-blue`, `--accent-green`, `--accent-red` - Accent colors
- `--quality-5-1` through `--quality-5-5` - 5-point status scale
- `--quality-critical`, `--quality-excellent` - Semantic aliases

**Component Classes:**
- `.card`, `.callout-card`, `.step-card` - Card patterns
- `.hero`, `.section`, `.card-grid` - Layout patterns
- `.link`, `.entity-list`, `.list-header` - Utility classes

### Per-App Customization

Apps can override design tokens in `custom/styles/theme.css`:

```css
:root {
  --bg-primary: #f8f9fa;        /* Override base */
  --app-specific: #custom;      /* Add new tokens */
}
```

### Generator Integration

**UIGenerator responsibilities:**
1. Add `@cohesive/ui` dependency to `package.json`
2. Generate correct import order in `main.ts`
3. Generate `tailwind.config.js` extending base

**Bootstrap responsibilities:**
1. Create `custom/styles/` directory
2. Copy placeholder `theme.css` and `components.css`

### Quality Scales

The design system includes 3-point and 5-point quality scales from AMCI:

**5-Point Scale:**
- `--quality-5-1` (Critical) - Red
- `--quality-5-2` (Below Target) - Orange
- `--quality-5-3` (On Target) - Yellow
- `--quality-5-4` (Above Target) - Light Green
- `--quality-5-5` (Excellent) - Green

Each includes `-bg` and `-border` variants for badges/pills.

**Usage in apps:**
```css
/* Map to domain concepts */
--incident-critical: var(--quality-5-1);
--incident-high: var(--quality-5-2);
--incident-medium: var(--quality-5-3);
--incident-low: var(--quality-5-4);
--incident-minimal: var(--quality-5-5);
```

### Source

Design tokens and component patterns extracted from AMCI project registration pages. Refined for platform-wide consistency across all Cohesive applications.

### Documentation

See `packages/@cohesive/ui/README.md` for complete design system documentation.
```

**Step 2: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: add design system section to CLAUDE.md

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 18: Final Verification and Testing

**Files:**
- Test: All generated apps use design system

**Step 1: Regenerate emergency-mgmt UI to test generator changes**

```bash
npm run generate:ui emergency-mgmt
```

Expected: Regenerates with design system imports

**Step 2: Start emergency-mgmt dev server**

```bash
cd apps/emergency-mgmt
npm run dev
```

Expected: Server starts without errors

**Step 3: Visual verification**

Navigate to: `http://localhost:5173`

Verify:
- ✅ Design tokens applied (colors, typography)
- ✅ Component patterns work (cards have proper styling)
- ✅ Responsive layouts function
- ✅ No console errors
- ✅ Override mechanism works (custom theme.css applied)

**Step 4: Test dark mode (if implemented)**

Open browser console:
```javascript
document.documentElement.classList.toggle('dark-mode');
```

Expected: Colors switch to dark mode palette

**Step 5: Stop dev server**

Press: `Ctrl+C`

**Step 6: Run platform tests**

```bash
npm test
```

Expected: All tests pass (396+ tests)

---

## Success Criteria

- [ ] `@cohesive/ui` package created with complete design system
- [ ] AMCI design tokens extracted to base.css
- [ ] Component patterns (cards, hero, callouts, steps) available
- [ ] Tailwind config provides base for apps to extend
- [ ] Emergency-mgmt app integrates design system successfully
- [ ] Override mechanism works (custom theme.css applies)
- [ ] UIGenerator injects correct imports in main.ts
- [ ] Bootstrap creates custom/styles directory structure
- [ ] Import order ensures overrides take precedence
- [ ] Visual regression: emergency-mgmt looks professional
- [ ] Documentation complete (README, CLAUDE.md)
- [ ] All platform tests pass

## Notes

- Import order is critical: base → overrides → icons
- CSS cascade handles precedence (later imports override earlier)
- Quality scales map well to emergency management (incident severity)
- Dark mode support valuable for 24/7 operations
- Monorepo workspace pattern ensures single source of truth

## Future Enhancements

- Vue component library (not just CSS)
- Storybook for component documentation
- Design tokens as TypeScript types
- Automated visual regression tests
- Additional color themes (medical, fire, police)
