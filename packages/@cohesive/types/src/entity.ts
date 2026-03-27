export interface BaseEntity {
  id: string;
  created_at: Date;
  updated_at: Date;
  version: number;
}

export interface AuditableEntity extends BaseEntity {
  created_by: string;
  updated_by: string;
}

export interface SoftDeletableEntity extends BaseEntity {
  deleted_at: Date | null;
}

export interface FullEntity extends AuditableEntity, SoftDeletableEntity {}
