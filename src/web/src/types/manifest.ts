export interface Manifest {
  id: string
  entity: Entity
  created_at: string
  updated_at: string
  created_by: string
}

export interface Entity {
  name: string
  namespace: string
  description?: string
  fields: Field[]
  capabilities: string[]
}

export interface Field {
  name: string
  type: string
  required: boolean
  description?: string
  default_value?: any
}
