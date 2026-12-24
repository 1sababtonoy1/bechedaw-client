import Link from "next/link"
import { MailIcon, MapPinIcon } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import {
  FacebookLogo,
  LinkedInLogo,
  XLogo,
} from "@/components/brand/social-icons"
import { NewsletterForm } from "@/components/layout/newsletter-form"
import { contactEmail, contactPlace } from "@/lib/site"

const groups = [
  {
    title: "Marketplace",
    links: [
      { label: "Browse listings", href: "/listings" },
      { label: "Categories", href: "/categories" },
      { label: "Become a seller", href: "/become-seller" },
    ],
  },
  {
    title: "Bechedaw",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Terms", href: "/terms" },
    ],
  },
]

const socials = [
  { label: "Bechedaw on X", href: "https://x.com", Icon: XLogo },
  {
    label: "Bechedaw on Facebook",
    href: "https://www.facebook.com",
    Icon: FacebookLogo,
  },
  {
    label: "Bechedaw on LinkedIn",
    href: "https://www.linkedin.com",
    Icon: LinkedInLogo,
  },
]

const linkStyle =
  "rounded-sm text-ink-muted outline-none hover:text-ink-foreground hover:underline underline-offset-4 focus-visible:ring-3 focus-visible:ring-tag"

export function Footer() {
  return (
    <footer className="on-ink bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.6fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-ink-muted">
            Sell what you no longer need. Find what someone else has finished
            with. Every seller is verified and every listing is reviewed.
          </p>
          <ul className="flex gap-2">
            {socials.map(({ label, href, Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-lg border border-ink-muted/40 outline-none hover:border-tag hover:text-tag focus-visible:ring-3 focus-visible:ring-tag"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {groups.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="mb-3 text-lg font-bold">{title}</h2>
            <ul className="space-y-2">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={linkStyle}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="space-y-4">
          <h2 className="text-lg font-bold">New finds in your inbox</h2>
          <NewsletterForm />
          <address className="space-y-2 text-ink-muted not-italic">
            <p className="flex items-center gap-2">
              <MailIcon aria-hidden className="size-4" />
              <a href={`mailto:${contactEmail}`} className={linkStyle}>
                {contactEmail}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <MapPinIcon aria-hidden className="size-4" />
              {contactPlace}
            </p>
          </address>
        </div>
      </div>
      <p className="border-t border-ink-muted/25 px-4 py-5 text-center text-sm text-ink-muted">
        © {new Date().getFullYear()} Bechedaw.com. All rights reserved.
      </p>
    </footer>
  )
}
