import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),   // Tailwind v4 — no config file needed
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // Three.js needs this to avoid dep pre-bundling issues
  optimizeDeps: {
    include: ['three', '@react-three/fiber', '@react-three/drei'],
  },
  build: {
    rollupOptions: {
      output: {
        // Split chunks for better caching
        manualChunks: {
          three:     ['three', '@react-three/fiber', '@react-three/drei'],
          gsap:      ['gsap', '@gsap/react'],
          motion:    ['framer-motion', 'motion'],
          vendor:    ['react', 'react-dom', 'zustand', 'lenis'],
        },
      },
    },
  },
})
