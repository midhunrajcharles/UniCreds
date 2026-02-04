/**
 * Utility functions for formatting blockchain data
 */

/**
 * Format an Ethereum address to shortened format (0x1234...5678)
 */
export function formatAddress(address: string | `0x${string}` | undefined): string {
  if (!address) return '';
  if (address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format USDC amount from contract (6 decimals) to display string
 * @param amount - BigInt amount in smallest units (e.g., 100500000 for 100.50 USDC)
 * @param decimals - Number of decimal places (default: 6 for USDC)
 * @returns Formatted string (e.g., "100.50")
 */
export function formatUSDC(amount: bigint | undefined, decimals: number = 6): string {
  if (amount === undefined || amount === null) return '0';
  
  const divisor = BigInt(10 ** decimals);
  const whole = amount / divisor;
  const remainder = amount % divisor;
  
  // Format remainder with leading zeros
  const remainderStr = remainder.toString().padStart(decimals, '0');
  
  // Trim trailing zeros from decimal part
  const trimmed = remainderStr.replace(/0+$/, '');
  
  if (trimmed === '') {
    return whole.toString();
  }
  
  return `${whole}.${trimmed}`;
}

/**
 * Parse USDC string to BigInt for contract calls
 * @param amount - String amount (e.g., "100.50")
 * @param decimals - Number of decimal places (default: 6 for USDC)
 * @returns BigInt in smallest units
 */
export function parseUSDC(amount: string, decimals: number = 6): bigint {
  if (!amount || amount === '') return 0n;
  
  // Remove any commas
  const cleaned = amount.replace(/,/g, '');
  
  // Split into whole and decimal parts
  const parts = cleaned.split('.');
  const whole = parts[0] || '0';
  const decimal = parts[1] || '0';
  
  // Pad or trim decimal part to correct length
  const paddedDecimal = decimal.padEnd(decimals, '0').slice(0, decimals);
  
  // Combine and convert to BigInt
  const combined = whole + paddedDecimal;
  return BigInt(combined);
}

/**
 * Format a blockchain timestamp to readable date string
 * @param timestamp - Unix timestamp in seconds (BigInt or number)
 * @param includeTime - Whether to include time (default: true)
 * @returns Formatted date string
 */
export function formatTimestamp(
  timestamp: bigint | number | undefined,
  includeTime: boolean = true
): string {
  if (!timestamp) return '';
  
  const ts = typeof timestamp === 'bigint' ? Number(timestamp) : timestamp;
  const date = new Date(ts * 1000); // Convert seconds to milliseconds
  
  if (includeTime) {
    return date.toLocaleString();
  }
  
  return date.toLocaleDateString();
}

/**
 * Format a relative time (e.g., "2 hours ago", "in 3 days")
 * @param timestamp - Unix timestamp in seconds
 * @returns Relative time string
 */
export function formatRelativeTime(timestamp: bigint | number): string {
  const ts = typeof timestamp === 'bigint' ? Number(timestamp) : timestamp;
  const now = Math.floor(Date.now() / 1000);
  const diff = ts - now;
  const absDiff = Math.abs(diff);
  
  const minute = 60;
  const hour = minute * 60;
  const day = hour * 24;
  const week = day * 7;
  
  let value: number;
  let unit: string;
  
  if (absDiff < minute) {
    return diff > 0 ? 'in a few seconds' : 'a few seconds ago';
  } else if (absDiff < hour) {
    value = Math.floor(absDiff / minute);
    unit = value === 1 ? 'minute' : 'minutes';
  } else if (absDiff < day) {
    value = Math.floor(absDiff / hour);
    unit = value === 1 ? 'hour' : 'hours';
  } else if (absDiff < week) {
    value = Math.floor(absDiff / day);
    unit = value === 1 ? 'day' : 'days';
  } else {
    value = Math.floor(absDiff / week);
    unit = value === 1 ? 'week' : 'weeks';
  }
  
  return diff > 0 ? `in ${value} ${unit}` : `${value} ${unit} ago`;
}

/**
 * Calculate match score between user credentials and required credentials
 * @param userCredentials - Number of credentials user has
 * @param requiredCredentials - Number of credentials required
 * @returns Match score as percentage (0-100)
 */
export function calculateMatchScore(
  userCredentials: number | bigint,
  requiredCredentials: number | bigint
): number {
  const userCreds = typeof userCredentials === 'bigint' ? Number(userCredentials) : userCredentials;
  const reqCreds = typeof requiredCredentials === 'bigint' ? Number(requiredCredentials) : requiredCredentials;
  
  if (reqCreds === 0) return 100;
  if (userCreds === 0) return 0;
  
  // Calculate percentage, cap at 100
  const percentage = Math.min((userCreds / reqCreds) * 100, 100);
  
  return Math.floor(percentage);
}

/**
 * Format a deadline as time remaining
 * @param deadline - Unix timestamp in seconds
 * @returns Time remaining string (e.g., "2 days", "5 hours")
 */
export function formatDeadline(deadline: bigint | number): string {
  const ts = typeof deadline === 'bigint' ? Number(deadline) : deadline;
  const now = Math.floor(Date.now() / 1000);
  const remaining = ts - now;
  
  if (remaining <= 0) {
    return 'Expired';
  }
  
  const day = 24 * 60 * 60;
  const hour = 60 * 60;
  
  if (remaining >= day) {
    const days = Math.floor(remaining / day);
    return `${days} day${days === 1 ? '' : 's'}`;
  } else if (remaining >= hour) {
    const hours = Math.floor(remaining / hour);
    return `${hours} hour${hours === 1 ? '' : 's'}`;
  } else {
    const minutes = Math.floor(remaining / 60);
    return `${minutes} minute${minutes === 1 ? '' : 's'}`;
  }
}

/**
 * Convert basis points to percentage
 * @param bps - Basis points (e.g., 250 for 2.5%)
 * @returns Percentage as number
 */
export function bpsToPercent(bps: bigint | number): number {
  const value = typeof bps === 'bigint' ? Number(bps) : bps;
  return value / 100;
}

/**
 * Convert percentage to basis points
 * @param percent - Percentage (e.g., 2.5 for 2.5%)
 * @returns Basis points as bigint
 */
export function percentToBps(percent: number): bigint {
  return BigInt(Math.floor(percent * 100));
}

/**
 * Combine CSS class names conditionally
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
