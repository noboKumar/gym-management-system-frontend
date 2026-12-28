export type StatusVariant =
  | "active"
  | "expired"
  | "frozen"
  | "pending"
  | "suspended"
  | "inactive"
  | "paid"
  | "partially_paid"
  | "unpaid"
  | "overdue"
  | "refunded"
  | "expiring"
  | "maintenance"
  | "operational"
  | "cancelled";

export type MembershipStatus =
  | "active"
  | "expired"
  | "frozen"
  | "pending"
  | "suspended";

export type PaymentStatus =
  | "paid"
  | "partially_paid"
  | "unpaid"
  | "overdue"
  | "refunded";

export type BDMethod =
  | "Cash"
  | "bKash"
  | "Nagad"
  | "Rocket"
  | "Bank Transfer"
  | "Card";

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
