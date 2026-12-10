import react from '@vitejs/plugin-react'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

const mockBrokerStatePath = resolve(process.cwd(), 'mock-data/broker-state.json')

function brokerStateMockApi(): Plugin {
  return {
    name: 'broker-state-mock-api',
    configureServer(server) {
      server.middlewares.use('/api/mock/broker-state', (request, response) => {
        const userKey = decodeURIComponent(
          new URL(request.url ?? '/', 'http://localhost').pathname.slice(1),
        )
        if (!userKey || !['GET', 'PUT'].includes(request.method ?? '')) {
          response.statusCode = 405
          response.end('Method not allowed')
          return
        }

        let users: Record<string, unknown> = {}
        try {
          users = JSON.parse(readFileSync(mockBrokerStatePath, 'utf8')).users ?? {}
        } catch {
          // The first request creates the demo JSON store.
        }

        if (request.method === 'GET') {
          response.setHeader('content-type', 'application/json')
          response.end(JSON.stringify({ data: users[userKey] ?? null }))
          return
        }

        const chunks: Buffer[] = []
        request.on('data', (chunk: Buffer) => chunks.push(chunk))
        request.on('end', () => {
          try {
            const snapshot = JSON.parse(Buffer.concat(chunks).toString('utf8'))
            users[userKey] = snapshot
            mkdirSync(dirname(mockBrokerStatePath), { recursive: true })
            writeFileSync(mockBrokerStatePath, `${JSON.stringify({ users }, null, 2)}\n`, 'utf8')
            response.statusCode = 204
            response.end()
          } catch {
            response.statusCode = 400
            response.end('Invalid JSON payload')
          }
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), brokerStateMockApi()],
  build: {
    rolldownOptions: {
      output: {
        // Power Pages publishes JavaScript bundles that match index-*.js.
        chunkFileNames: 'assets/index-[name]-[hash].js',
      },
    },
  },
  resolve: { dedupe: ['react', 'react-dom'] },
  optimizeDeps: {
    include: ['react', 'react-dom/client', 'react/jsx-runtime', '@phosphor-icons/react'],
  },
  server: {
    watch: { awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 10 } },
  },
})
