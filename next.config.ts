import type { NextConfig } from "next"

// Without it the deployed site would look for the API on the visitor's own
// computer. Better to stop the deployment here.
if (process.env.VERCEL && !process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("Set NEXT_PUBLIC_API_URL to the address of the Express API")
}

const securityHeaders = [
  // Other sites may not show Bechedaw in a frame and trick people into clicks.
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self'; base-uri 'self'",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  images: {
    // The same hosts as IMAGE_HOSTS in the API. Written as objects because a
    // URL pattern would refuse addresses with a query string.
    remotePatterns: [
      "i.ibb.co",
      "images.unsplash.com",
      "lh3.googleusercontent.com",
    ].map((hostname) => ({ protocol: "https", hostname })),
  },
}

export default nextConfig
