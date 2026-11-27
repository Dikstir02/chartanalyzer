import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

const base = process.env.VITE_BASE_PATH || "/chartanalyzer/"

export default defineConfig({
  plugins: [react()],
  base,
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
})