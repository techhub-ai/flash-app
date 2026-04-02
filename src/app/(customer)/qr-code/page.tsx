import { QRCodeDisplay } from '@/components/customer/QRCodeDisplay'

export default function QRCodePage() {
  return (
    <div className="flex flex-col items-center gap-6 py-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-foreground">My QR Code</h1>
        <p className="mt-1 text-sm text-muted-foreground">Show this to the cashier to earn points</p>
      </div>
      <QRCodeDisplay />
    </div>
  )
}
