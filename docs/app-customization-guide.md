# Application Customization Guide

This guide explains how to customize and extend generated Cohesive applications.

## Table of Contents

- [Directory Structure](#directory-structure)
- [Hook System](#hook-system)
- [Custom Middleware](#custom-middleware)
- [Custom Validation](#custom-validation)
- [Custom Repositories](#custom-repositories)
- [Environment Configuration](#environment-configuration)
- [Development Workflow](#development-workflow)

---

## Directory Structure

```
apps/{app-name}/
├── generated/              # ⚠️ AUTO-GENERATED - Do not edit
│   ├── routes/            # Express route handlers (one per entity)
│   ├── schemas/           # Zod validation schemas
│   ├── repositories/      # Data access layer
│   ├── migrations/        # Database DDL scripts
│   └── openapi/           # OpenAPI specifications
├── custom/                # ✅ YOUR CODE - Safe to edit
│   ├── hooks/             # Lifecycle hooks (beforeCreate, afterUpdate, etc.)
│   ├── validators/        # Business rule validation
│   ├── policies/          # RBAC authorization rules
│   └── services/          # Business logic services
├── runtime/               # ✅ GENERATED ONCE - You own these
│   ├── server.ts          # ⚠️ Regenerated (router registrations)
│   ├── hooks.ts           # ⚠️ Regenerated (hook imports)
│   ├── migrate.ts         # ⚠️ Regenerated (migration runner)
│   ├── database.ts        # ✅ Your database config
│   ├── index.ts           # ✅ Your entry point
│   ├── middleware.ts      # ✅ Your middleware
│   └── repositories.ts    # ✅ Create this - repository exports
├── package.json
├── tsconfig.json
├── Dockerfile
└── .env.example
```

### Key Principles

1. **Never edit `generated/` directory** - These files are overwritten when manifests change
2. **Put all customizations in `custom/` directory** - These files are never touched by generators
3. **Runtime files marked ⚠️** are regenerated - Don't add custom logic here
4. **Runtime files marked ✅** are yours - Customize freely

---

## Hook System

Hooks allow you to inject custom logic at key points in the entity lifecycle.

### Available Hooks

Each entity gets its own hook file in `custom/hooks/{entity}s.ts`:

```typescript
// custom/hooks/incidents.ts

import type { Incident } from '../../generated/schemas/incident.js';

// Called before creating a new incident
export async function beforeCreate(data: any): Promise<any> {
  // Validate business rules
  if (data.severity === 'critical') {
    data.escalated_at = new Date();
  }
  return data;
}

// Called after creating a new incident
export async function afterCreate(incident: Incident): Promise<void> {
  // Send notifications
  await notificationService.send({
    type: 'incident_created',
    incident_id: incident.id,
  });
}

// Called before updating an incident
export async function beforeUpdate(id: string, data: any): Promise<any> {
  // Validate changes
  return data;
}

// Called after updating an incident
export async function afterUpdate(incident: Incident): Promise<void> {
  // Audit trail
  await auditLog.record('incident_updated', incident.id);
}

// Called before deleting an incident
export async function beforeDelete(id: string): Promise<void> {
  // Check dependencies
  const hasOpenTasks = await taskRepository.countByIncident(id);
  if (hasOpenTasks > 0) {
    throw new Error('Cannot delete incident with open tasks');
  }
}

// Called after deleting an incident
export async function afterDelete(id: string): Promise<void> {
  // Cleanup related data
  await documentRepository.deleteByIncident(id);
}
```

### Hook Execution Flow

```
POST /api/incidents
    ↓
beforeCreate hook
    ↓
Schema validation
    ↓
Repository create
    ↓
afterCreate hook
    ↓
Response
```

### Hook Best Practices

1. **Keep hooks focused** - One responsibility per hook
2. **Use async/await** - All hooks support async operations
3. **Throw errors to abort** - beforeCreate/beforeUpdate hooks can prevent operations
4. **Don't mutate in after hooks** - afterCreate/afterUpdate receive read-only data
5. **Handle errors gracefully** - Failed hooks return 500 to client

---

## Custom Middleware

Add Express middleware in `runtime/middleware.ts`:

```typescript
// runtime/middleware.ts

import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from './auth.js';

export function customMiddleware(req: Request, res: Response, next: NextFunction) {
  // Authentication
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token && !req.path.startsWith('/health')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Verify token and attach user
  if (token) {
    try {
      req.user = verifyToken(token);
      req.tenant_id = req.user.tenant_id;
    } catch (error) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  }

  // Request logging
  console.log(`${req.method} ${req.path}`, {
    user: req.user?.email,
    tenant: req.tenant_id,
  });

  // CORS headers (for development)
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');

  next();
}

// Type augmentation for custom properties
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        tenant_id: string;
      };
      tenant_id?: string;
    }
  }
}
```

### Middleware Execution Order

```
Request
  ↓
express.json()        # Body parser
  ↓
customMiddleware()    # Your auth/logging
  ↓
Route handler         # Generated route
  ↓
Error handler         # Catch errors
  ↓
Response
```

---

## Custom Validation

Add business rule validation in `custom/validators/`:

```typescript
// custom/validators/incident-rules.ts

import type { Incident } from '../../generated/schemas/incident.js';

export function validateIncidentRules(incident: Partial<Incident>): string[] {
  const errors: string[] = [];

  // Critical incidents must have location
  if (incident.severity === 'critical' && !incident.location) {
    errors.push('Critical incidents must specify a location');
  }

  // Severity escalation rules
  if (incident.severity === 'critical' && !incident.assigned_to) {
    errors.push('Critical incidents must be assigned immediately');
  }

  return errors;
}
```

Then use in hooks:

```typescript
// custom/hooks/incidents.ts

import { validateIncidentRules } from '../validators/incident-rules.js';

export async function beforeCreate(data: any): Promise<any> {
  const errors = validateIncidentRules(data);
  if (errors.length > 0) {
    throw new ValidationError('Business rule validation failed', { errors });
  }
  return data;
}
```

---

## Custom Repositories

Create repository extensions in `custom/repositories/`:

```typescript
// custom/repositories/incident-extensions.ts

import type { DatabasePool } from '@cohesive/db';
import type { Incident } from '../../generated/schemas/incident.js';

export class IncidentExtensions {
  constructor(private db: DatabasePool) {}

  async findCriticalUnassigned(): Promise<Incident[]> {
    const result = await this.db.query(`
      SELECT * FROM emergency_mgmt.incidents
      WHERE severity = 'critical'
        AND assigned_to IS NULL
        AND deleted_at IS NULL
      ORDER BY created_at ASC
    `);
    return result.rows;
  }

  async findOverdueBySLA(): Promise<Incident[]> {
    const result = await this.db.query(`
      SELECT * FROM emergency_mgmt.incidents
      WHERE sla_due_at < NOW()
        AND state != 'closed'
        AND deleted_at IS NULL
    `);
    return result.rows;
  }

  async getMetrics(startDate: Date, endDate: Date) {
    const result = await this.db.query(`
      SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE severity = 'critical') as critical_count,
        AVG(EXTRACT(EPOCH FROM (closed_at - created_at))) as avg_resolution_time
      FROM emergency_mgmt.incidents
      WHERE created_at BETWEEN $1 AND $2
    `, [startDate, endDate]);
    return result.rows[0];
  }
}
```

Then export in `runtime/repositories.ts`:

```typescript
// runtime/repositories.ts

import { pool } from './database.js';
import { IncidentRepository } from '../generated/repositories/IncidentRepository.js';
import { IncidentExtensions } from '../custom/repositories/incident-extensions.js';

export const repositories = {
  incident: new IncidentRepository(pool),
  incidentExtensions: new IncidentExtensions(pool),
  // ... other repositories
};
```

---

## Environment Configuration

Configure your app via environment variables in `.env`:

```bash
# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/cohesive
DATABASE_SCHEMA=emergency_mgmt
DB_POOL_SIZE=20

# Server Configuration
PORT=3001
NODE_ENV=production

# Features
RUN_MIGRATIONS=true
LOG_LEVEL=info

# Authentication (custom)
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# External Services (custom)
NOTIFICATION_SERVICE_URL=https://notifications.example.com
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token

# Monitoring (custom)
SENTRY_DSN=https://your-sentry-dsn
```

Load in `runtime/database.ts` and `runtime/index.ts`:

```typescript
// runtime/database.ts

import { createPool } from '@cohesive/db';

export const pool = createPool({
  schema: process.env.DATABASE_SCHEMA || 'emergency_mgmt',
  connectionString: process.env.DATABASE_URL!,
  max: parseInt(process.env.DB_POOL_SIZE || '20'),
});
```

---

## Development Workflow

### Local Development

```bash
# 1. Generate all code
npm run generate:repositories emergency-mgmt
npm run generate:runtime emergency-mgmt
npm run generate:routes emergency-mgmt
npm run generate:schemas emergency-mgmt
npm run generate:migrations emergency-mgmt

# 2. Install app dependencies
npm install

# 3. Create custom directories
mkdir -p apps/emergency-mgmt/custom/{hooks,validators,repositories,services}

# 4. Create hook stubs for each entity
cat > apps/emergency-mgmt/custom/hooks/incidents.ts << 'EOF'
export async function beforeCreate(data: any) { return data; }
export async function afterCreate(incident: any) {}
export async function beforeUpdate(id: string, data: any) { return data; }
export async function afterUpdate(incident: any) {}
export async function beforeDelete(id: string) {}
export async function afterDelete(id: string) {}
EOF

# 5. Create repositories.ts
cat > apps/emergency-mgmt/runtime/repositories.ts << 'EOF'
import { pool } from './database.js';
import { IncidentRepository } from '../generated/repositories/IncidentRepository.js';
// Import other repositories...

export const repositories = {
  incident: new IncidentRepository(pool),
  // Export other repositories...
};
EOF

# 6. Run migrations
cd apps/emergency-mgmt
npm run migrate

# 7. Start dev server
npm run dev
```

### Making Changes

**When manifests change:**
```bash
# Regenerate all code
npm run generate:repositories emergency-mgmt
npm run generate:runtime emergency-mgmt
npm run generate:routes emergency-mgmt
npm run generate:schemas emergency-mgmt
npm run generate:migrations emergency-mgmt

# Or use CI - push manifest changes and let GitHub Actions regenerate
```

**When adding business logic:**
```bash
# Add to custom/ directory
vi apps/emergency-mgmt/custom/hooks/incidents.ts
vi apps/emergency-mgmt/custom/validators/incident-rules.ts

# No regeneration needed - custom code is never touched
```

**When adding custom routes:**
```bash
# Create custom router
cat > apps/emergency-mgmt/custom/routes/reports.ts << 'EOF'
import { Router } from 'express';

export const reportsRouter = Router();

reportsRouter.get('/reports/daily', async (req, res) => {
  // Custom reporting logic
});
EOF

# Register in runtime/server.ts
# This file is regenerated, so add after generation or in a separate file
```

### Testing

```bash
# Run typecheck
npm run typecheck

# Build for production
npm run build

# Test with Docker
npm run docker:build
npm run docker:run
```

### Deployment

```bash
# Build Docker image
docker build -t emergency-mgmt:v1.0.0 -f apps/emergency-mgmt/Dockerfile .

# Run container
docker run -p 3001:3001 \
  --env-file apps/emergency-mgmt/.env \
  emergency-mgmt:v1.0.0

# Health check
curl http://localhost:3001/health
```

---

## Common Patterns

### Pattern: Tenant Isolation

```typescript
// runtime/middleware.ts
export function customMiddleware(req: Request, res: Response, next: NextFunction) {
  req.tenant_id = req.user?.tenant_id;
  next();
}

// custom/hooks/incidents.ts
export async function beforeCreate(data: any): Promise<any> {
  // Inject tenant_id from request context
  data.tenant_id = getCurrentTenantId();
  return data;
}
```

### Pattern: Soft Delete with Cascade

```typescript
// custom/hooks/incidents.ts
export async function beforeDelete(id: string): Promise<void> {
  // Soft delete related entities
  await repositories.incidentUpdate.softDeleteByIncident(id);
  await repositories.document.softDeleteByIncident(id);
}
```

### Pattern: State Transition Validation

```typescript
// custom/validators/incident-transitions.ts
export function validateStateTransition(from: string, to: string): boolean {
  const validTransitions: Record<string, string[]> = {
    new: ['assigned'],
    assigned: ['in_progress', 'closed'],
    in_progress: ['closed', 'assigned'],
  };
  return validTransitions[from]?.includes(to) ?? false;
}

// custom/hooks/incidents.ts
export async function beforeUpdate(id: string, data: any): Promise<any> {
  if (data.state) {
    const current = await repositories.incident.findById(id);
    if (!validateStateTransition(current.state, data.state)) {
      throw new Error(`Invalid transition: ${current.state} → ${data.state}`);
    }
  }
  return data;
}
```

### Pattern: Audit Trail

```typescript
// custom/services/audit-logger.ts
export async function logChange(
  entity: string,
  entityId: string,
  action: string,
  userId: string,
  changes: any
) {
  await auditRepository.create({
    entity,
    entity_id: entityId,
    action,
    user_id: userId,
    changes: JSON.stringify(changes),
    timestamp: new Date(),
  });
}

// custom/hooks/incidents.ts
export async function afterUpdate(incident: Incident): Promise<void> {
  await logChange('incident', incident.id, 'update', getCurrentUserId(), incident);
}
```

---

## Troubleshooting

### "Cannot find module" errors after regeneration
- Run `npm install` to install new dependencies
- Check that all hook files exist in `custom/hooks/`

### Build fails with TypeScript errors
- Verify `runtime/repositories.ts` exports all repositories
- Ensure all hook files have correct signatures

### Hooks not executing
- Check that hook files are in `custom/hooks/{entity}s.ts` (plural)
- Verify hook functions are exported
- Check `runtime/hooks.ts` imports are correct

### Database connection errors
- Verify `DATABASE_URL` in `.env`
- Check `DATABASE_SCHEMA` matches app name (with underscores)
- Run migrations: `npm run migrate`

---

## Next Steps

- Review [Architecture Documentation](../README.md)
- See [Example Manifests](../../manifests/emergency/)
- Check [Generator Tests](../../tests/generators/) for examples
- Read [CLAUDE.md](../../CLAUDE.md) for governance principles
