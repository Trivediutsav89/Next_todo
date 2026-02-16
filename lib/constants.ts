export const APP_NAME = "Todoist";
export const APP_DESCRIPTION = "Advanced Todo & Project Management System";

export const PAGINATION_DEFAULT_PAGE = 1;
export const PAGINATION_DEFAULT_LIMIT = 10;

export const PRIORITY_LABELS = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
} as const;

export const STATUS_LABELS = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
} as const;

export const ROLE_LABELS = {
  ADMIN: "Admin",
  USER: "User",
} as const;
