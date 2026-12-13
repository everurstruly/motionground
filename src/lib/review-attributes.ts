export interface ReviewAttribute {
  key: string;
  label: string;
  dimension: 'tangibles' | 'reliability' | 'responsiveness' | 'assurance' | 'empathy';
}

export const ATTRIBUTE_CATEGORIES = {
  food: [
    { key: 'taste', label: 'Taste', dimension: 'tangibles' as const },
    { key: 'portion_size', label: 'Portion Size', dimension: 'tangibles' as const },
    { key: 'value_for_money', label: 'Value for Money', dimension: 'assurance' as const },
    { key: 'service_speed', label: 'Service Speed', dimension: 'responsiveness' as const },
    { key: 'cleanliness', label: 'Cleanliness', dimension: 'tangibles' as const },
  ],
  services: [
    { key: 'quality', label: 'Quality', dimension: 'reliability' as const },
    { key: 'turnaround_time', label: 'Turnaround Time', dimension: 'responsiveness' as const },
    { key: 'value_for_money', label: 'Value for Money', dimension: 'assurance' as const },
    { key: 'staff_helpfulness', label: 'Staff Helpfulness', dimension: 'empathy' as const },
  ],
  retail: [
    { key: 'product_quality', label: 'Product Quality', dimension: 'reliability' as const },
    { key: 'selection', label: 'Selection', dimension: 'tangibles' as const },
    { key: 'value_for_money', label: 'Value for Money', dimension: 'assurance' as const },
    { key: 'staff_knowledge', label: 'Staff Knowledge', dimension: 'empathy' as const },
  ],
  default: [
    { key: 'quality', label: 'Quality', dimension: 'reliability' as const },
    { key: 'value_for_money', label: 'Value for Money', dimension: 'assurance' as const },
    { key: 'staff_helpfulness', label: 'Staff Helpfulness', dimension: 'empathy' as const },
  ],
} as const;

export function getAttributesForCategory(category: string): ReviewAttribute[] {
  const normalizedCategory = category.toLowerCase();
  const attrs = ATTRIBUTE_CATEGORIES[normalizedCategory as keyof typeof ATTRIBUTE_CATEGORIES] || ATTRIBUTE_CATEGORIES.default;
  return [...attrs] as ReviewAttribute[];
}

export const SATISFACTION_LEVELS = [
  { key: 'disappointed', label: 'Disappointed', icon: 'thumbs-down' },
  { key: 'neutral', label: 'Neutral', icon: 'minus' },
  { key: 'satisfied', label: 'Satisfied', icon: 'thumbs-up' },
  { key: 'delighted', label: 'Delighted', icon: 'sparkles' },
] as const;

export const BUSINESS_STATUS_OPTIONS = [
  { key: 'open', label: 'Open', icon: 'circle-check' },
  { key: 'busy', label: 'Busy', icon: 'flame' },
  { key: 'closed', label: 'Closed', icon: 'circle-x' },
] as const;
