import { Card, CardContent } from '@/components/ui/card'

interface BalanceCardProps {
  points: number
  pointsPerPeso: number
  name: string
}

export function BalanceCard({ points, pointsPerPeso, name }: BalanceCardProps) {
  const pesosValue = (points / pointsPerPeso).toFixed(2)

  return (
    <Card className="bg-gradient-to-br from-indigo-600 to-indigo-700 text-white border-0">
      <CardContent className="p-6">
        <p className="text-sm text-indigo-100">Hi, {name}</p>
        <p className="mt-4 text-sm text-indigo-200 uppercase tracking-wide">Your Points</p>
        <p className="text-5xl font-bold tracking-tight mt-1">
          {points.toLocaleString()}
        </p>
        <p className="mt-2 text-indigo-200 text-sm">
          ≈ <span className="text-white font-semibold">₱{pesosValue}</span> value
        </p>
      </CardContent>
    </Card>
  )
}
