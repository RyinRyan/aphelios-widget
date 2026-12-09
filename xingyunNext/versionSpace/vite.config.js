import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { cpSync } from 'node:fs'

export default defineConfig({
  plugins: [vue(), {
    name: 'widget-assets',
    apply: 'build',
    writeBundle() {
      cpSync('manifest.json', 'dist/manifest.json')
      cpSync('assets', 'dist/assets', { recursive: true })
    },
  }],
  build: {
    lib: { entry: 'index.js', formats: ['es'], fileName: () => 'index.esm.js' },
    rollupOptions: { external: ['vue'] },
  },
})
