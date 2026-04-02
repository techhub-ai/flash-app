import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { generateQRToken } from '@/lib/points'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const user = await prisma.user.findUnique({ where: { supabaseId: authUser.id } })
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if (user.role !== 'CUSTOMER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    // Rotate token if expired or missing
    const now = new Date()
    const needsRotation = !user.qrToken || !user.qrTokenExpiry || user.qrTokenExpiry < now

    let token = user.qrToken
    if (needsRotation) {
      token = generateQRToken()
      await prisma.user.update({
        where: { id: user.id },
        data: {
          qrToken: token,
          qrTokenExpiry: new Date(now.getTime() + 10 * 60 * 1000),
        },
      })
    }

    return NextResponse.json({ token, userId: user.id, expiresAt: user.qrTokenExpiry })
  } catch (err) {
    console.error('GET /api/customers/me/qr error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
