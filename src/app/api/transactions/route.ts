import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { AwardPointsSchema } from '@/lib/validations'

// POST /api/transactions — admin awards points after scanning QR
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const admin = await prisma.user.findUnique({ where: { supabaseId: authUser.id } })
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const parsed = AwardPointsSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
    }

    const { token, points, notes } = parsed.data

    // Atomic transaction: find customer, validate token, award points
    const result = await prisma.$transaction(async (tx) => {
      const customer = await tx.user.findFirst({
        where: { qrToken: token, isActive: true },
      })

      if (!customer) {
        throw new Error('INVALID_TOKEN')
      }

      if (customer.role !== 'CUSTOMER') {
        throw new Error('NOT_CUSTOMER')
      }

      if (customer.qrTokenExpiry && customer.qrTokenExpiry < new Date()) {
        throw new Error('EXPIRED_TOKEN')
      }

      const balanceBefore = customer.pointBalance
      const balanceAfter = balanceBefore + points

      const transaction = await tx.transaction.create({
        data: {
          customerId: customer.id,
          type: 'AWARD',
          pointsDelta: points,
          balanceBefore,
          balanceAfter,
          notes: notes || `Awarded by admin`,
          adminId: admin.id,
        },
      })

      await tx.user.update({
        where: { id: customer.id },
        data: { pointBalance: balanceAfter },
      })

      return { transaction, customer: { id: customer.id, name: customer.name, email: customer.email }, balanceAfter }
    })

    return NextResponse.json(result, { status: 201 })
  } catch (err: unknown) {
    if (err instanceof Error) {
      if (err.message === 'INVALID_TOKEN') {
        return NextResponse.json({ error: 'Invalid or unrecognized QR code' }, { status: 404 })
      }
      if (err.message === 'EXPIRED_TOKEN') {
        return NextResponse.json({ error: 'QR code has expired. Ask the customer to refresh it.' }, { status: 410 })
      }
      if (err.message === 'NOT_CUSTOMER') {
        return NextResponse.json({ error: 'QR code does not belong to a customer' }, { status: 400 })
      }
    }
    console.error('POST /api/transactions error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
