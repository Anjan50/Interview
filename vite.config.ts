import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['sonner', '@react-pdf/renderer', 'canvas-confetti'],
  },
  // Proxy no longer needed - Anthropic supports direct browser access
  // with the 'anthropic-dangerous-direct-browser-access' header
})
