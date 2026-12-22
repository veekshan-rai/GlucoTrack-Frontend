export const TIME_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

export const GLUCOSE_MIN = 40;
export const GLUCOSE_MAX = 600;
export const MAX_READINGS_PER_DAY = 4;

export function getGlucoseBadge(value) {
  if (value < 70) return { label: 'Low', className: 'badge-warning' };
  if (value <= 140) return { label: 'Normal', className: 'badge-success' };
  if (value <= 180) return { label: 'Elevated', className: 'badge-info' };
  return { label: 'High', className: 'badge-danger' };
}
