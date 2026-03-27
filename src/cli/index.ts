#!/usr/bin/env node
import readline from 'readline';
import { randomUUID } from 'crypto';
import { loadManifestFromFile, loadManifestsFromDirectory } from '../core/engine/manifest-loader.js';
import { executeCapabilities, applyModifications, validateStateTransition } from '../core/engine/executor.js';
import { evaluateCapabilities } from '../core/engine/evaluator.js';
import { initializeCapabilities, clearCapabilities, listCapabilities } from '../core/capabilities/index.js';
import type { EntityManifest } from '../core/schema/manifest.js';
import type { ExecutionTrace } from '../core/schema/trace.js';

// In-memory stores for testing
const manifests = new Map<string, EntityManifest>();
const records = new Map<string, { id: string; entity: string; state: string; data: Record<string, unknown> }>();
const traces = new Map<string, ExecutionTrace[]>();

// Current user context
let currentUser = { id: 'cli-user', roles: ['admin'] };

// Initialize capabilities
clearCapabilities();
initializeCapabilities();

// Load manifests from directory
function loadManifests(): void {
  const results = loadManifestsFromDirectory('manifests');
  for (const [file, result] of results) {
    if (result.success && result.manifest) {
      const key = `${result.manifest.namespace}:${result.manifest.entity}`;
      manifests.set(key, result.manifest);
      console.log(`  Loaded: ${key} (from ${file})`);
    } else {
      console.log(`  Failed: ${file} - ${result.errors?.join(', ')}`);
    }
  }
}

// CLI Commands
const commands: Record<string, { description: string; usage: string; handler: (args: string[]) => void }> = {
  help: {
    description: 'Show available commands',
    usage: 'help [command]',
    handler: (args) => {
      if (args[0] && commands[args[0]]) {
        const cmd = commands[args[0]];
        console.log(`\n${args[0]}: ${cmd.description}`);
        console.log(`Usage: ${cmd.usage}\n`);
      } else {
        console.log('\nAvailable commands:');
        for (const [name, cmd] of Object.entries(commands)) {
          console.log(`  ${name.padEnd(12)} ${cmd.description}`);
        }
        console.log('\nType "help <command>" for detailed usage.\n');
      }
    },
  },

  manifests: {
    description: 'List loaded manifests',
    usage: 'manifests',
    handler: () => {
      console.log('\nLoaded manifests:');
      if (manifests.size === 0) {
        console.log('  (none)');
      }
      for (const [key, m] of manifests) {
        console.log(`  ${key}`);
        console.log(`    Fields: ${m.fields.map(f => f.name).join(', ')}`);
        console.log(`    Capabilities: ${m.capabilities.map(c => c.capability).join(', ')}`);
        if (m.lifecycle) {
          console.log(`    States: ${m.lifecycle.states.join(' -> ')}`);
        }
      }
      console.log();
    },
  },

  capabilities: {
    description: 'List registered capabilities',
    usage: 'capabilities',
    handler: () => {
      const caps = listCapabilities();
      console.log('\nRegistered capabilities:');
      for (const cap of caps) {
        console.log(`  ${cap.name} v${cap.version}`);
        console.log(`    ${cap.description}`);
        if (cap.provides.behaviors.length > 0) {
          console.log(`    Behaviors: ${cap.provides.behaviors.join(', ')}`);
        }
      }
      console.log();
    },
  },

  create: {
    description: 'Create a new record',
    usage: 'create <entity> <field=value> [field=value...]',
    handler: (args) => {
      if (args.length < 2) {
        console.log('Usage: create <namespace:entity> <field=value> [field=value...]');
        console.log('Example: create emergency_management:ResourceRequest title="Need supplies" urgency=immediate');
        return;
      }

      const entityKey = args[0];
      const manifest = manifests.get(entityKey);
      if (!manifest) {
        console.log(`Unknown entity: ${entityKey}`);
        console.log(`Available: ${Array.from(manifests.keys()).join(', ')}`);
        return;
      }

      // Parse field=value pairs
      const data: Record<string, unknown> = {};
      for (let i = 1; i < args.length; i++) {
        const match = args[i].match(/^(\w+)=(.+)$/);
        if (match) {
          let value: unknown = match[2];
          // Remove quotes if present
          if ((value as string).startsWith('"') && (value as string).endsWith('"')) {
            value = (value as string).slice(1, -1);
          }
          // Try to parse as number or boolean
          if (value === 'true') value = true;
          else if (value === 'false') value = false;
          else if (!isNaN(Number(value)) && value !== '') value = Number(value);
          data[match[1]] = value;
        }
      }

      const recordId = randomUUID();
      const initialState = manifest.lifecycle?.initial || 'created';

      // Execute create
      const result = executeCapabilities({
        manifest,
        recordId,
        recordData: data,
        event: 'create',
        user: currentUser,
      });

      if (!result.success) {
        console.log(`\nCreate failed: ${result.errors.join(', ')}`);
        return;
      }

      // Apply modifications and store
      const finalData = applyModifications(data, result.modifications);
      records.set(recordId, {
        id: recordId,
        entity: entityKey,
        state: initialState,
        data: finalData,
      });

      // Store trace
      if (!traces.has(recordId)) {
        traces.set(recordId, []);
      }
      traces.get(recordId)!.push(result.trace);

      console.log(`\nCreated record: ${recordId.slice(0, 8)}...`);
      console.log(`  Entity: ${entityKey}`);
      console.log(`  State: ${initialState}`);
      console.log(`  Data:`, JSON.stringify(finalData, null, 2).split('\n').map((l, i) => i === 0 ? l : '        ' + l).join('\n'));
      console.log(`  Trace: ${result.trace.entries.length} entries`);
      console.log();
    },
  },

  list: {
    description: 'List all records',
    usage: 'list [entity]',
    handler: (args) => {
      const filter = args[0];
      console.log('\nRecords:');
      let count = 0;
      for (const [id, record] of records) {
        if (filter && record.entity !== filter) continue;
        count++;
        console.log(`  ${id.slice(0, 8)}... [${record.entity}] state=${record.state}`);
        console.log(`    ${JSON.stringify(record.data).slice(0, 60)}...`);
      }
      if (count === 0) {
        console.log('  (no records)');
      }
      console.log();
    },
  },

  show: {
    description: 'Show record details',
    usage: 'show <record-id-prefix>',
    handler: (args) => {
      if (!args[0]) {
        console.log('Usage: show <record-id-prefix>');
        return;
      }

      const record = findRecord(args[0]);
      if (!record) {
        console.log(`Record not found: ${args[0]}`);
        return;
      }

      console.log(`\nRecord: ${record.id}`);
      console.log(`  Entity: ${record.entity}`);
      console.log(`  State: ${record.state}`);
      console.log(`  Data:`);
      for (const [key, value] of Object.entries(record.data)) {
        console.log(`    ${key}: ${JSON.stringify(value)}`);
      }
      console.log();
    },
  },

  update: {
    description: 'Update a record',
    usage: 'update <record-id-prefix> <field=value> [field=value...]',
    handler: (args) => {
      if (args.length < 2) {
        console.log('Usage: update <record-id-prefix> <field=value> [field=value...]');
        return;
      }

      const record = findRecord(args[0]);
      if (!record) {
        console.log(`Record not found: ${args[0]}`);
        return;
      }

      const manifest = manifests.get(record.entity);
      if (!manifest) {
        console.log(`Manifest not found for entity: ${record.entity}`);
        return;
      }

      // Parse field=value pairs
      const updates: Record<string, unknown> = {};
      for (let i = 1; i < args.length; i++) {
        const match = args[i].match(/^(\w+)=(.+)$/);
        if (match) {
          let value: unknown = match[2];
          if ((value as string).startsWith('"') && (value as string).endsWith('"')) {
            value = (value as string).slice(1, -1);
          }
          if (value === 'true') value = true;
          else if (value === 'false') value = false;
          else if (!isNaN(Number(value)) && value !== '') value = Number(value);
          updates[match[1]] = value;
        }
      }

      const newData = { ...record.data, ...updates };

      const result = executeCapabilities({
        manifest,
        recordId: record.id,
        recordData: newData,
        previousData: record.data,
        event: 'update',
        user: currentUser,
      });

      if (!result.success) {
        console.log(`\nUpdate failed: ${result.errors.join(', ')}`);
        return;
      }

      const finalData = applyModifications(newData, result.modifications);
      record.data = finalData;
      traces.get(record.id)!.push(result.trace);

      console.log(`\nUpdated record: ${record.id.slice(0, 8)}...`);
      console.log(`  Changes: ${Object.keys(updates).join(', ')}`);
      console.log(`  Trace: ${result.trace.entries.length} entries`);
      console.log();
    },
  },

  transition: {
    description: 'Transition record to a new state',
    usage: 'transition <record-id-prefix> <new-state>',
    handler: (args) => {
      if (args.length < 2) {
        console.log('Usage: transition <record-id-prefix> <new-state>');
        return;
      }

      const record = findRecord(args[0]);
      if (!record) {
        console.log(`Record not found: ${args[0]}`);
        return;
      }

      const manifest = manifests.get(record.entity);
      if (!manifest) {
        console.log(`Manifest not found: ${record.entity}`);
        return;
      }

      const newState = args[1];
      const validation = validateStateTransition(manifest, record.data, record.state, newState);

      if (!validation.valid) {
        console.log(`\nTransition not allowed: ${record.state} -> ${newState}`);
        for (const error of validation.errors) {
          console.log(`  - ${error}`);
        }
        return;
      }

      const result = executeCapabilities({
        manifest,
        recordId: record.id,
        recordData: record.data,
        event: 'stateChange',
        user: currentUser,
        fromState: record.state,
        toState: newState,
      });

      const finalData = applyModifications(record.data, result.modifications);
      record.data = finalData;
      record.state = newState;
      traces.get(record.id)!.push(result.trace);

      console.log(`\nTransitioned: ${record.state} -> ${newState}`);
      console.log(`  Record: ${record.id.slice(0, 8)}...`);
      console.log();
    },
  },

  trace: {
    description: 'Show execution trace for a record',
    usage: 'trace <record-id-prefix> [index]',
    handler: (args) => {
      if (!args[0]) {
        console.log('Usage: trace <record-id-prefix> [index]');
        return;
      }

      const record = findRecord(args[0]);
      if (!record) {
        console.log(`Record not found: ${args[0]}`);
        return;
      }

      const recordTraces = traces.get(record.id) || [];
      if (recordTraces.length === 0) {
        console.log('No traces found for this record.');
        return;
      }

      const index = args[1] ? parseInt(args[1]) : recordTraces.length - 1;
      if (index < 0 || index >= recordTraces.length) {
        console.log(`Invalid index. Available: 0-${recordTraces.length - 1}`);
        return;
      }

      const trace = recordTraces[index];
      console.log(`\nTrace ${index + 1}/${recordTraces.length}: ${trace.event}`);
      console.log(`  Time: ${trace.timestamp.toISOString()}`);
      console.log(`  Duration: ${trace.durationMs}ms`);
      console.log(`  Summary: ${trace.summary}`);
      console.log('\n  Entries:');

      for (const entry of trace.entries) {
        const icon = entry.type.includes('activated') ? '✓' :
                     entry.type.includes('skipped') ? '○' :
                     entry.type.includes('failed') ? '✗' : '•';
        console.log(`    ${icon} [${entry.capability || 'system'}] ${entry.detail}`);
        if (entry.condition) {
          console.log(`      Condition: ${entry.condition.expression}`);
          console.log(`      Values: ${JSON.stringify(entry.condition.values)}`);
          console.log(`      Result: ${entry.condition.result}`);
        }
      }
      console.log();
    },
  },

  why: {
    description: 'Explain why a capability was activated or skipped',
    usage: 'why <record-id-prefix> <capability-name>',
    handler: (args) => {
      if (args.length < 2) {
        console.log('Usage: why <record-id-prefix> <capability-name>');
        return;
      }

      const record = findRecord(args[0]);
      if (!record) {
        console.log(`Record not found: ${args[0]}`);
        return;
      }

      const capabilityName = args[1];
      const manifest = manifests.get(record.entity);
      if (!manifest) {
        console.log(`Manifest not found: ${record.entity}`);
        return;
      }

      // Re-evaluate to get current state
      const result = evaluateCapabilities({
        manifest,
        recordData: record.data,
      });

      const entry = result.trace.find(e => e.capability === capabilityName);
      if (!entry) {
        console.log(`\nCapability '${capabilityName}' not found in manifest.`);
        return;
      }

      const isActive = result.activeCapabilities.includes(capabilityName);
      console.log(`\nCapability: ${capabilityName}`);
      console.log(`  Status: ${isActive ? 'ACTIVE' : 'SKIPPED'}`);
      console.log(`  Reason: ${entry.detail}`);

      if (entry.condition) {
        console.log(`\n  Condition: ${entry.condition.expression}`);
        console.log(`  Current values:`);
        for (const [field, value] of Object.entries(entry.condition.values)) {
          console.log(`    ${field} = ${JSON.stringify(value)}`);
        }
        console.log(`  Evaluated to: ${entry.condition.result}`);
      }

      const binding = manifest.capabilities.find(c => c.capability === capabilityName);
      if (binding?.config) {
        console.log(`\n  Config: ${JSON.stringify(binding.config)}`);
      }
      console.log();
    },
  },

  user: {
    description: 'Set current user',
    usage: 'user <user-id> [role1,role2,...]',
    handler: (args) => {
      if (!args[0]) {
        console.log(`Current user: ${currentUser.id} (roles: ${currentUser.roles.join(', ')})`);
        return;
      }
      currentUser = {
        id: args[0],
        roles: args[1]?.split(',') || ['user'],
      };
      console.log(`User set to: ${currentUser.id} (roles: ${currentUser.roles.join(', ')})`);
    },
  },

  clear: {
    description: 'Clear all records',
    usage: 'clear',
    handler: () => {
      records.clear();
      traces.clear();
      console.log('All records cleared.');
    },
  },

  exit: {
    description: 'Exit the CLI',
    usage: 'exit',
    handler: () => {
      console.log('Goodbye!');
      process.exit(0);
    },
  },
};

// Helper to find record by ID prefix
function findRecord(prefix: string) {
  for (const [id, record] of records) {
    if (id.startsWith(prefix)) {
      return record;
    }
  }
  return null;
}

// Parse command line with proper quote handling
function parseArgs(line: string): string[] {
  const args: string[] = [];
  let current = '';
  let inQuotes = false;

  for (const char of line) {
    if (char === '"' && !inQuotes) {
      inQuotes = true;
    } else if (char === '"' && inQuotes) {
      inQuotes = false;
    } else if (char === ' ' && !inQuotes) {
      if (current) {
        args.push(current);
        current = '';
      }
    } else {
      current += char;
    }
  }
  if (current) {
    args.push(current);
  }
  return args;
}

// Main REPL
function startRepl(): void {
  console.log('\n========================================');
  console.log('  Cohesive Platform CLI');
  console.log('========================================\n');

  console.log('Loading manifests...');
  loadManifests();
  console.log();

  console.log('Type "help" for available commands.\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const prompt = (): void => {
    rl.question('cohesive> ', (line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        prompt();
        return;
      }

      const args = parseArgs(trimmed);
      const commandName = args[0].toLowerCase();
      const command = commands[commandName];

      if (command) {
        try {
          command.handler(args.slice(1));
        } catch (error) {
          console.log(`Error: ${error instanceof Error ? error.message : error}`);
        }
      } else {
        console.log(`Unknown command: ${commandName}. Type "help" for available commands.`);
      }

      prompt();
    });
  };

  prompt();
}

// Run
startRepl();
