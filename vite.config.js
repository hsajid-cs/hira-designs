import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Multi-page build: the whiteboard at "/" plus one standalone page per design.
// The whiteboard shows each design page live inside an iframe.
const page = path => resolve(import.meta.dirname, path)

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: page('index.html'),
        'google-profile': page('designs/google-profile/index.html'),
        'web-2009': page('designs/web-2009/index.html'),
        wallet: page('designs/wallet/index.html'),
        wrapped: page('designs/wrapped/index.html'),
        wiki: page('designs/wiki/index.html'),
      },
    },
  },
})
