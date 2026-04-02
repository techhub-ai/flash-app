'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import type { AppSettings } from '@/types'

interface RedeemFormProps {
  currentBalance: number
  settings: AppSettings
}

export function RedeemForm({ currentBalance, settings }: RedeemFormProps) {
  const router = useRouter()
  const [points, setPoints] = useState('')
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  const pointsNum = parseInt(points) || 0
  const pesosValue = (pointsNum / settings.pointsPerPeso).toFixed(2)
  const canRedeem =
    pointsNum >= settings.minRedemption && pointsNum <= currentBalance && pointsNum > 0

  async function handleRedeem() {
    setLoading(true)
    try {
      const res = await fetch('/api/transactions/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ points: pointsNum }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Redemption failed')
        return
      }
      toast.success(`Successfully redeemed ${pointsNum.toLocaleString()} points for ₱${pesosValue}!`)
      setPoints('')
      setShowConfirm(false)
      router.refresh()
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="points">Points to Redeem</Label>
          <Input
            id="points"
            type="number"
            placeholder={`Min. ${settings.minRedemption.toLocaleString()} pts`}
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            min={settings.minRedemption}
            max={currentBalance}
          />
          <p className="text-xs text-gray-500">
            Available: {currentBalance.toLocaleString()} pts · Min: {settings.minRedemption.toLocaleString()} pts
          </p>
        </div>

        {pointsNum > 0 && (
          <Card className="bg-indigo-50 border-indigo-200">
            <CardContent className="p-4">
              <p className="text-sm text-indigo-700">
                {pointsNum.toLocaleString()} points ={' '}
                <span className="text-xl font-bold text-indigo-900">₱{pesosValue}</span>
              </p>
            </CardContent>
          </Card>
        )}

        <Button
          className="w-full"
          onClick={() => setShowConfirm(true)}
          disabled={!canRedeem}
        >
          Redeem {pointsNum > 0 ? `${pointsNum.toLocaleString()} pts` : 'Points'}
        </Button>

        {pointsNum > 0 && !canRedeem && (
          <p className="text-xs text-red-500 text-center">
            {pointsNum < settings.minRedemption
              ? `Minimum ${settings.minRedemption.toLocaleString()} points required`
              : 'Insufficient balance'}
          </p>
        )}
      </div>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Redemption</DialogTitle>
            <DialogDescription>
              Redeem {pointsNum.toLocaleString()} points for ₱{pesosValue}?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirm(false)} disabled={loading}>
              Cancel
            </Button>
            <Button onClick={handleRedeem} disabled={loading}>
              {loading ? 'Processing...' : 'Confirm Redeem'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
