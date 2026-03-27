import type { CreateTask } from '../../api/schemas/Task';

export function createTaskData(overrides?: Partial<CreateTask>): CreateTask {
  return {
  task_number: 'test-task_number',
  subject: 'test-subject',
  description: 'test-description',
  task_type: 'follow_up',
  priority: 'low',
  status: 'pending',
  created_date: null,
  created_by: 'test-created_by',
  due_date: new Date().toISOString().split('T')[0],
  days_until_due: 0,
  overdue: false,
  completed_date: null,
  completed_by: 'test-completed_by',
  completion_notes: 'test-completion_notes',
  waiting_reason: 'test-waiting_reason',
  escalated: false,
  escalated_to: 'test-escalated_to',
  escalation_date: null,
    ...overrides
  };
}

export function createTaskList(count: number, overrides?: Partial<CreateTask>): CreateTask[] {
  return Array.from({ length: count }, (_, i) =>
    createTaskData({ ...overrides })
  );
}
