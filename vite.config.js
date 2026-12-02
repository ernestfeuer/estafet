import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const port = Number(process.env.PORT) || 5173

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Pisahkan pustaka yang jarang berubah dari kode aplikasi supaya
        // pengguna yang sudah pernah membuka Estafet hanya mengunduh ulang
        // bagian yang benar-benar berubah saat ada pembaruan.
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
    port,
    open: false,
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: true,
    port,
  },
})
