export const PERMISSIONS = [
  "FETCH_EVENTS",
  "ADD_EVENTS",
  "UPDATE_EVENTS",
  "REMOVE_EVENTS",
  "UPDATE_TICKET",
  "DELETE_TICKET",
  "SCAN_TICKET",
  "GET_TRANSACTIONS",
  "GET_ORDERS",
  "GET_CUSTOMERS",
  "GET_ANALYTICS",
  "MANAGE_MEMBERS",
  "MANAGE_ROLES",
  "MANAGE_SUBSCRIPTIONS",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const isPermission = (v: unknown): v is Permission =>
  typeof v === "string" && (PERMISSIONS as readonly string[]).includes(v);

/** Anything read from the database or the browser goes through this. */
export const sanitizePermissions = (v: unknown): Permission[] =>
  Array.isArray(v) ? [...new Set(v.filter(isPermission))] : [];

export const DEFAULT_ROLES: { name: string; permissions: Permission[] }[] = [
  { name: "Admin", permissions: [...PERMISSIONS] },
  {
    name: "Moderator",
    permissions: [
      "REMOVE_EVENTS",
      "UPDATE_EVENTS",
      "DELETE_TICKET",
      "ADD_EVENTS",
      "FETCH_EVENTS",
      "UPDATE_TICKET",
      "SCAN_TICKET",
      "GET_TRANSACTIONS",
      "GET_ORDERS",
      "GET_ANALYTICS",
    ],
  },
];

/** The permission each sidebar link needs. */
export const ROUTE_PERMISSION: Record<string, Permission> = {
  "/organizer": "GET_ANALYTICS",
  "/organizer/events": "FETCH_EVENTS",
  "/organizer/events/create": "ADD_EVENTS",
  "/organizer/orders": "GET_ORDERS",
  "/organizer/customers": "GET_CUSTOMERS",
  "/organizer/transactions": "GET_TRANSACTIONS",
  "/organizer/members": "MANAGE_MEMBERS",
  "/organizer/roles": "MANAGE_ROLES",
  "/organizer/subscriptions": "MANAGE_SUBSCRIPTIONS",
};