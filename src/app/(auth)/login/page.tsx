'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Image from 'next/image'

type Tab = 'login' | 'register'

export default function LoginPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('login')

  // Login state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Register state
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) {
        setError(authError.message)
        return
      }
      const res = await fetch('/api/customers/me')
      if (res.ok) {
        const user = await res.json()
        router.push(user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard')
      } else {
        router.push('/dashboard')
      }
      router.refresh()
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleRegister(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          password: form.password,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Registration failed')
        return
      }
      router.push('/dashboard')
      router.refresh()
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  function switchTab(next: Tab) {
    setTab(next)
    setError('')
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-6"
      style={{ backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}
    >
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Image src="/logo.svg" alt="Flash Loyalty" width={150} height={150} />
          </div>
          <h1
            className="text-3xl font-bold tracking-tight"
            style={{ color: '#0F172A' }}
          >
            Welcome to Rewards!
          </h1>
          <p className="text-sm mt-1" style={{ color: '#64748B' }}>
            Earn points every time you ship parcel
          </p>
        </div>

        {/* Tab switcher */}
        <div
          className="flex rounded-full p-1 mb-6"
          style={{ backgroundColor: '#E2E8F0' }}
        >
          <button
            type="button"
            onClick={() => switchTab('login')}
            className="flex-1 py-2 text-sm font-medium rounded-full transition-all"
            style={
              tab === 'login'
                ? { backgroundColor: '#fff', color: '#0F172A', boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }
                : { color: '#64748B', backgroundColor: 'transparent' }
            }
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => switchTab('register')}
            className="flex-1 py-2 text-sm font-medium rounded-full transition-all"
            style={
              tab === 'register'
                ? { backgroundColor: '#fff', color: '#0F172A', boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }
                : { color: '#64748B', backgroundColor: 'transparent' }
            }
          >
            Sign Up
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" style={{ color: '#0F172A' }}>Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" style={{ color: '#0F172A' }}>Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm" style={{ color: '#EF4444' }}>{error}</p>}
            <Button
              type="submit"
              className="w-full h-12 rounded-xl font-semibold text-base border-0 mt-2 text-white"
              style={{ backgroundColor: '#4F46E5' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Log In'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" style={{ color: '#0F172A' }}>Full Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="Juan dela Cruz"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-email" style={{ color: '#0F172A' }}>Email</Label>
              <Input
                id="reg-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone" style={{ color: '#0F172A' }}>Phone (optional)</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+63 912 345 6789"
                value={form.phone}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-password" style={{ color: '#0F172A' }}>Password</Label>
              <Input
                id="reg-password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm" style={{ color: '#0F172A' }}>Confirm Password</Label>
              <Input
                id="confirm"
                name="confirm"
                type="password"
                placeholder="••••••••"
                value={form.confirm}
                onChange={handleChange}
                required
              />
            </div>
            {error && <p className="text-sm" style={{ color: '#EF4444' }}>{error}</p>}
            <Button
              type="submit"
              className="w-full h-12 rounded-xl font-semibold text-base border-0 mt-2 text-white"
              style={{ backgroundColor: '#4F46E5' }}
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Sign Up'}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
