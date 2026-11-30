import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import LegacyBanner from "@/components/legacy-banner"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "TrustFi Protocol",
  description: "Security-First Multichain Gateway",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className={inter.className}>
        {children}
        {/* PATCHED (restoration layer): spacer so the fixed legacy banner never covers page content. */}
        <div aria-hidden="true" className="h-9" />
        <LegacyBanner />
      </body>
    </html>
  )
}
