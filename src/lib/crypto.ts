import crypto from 'crypto';

export function generateNumericOtp(digits: number = 6): string {
  const max = 10 ** digits;
  const num = crypto.randomInt(0, max);
  return num.toString().padStart(digits, '0');
}

export function randomSalt(bytes: number = 16): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function hmacHashOtp(code: string, salt: string, pepper: string): string {
  const h = crypto.createHmac('sha256', pepper);
  h.update(`${salt}:${code}`);
  return h.digest('hex');
}

export function constantTimeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

