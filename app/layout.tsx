import type { Metadata, Viewport } from "next"
import { Anek_Bangla, Anek_Latin } from "next/font/google"

import "./globals.css"
import { Providers } from "@/components/providers"
import { cn } from "@/lib/utils"

// One family for both scripts. The width axis gives headlines and price tags
// their own voice without a second typeface.
const anekLatin = Anek_Latin({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-anek-latin",
})
const anekBangla = Anek_Bangla({
  subsets: ["bengali"],
  axes: ["wdth"],
  variable: "--font-anek-bangla",
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000"),
  title: {
    default: "Bechedaw.com: buy and sell pre-owned goods",
    template: "%s | Bechedaw",
  },
  description:
    "A community marketplace for pre-owned goods in Bangladesh, with verified sellers, reviewed listings and secure payment.",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#14113d" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={cn("antialiased", anekLatin.variable, anekBangla.variable)}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
