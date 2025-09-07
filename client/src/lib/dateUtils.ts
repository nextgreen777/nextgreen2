// Utility functions for consistent date handling across the application

/**
 * Get local date in YYYY-MM-DD format, ensuring consistency
 * across calendars, forms, and database operations
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Create a Date object from a date string ensuring local timezone
 */
export function createLocalDate(dateString: string): Date {
  // Parse YYYY-MM-DD as local date (not UTC)
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Convert any date to local date string for comparison
 */
export function toLocalDateString(date: Date | string): string {
  if (typeof date === 'string') {
    // If it's already a string, try to parse it as local
    return getLocalDateString(createLocalDate(date));
  }
  return getLocalDateString(date);
}

/**
 * Check if two dates are the same day (ignoring time)
 */
export function isSameLocalDate(date1: Date | string, date2: Date | string): boolean {
  return toLocalDateString(new Date(date1)) === toLocalDateString(new Date(date2));
}

/**
 * Get today's date in local timezone as string
 */
export function getTodayString(): string {
  return getLocalDateString(new Date());
}