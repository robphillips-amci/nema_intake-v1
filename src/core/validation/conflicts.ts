// Known capability conflicts and resolution options

export interface ConflictResolutionOption {
  name: string;
  description: string;
  behavior: Record<string, unknown>;
}

export interface CapabilityConflict {
  capabilities: [string, string];
  description: string;
  resolution_options: ConflictResolutionOption[];
}

// Registry of known conflicts between capabilities
export const KNOWN_CONFLICTS: CapabilityConflict[] = [
  {
    capabilities: ['escalation', 'approval'],
    description: 'Escalation timer may fire while approval is pending',
    resolution_options: [
      {
        name: 'pause_escalation_during_approval',
        description: 'Pause escalation timer while approval is pending',
        behavior: { escalation_pauses_on_approval: true },
      },
      {
        name: 'escalate_regardless',
        description: 'Escalation fires even during approval',
        behavior: { ignore_approval_state: true },
      },
      {
        name: 'escalate_to_approver',
        description: 'Escalation sends reminder to approver instead of reassigning',
        behavior: { escalation_action: 'approval_reminder' },
      },
    ],
  },
  {
    capabilities: ['sla', 'approval'],
    description: 'SLA timer may run while approval is pending',
    resolution_options: [
      {
        name: 'pause_sla_during_approval',
        description: 'Pause SLA timer while approval is pending',
        behavior: { sla_pauses_on_approval: true },
      },
      {
        name: 'sla_runs_regardless',
        description: 'SLA timer continues during approval',
        behavior: { ignore_approval_state: true },
      },
    ],
  },
  {
    capabilities: ['escalation', 'sla'],
    description: 'Both escalation and SLA track time - potential overlap',
    resolution_options: [
      {
        name: 'independent_tracking',
        description: 'Escalation and SLA operate independently',
        behavior: { independent: true },
      },
      {
        name: 'sla_triggers_escalation',
        description: 'SLA breach triggers escalation',
        behavior: { sla_breach_escalates: true },
      },
      {
        name: 'escalation_pauses_sla',
        description: 'SLA pauses during escalation',
        behavior: { sla_pauses_on_escalation: true },
      },
    ],
  },
];

// Find a known conflict between two capabilities
export function findConflict(cap1: string, cap2: string): CapabilityConflict | undefined {
  return KNOWN_CONFLICTS.find(
    (c) =>
      (c.capabilities[0] === cap1 && c.capabilities[1] === cap2) ||
      (c.capabilities[0] === cap2 && c.capabilities[1] === cap1)
  );
}

// Get a specific resolution option
export function getResolutionOption(
  conflict: CapabilityConflict,
  resolutionName: string
): ConflictResolutionOption | undefined {
  return conflict.resolution_options.find((o) => o.name === resolutionName);
}

// Get all valid resolution names for a conflict
export function getValidResolutions(conflict: CapabilityConflict): string[] {
  return conflict.resolution_options.map((o) => o.name);
}
