import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/cubejs-api': {
        target: 'https://cube.torque.so',
        changeOrigin: true,
        headers: {
          'x-api-key': 'ABC',
        },
      },
    },
  },
})
