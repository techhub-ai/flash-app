import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { RedeemPointsSchema } from '@/lib/validations'
import { validateRedemption, calculatePesosValue } from '@/lib/points'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const parsed = RedeemPointsSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
    }

    const { points } = parsed.data

    // Fetch settings
    const settings = await prisma.setting.findMany({
      where: { key: { in: ['pointsPerPeso', 'minRedemption', 'maxAwardPerScan'] } },
    })
    const getSetting = (key: string) => parseInt(settings.find((s) => s.key === key)?.value || '0')
    const pointsPerPeso = getSetting('pointsPerPeso') || 100
    const minRedemption = getSetting('minRedemption') || 500
    const maxAwardPerScan = getSetting('maxAwardPerScan') || 10000

    const result = await prisma.$transaction(async (tx) => {
      const customer = await tx.user.findUnique({ where: { supabaseId: authUser.id } })
      if (!customer) throw new Error('NOT_FOUND')
      if (customer.role !== 'CUSTOMER') throw new Error('FORBIDDEN')

      const validation = validateRedemption(customer.pointBalance, points, minRedemption, maxAwardPerScan)
      if (!validation.valid) throw new Error(`VALIDATION:${validation.error}`)

      const pesosValue = calculatePesosValue(points, pointsPerPeso)
      const balanceBefore = customer.pointBalance
      const balanceAfter = balanceBefore - points

      const transaction = await tx.transaction.create({
        data: {
          customerId: customer.id,
          type: 'REDEEM',
          pointsDelta: -points,
          balanceBefore,
          balanceAfter,
          pesosValue,
          notes: `Redeemed ${points} points for ₱${pesosValue.toFixed(2)}`,
        },
      })

      await tx.user.update({
        where: { id: customer.id },
        data: { pointBalance: balanceAfter },
      })

      return { transaction, balanceAfter, pesosValue }
    })

    return NextResponse.json(result, { status: 201 })
  } catch (err: unknown) {
    if (err instanceof Error) {
      if (err.message.startsWith('VALIDATION:')) {
        return NextResponse.json({ error: err.message.replace('VALIDATION:', '') }, { status: 400 })
      }
      if (err.message === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    console.error('POST /api/transactions/redeem error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
