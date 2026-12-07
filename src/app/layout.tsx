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
    'Interactive 3D anatomical explorer for runners: hover for localized X-ray muscle vision, click any painful spot for root-cause muscle weakness analysis, and follow evidence-based rehab schedules.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} dark`}>
      <head>
        <meta name="color-scheme" content="dark" />
      </head>
      <body className="antialiased bg-black text-[#f5f5f7] selection:bg-[#0a84ff]/30 selection:text-white">
        {children}
      </body>
    </html>
  )
}
