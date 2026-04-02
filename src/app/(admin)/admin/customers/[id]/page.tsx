import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TransactionList } from '@/components/customer/TransactionList'
import type { AppTransaction } from '@/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function CustomerDetailPage({ params }: Props) {
  const { id } = await params
  const customer = await prisma.user.findUnique({
    where: { id },
    include: {
      transactions: {
        orderBy: { createdAt: 'desc' },
        take: 50,
      },
    },
  })

  if (!customer) notFound()

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{customer.name}</h1>
        <Badge variant={customer.isActive ? 'default' : 'destructive'}>
          {customer.isActive ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Customer Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Email</span>
            <span>{customer.email}</span>
          </div>
          {customer.phone && (
            <div className="flex justify-between">
              <span className="text-gray-500">Phone</span>
              <span>{customer.phone}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-500">Joined</span>
            <span>{customer.createdAt.toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span className="text-gray-700">Point Balance</span>
            <span className="text-blue-700 text-lg">{customer.pointBalance.toLocaleString()} pts</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transaction History ({customer.transactions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionList transactions={customer.transactions as AppTransaction[]} />
        </CardContent>
      </Card>
    </div>
  )
}
