import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Vite Configuration for Redux Thunk Learning Module
 * 
 * Vite is a modern build tool that provides:
 * - Super fast HMR (Hot Module Replacement)
 * - Optimized production builds
 * - ES modules out of the box
 * - Pre-configured for React
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    strictPort: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
