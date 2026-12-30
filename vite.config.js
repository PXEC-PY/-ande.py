import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relativa: la carpeta dist funciona en la raíz del hosting o en una subcarpeta
export default defineConfig({ base: './', plugins: [react()] })
