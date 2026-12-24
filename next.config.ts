import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // The same hosts as IMAGE_HOSTS in the API.
    remotePatterns: [
      new URL("https://i.ibb.co/**"),
      new URL("https://images.unsplash.com/**"),
      new URL("https://lh3.googleusercontent.com/**"),
    ],
  },
}

export default nextConfig
