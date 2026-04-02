import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const admin = await prisma.user.findUnique({ where: { supabaseId: authUser.id } })
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const from = searchParams.get('from') ? new Date(searchParams.get('from')!) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const to = searchParams.get('to') ? new Date(searchParams.get('to')!) : new Date()

    const [
      totalCustomers,
      awardedToday,
      redeemedToday,
      totalTransactions,
      dailyTransactions,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CUSTOMER', isActive: true } }),
      prisma.transaction.aggregate({
        _sum: { pointsDelta: true },
        where: {
          type: 'AWARD',
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.transaction.aggregate({
        _sum: { pointsDelta: true },
        where: {
          type: 'REDEEM',
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.transaction.count({ where: { createdAt: { gte: from, lte: to } } }),
      prisma.transaction.groupBy({
        by: ['type'],
        _sum: { pointsDelta: true },
        _count: true,
        where: { createdAt: { gte: from, lte: to } },
      }),
    ])

    const awardedInRange = dailyTransactions.find((t) => t.type === 'AWARD')?._sum.pointsDelta || 0
    const redeemedInRange = Math.abs(dailyTransactions.find((t) => t.type === 'REDEEM')?._sum.pointsDelta || 0)

    return NextResponse.json({
      totalCustomers,
      pointsAwardedToday: awardedToday._sum.pointsDelta || 0,
      pointsRedeemedToday: Math.abs(redeemedToday._sum.pointsDelta || 0),
      totalTransactions,
      pointsAwardedInRange: awardedInRange,
      pointsRedeemedInRange: redeemedInRange,
    })
  } catch (err) {
    console.error('GET /api/reports error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
