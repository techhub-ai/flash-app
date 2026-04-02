import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

// pg library misparses URLs when the password contains '@'.
// This encodes the password portion to avoid that.
function fixConnectionUrl(url: string): string {
  const schemeEnd = url.indexOf('://')
  if (schemeEnd === -1) return url
  const scheme = url.substring(0, schemeEnd)
  const rest = url.substring(schemeEnd + 3)
  const lastAt = rest.lastIndexOf('@')
  if (lastAt === -1) return url
  const credentials = rest.substring(0, lastAt)
  const hostAndDb = rest.substring(lastAt + 1)
  const colonIdx = credentials.indexOf(':')
  if (colonIdx === -1) return url
  const user = credentials.substring(0, colonIdx)
  const password = credentials.substring(colonIdx + 1)
  return `${scheme}://${user}:${encodeURIComponent(password)}@${hostAndDb}`
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient() {
  const connectionString = fixConnectionUrl(process.env.DATABASE_URL!)
  const adapter = new PrismaPg({ connectionString })
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
