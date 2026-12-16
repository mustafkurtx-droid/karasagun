import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  server: { host: '127.0.0.1' },
  build: {
    rolldownOptions: {
      output: {
        manualChunks: (id) => {
          if (id.endsWith('three.core.js')) return 'three-core'
          if (id.includes('node_modules/three/')) return 'three-renderer'
        },
      },
    },
  },
})
