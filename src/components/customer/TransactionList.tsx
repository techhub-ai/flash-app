import { Badge } from '@/components/ui/badge'
import type { AppTransaction } from '@/types'

interface TransactionListProps {
  transactions: AppTransaction[]
}

export function TransactionList({ transactions }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-gray-500">
        No transactions yet
      </div>
    )
  }

  return (
    <div className="divide-y">
      {transactions.map((tx) => {
        const isAward = tx.type === 'AWARD'
        const isRedeem = tx.type === 'REDEEM'
        const date = new Date(tx.createdAt)

        return (
          <div key={tx.id} className="flex items-center justify-between py-3">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <Badge
                  variant={isAward ? 'default' : 'destructive'}
                  className={isAward ? 'bg-green-100 text-green-600 hover:bg-green-100' : ''}
                >
                  {tx.type}
                </Badge>
                {tx.notes && (
                  <span className="text-xs text-gray-500 truncate max-w-[160px]">{tx.notes}</span>
                )}
              </div>
              <span className="text-xs text-gray-400">
                {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="text-right">
              <p className={`font-semibold ${isAward ? 'text-green-500' : 'text-red-500'}`}>
                {isAward ? '+' : ''}{tx.pointsDelta.toLocaleString()} pts
              </p>
              {isRedeem && tx.pesosValue && (
                <p className="text-xs text-gray-500">₱{Number(tx.pesosValue).toFixed(2)}</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
