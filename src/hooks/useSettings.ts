'use client'

import { useEffect, useState } from 'react'
import type { AppSettings } from '@/types'

const DEFAULT_SETTINGS: AppSettings = {
  pointsPerPeso: 100,
  minRedemption: 500,
  maxAwardPerScan: 10000,
  businessName: 'Flash Loyalty',
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => setSettings(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return { settings, loading }
}
