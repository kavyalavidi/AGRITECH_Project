/**
 * The 8 user roles defined in the AgriTech case study.
 * Used for displaying role information and later for role-based navigation and access control.
 */
export const USER_ROLES = [
  {
    key: 'farmer',
    label: 'Farmer',
    description:
      'List crops and farm produce, manage prices and deals, fulfill orders, and request leased land.',
  },
  {
    key: 'customer',
    label: 'Customer',
    description:
      'Browse fresh produce directly from farmers, manage cart, place orders, and track delivery.',
  },
  {
    key: 'agri_shop',
    label: 'Agricultural Shop',
    description:
      'Purchase wholesale agricultural goods and grains directly from verified farmers.',
  },
  {
    key: 'juice_business',
    label: 'Juice Business',
    description:
      'Source fresh fruits, sugarcane, and juice-grade produce in bulk quantities.',
  },
  {
    key: 'goshala',
    label: 'Goshala',
    description:
      'Procure cattle fodder, hay, husks, and feed crops efficiently for shelter operations.',
  },
  {
    key: 'landowner',
    label: 'Landowner',
    description:
      'Publish agricultural land listings with soil, water, and rent details and manage lease requests.',
  },
  {
    key: 'expert',
    label: 'Agricultural Expert',
    description:
      'Review and answer farming queries to guide crop choices, soil care, and pest control.',
  },
  {
    key: 'admin',
    label: 'Administrator',
    description:
      'Oversee users, listings, orders, complaints, agricultural knowledge content, and platform stats.',
  },
];

export const PUBLIC_REGISTRATION_ROLES = USER_ROLES.filter(
  (role) => role.key !== 'admin'
);

export const BUYER_ROLES = [
  'customer',
  'agri_shop',
  'juice_business',
  'goshala',
];

export function isBuyerRole(roleKey) {
  return BUYER_ROLES.includes(roleKey);
}

const ROLE_DASHBOARD_ROUTES = {
  farmer: '/farmer/dashboard',
  customer: '/customer/dashboard',
  agri_shop: '/shop/dashboard',
  juice_business: '/juice/dashboard',
  goshala: '/goshala/dashboard',
  landowner: '/landowner/dashboard',
  expert: '/expert/dashboard',
  admin: '/admin/dashboard',
};

export function getDashboardRouteForRole(roleKey) {
  return ROLE_DASHBOARD_ROUTES[roleKey] || '/account';
}

export function getRoleLabel(roleKey) {
  const match = USER_ROLES.find((role) => role.key === roleKey);
  return match ? match.label : roleKey;
}
