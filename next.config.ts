import type { NextConfig } from 'next'

// eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-assignment
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https?.*\/api\/customers\/me$/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-customer',
        expiration: { maxAgeSeconds: 300 },
      },
    },
    {
      urlPattern: /^https?.*\/api\/settings$/,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'api-settings',
        expiration: { maxAgeSeconds: 3600 },
      },
    },
    {
      urlPattern: /^https?.*\/api\/.*/,
      handler: 'NetworkOnly',
    },
    {
      urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'images',
        expiration: { maxEntries: 100, maxAgeSeconds: 2592000 },
      },
    },
    {
      urlPattern: /\.(?:js|css|woff2?)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'static-assets',
        expiration: { maxEntries: 200, maxAgeSeconds: 86400 },
      },
    },
  ],
})

const nextConfig: NextConfig = {
  // next-pwa needs this
}

module.exports = withPWA(nextConfig)
