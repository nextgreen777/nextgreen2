/**
 * Utility functions for plan management and date calculations
 */

/**
 * Calculate the number of days remaining until a plan expires
 * @param expirationDate - The date when the plan expires
 * @returns Number of days remaining (can be negative if expired)
 */
export function calculateDaysRemaining(expirationDate: Date | string | null): number {
  if (!expirationDate) return 0;
  
  const expiry = new Date(expirationDate);
  const now = new Date();
  
  // Reset time to compare only dates
  const expiryDate = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
  const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  const timeDiff = expiryDate.getTime() - currentDate.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
  
  return daysDiff;
}

/**
 * Format days remaining into a human-readable string
 * @param daysRemaining - Number of days remaining
 * @returns Formatted string
 */
export function formatDaysRemaining(daysRemaining: number): string {
  if (daysRemaining < 0) {
    return `Expirado há ${Math.abs(daysRemaining)} dias`;
  } else if (daysRemaining === 0) {
    return "Expira hoje";
  } else if (daysRemaining === 1) {
    return "Expira amanhã";
  } else if (daysRemaining <= 7) {
    return `${daysRemaining} dias restantes`;
  } else if (daysRemaining <= 30) {
    return `${daysRemaining} dias restantes`;
  } else {
    const weeks = Math.floor(daysRemaining / 7);
    return `${weeks} semanas restantes`;
  }
}

/**
 * Check if a plan has expired
 * @param expirationDate - The date when the plan expires
 * @returns True if expired, false otherwise
 */
export function isPlanExpired(expirationDate: Date | string | null): boolean {
  if (!expirationDate) return false;
  
  const expiry = new Date(expirationDate);
  const now = new Date();
  
  return expiry < now;
}

/**
 * Get plan status based on expiration date
 * @param expirationDate - The date when the plan expires
 * @returns Status object with color indication
 */
export function getPlanStatus(expirationDate: Date | string | null): {
  status: 'active' | 'warning' | 'expired' | 'no-plan';
  text: string;
  className: string;
} {
  if (!expirationDate) {
    return {
      status: 'no-plan',
      text: 'Sem plano',
      className: 'text-gray-500'
    };
  }
  
  const daysRemaining = calculateDaysRemaining(expirationDate);
  
  if (daysRemaining < 0) {
    return {
      status: 'expired',
      text: `Expirado`,
      className: 'text-red-500'
    };
  } else if (daysRemaining <= 7) {
    return {
      status: 'warning',
      text: `${daysRemaining} dias`,
      className: 'text-yellow-500'
    };
  } else {
    return {
      status: 'active',
      text: `${daysRemaining} dias`,
      className: 'text-green-500'
    };
  }
}