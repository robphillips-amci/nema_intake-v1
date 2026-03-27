# Scripts Directory

This directory contains utility scripts for the Cohesive platform.

## App Creation Scripts

### `create-app-wizard.ts` ⭐ Recommended

**Interactive wizard for creating, regenerating, and re-initializing apps.**

```bash
npm run create:app [-- [options]]
```

**Options:**
- `--clean, -c` - Complete cleanup: drop database tables + remove app directory (development mode)
- `--app <name>, -a` - Specify app name (skip interactive prompt)
- `--help, -h` - Show help message

**Clean Mode Details:**
When `--clean` is used, the wizard performs a complete reset:
1. 📊 Drops all database tables for the app (if database is running)
2. 🗑️ Removes the app directory from filesystem
3. ✨ Creates a fresh app from scratch

If the database is not running, only the filesystem is cleaned and tables will be dropped during migration.

**Features:**
- 📁 Shows existing manifest namespaces
- ✏️ Validates app name (naming conventions, reserved names)
- 🔍 Detects existing apps and offers safe options
- 🔄 Three modes:
  - **Create** - New app from scratch
  - **Regenerate** - Safe update (preserves custom code)
  - **Re-initialize** - Destructive reset (with warnings)
- 🧪 Prompts for testing options (unit tests, integration tests)
- 📋 Shows confirmation summary before execution
- ⚙️ Runs complete initialization and generation
- ✅ Displays helpful next steps

**Modes explained:**

1. **Create Mode** (new apps)
   - Initializes complete app structure
   - Generates all code from manifests
   - Sets up MCP integration

2. **Regenerate Mode** (existing apps - safe)
   - ✅ Updates all generated files
   - ✅ Preserves custom code
   - ✅ Preserves runtime files
   - ✅ Preserves configuration
   - Recommended for manifest updates

3. **Re-initialize Mode** (existing apps - destructive)
   - ⚠️ Overwrites configuration files
   - ⚠️ Overwrites runtime files
   - ⚠️ May lose customizations
   - ⚠️ Requires explicit "REINIT" confirmation
   - 💡 Commit to git first!

**Best for:**
- First-time users
- Learning the platform
- Interactive development workflow
- Safe regeneration after manifest changes

---

### `generate-app.ts`

**Automated app generation orchestrator.**

```bash
npm run generate:app <app-name> [--with-tests] [--with-integration]
```

**What it does:**
1. Detects if app is new (init) or existing (regenerate)
2. Validates manifests exist
3. Runs initialization (if new app)
4. Executes all 9 generators in sequence:
   - OpenAPI specifications
   - Zod validation schemas
   - SQL migrations
   - Database repositories
   - Express API routes
   - Runtime integration files
   - Custom hooks scaffolding
   - Vue.js UI components
   - Test suites
5. Validates generated files
6. Checks TypeScript compilation
7. Validates SQL migrations
8. Optionally runs tests

**Options:**
- `--with-tests` - Run unit tests after generation
- `--with-integration` - Run integration tests (requires Docker)

**Best for:**
- Regenerating after manifest changes
- CI/CD pipelines
- Automation scripts
- When you know exactly what you want

---

### `init-app.ts`

**Manual app structure initialization.**

```bash
npm run init-app <app-name> [--no-mcp] [--no-install]
```

**What it does:**
1. Creates app directory structure
2. Copies templates (package.json, tsconfig, vite config, docker-compose)
3. Generates runtime files (server.ts, migrate.ts, etc.)
4. Creates custom styles and Tailwind config
5. Integrates MCP (conversational AI)
6. Installs dependencies

**Options:**
- `--no-mcp` - Skip MCP integration
- `--no-install` - Skip npm install

**Best for:**
- Advanced users who want manual control
- Debugging initialization issues
- Custom initialization workflows

---

## When to Use Each Script

| Script | Use Case | Typical User |
|--------|----------|--------------|
| `create-app-wizard.ts` | Create, regenerate, or re-init with guidance | All users |
| `generate-app.ts` | Automated regeneration (CI/CD, scripts) | Intermediate |
| `init-app.ts` | Manual fine-grained control | Advanced |

**Recommendation:** Use the wizard (`create:app`) for most workflows. It's safe, interactive, and guides you through all options.

---

## Examples

### Create a new app interactively
```bash
$ npm run create:app

╔═══════════════════════════════════════════════════════════╗
║     Cohesive Platform - App Creation Wizard              ║
╚═══════════════════════════════════════════════════════════╝

📁 Existing manifest namespaces:

  • emergency-mgmt (8 entities)
  • brca (12 entities)
  • system (2 entities)

┌─────────────────────────────────────────────────────────┐
│ Step 1: App Configuration                               │
└─────────────────────────────────────────────────────────┘

📝 Enter app name (e.g., emergency-mgmt, brca, supply-chain):
   my-app

┌─────────────────────────────────────────────────────────┐
│ Step 2: Testing Options                                 │
└─────────────────────────────────────────────────────────┘

🧪 Generate and run unit tests? (Y/n): y
🔧 Run integration tests? (requires Docker) (y/N): n

┌─────────────────────────────────────────────────────────┐
│ Step 3: Confirmation                                     │
└─────────────────────────────────────────────────────────┘

🎯 The wizard will:

  1. Initialize app structure
     • Copy templates and configuration
     • Create directory structure
     • Set up custom styles and hooks
     • Integrate MCP (conversational AI)

  2. Generate code from manifests
     • OpenAPI specifications
     • Zod validation schemas
     • SQL migrations
     • Database repositories
     • Express API routes
     • Vue.js UI components
     • Runtime integration files
     • Custom hooks scaffolding
     • Test suites

  3. Validate generation
     • Check all files generated
     • Verify TypeScript compilation
     • Validate SQL migrations
     • Run unit tests

📦 App name: my-app
📍 Location: apps/my-app/
🧪 Unit tests: Yes
🔧 Integration tests: No

Proceed with app creation? (Y/n): y

═══════════════════════════════════════════════════════════
  Creating App: my-app
═══════════════════════════════════════════════════════════

[Generation output...]

✅ App Created Successfully!

┌─────────────────────────────────────────────────────────┐
│ Next Steps                                               │
└─────────────────────────────────────────────────────────┘

🚀 Your app is ready! Here's how to run it:

  1. Navigate to the app directory:
     cd apps/my-app

  2. Start the database (Docker):
     npm run up

  3. Run database migrations:
     npm run migrate

  4. Start the development server:
     npm run dev

  5. Open your browser:
     http://localhost:3000
```

### Create a new app with tests (automated)
```bash
npm run generate:app my-app -- --with-tests
cd apps/my-app
npm run up && npm run migrate && npm run dev
```

### Regenerate existing app after changing manifests
```bash
# Option 1: Interactive wizard (recommended)
npm run create:app
# Enter app name: my-app
# Choose: 1. Regenerate (Safe)

# Option 2: Direct command
npm run generate:app my-app
```

### Regenerate existing app (interactive)
```bash
$ npm run create:app

╔═══════════════════════════════════════════════════════════╗
║     Cohesive Platform - App Creation Wizard              ║
╚═══════════════════════════════════════════════════════════╝

📁 Existing manifest namespaces:
  • emergency-mgmt (8 entities)
  • my-app (5 entities)

┌─────────────────────────────────────────────────────────┐
│ Step 1: App Configuration                               │
└─────────────────────────────────────────────────────────┘

📝 Enter app name (e.g., emergency-mgmt, brca, supply-chain):
   my-app

⚠️  App already exists!

┌─────────────────────────────────────────────────────────┐
│ Existing App Detected                                    │
└─────────────────────────────────────────────────────────┘

App exists at: apps/my-app/

Choose an action:

  1. Regenerate (Safe)
     • Updates all generated files in apps/my-app/generated/
     • Preserves custom code in apps/my-app/custom/
     • Preserves runtime files (server.ts, etc.)
     • Recommended for updating after manifest changes

  2. Re-initialize (Destructive)
     ⚠️  WARNING: This will overwrite:
     • package.json, tsconfig files
     • docker-compose.yml
     • Runtime files (server.ts, migrate.ts, etc.)
     • Custom styles and tailwind config
     ✓ Generated files will be updated (apps/my-app/generated/)
     ⚠️  Custom code may be lost - backup first!

  3. Cancel

Enter your choice (1/2/3): 1

[Continues with testing options and confirmation...]
```

### Re-initialize existing app (destructive)
```bash
$ npm run create:app

[After entering existing app name...]

Enter your choice (1/2/3): 2

⚠️  RE-INITIALIZATION WARNING ⚠️

This action will:
  • Overwrite configuration files (package.json, tsconfig, etc.)
  • Overwrite runtime files (server.ts, migrate.ts, etc.)
  • Potentially lose custom modifications

Make sure you have:
  ✓ Committed your changes to git
  ✓ Backed up any custom modifications
  ✓ Saved any important configuration

Type "REINIT" to confirm re-initialization: REINIT

[Continues with testing options and confirmation...]
```

### Clean mode (development - complete cleanup)
```bash
$ npm run create:app -- --clean --app brca

🧹 Clean mode: Complete cleanup (database + filesystem)

Step 1: Database cleanup
  📊 Found 12 tables: applications, cases, childcareenrollments, ...
  🔌 Connecting to database...
  ✓ Connected
  🗑️  Dropping table: weatherizationprojects
  🗑️  Dropping table: volunteers
  ...
  ✓ All tables dropped

Step 2: Filesystem cleanup
  🗑️  Removing app directory...
  ✓ Removed apps/brca/

[Continues with app creation...]
```

**Short form:**
```bash
npm run create:app -- -c -a brca
```

**Interactive with clean flag:**
```bash
npm run create:app -- --clean
# Will prompt for app name, then clean and recreate
```

**When to use `--clean`:**
- ✅ Rapid development iteration
- ✅ Testing manifest changes
- ✅ Fresh database schema after manifest updates
- ✅ Automated testing/CI pipelines
- ✅ Starting completely fresh without prompts
- ⚠️ **Make sure you've committed any custom code first!**
- ⚠️ **All data in the database will be lost!**

### Initialize app structure manually
```bash
npm run init-app my-app
cd apps/my-app
npm run generate:routes my-app
npm run generate:ui my-app
npm run migrate
npm run dev
```

---

## Troubleshooting

### "App already exists"
- Use `npm run generate:app <app-name>` to regenerate (skips initialization)
- Or delete `apps/<app-name>` directory first

### "No manifests found"
- Create entity manifests in `manifests/<app-name>/`
- Example: `manifests/my-app/entity.json`

### "TypeScript compilation failed"
- Check generated files for syntax errors
- Run `npm run build` in app directory for detailed errors

### Integration tests fail
- Ensure Docker is running
- Check database connection in docker-compose.yml
- Verify migrations are valid SQL

---

## Related Documentation

- [App Development Guide](../docs/app-development-guide.md) - Complete reference
- [CLAUDE.md](../CLAUDE.md) - Platform instructions for AI
- [Architecture](../docs/ARCHITECTURE.md) - 10-layer governance model
- [MCP Integration](../packages/@cohesive/mcp/README.md) - Conversational AI
