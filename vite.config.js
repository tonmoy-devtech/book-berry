import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const require = createRequire(import.meta.url)

// `npm run dev` also serves the API at /api (same as the Vercel function in production),
// so the site works with a single command. See server/dev-api.js.
const devApi = () => ({
  name: 'book-berry-dev-api',
  apply: 'serve',
  configureServer(server) {
    // Vite restarts inside the same Node process: drop cached server code so a restart
    // always runs the current files.
    const serverDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'server') + path.sep
    for (const key of Object.keys(require.cache)) {
      if (key.startsWith(serverDir) && !key.includes(`${path.sep}node_modules${path.sep}`)) delete require.cache[key]
    }
    const { createDevApi, reloadApi, SRC_DIR, ENV_FILE } = require('./server/dev-api.js')
    server.middlewares.use('/api', createDevApi())
    server.watcher.add([SRC_DIR, ENV_FILE])
    server.watcher.on('change', (file) => {
      if (file === ENV_FILE) server.restart() // new database / secrets: reconnect from scratch
      else if (file.startsWith(SRC_DIR)) reloadApi()
    })
  },
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), devApi()],
})
