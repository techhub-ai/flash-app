'use client'

import dynamic from 'next/dynamic'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'

const QRScanner = dynamic(() => import('@/components/admin/QRScanner').then(m => ({ default: m.QRScanner })), {
  ssr: false,
  loading: () => <LoadingSpinner />,
})

export function QRScannerWrapper() {
  return <QRScanner />
}
