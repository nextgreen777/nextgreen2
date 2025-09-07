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
export function createLocalDate(dateString: string | Date | null | undefined): Date {
  if (!dateString) {
    return new Date(); // Return today if no date provided
  }
  
  if (dateString instanceof Date) {
    return dateString;
  }
  
  // Try to parse as YYYY-MM-DD format first
  if (typeof dateString === 'string' && dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const [year, month, day] = dateString.split('-').map(Number);
    if (year && month && day && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Date(year, month - 1, day);
    }
  }
  
  // Fallback to native Date parsing
  const parsedDate = new Date(dateString);
  if (isNaN(parsedDate.getTime())) {
    console.warn('Invalid date provided:', dateString);
    return new Date(); // Return today if date is invalid
  }
  
  return parsedDate;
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