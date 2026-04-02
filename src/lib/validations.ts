import { z } from 'zod'

export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const AwardPointsSchema = z.object({
  token: z.string().min(1, 'QR token is required'),
  points: z.number().int().positive().max(10000),
  notes: z.string().optional(),
})

export const RedeemPointsSchema = z.object({
  points: z.number().int().positive(),
})

export const UpdateSettingSchema = z.object({
  key: z.enum(['pointsPerPeso', 'minRedemption', 'maxAwardPerScan', 'businessName']),
  value: z.string().min(1),
})

export const UpdateSettingsSchema = z.object({
  pointsPerPeso: z.number().int().positive().optional(),
  minRedemption: z.number().int().positive().optional(),
  maxAwardPerScan: z.number().int().positive().optional(),
  businessName: z.string().min(1).optional(),
})
