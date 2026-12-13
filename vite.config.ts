import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  base: '/camps-database-2025/',
  plugins: [
    tailwindcss(),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    globals: true,
  },
  build: {
    rollupOptions: {
      output: {
        // Function form: vite 8 (rolldown) dropped the object form.
        manualChunks(id: string) {
          const chunks: Record<string, string[]> = {
            'react-vendor': ['react', 'react-dom'],
            router: ['react-router'],
            motion: ['motion'],
            zod: ['zod'],
          }
          const m = id.match(/node_modules\/((?:@[^/]+\/)?[^/]+)\//)
          if (!m) return undefined
          return Object.keys(chunks).find((k) => chunks[k].includes(m[1]))
        },
      },
    },
  },
})
