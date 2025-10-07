import { appendFile } from 'node:fs/promises'

const LOG_PATH = process.env.LOG_PATH || '/var/log/webhook/webhook.log'

export async function log(line: string) {
  try {
    await appendFile(LOG_PATH, line + '\n', 'utf8')
  } catch (err) {
    console.error('log error:', err)
  }
}
