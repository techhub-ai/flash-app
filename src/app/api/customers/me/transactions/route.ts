import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await prisma.user.findUnique({ where: { supabaseId: authUser.id } })
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const { searchParams } = new URL(req.url)
    const cursor = searchParams.get('cursor')
    const limit = parseInt(searchParams.get('limit') || '20')
    const type = searchParams.get('type') // AWARD | REDEEM | null

    const transactions = await prisma.transaction.findMany({
      where: {
        customerId: dbUser.id,
        ...(type ? { type: type as 'AWARD' | 'REDEEM' | 'ADJUSTMENT' } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    })

    const hasMore = transactions.length > limit
    const data = hasMore ? transactions.slice(0, limit) : transactions
    const nextCursor = hasMore ? data[data.length - 1]?.id : null

    return NextResponse.json({ data, hasMore, cursor: nextCursor })
  } catch (err) {
    console.error('GET /api/customers/me/transactions error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
