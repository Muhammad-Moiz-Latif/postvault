import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),
  tailwindcss()
  ],
  build: {
    rollupOptions: {
      output: {
        // Split rarely-changing libraries into their own long-lived chunks:
        // after a deploy, visitors only re-download the app code, not React.
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          if (/node_modules\/(react|react-dom|scheduler|react-router)\//.test(id)) return 'react-vendor';
          if (id.includes('@tanstack')) return 'query-vendor';
          if (/node_modules\/(zod|react-hook-form|@hookform)\//.test(id)) return 'form-vendor';
        },
      },
    },
  },
})
