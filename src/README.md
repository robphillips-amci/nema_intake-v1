# Cohesive Governance App

This is the root governance application for the Cohesive Platform. It contains the core platform code, API server, and admin UI.

## Structure

```
src/
├── api/              # Express API server
├── cli/              # CLI tools
├── core/             # Core domain logic (capabilities, validation, etc.)
├── generation/       # Code generators
├── infrastructure/   # Database, storage, etc.
├── web/              # React admin UI
├── container.ts      # Dependency injection
├── index.ts          # Main entry point
├── package.json      # Governance app dependencies
└── tsconfig.json     # TypeScript config
```

## Development

From the **monorepo root**, run:

```bash
# Run both API and Web UI
npm run dev

# Or from within src/ directory:
cd src
npm run dev
```

This starts:
- **API Server**: http://localhost:4000
- **Web UI**: http://localhost:5180 (proxies API requests to :4000)

## Individual Commands

```bash
# API only
npm run dev:api

# Web only
npm run dev:web

# Build
npm run build

# CLI tools
npm run cli

# Database migrations
npm run db:migrate

# Code generation
npm run generate:routes
npm run generate:schemas
npm run generate:migrations
npm run generate:repositories
npm run generate:openapi
npm run generate:ui
npm run generate:tests
```

## Environment Variables

Copy `.env.example` to `.env` (at monorepo root) and configure:

```env
DATABASE_URL=postgresql://cohesive:cohesive_dev@localhost:5432/cohesive
PORT=4000
NODE_ENV=development
LOG_LEVEL=debug
```

## Architecture

The governance app is responsible for:
- **Manifest validation** - Ensuring AI-generated configs meet governance rules
- **Code generation** - Creating routes, schemas, migrations, UI from manifests
- **Admin UI** - Dashboard for reviewing and approving manifests
- **Platform APIs** - Core platform services (not application-specific)

Application code goes in `apps/{app-name}/` directories and is generated from manifests.
