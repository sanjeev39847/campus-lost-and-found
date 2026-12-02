/**
 * Shared domain constants and formatting helpers for Campus Lost & Found.
 */
export const CATEGORIES = ['Electronics', 'ID/Cards', 'Books', 'Clothing', 'Other'];
export const TYPES = ['Lost', 'Found'];
export const STATUSES = ['Open', 'Resolved'];

export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatInputDate(dateString) {
  if (!dateString) return new Date().toISOString().split('T')[0];
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}
