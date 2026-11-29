import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Ruta base necesaria para GitHub Pages (debe coincidir con el
  // nombre del repositorio): Exp2_S6_Felipe_Gennari_Pruebas_Unitarias
  base: '/Exp2_S6_Felipe_Gennari_Pruebas_Unitarias/',
  plugins: [react()],
})
