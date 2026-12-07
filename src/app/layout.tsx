import type { Metadata } from 'next'
import { JetBrains_Mono } from 'next/font/google'
import './globals.css'

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'STRIDE — 3D Running Injury & Rehab Lab',
  description:
    'Interactive 3D anatomical explorer for runners: inspect the standing runner body, peel into muscle and skeleton layers, uncover root-cause muscle weakness, and follow evidence-based rehab schedules.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={jetbrainsMono.variable}>
      <head>
        <meta name="color-scheme" content="light" />
      </head>
      <body className="antialiased bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--color-action-soft)] selection:text-[var(--text-primary)]">
        {children}
      </body>
    </html>
  )
}
