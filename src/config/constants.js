module.exports = {
  // HTTP Status Codes
  HTTP_OK: 200,
  HTTP_CREATED: 201,
  HTTP_BAD_REQUEST: 400,
  HTTP_UNAUTHORIZED: 401,
  HTTP_FORBIDDEN: 403,
  HTTP_NOT_FOUND: 404,
  HTTP_CONFLICT: 409,
  HTTP_SERVER_ERROR: 500,

  // User Roles
  ROLE_ADMIN: 'admin',
  ROLE_OPERATOR: 'operator',
  ROLE_USER: 'user',

  // Charger Status
  CHARGER_STATUS_AVAILABLE: 'available',
  CHARGER_STATUS_OCCUPIED: 'occupied',
  CHARGER_STATUS_OFFLINE: 'offline',
  CHARGER_STATUS_FAULTED: 'faulted',

  // Session Status
  SESSION_STATUS_ACTIVE: 'active',
  SESSION_STATUS_COMPLETED: 'completed',
  SESSION_STATUS_CANCELLED: 'cancelled',
  SESSION_STATUS_FAILED: 'failed',

  // Connector Types
  CONNECTOR_TYPE_CHADEMO: 'CHAdeMO',
  CONNECTOR_TYPE_CCS: 'CCS',
  CONNECTOR_TYPE_TYPE2: 'Type2',
  CONNECTOR_TYPE_TYPE1: 'Type1',

  // Access Levels
  ACCESS_LEVEL_OWNER: 'owner',
  ACCESS_LEVEL_OPERATOR: 'operator',
  ACCESS_LEVEL_USER: 'user',
  ACCESS_LEVEL_GUEST: 'guest',

  // Pricing Types
  PRICING_TYPE_FIXED: 'fixed',
  PRICING_TYPE_HOURLY: 'hourly',
  PRICING_TYPE_PER_KWH: 'per_kwh',
  PRICING_TYPE_TOU: 'time_of_use',

  // Payment Status
  PAYMENT_STATUS_PENDING: 'pending',
  PAYMENT_STATUS_COMPLETED: 'completed',
  PAYMENT_STATUS_FAILED: 'failed',
  PAYMENT_STATUS_REFUNDED: 'refunded',

  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
};
