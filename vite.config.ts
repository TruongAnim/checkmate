import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Must match the GitHub repository name: the site is served from
  // https://<user>.github.io/<repo>/, and every asset URL is built from this.
  base: '/checkmate/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
  },
})
