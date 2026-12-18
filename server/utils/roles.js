export const ALL_ROLES = [
  'farmer',
  'customer',
  'agri_shop',
  'juice_business',
  'goshala',
  'landowner',
  'expert',
  'admin',
];

/**
 * Roles permitted to browse, maintain a cart, and place buyer orders.
 */
export const BUYER_ROLES = [
  'customer',
  'agri_shop',
  'juice_business',
  'goshala',
];

/**
 * Roles allowed to register via the public /api/auth/register endpoint.
 * 'admin' is intentionally excluded and must be provisioned separately.
 */
export const PUBLIC_REGISTRATION_ROLES = ALL_ROLES.filter(
  (role) => role !== 'admin'
);
