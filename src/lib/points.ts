import { randomBytes } from 'crypto'

export function calculatePesosValue(points: number, pointsPerPeso: number): number {
  return points / pointsPerPeso
}

export interface RedemptionValidation {
  valid: boolean
  error?: string
}

export function validateRedemption(
  currentBalance: number,
  pointsToRedeem: number,
  minThreshold: number,
  maxAwardPerScan: number
): RedemptionValidation {
  if (pointsToRedeem <= 0) {
    return { valid: false, error: 'Points must be greater than 0' }
  }
  if (pointsToRedeem < minThreshold) {
    return { valid: false, error: `Minimum redemption is ${minThreshold} points` }
  }
  if (pointsToRedeem > currentBalance) {
    return { valid: false, error: 'Insufficient point balance' }
  }
  if (pointsToRedeem > maxAwardPerScan) {
    return { valid: false, error: `Maximum redemption per transaction is ${maxAwardPerScan} points` }
  }
  return { valid: true }
}

export function generateQRPayload(userId: string, token: string): string {
  return JSON.stringify({ uid: userId, token })
}

export function parseQRPayload(raw: string): { uid: string; token: string } | null {
  try {
    const parsed = JSON.parse(raw)
    if (typeof parsed.uid === 'string' && typeof parsed.token === 'string') {
      return { uid: parsed.uid, token: parsed.token }
    }
    return null
  } catch {
    return null
  }
}

export function generateQRToken(): string {
  return randomBytes(32).toString('hex')
}
