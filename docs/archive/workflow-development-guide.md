# GitHub Actions Workflow Development Guide

> **For Developers:** Standards and best practices for developing GitHub Actions workflows in the Cohesive platform.

**Last Updated:** 2026-01-27

---

## Overview

This guide covers how to develop, test, and maintain GitHub Actions workflows for the Cohesive platform's automation pipeline. All workflows follow governance principles: deterministic, auditable, and safe.

---

## Workflow Architecture Principles

### 1. Git as Source of Truth

**Manifests trigger everything:**
```
manifests/{namespace}/{entity}.json → GitHub Actions → Generated Code → PR
```

**Key principles:**
- Workflows watch `manifests/**/*.json` for changes
- Generated code is committed back to git
- Database is derived state, not source
- All changes go through PR review

### 2. Separation of Concerns

Each workflow has a single responsibility:

| Workflow | Responsibility | Trigger |
|----------|---------------|---------|
| `generate-code.yml` | Generate all code artifacts | Push to manifests |
| `validate.yml` | Run tests and quality checks | Pull request |
| `create-pr-from-manifests.yml` | Create PR with generated code | Manual dispatch |

**Don't combine:**
- ❌ Generate + Validate in one workflow
- ✅ Generate in one workflow, Validate in another

### 3. Idempotent Operations

**Every workflow should be safe to run multiple times:**
- Check for changes before committing
- Use `git diff --quiet` to detect changes
- Skip operations if nothing changed

### 4. Fail Fast, Fail Clearly

**Error handling:**
- Validate inputs early
- Provide clear error messages
- Don't swallow errors
- Use `set -e` in bash scripts

---

## Workflow File Structure

### Standard Template

```yaml
name: Descriptive Workflow Name

on:
  # Triggers (be specific with paths)
  push:
    paths:
      - 'manifests/**/*.json'
  workflow_dispatch:  # Always allow manual trigger

jobs:
  job-name:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: [Main operation]
        run: npm run [command]

      - name: Check for changes
        id: changes
        run: |
          git diff --quiet || echo "has_changes=true" >> $GITHUB_OUTPUT

      - name: Commit changes
        if: steps.changes.outputs.has_changes == 'true'
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add [files]
          git commit -m "[message]"
          git push
```

### Required Elements

**Every workflow must have:**

1. **Descriptive name** - What does it do?
2. **Specific triggers** - Use path filters to avoid unnecessary runs
3. **Manual trigger** - `workflow_dispatch:` for debugging
4. **Change detection** - Don't commit if nothing changed
5. **Bot attribution** - Use `github-actions[bot]` for commits

---

## Naming Conventions

### Workflow Files

**Pattern:** `[action]-[target].yml`

**Examples:**
- ✅ `generate-code.yml` - Generates code
- ✅ `validate.yml` - Validates code
- ✅ `create-pr-from-manifests.yml` - Creates PR
- ❌ `workflow1.yml` - Not descriptive
- ❌ `do-everything.yml` - Too broad

### Job Names

**Use kebab-case:**
```yaml
jobs:
  generate-artifacts:  # ✅ Clear and specific
  validate-output:     # ✅ Clear and specific
  build:               # ❌ Too generic
```

### Step Names

**Use imperative mood (command form):**
```yaml
- name: Generate OpenAPI spec    # ✅ Clear action
- name: Check for changes        # ✅ Clear action
- name: Running tests            # ❌ Wrong tense
- name: Test                     # ❌ Too vague
```

---

## Trigger Patterns

### Path Filters

**Always use specific path filters:**

```yaml
# ✅ GOOD - Specific paths
on:
  push:
    paths:
      - 'manifests/**/*.json'
      - 'src/generators/**/*.ts'

# ❌ BAD - Too broad
on:
  push:
    branches: [main]
```

### Common Triggers

**Manifest changes:**
```yaml
on:
  push:
    paths:
      - 'manifests/**/*.json'
```

**Code changes (for validation):**
```yaml
on:
  pull_request:
    paths:
      - 'src/**/*.ts'
      - 'tests/**/*.ts'
```

**Manual trigger with inputs:**
```yaml
on:
  workflow_dispatch:
    inputs:
      description:
        description: 'What changed?'
        required: true
        type: string
```

### Preventing Infinite Loops

**When workflows commit code:**

```yaml
- name: Commit changes
  run: |
    git commit -m "chore: regenerate code

    [skip ci]"
```

**Or use path filters:**
```yaml
on:
  push:
    paths:
      - 'manifests/**/*.json'
    paths-ignore:
      - 'docs/api/openapi.yaml'
      - 'src/routes/generated.ts'
```

---

## Testing Workflows

### Local Testing with Act

**Install act:**
```bash
brew install act
# or
curl https://raw.githubusercontent.com/nektos/act/master/install.sh | sudo bash
```

**Test workflow locally:**
```bash
# List available workflows
act -l

# Run specific workflow
act push -W .github/workflows/generate-code.yml

# Dry run (don't actually run)
act push -W .github/workflows/generate-code.yml -n

# Run specific job
act -j generate
```

**Limitations:**
- Some GitHub Actions features don't work locally
- Secrets need to be provided via `.secrets` file
- May need to use smaller Docker images

### Manual Testing Strategy

**Before pushing workflow:**

1. **Run commands locally:**
   ```bash
   npm ci
   npm run generate:openapi
   npm run generate:routes
   git status  # Check what changed
   ```

2. **Test on feature branch first:**
   ```bash
   git checkout -b test-workflow
   git add .github/workflows/new-workflow.yml
   git commit -m "test: add new workflow"
   git push origin test-workflow
   ```

3. **Watch GitHub Actions:**
   - Go to Actions tab
   - Click on workflow run
   - Check each step's output

4. **Verify results:**
   ```bash
   git pull origin test-workflow
   # Check generated files
   ```

5. **Clean up:**
   ```bash
   git branch -D test-workflow
   git push origin --delete test-workflow
   ```

---

## Commit Message Standards

### Format

```
<type>: <subject>

<body>

[skip ci]  # If committing generated code
```

### Types for Workflow Commits

| Type | Usage |
|------|-------|
| `chore` | Regenerated code, dependency updates |
| `feat` | New workflow or major enhancement |
| `fix` | Bug fix in workflow |
| `docs` | Documentation changes |
| `test` | Test-related changes |

### Examples

**Generated code:**
```
chore: regenerate code from manifests

- Updated OpenAPI specification
- Updated route handlers
- Updated Zod schemas

[skip ci]
```

**New workflow:**
```
feat: add validation workflow

- Run tests on PR
- Type check TypeScript
- Validate OpenAPI spec
```

**Workflow fix:**
```
fix: prevent duplicate commits in generate workflow

Added change detection to avoid empty commits.
```

---

## Common Patterns

### 1. Conditional Execution

**Only run if files changed:**
```yaml
- name: Check for changes
  id: changes
  run: |
    git diff --quiet docs/api/openapi.yaml || echo "openapi_changed=true" >> $GITHUB_OUTPUT

- name: Validate OpenAPI
  if: steps.changes.outputs.openapi_changed == 'true'
  run: npx @redocly/cli lint docs/api/openapi.yaml
```

### 2. Multi-File Generation

**Generate and commit multiple artifacts:**
```yaml
- name: Generate all artifacts
  run: |
    npm run generate:openapi
    npm run generate:routes
    npm run generate:schemas
    npm run generate:migrations

- name: Commit all generated files
  run: |
    git config user.name "github-actions[bot]"
    git config user.email "github-actions[bot]@users.noreply.github.com"
    git add docs/api/openapi.yaml \
            src/routes/generated.ts \
            src/schemas/generated.ts \
            migrations/generated.sql
    git diff --staged --quiet || git commit -m "chore: regenerate all artifacts [skip ci]"
    git push
```

### 3. Error Reporting

**Capture and report errors:**
```yaml
- name: Generate code
  id: generate
  run: npm run generate:all
  continue-on-error: true

- name: Report failure
  if: steps.generate.outcome == 'failure'
  run: |
    echo "::error::Code generation failed"
    echo "Check the logs above for details"
    exit 1
```

### 4. Creating Pull Requests

**Use GitHub CLI:**
```yaml
- name: Create Pull Request
  env:
    GH_TOKEN: ${{ github.token }}
  run: |
    gh pr create \
      --title "Generated code from manifest changes" \
      --body "See commits for details" \
      --base master \
      --head "$BRANCH_NAME"
```

---

## Best Practices

### 1. Use Specific Actions Versions

```yaml
# ✅ GOOD - Pin to specific version
- uses: actions/checkout@v4

# ❌ BAD - Use latest
- uses: actions/checkout@latest
```

### 2. Cache Dependencies

```yaml
- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: '20'
    cache: 'npm'  # ✅ Cache npm dependencies
```

### 3. Set Timeouts

```yaml
jobs:
  generate:
    runs-on: ubuntu-latest
    timeout-minutes: 10  # ✅ Prevent hung workflows
```

### 4. Use Environment Variables

```yaml
env:
  NODE_ENV: production
  FORCE_COLOR: 1  # Colorize npm output

jobs:
  build:
    steps:
      - run: npm test
```

### 5. Validate Inputs

```yaml
- name: Validate manifest changes input
  run: |
    if [ -z "${{ github.event.inputs.manifest_changes }}" ]; then
      echo "::error::manifest_changes input is required"
      exit 1
    fi
```

---

## Security Considerations

### 1. Token Permissions

**Use minimal permissions:**
```yaml
permissions:
  contents: write  # Only if committing
  pull-requests: write  # Only if creating PRs
```

### 2. Secrets Handling

**Never log secrets:**
```yaml
- name: Use secret
  env:
    API_KEY: ${{ secrets.API_KEY }}
  run: |
    # ✅ Secret in env var
    curl -H "Authorization: Bearer $API_KEY" ...

# ❌ NEVER DO THIS
- run: echo "${{ secrets.API_KEY }}"
```

### 3. Untrusted Input

**Sanitize user inputs:**
```yaml
- name: Use user input safely
  run: |
    # ✅ Quote variables
    MESSAGE="${{ github.event.inputs.message }}"
    git commit -m "$MESSAGE"
```

---

## Debugging Workflows

### Enable Debug Logging

**Repository secrets:**
```
ACTIONS_STEP_DEBUG = true
ACTIONS_RUNNER_DEBUG = true
```

### Common Issues

**1. Workflow not triggering:**
- Check path filters are correct
- Verify branch is not ignored
- Look for `[skip ci]` in commit message

**2. Permission denied errors:**
- Check workflow permissions
- Verify `GITHUB_TOKEN` has required scopes

**3. Changes not committed:**
- Check `git diff --quiet` logic
- Verify `git config` is set
- Look for staged files: `git status`

**4. Tests failing in CI but passing locally:**
- Check Node.js version matches
- Verify environment variables are set
- Look for timing issues in tests

### Workflow Logs

**View detailed logs:**
1. Go to Actions tab in GitHub
2. Click on workflow run
3. Click on job name
4. Expand each step
5. Look for errors (red text)

**Download logs:**
```bash
gh run download [run-id]
```

---

## Workflow Maintenance

### Regular Updates

**Monthly:**
- Update action versions (`@v4` → `@v5`)
- Review deprecated actions
- Check for security advisories

**After major changes:**
- Test workflows on feature branch
- Update documentation
- Verify all paths and filters

### Monitoring

**What to watch:**
- Workflow success rate
- Average run time
- Failed runs
- Unnecessary triggers

**GitHub Insights:**
- Go to Insights → Actions
- Review workflow usage
- Identify optimization opportunities

---

## Examples from This Project

### 1. Generate API Workflow

**File:** `.github/workflows/generate-api.yml`

**Purpose:** Generate OpenAPI spec when manifests change

**Key features:**
- Specific path trigger (`manifests/**/*.json`)
- Change detection before commit
- Skips CI to prevent loops

### 2. Future: Validation Workflow

**Purpose:** Run tests and checks on PRs

**Key features:**
- Runs on PR to catch issues early
- Type checking, linting, tests
- Validates OpenAPI spec
- Reports clear results

### 3. Future: Create PR Workflow

**Purpose:** Generate code and create PR for review

**Key features:**
- Manual trigger for control
- Creates feature branch
- Runs tests before PR
- Comprehensive PR description

---

## Checklist for New Workflows

**Before creating workflow:**
- [ ] Define single clear purpose
- [ ] Choose descriptive name
- [ ] Plan trigger strategy
- [ ] Design error handling

**While writing workflow:**
- [ ] Use specific action versions
- [ ] Add path filters
- [ ] Include manual trigger
- [ ] Cache dependencies
- [ ] Set timeout
- [ ] Add change detection
- [ ] Use proper git config

**Before committing:**
- [ ] Test commands locally
- [ ] Verify path filters
- [ ] Check commit message format
- [ ] Review for secrets
- [ ] Test on feature branch
- [ ] Update documentation

**After deployment:**
- [ ] Monitor first few runs
- [ ] Check run time
- [ ] Verify generated output
- [ ] Update this guide if needed

---

## Resources

### GitHub Actions Documentation
- [Workflow syntax](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Events that trigger workflows](https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows)
- [Context and expressions](https://docs.github.com/en/actions/learn-github-actions/contexts)

### Tools
- [act](https://github.com/nektos/act) - Run workflows locally
- [actionlint](https://github.com/rhysd/actionlint) - Lint workflow files
- [GitHub CLI](https://cli.github.com/) - Interact with GitHub from terminal

### Internal Documentation
- [Automation Pipeline Design](./plans/2026-01-27-openapi-governance-patterns-design.md)
- [Automation Workflows Implementation Plan](./plans/2026-01-27-automation-workflows-implementation.md)
- [API Generation README](./api/README.md)

---

## Questions?

If you have questions about workflow development:
1. Check this guide first
2. Review existing workflows in `.github/workflows/`
3. Consult the implementation plan
4. Ask the team

**Last Updated:** 2026-01-27
**Version:** 1.0.0
