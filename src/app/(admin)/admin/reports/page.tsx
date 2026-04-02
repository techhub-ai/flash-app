import { prisma } from '@/lib/prisma'
import { StatsCard } from '@/components/admin/StatsCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, Users, Activity } from 'lucide-react'

export default async function ReportsPage() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [
    totalCustomers,
    totalAwarded,
    totalRedeemed,
    awardedToday,
    redeemedToday,
    txCount,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.transaction.aggregate({
      _sum: { pointsDelta: true },
      where: { type: 'AWARD', createdAt: { gte: sevenDaysAgo } },
    }),
    prisma.transaction.aggregate({
      _sum: { pointsDelta: true },
      where: { type: 'REDEEM', createdAt: { gte: sevenDaysAgo } },
    }),
    prisma.transaction.aggregate({
      _sum: { pointsDelta: true },
      where: { type: 'AWARD', createdAt: { gte: today } },
    }),
    prisma.transaction.aggregate({
      _sum: { pointsDelta: true },
      where: { type: 'REDEEM', createdAt: { gte: today } },
    }),
    prisma.transaction.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
  ])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Reports</h1>

      <div>
        <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Today</h2>
        <div className="grid grid-cols-2 gap-4">
          <StatsCard title="Pts Awarded" value={awardedToday._sum.pointsDelta || 0} icon={TrendingUp} color="green" />
          <StatsCard title="Pts Redeemed" value={Math.abs(redeemedToday._sum.pointsDelta || 0)} icon={TrendingDown} color="red" />
        </div>
      </div>

      <div>
        <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Last 7 Days</h2>
        <div className="grid grid-cols-2 gap-4">
          <StatsCard title="Total Customers" value={totalCustomers} icon={Users} color="blue" />
          <StatsCard title="Transactions" value={txCount} icon={Activity} color="purple" />
          <StatsCard title="Pts Awarded" value={totalAwarded._sum.pointsDelta || 0} icon={TrendingUp} color="green" />
          <StatsCard title="Pts Redeemed" value={Math.abs(totalRedeemed._sum.pointsDelta || 0)} icon={TrendingDown} color="red" />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Net points in circulation</span>
            <span className="font-medium">
              {((totalAwarded._sum.pointsDelta || 0) + (totalRedeemed._sum.pointsDelta || 0)).toLocaleString()} pts
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Redemption rate (7d)</span>
            <span className="font-medium">
              {totalAwarded._sum.pointsDelta
                ? (
                    (Math.abs(totalRedeemed._sum.pointsDelta || 0) /
                      (totalAwarded._sum.pointsDelta || 1)) *
                    100
                  ).toFixed(1) + '%'
                : '0%'}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
