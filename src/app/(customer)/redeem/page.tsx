import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { RedeemForm } from '@/components/customer/RedeemForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { AppSettings } from '@/types'

export default async function RedeemPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/login')

  const [dbUser, settingsRaw] = await Promise.all([
    prisma.user.findUnique({ where: { supabaseId: authUser.id } }),
    prisma.setting.findMany(),
  ])

  if (!dbUser) redirect('/login')

  const getSetting = (key: string, fallback: string) =>
    settingsRaw.find((s) => s.key === key)?.value || fallback

  const settings: AppSettings = {
    pointsPerPeso: parseInt(getSetting('pointsPerPeso', '100')),
    minRedemption: parseInt(getSetting('minRedemption', '500')),
    maxAwardPerScan: parseInt(getSetting('maxAwardPerScan', '10000')),
    businessName: getSetting('businessName', 'Flash Loyalty'),
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Redeem Points</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {settings.pointsPerPeso} points = ₱1.00
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Balance: {dbUser.pointBalance.toLocaleString()} pts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RedeemForm currentBalance={dbUser.pointBalance} settings={settings} />
        </CardContent>
      </Card>
    </div>
  )
}
