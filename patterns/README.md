# Capability Patterns Library

This directory contains the capability patterns available for entity manifests. Each pattern defines reusable behavior that can be bound to entities.

## Structure

Each pattern is defined in a JSON file with the following structure:

```json
{
  "id": "pattern-name",
  "name": "pattern-name",
  "type": "capability",
  "description": "What this capability does",
  "parameters": [
    {
      "name": "param_name",
      "type": "string|integer|array|boolean",
      "required": true|false,
      "description": "What this parameter controls"
    }
  ],
  "fieldsAdded": [
    {
      "name": "field_name",
      "type": "string|integer|timestamp|boolean|etc",
      "description": "What this field stores",
      "required": true|false,
      "default": "optional default value"
    }
  ]
}
```

## Available Capabilities

### Core Capabilities

- **audit.json** - Audit trail tracking (created_at, updated_at, created_by, updated_by)
- **assignment.json** - User/team assignment (assigned_to, assigned_at, assigned_by)
- **approval.json** - Approval workflows (approval_state, approved_by, approved_at)
- **escalation.json** - Time-based escalation (escalated, escalated_at, escalated_to)
- **sla.json** - Service Level Agreement tracking (sla_response_due, sla_resolution_due)

### Lifecycle

Lifecycle state management is defined inline in each manifest's `lifecycle` section, not as a separate pattern file.

## Git as Source of Truth

These patterns are committed to git and serve as the authoritative source. The `/api/patterns` endpoint reads directly from this directory.

## Adding New Patterns

1. Create a new JSON file in this directory
2. Follow the structure shown above
3. Commit the file to git
4. The API will automatically detect and serve the new pattern

## Validation

All patterns should:
- Use lowercase names (e.g., `audit`, not `Audit`)
- Follow the noun convention (e.g., `assignment`, not `assignable`)
- Include clear descriptions for all parameters and fields
- Specify whether parameters and fields are required
- Define sensible defaults where applicable
