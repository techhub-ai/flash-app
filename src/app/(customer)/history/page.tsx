import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { TransactionList } from '@/components/customer/TransactionList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { AppTransaction } from '@/types'

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/login')

  const dbUser = await prisma.user.findUnique({ where: { supabaseId: authUser.id } })
  if (!dbUser) redirect('/login')

  const transactions = await prisma.transaction.findMany({
    where: { customerId: dbUser.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-foreground">Transaction History</h1>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{transactions.length} transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionList transactions={transactions as AppTransaction[]} />
        </CardContent>
      </Card>
    </div>
  )
}
