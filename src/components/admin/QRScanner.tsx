'use client'

import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { parseQRPayload } from '@/lib/points'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle2, XCircle, Camera, Keyboard } from 'lucide-react'
import { toast } from 'sonner'

interface ScanResult {
  customerName: string
  customerEmail: string
  pointsAwarded: number
  newBalance: number
}

export function QRScanner() {
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [scanning, setScanning] = useState(false)
  const [manualToken, setManualToken] = useState('')
  const [manualPoints, setManualPoints] = useState('1')
  const [points, setPoints] = useState('1')
  const [result, setResult] = useState<ScanResult | null>(null)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'camera' | 'manual'>('camera')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    return () => {
      scannerRef.current?.stop().catch(() => {})
    }
  }, [])

  async function startScanner() {
    setError('')
    setResult(null)
    setScanning(true)

    try {
      const scanner = new Html5Qrcode('qr-reader')
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          await scanner.stop()
          setScanning(false)
          await processQR(decodedText, parseInt(points) || 1)
        },
        () => {}
      )
    } catch (err) {
      setScanning(false)
      setError('Camera access denied or unavailable. Use manual entry below.')
      console.error('Camera error:', err)
    }
  }

  async function processQR(raw: string, pointsToAward: number) {
    setLoading(true)
    setError('')

    const payload = parseQRPayload(raw)
    const token = payload?.token || raw

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, points: pointsToAward }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to award points')
        toast.error(data.error || 'Failed to award points')
        return
      }

      setResult({
        customerName: data.customer.name,
        customerEmail: data.customer.email,
        pointsAwarded: pointsToAward,
        newBalance: data.balanceAfter,
      })
      toast.success(`Awarded ${pointsToAward.toLocaleString()} points to ${data.customer.name}!`)
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!manualToken) return
    await processQR(manualToken, parseInt(manualPoints) || 1)
    setManualToken('')
  }

  function reset() {
    setResult(null)
    setError('')
    setManualToken('')
  }

  if (result) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-green-500 mb-3" />
          <h3 className="text-lg font-semibold text-green-900">{result.customerName}</h3>
          <p className="text-sm text-green-700 mb-4">{result.customerEmail}</p>
          <div className="bg-white rounded-lg p-4 mb-4">
            <p className="text-3xl font-bold text-green-700">+{result.pointsAwarded.toLocaleString()}</p>
            <p className="text-sm text-gray-500">Points Awarded</p>
            <p className="text-sm text-gray-700 mt-2">New Balance: <strong>{result.newBalance.toLocaleString()} pts</strong></p>
          </div>
          <Button onClick={reset} className="w-full">Scan Next Customer</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button
          variant={mode === 'camera' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode('camera')}
        >
          <Camera className="h-4 w-4 mr-1" />
          Camera
        </Button>
        <Button
          variant={mode === 'manual' ? 'default' : 'outline'}
          size="sm"
          onClick={() => { setMode('manual'); scannerRef.current?.stop().catch(() => {}); setScanning(false) }}
        >
          <Keyboard className="h-4 w-4 mr-1" />
          Manual
        </Button>
      </div>

      {mode === 'camera' && (
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Points to award</Label>
            <Input
              type="number"
              min={1}
              max={10000}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              className="w-32"
            />
          </div>
          <div id="qr-reader" className="overflow-hidden rounded-lg border bg-black min-h-[300px]" />
          {!scanning && !loading && (
            <Button onClick={startScanner} className="w-full">
              <Camera className="h-4 w-4 mr-2" />
              Start Camera
            </Button>
          )}
          {scanning && (
            <Button
              variant="outline"
              onClick={() => { scannerRef.current?.stop().catch(() => {}); setScanning(false) }}
              className="w-full"
            >
              Stop Camera
            </Button>
          )}
        </div>
      )}

      {mode === 'manual' && (
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>QR Token</Label>
            <Input
              placeholder="Paste or type QR token"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Points to award</Label>
            <Input
              type="number"
              min={1}
              max={10000}
              value={manualPoints}
              onChange={(e) => setManualPoints(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading || !manualToken}>
            {loading ? 'Processing...' : 'Award Points'}
          </Button>
        </form>
      )}

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4 flex items-start gap-2">
            <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </CardContent>
        </Card>
      )}

      {loading && (
        <p className="text-center text-sm text-gray-500 animate-pulse">Processing scan...</p>
      )}
    </div>
  )
}
