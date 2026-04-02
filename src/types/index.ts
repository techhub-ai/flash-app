export type Role = 'CUSTOMER' | 'ADMIN'
export type TransactionType = 'AWARD' | 'REDEEM' | 'ADJUSTMENT'

export interface AppUser {
  id: string
  supabaseId: string
  name: string
  email: string
  phone?: string | null
  role: Role
  isActive: boolean
  pointBalance: number
  qrToken?: string | null
  qrTokenExpiry?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface AppTransaction {
  id: string
  customerId: string
  customer?: Pick<AppUser, 'id' | 'name' | 'email'>
  type: TransactionType
  pointsDelta: number
  balanceBefore: number
  balanceAfter: number
  pesosValue?: number | null
  notes?: string | null
  adminId?: string | null
  createdAt: Date
}

export interface AppSettings {
  pointsPerPeso: number
  minRedemption: number
  maxAwardPerScan: number
  businessName: string
}

export interface QRPayload {
  uid: string
  token: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  cursor?: string
  hasMore: boolean
}

export interface ApiError {
  error: string
  field?: string
}
