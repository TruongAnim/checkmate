import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/chess-web/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
  },
})
