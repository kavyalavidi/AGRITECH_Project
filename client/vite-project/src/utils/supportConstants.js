export const EXPERT_QUERY_CATEGORIES = [
  'Crop Management',
  'Soil & Fertility',
  'Pest & Disease Control',
  'Irrigation & Water',
  'Weather & Seasonal Advice',
  'Fertilizers & Inputs',
  'Other',
];

export const COMPLAINT_CATEGORIES = [
  'Product Quality / Listing',
  'Order / Cart Issue',
  'Land Leasing Issue',
  'User Conduct',
  'Technical / Account Bug',
  'Other',
];

export const COMPLAINT_PRIORITIES = ['low', 'medium', 'high'];

export const COMPLAINT_STATUSES = [
  'open',
  'in_review',
  'resolved',
  'dismissed',
];

export function getQueryStatusMeta(status) {
  if (status === 'answered') {
    return { label: 'Answered', variant: 'green' };
  }
  return { label: 'Pending Review', variant: 'amber' };
}

export function getComplaintStatusMeta(status) {
  switch (status) {
    case 'in_review':
      return { label: 'In Review', variant: 'amber' };
    case 'resolved':
      return { label: 'Resolved', variant: 'green' };
    case 'dismissed':
      return { label: 'Dismissed', variant: 'red' };
    default:
      return { label: 'Open', variant: 'slate' };
  }
}

export function getPriorityMeta(priority) {
  switch (priority) {
    case 'high':
      return { label: 'High Priority', variant: 'red' };
    case 'low':
      return { label: 'Low Priority', variant: 'slate' };
    default:
      return { label: 'Medium Priority', variant: 'amber' };
  }
}
