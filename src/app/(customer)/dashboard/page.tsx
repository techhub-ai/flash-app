import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { BalanceCard } from '@/components/customer/BalanceCard'
import { TransactionList } from '@/components/customer/TransactionList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { QrCode, Gift } from 'lucide-react'
import type { AppTransaction } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/login')

  const [dbUser, recentTxs, settingsRaw] = await Promise.all([
    prisma.user.findUnique({ where: { supabaseId: authUser.id } }),
    prisma.transaction.findMany({
      where: { customer: { supabaseId: authUser.id } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.setting.findMany({ where: { key: 'pointsPerPeso' } }),
  ])

  if (!dbUser) redirect('/login')
  if (dbUser.role === 'ADMIN') redirect('/admin/dashboard')

  const pointsPerPeso = parseInt(settingsRaw[0]?.value || '100')
  const transactions = recentTxs as AppTransaction[]

  return (
    <div className="space-y-4">
      <BalanceCard points={dbUser.pointBalance} pointsPerPeso={pointsPerPeso} name={dbUser.name} />

      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/qr-code"
          className="flex h-14 flex-col items-center justify-center gap-1 rounded-lg border border-border bg-background text-sm font-medium transition-colors hover:bg-muted"
        >
          <QrCode className="h-5 w-5" />
          <span className="text-xs">Show QR</span>
        </Link>
        <Link
          href="/redeem"
          className="flex h-14 flex-col items-center justify-center gap-1 rounded-lg bg-primary text-primary-foreground text-sm font-medium transition-colors hover:opacity-90"
        >
          <Gift className="h-5 w-5" />
          <span className="text-xs">Redeem</span>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Activity</CardTitle>
          <Link href="/history" className="text-xs text-primary hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          <TransactionList transactions={transactions} />
        </CardContent>
      </Card>
    </div>
  )
}
