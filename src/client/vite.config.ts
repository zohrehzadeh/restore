import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// Injected by Aspire via WithReference(api)
const apiTarget = process.env['services__api__https__0']
  ?? process.env['services__api__http__0']
  ?? 'https://localhost:5001'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    {
      name: 'log-app-url',
      configureServer(server) {
        server.httpServer?.once('listening', () => {
          server.config.logger.info('  ➜  App: https://localhost:5001/')
        })
      }
    }
  ],
  server: {
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true, secure: false }
    }
  }
})
