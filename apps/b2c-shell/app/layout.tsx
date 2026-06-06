import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'AutoParts Shop', template: '%s | AutoParts Shop' },
  description: 'Інтернет-магазин автозапчастин — швидка доставка по всій Україні',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  )
}
