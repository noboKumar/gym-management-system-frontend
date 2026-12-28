export type StatusVariant =
  | "active"
  | "inactive"
  | "pending"
  | "overdue"
  | "paid"
  | "expiring"
  | "maintenance"
  | "operational"
  | "cancelled";

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
}
