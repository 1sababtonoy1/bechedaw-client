import type { NextConfig } from "next"

const nextConfig: NextConfig = {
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
