import { Assistant } from "@/components/assistant/assistant"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="content" className="flex flex-1 flex-col">
        {children}
      </main>
      <Footer />
      <Assistant />
    </div>
  )
}
