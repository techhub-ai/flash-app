import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { BottomNav } from '@/components/customer/BottomNav'
import { LogoutButton } from '@/components/customer/LogoutButton'
import { OfflineBanner } from '@/components/shared/OfflineBanner'
import Image from 'next/image'

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()

  if (!authUser) redirect('/login')

  const dbUser = await prisma.user.findUnique({ where: { supabaseId: authUser.id } })
  if (!dbUser) redirect('/login')

  // Admin users should go to admin area
  if (dbUser.role === 'ADMIN') redirect('/admin/dashboard')

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b bg-white px-4 py-3">
        {/* <Image src="/logo.svg" alt="Flash" width={28} height={28} /> */}
        <span className="font-semibold text-gray-900">Flash Loyalty</span>
        <LogoutButton />
      </header>
      <OfflineBanner />
      <main className="flex-1 pb-20 px-4 pt-4">{children}</main>
      <BottomNav />
    </div>
  )
}
