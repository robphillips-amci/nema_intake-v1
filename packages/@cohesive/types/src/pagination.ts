export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface FindAllFilters {
  page?: number;
  limit?: number;
  sort?: string;
  filters?: Record<string, any>;
}
