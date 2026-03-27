export interface Pipeline {
  id: string
  stage: 'planning' | 'validation' | 'review' | 'execution' | 'complete' | 'rejected'
  userRequest: string
  requestedBy: string
  startedAt: string
  completedAt?: string
  air?: AIR
  validationResults?: ValidationResult[]
  manifest?: any
  error?: string
}

export interface AIR {
  what_i_heard: {
    entity_name?: string
    explicit_capabilities?: string[]
    explicit_fields?: Array<{ name: string }>
  }
  what_i_plan: {
    entity: {
      name: string
      namespace: string
      fields: any[]
      capabilities: any[]
    }
  }
}

export interface ValidationResult {
  check: string
  status: 'pass' | 'fail' | 'warning'
  message?: string
  details?: string
}
