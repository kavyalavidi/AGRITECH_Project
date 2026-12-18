export const WATER_AVAILABILITY_OPTIONS = [
  'Abundant',
  'Moderate',
  'Limited',
  'Rainfed Only',
];

export const LEASE_PRICE_PERIODS = [
  'per acre / year',
  'per year',
  'per season',
  'per month',
];

export const LAND_AVAILABILITY_STATUSES = [
  'available',
  'leased',
  'unavailable',
];

export const COMMON_LAND_FACILITIES = [
  'Borewell',
  'Canal Access',
  'Drip Irrigation',
  'Electricity (3-Phase)',
  'Fencing',
  'Road Access',
  'Storage Shed',
  'Farm House',
];

export function getLandStatusMeta(status) {
  switch (status) {
    case 'available':
      return { label: 'Available', variant: 'green' };
    case 'leased':
      return { label: 'Leased', variant: 'amber' };
    default:
      return { label: 'Unavailable', variant: 'slate' };
  }
}

export function getLeaseRequestStatusMeta(status) {
  switch (status) {
    case 'approved':
      return { label: 'Approved', variant: 'green' };
    case 'rejected':
      return { label: 'Rejected', variant: 'red' };
    default:
      return { label: 'Pending', variant: 'amber' };
  }
}
