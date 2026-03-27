# Cohesive Platform

> **AI-native enterprise application platform with structural governance**

**Core Principle:** AI generates proposals. Code validates. Humans approve. Code executes.

---

## Quick Start

**Initialize and run an app:**
```bash
npm run generate:app my-app    # Generate complete app
cd apps/my-app
npm run migrate                # Run database migrations
npm run dev                    # Start development server
```

**For AI Assistants:** Read [CLAUDE.md](./CLAUDE.md) first for governance rules.

---

## What is Cohesive?

Cohesive enables **AI-assisted application development** while enforcing **structural governance** through code.

**From manifest to production:**
```
Manifest (JSON) → Generators → Full-Stack App
                               ├─ REST API (Express + OpenAPI)
                               ├─ Web UI (Vue 3 + PrimeVue)
                               ├─ Database (PostgreSQL)
                               └─ Tests (Vitest)
```

**Key capabilities:**
- 7 code generators (API, UI, DB, tests)
- 6 bindable capabilities (audit, assignment, lifecycle, escalation, approval, SLA)
- Built-in governance (18 validators, 4 validation gates)
- Multi-tenancy and audit trails by default

---

## Example

**Emergency management app** (8 entities, 75 endpoints, 24 components):

```bash
cd apps/emergency-mgmt
npm run migrate
npm run dev  # → http://localhost:3000
```

---

## Documentation

### Essential Reading

**[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** ⭐
Complete governance architecture: 10 layers, validation gates, key flows, and architectural principles.

**[CLAUDE.md](./CLAUDE.md)**
AI assistant governance rules and behavior requirements.

**[docs/README.md](docs/README.md)**
Complete documentation hub with guides, API reference, and implementation plans.

### Quick Links

**Getting Started:**
- [App Development Guide](docs/app-development-guide.md) - Build and run apps
- [App Customization Guide](docs/app-customization-guide.md) - Extend generated code
- [Integration Testing](docs/integration-testing.md) - Test strategies

**Architecture:**
- [Governance Architecture Overview](docs/ARCHITECTURE.md) - 10-layer architecture
- [Cohesive Taxonomy](docs/cohesive-taxonomy.md) - Platform terminology
- [Development Patterns Guide](docs/development-patterns-guide.md) - Implementation patterns

**Reference:**
- [API Documentation](docs/api/README.md) - Generated API specs
- [Workflow Development Guide](docs/workflow-development-guide.md) - GitHub Actions patterns

---

## Technology Stack

**Backend:** Node.js, TypeScript, Express 5, PostgreSQL 14+, Zod
**Frontend:** Vue 3, PrimeVue, Vue Router
**Testing:** Vitest (400+ tests), Supertest, Testing Library
**DevOps:** Docker, GitHub Actions, npm workspaces

---

## Project Structure

```
cohesive-platform/
├── manifests/              # Entity definitions (source of truth)
├── src/                    # Platform/governance code
│   ├── generators/        # Code generators (7 total)
│   └── validation/        # Validators (18 checks)
├── apps/{app}/            # Generated applications
│   ├── generated/         # Auto-generated (API, UI, DB)
│   ├── custom/            # Human extensions (hooks, validators)
│   └── runtime/           # Composition layer
├── packages/@cohesive/    # Shared libraries (db, types, ui, validation)
└── docs/                  # Documentation
```

---

## Contributing

**Development workflow:**
1. Read [CLAUDE.md](./CLAUDE.md) for governance rules
2. Review [Development Patterns Guide](docs/development-patterns-guide.md)
3. Follow TDD approach (test → implement → verify → commit)
4. Check [implementation plans](docs/plans/) for task structure

---

## Status

**Tests:** 400+ passing (35 generator, 26 integration, 367 platform)
**Phase:** 3 - Multi-Agent Pipeline + Sidecar Architecture
**License:** MIT
**Last Updated:** 2026-02-09

---

## Questions?

1. [Complete Documentation](docs/README.md)
2. [Architecture Overview](docs/ARCHITECTURE.md)
3. [Implementation Plans](docs/plans/)
