import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vista previa del sandbox: el host *.e2b.app debe estar permitido.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5180,
    host: true,
    allowedHosts: ['.e2b.app'],
  },
})
