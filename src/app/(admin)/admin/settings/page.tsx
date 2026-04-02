'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    pointsPerPeso: 100,
    minRedemption: 500,
    maxAwardPerScan: 10000,
    businessName: 'Flash Loyalty',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => setSettings(data))
      .finally(() => setLoading(false))
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      if (!res.ok) throw new Error()
      toast.success('Settings saved successfully')
    } catch {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-gray-500 text-sm">Loading settings...</p>

  return (
    <div className="max-w-md space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <form onSubmit={handleSave} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Business</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="businessName">Business Name</Label>
              <Input
                id="businessName"
                value={settings.businessName}
                onChange={(e) => setSettings((s) => ({ ...s, businessName: e.target.value }))}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Points Configuration</CardTitle>
            <CardDescription>
              Current ratio: {settings.pointsPerPeso} points = ₱1.00
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pointsPerPeso">Points per ₱1 Peso</Label>
              <Input
                id="pointsPerPeso"
                type="number"
                min={1}
                value={settings.pointsPerPeso}
                onChange={(e) => setSettings((s) => ({ ...s, pointsPerPeso: parseInt(e.target.value) || 100 }))}
              />
              <p className="text-xs text-gray-500">
                Customers earn {settings.pointsPerPeso} points per peso spent
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="minRedemption">Minimum Points to Redeem</Label>
              <Input
                id="minRedemption"
                type="number"
                min={1}
                value={settings.minRedemption}
                onChange={(e) => setSettings((s) => ({ ...s, minRedemption: parseInt(e.target.value) || 500 }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxAwardPerScan">Max Points per Scan</Label>
              <Input
                id="maxAwardPerScan"
                type="number"
                min={1}
                value={settings.maxAwardPerScan}
                onChange={(e) => setSettings((s) => ({ ...s, maxAwardPerScan: parseInt(e.target.value) || 10000 }))}
              />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </form>
    </div>
  )
}
