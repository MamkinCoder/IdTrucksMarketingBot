import startServer from './src/app'
import { startBot } from './src/bot'

const server = startServer()
startBot()

process.on('SIGTERM', () => {
  try {
    server.stop()
  } catch {}
  process.exit(0)
})

console.log(`Webhook (Bun) listening on :${process.env.PORT || 3001}`)
