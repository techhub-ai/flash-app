import { prisma } from '@/lib/prisma'
import { StatsCard } from '@/components/admin/StatsCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TransactionList } from '@/components/customer/TransactionList'
import { Users, TrendingUp, TrendingDown, Activity } from 'lucide-react'
import type { AppTransaction } from '@/types'

export default async function AdminDashboardPage() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [
    totalCustomers,
    awardedToday,
    redeemedToday,
    recentTx,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER', isActive: true } }),
    prisma.transaction.aggregate({
      _sum: { pointsDelta: true },
      where: { type: 'AWARD', createdAt: { gte: today } },
    }),
    prisma.transaction.aggregate({
      _sum: { pointsDelta: true },
      where: { type: 'REDEEM', createdAt: { gte: today } },
    }),
    prisma.transaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { customer: { select: { id: true, name: true, email: true } } },
    }),
  ])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatsCard title="Total Customers" value={totalCustomers} icon={Users} color="blue" />
        <StatsCard title="Pts Awarded Today" value={awardedToday._sum.pointsDelta || 0} icon={TrendingUp} color="green" />
        <StatsCard title="Pts Redeemed Today" value={Math.abs(redeemedToday._sum.pointsDelta || 0)} icon={TrendingDown} color="red" />
        <StatsCard title="Transactions" value={recentTx.length} subtitle="last 10" icon={Activity} color="purple" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionList transactions={recentTx as AppTransaction[]} />
        </CardContent>
      </Card>
    </div>
  )
}
