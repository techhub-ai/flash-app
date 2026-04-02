'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { generateQRPayload } from '@/lib/points'
import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'

export function QRCodeDisplay() {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [expiresAt, setExpiresAt] = useState<Date | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const wakeLockRef = useRef<WakeLockSentinel | null>(null)

  async function fetchAndGenerateQR() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/customers/me/qr')
      if (!res.ok) throw new Error('Failed to load QR code')
      const { token, userId, expiresAt: exp } = await res.json()
      const payload = generateQRPayload(userId, token)
      const dataUrl = await QRCode.toDataURL(payload, { width: 280, margin: 2, color: { dark: '#0F172A', light: '#ffffff' } })
      setQrDataUrl(dataUrl)
      setExpiresAt(exp ? new Date(exp) : null)
    } catch (err) {
      setError('Could not load QR code. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAndGenerateQR()

    // Request screen wake lock to prevent dimming
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then((lock) => {
        wakeLockRef.current = lock
      }).catch(() => {})
    }

    return () => {
      wakeLockRef.current?.release().catch(() => {})
    }
  }, [])

  if (loading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500 text-sm mb-4">{error}</p>
        <Button onClick={fetchAndGenerateQR} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="rounded-2xl border-4 border-indigo-100 bg-white p-4 shadow-lg">
        {qrDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrDataUrl} alt="Your loyalty QR code" className="block" width={280} height={280} />
        )}
      </div>
      {expiresAt && (
        <p className="text-xs text-gray-500">
          Expires at {expiresAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
      <Button onClick={fetchAndGenerateQR} variant="outline" size="sm">
        <RefreshCw className="h-4 w-4 mr-2" />
        Refresh QR
      </Button>
    </div>
  )
}
