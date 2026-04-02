import { config } from 'dotenv'
// Load .env.local first (Next.js convention), then fall back to .env
config({ path: '.env.local' })
config({ path: '.env' })
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

// pg library misparses URLs when the password contains '@'.
// This helper URL-encodes the password portion to avoid that.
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

const rawUrl =
  process.env.MIGRATE_URL ??
  process.env.DIRECT_URL ??
  process.env.DATABASE_URL!

const connectionString = fixConnectionUrl(rawUrl)

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
  const settings = [
    { key: 'pointsPerPeso', value: '100' },
    { key: 'minRedemption', value: '500' },
    { key: 'maxAwardPerScan', value: '10000' },
    { key: 'businessName', value: 'Flash Loyalty' },
  ]

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    })
  }

  console.log('✅ Seed completed: default settings created')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
