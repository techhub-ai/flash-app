import { QRScannerWrapper } from '@/components/admin/QRScannerWrapper'

export default function ScanPage() {
  return (
    <div className="max-w-md space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Scan QR Code</h1>
        <p className="text-sm text-gray-500 mt-1">Scan a customer&apos;s QR code to award points</p>
      </div>
      <QRScannerWrapper />
    </div>
  )
}
