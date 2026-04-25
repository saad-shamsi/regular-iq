import bcrypt from 'bcrypt';

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '10', 10);

/**
 * Hash a plaintext password using bcrypt.
 */
export async function hashPassword(plaintext: string): Promise<string> {
  return bcrypt.hash(plaintext, BCRYPT_ROUNDS);
}

/**
 * Compare a plaintext password against a stored hash.
 */
export async function comparePassword(plaintext: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plaintext, hash);
}

/**
 * Verify password and optionally upgrade the hash if needed.
 * Returns { isValid, upgradedHash }.
 */
export async function verifyAndUpgradePassword(
  plaintext: string,
  storedHash: string
): Promise<{ isValid: boolean; upgradedHash?: string }> {
  const isValid = await bcrypt.compare(plaintext, storedHash);
  if (!isValid) {
    return { isValid: false };
  }

  // Check if hash needs upgrade (old algorithm or wrong rounds)
  const parts = storedHash.split('$');
  const needsUpgrade =
    parts[1] !== '2b' || // prefer $2b$ over $2a$/$2y$
    (parts[2] && parseInt(parts[2], 10) !== BCRYPT_ROUNDS);

  if (needsUpgrade) {
    const newHash = await bcrypt.hash(plaintext, BCRYPT_ROUNDS);
    return { isValid: true, upgradedHash: newHash };
  }

  return { isValid: true };
}