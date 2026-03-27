export interface Pattern {
  name: string
  type: 'capability' | 'field_type' | 'constraint'
  category: string
  description: string
  parameters?: PatternParameter[]
  examples?: string[]
  constraints?: string[]
  fields_added?: FieldInfo[]
  usage_count?: number
}

export interface PatternParameter {
  name: string
  type: string
  required: boolean
  default?: any
  description: string
}

export interface FieldInfo {
  name: string
  type: string
  description: string
}
