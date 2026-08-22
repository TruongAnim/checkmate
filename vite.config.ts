import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // The site is served from the root of the custom domain in public/CNAME, so assets
  // resolve from '/'. A repo-name base ('/checkmate/') only applies to the
  // <user>.github.io/<repo>/ URL, which now 301s to the custom domain.
  base: '/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
  },
})
