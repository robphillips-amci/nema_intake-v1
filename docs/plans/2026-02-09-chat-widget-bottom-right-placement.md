# Chat Widget Bottom-Right Placement Design

**Date:** 2026-02-09
**Status:** Approved
**Scope:** UI Generator + Emergency-Mgmt App

## Overview

Position the MCP ChatWidget component in the bottom-right corner of all generated applications. This establishes the industry-standard placement pattern for AI chat assistants while maintaining accessibility and non-intrusive UX.

## Current State

The ChatWidget is currently placed in MainLayout.vue without positioning styles, resulting in upper-left placement that:
- Blocks navigation and critical header content
- Doesn't follow familiar chat widget patterns
- Creates poor UX in emergency management context

## Design Decision

**Chosen Approach:** Update UI generator to place ChatWidget with bottom-right positioning in generated MainLayout.vue files.

**Why this approach:**
- Apps can customize per-app if needed
- Establishes standard pattern through generator
- Clear migration path (regenerate UI)

## Implementation Details

### 1. Component Positioning & Styling

**Template Structure:**
```vue
<template>
  <div class="main-layout">
    <Header />
    <div class="layout-container">
      <Sidebar :entities="entities" />
      <main class="main-content">
        <router-view />
      </main>
    </div>
    <div class="chat-widget-container">
      <ChatWidget />
    </div>
  </div>
</template>
```

**CSS Styling:**
```css
.chat-widget-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}

/* Tablet and smaller */
@media (max-width: 768px) {
  .chat-widget-container {
    bottom: 16px;
    right: 16px;
  }
}

/* Mobile */
@media (max-width: 480px) {
  .chat-widget-container {
    bottom: 12px;
    right: 12px;
  }
}
```

**Key Technical Decisions:**
- **Fixed positioning:** Stays visible when scrolling
- **24px spacing:** Comfortable distance from edges (desktop)
- **Reduced spacing on mobile:** More screen real estate, easier thumb access
- **z-index: 1000:** Above main content (~1) but below modals/toasts (~1100+)
- **Simple wrapper:** Just positioning, ChatWidget handles own appearance

### 2. Responsive Behavior

**Breakpoints:**
- Desktop (>768px): 24px margins
- Tablet (≤768px): 16px margins
- Mobile (≤480px): 12px margins

**Cross-device UX:**
- Always bottom-right (consistent across breakpoints)
- ChatWidget handles panel expansion internally
- Touch targets minimum 44px for mobile
- Emergency context: Doesn't block critical header info or navigation

### 3. Generator Implementation

**Target File:** `src/generators/ui-generator.ts` (or similar)

**Changes Required:**
1. Locate `generateMainLayout()` method
2. Update template to wrap `<ChatWidget />` in positioned container
3. Add responsive positioning CSS to `<style scoped>` section
4. Ensure import statement included: `import { ChatWidget } from '@cohesive/mcp/vue';`

### 4. Migration Path for Existing Apps

**Recommended Approach:** Regenerate UI components
```bash
npm run generate:ui emergency-mgmt
```

**Why regeneration:**
- Current MainLayout.vue is standard generated code
- No custom modifications to preserve
- Clean, consistent result

**Alternative (if customized):** Manual edit of MainLayout.vue:
- Add `chat-widget-container` wrapper div
- Add positioning CSS to styles section

### 5. Documentation Updates

**Update `packages/@cohesive/mcp/README.md`:**
- Frontend integration example shows wrapper with positioning
- Include responsive CSS in code examples
- Note this as the standard platform pattern

**Update `CLAUDE.md`:**
- Add to MCP Integration section
- Reference bottom-right as default placement

## Benefits

1. **Industry Standard:** Familiar pattern reduces cognitive load
2. **Non-Intrusive:** Doesn't block critical emergency management UI
3. **Always Accessible:** Visible on scroll, consistent across pages
4. **Mobile Optimized:** Responsive margins, thumb-friendly
5. **Future Apps:** Generator ensures consistency across all new apps

## Success Criteria

- [ ] UI generator updated with new MainLayout template
- [ ] Responsive CSS included in generator output
- [ ] Emergency-mgmt app regenerated with new placement
- [ ] ChatWidget appears bottom-right on desktop (24px margins)
- [ ] Responsive margins work on tablet (16px) and mobile (12px)
- [ ] ChatWidget remains above content (z-index correct)
- [ ] Documentation updated in README and CLAUDE.md
- [ ] Design document committed to git
