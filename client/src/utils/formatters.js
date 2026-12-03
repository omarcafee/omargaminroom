/**
 * Formats a cashier's display name by removing trailing role/username tags
 * such as "(Admin)", "(Cashier)", or "@username".
 */
export function formatCashierDisplayName(name) {
  const cleaned = String(name || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s*@\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || 'الكاشير';
}
