import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'

interface Props {
  searchParams: Promise<{ search?: string; page?: string }>
}

export default async function CustomersPage({ searchParams }: Props) {
  const { search = '', page = '1' } = await searchParams
  const pageNum = parseInt(page)
  const limit = 20
  const skip = (pageNum - 1) * limit

  const where = search
    ? {
        role: 'CUSTOMER' as const,
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { email: { contains: search, mode: 'insensitive' as const } },
        ],
      }
    : { role: 'CUSTOMER' as const }

  const [customers, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, phone: true, pointBalance: true, isActive: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <span className="text-sm text-gray-500">{total} total</span>
      </div>

      <form className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          name="search"
          defaultValue={search}
          placeholder="Search by name or email..."
          className="pl-9"
        />
      </form>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {customers.length === 0 ? (
              <p className="p-6 text-center text-sm text-gray-500">No customers found</p>
            ) : (
              customers.map((c) => (
                <Link
                  key={c.id}
                  href={`/admin/customers/${c.id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">{c.name}</p>
                    <p className="text-sm text-gray-500">{c.email}</p>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <div>
                      <p className="font-semibold text-blue-700">{c.pointBalance.toLocaleString()} pts</p>
                    </div>
                    {!c.isActive && <Badge variant="destructive">Inactive</Badge>}
                  </div>
                </Link>
              ))
            )}
          </div>
        </CardContent>
        {total > limit && (
          <CardHeader className="border-t py-3">
            <div className="flex gap-2">
              {pageNum > 1 && (
                <Link href={`?search=${search}&page=${pageNum - 1}`} className="text-sm text-blue-600 hover:underline">
                  Previous
                </Link>
              )}
              {pageNum * limit < total && (
                <Link href={`?search=${search}&page=${pageNum + 1}`} className="text-sm text-blue-600 hover:underline ml-auto">
                  Next
                </Link>
              )}
            </div>
          </CardHeader>
        )}
      </Card>
    </div>
  )
}
