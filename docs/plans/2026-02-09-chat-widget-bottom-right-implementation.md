# Chat Widget Bottom-Right Placement Implementation Plan

> **Status:** ✅ **IMPLEMENTED** (2026-02-10)
> **PR:** #10 - https://github.com/amciweb/prototype/pull/10
> **Outcome:** Successfully positioned ChatWidget in bottom-right corner with responsive margins. All 5 tasks completed, tests passing, MCP integration fully functional.

---

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Update UI generator to position ChatWidget in bottom-right corner with responsive margins for all generated applications.

**Architecture:** Modify `UIGenerator.generateMainLayout()` method to wrap ChatWidget in positioned container with fixed bottom-right placement and responsive breakpoints.

**Tech Stack:** TypeScript, Vue 3, Vitest

---

## Task 1: Add ChatWidget Container to MainLayout Generator

**Files:**
- Modify: `src/generators/ui-generator.ts:1737-1787`
- Test: `tests/generators/ui-generator.test.ts`

**Step 1: Write failing test for ChatWidget container**

Add test at end of `tests/generators/ui-generator.test.ts`:

```typescript
describe('ChatWidget Integration', () => {
  it('should wrap ChatWidget in positioned container', () => {
    const manifest: EntityManifest = {
      entity: 'Incident',
      namespace: 'test',
      fields: [{ name: 'title', type: 'string', required: true }],
      capabilities: [],
    };

    const generator = new UIGenerator([manifest]);
    const files = generator.generateFiles();
    const layoutFile = files.find(f => f.filename === 'layouts/MainLayout.vue');

    expect(layoutFile).toBeDefined();
    expect(layoutFile?.content).toContain('<div class="chat-widget-container">');
    expect(layoutFile?.content).toContain('<ChatWidget />');
    expect(layoutFile?.content).toContain('</div>');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/generators/ui-generator.test.ts -t "should wrap ChatWidget in positioned container"`

Expected: FAIL with "expected undefined to be defined" or missing content

**Step 3: Update MainLayout template to include ChatWidget container**

In `src/generators/ui-generator.ts`, update the template to include ChatWidget with container.

**Step 4: Run test to verify template update passes**

Run: `npm test -- tests/generators/ui-generator.test.ts -t "should wrap ChatWidget in positioned container"`

Expected: PASS

**Step 5: Commit template changes**

```bash
git add src/generators/ui-generator.ts tests/generators/ui-generator.test.ts
git commit -m "feat(ui-gen): add ChatWidget container to MainLayout template"
```

---

## Task 2: Add Responsive Positioning CSS

**Files:**
- Modify: `src/generators/ui-generator.ts:1765-1784`
- Test: `tests/generators/ui-generator.test.ts`

**Step 1: Write failing test for positioning CSS**

Add responsive CSS test with checks for fixed positioning, margins, and media queries.

**Step 2: Run test to verify it fails**

Expected: FAIL with missing CSS properties

**Step 3: Add positioning CSS to styles section**

Add CSS for `.chat-widget-container` with fixed positioning (bottom: 24px, right: 24px, z-index: 1000) and responsive media queries.

**Step 4: Run test to verify CSS passes**

Expected: PASS

**Step 5: Commit CSS changes**

```bash
git add src/generators/ui-generator.ts tests/generators/ui-generator.test.ts
git commit -m "feat(ui-gen): add responsive bottom-right positioning for ChatWidget"
```

---

## Task 3: Regenerate Emergency-Mgmt App UI

**Files:**
- Regenerate: `apps/emergency-mgmt/generated/web/layouts/MainLayout.vue`

**Step 1: Run UI generator**

Run: `npm run generate:ui emergency-mgmt`

**Step 2-4: Verify generated output**

Check for container, positioning CSS, and responsive CSS.

**Step 5: Commit regenerated MainLayout**

```bash
git add apps/emergency-mgmt/generated/web/layouts/MainLayout.vue
git commit -m "refactor(emergency-mgmt): regenerate MainLayout with bottom-right ChatWidget"
```

---

## Task 4: Update Documentation

Update `packages/@cohesive/mcp/README.md` and `CLAUDE.md` with bottom-right placement examples.

---

## Task 5: Verify Implementation

Run tests, start dev server, visual verification in browser.

---

## Success Criteria

- ✅ UI generator updated with ChatWidget container
- ✅ Responsive CSS with 3 breakpoints
- ✅ Tests added and passing (2 new tests)
- ✅ Emergency-mgmt app regenerated
- ✅ Documentation updated
- ✅ Visual verification complete

## Post-Implementation Notes

**Additional Work Completed:**
- Design system coordination (component tokens added)
- Form control styles (light backgrounds, proper borders)
- MCP integration wiring (dotenv + input_schema fix)
- 88 API tools auto-discovered and functional
- End-to-end testing with live Claude API

**Final Test Results:** 396 tests passing (29 generator, 367 platform)
