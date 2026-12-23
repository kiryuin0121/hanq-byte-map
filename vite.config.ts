import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({ base: '/hanq-byte-map/', plugins: [react()], test: { include: ['test/**/*.test.ts'] } })
