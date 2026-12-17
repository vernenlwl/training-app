/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The site is served from https://vernenlwl.github.io/training-app/,
// so every built asset path must start with /training-app/.
export default defineConfig({
  base: '/training-app/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
