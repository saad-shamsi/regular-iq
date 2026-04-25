import bcrypt from 'bcrypt';
import crypto from 'crypto';

/**
 * Generate a cryptographically random 6-digit numeric OTP.
 */
export function generateOtp(): string {
  // Generate a random number between 100000 and 999999
  const otp = crypto.randomInt(100000, 999999).toString();
  return otp;
}

/**
 * Hash an OTP using bcrypt before storing on the User document.
 */
export async function hashOtp(otp: string): Promise<string> {
  return bcrypt.hash(otp, 10);
}

/**
 * Verify a user-submitted OTP against the stored bcrypt hash.
 */
export async function verifyOtp(otp: string, hash: string): Promise<boolean> {
  return bcrypt.compare(otp, hash);
}

/**
 * Generate an OTP expiry timestamp (15 minutes from now).
 */
export function getOtpExpiry(): Date {
  return new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
}

export async function verifyOtpWithExpiry(
  storedHash: string | null,
  providedOtp: string,
  expiry: Date | null
): Promise<boolean> {
  if (!storedHash || !expiry) return false;
  if (new Date() > expiry) return false;
  return bcrypt.compare(providedOtp, storedHash);
}