export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Browse listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About us", href: "/about" },
  { label: "Contact", href: "/contact" },
]

export const isCurrent = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href)
