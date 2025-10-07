import { promises as fs } from 'fs'
import { Bot, InlineKeyboard } from 'grammy'
import { fetchFullProductInfo } from './services/fetchFullProductInfo'
import { buildMediaGroup } from './utils/buildMediaGroup'
import { htmlToTelegramMarkdown } from './utils/formatTelegramText'

const TOKEN = process.env.TELEGRAM_TOKEN
if (!TOKEN) throw new Error('TELEGRAM_TOKEN missing in .env')

const USERS_FILE = '/opt/webhook/users.json'
const CHANNEL_ID = process.env.TELEGRAM_CHANNEL_ID

// read existing users
async function readUsers(): Promise<number[]> {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// save users
async function writeUsers(users: number[]) {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2))
}

export const bot = new Bot(TOKEN)

// when someone sends /start
bot.command('start', async ctx => {
  const chatId = ctx.chat.id
  const users = await readUsers()
  if (!users.includes(chatId)) {
    users.push(chatId)
    await writeUsers(users)
    await ctx.reply('✅ Subscribed to webhook notifications!')
  } else {
    await ctx.reply('You are already subscribed.')
  }
})

export async function notifyAll(product: {
  name: string
  price?: number | null
  detailText: string
  images?: string[]
  productId: string
}) {
  const users = await readUsers()
  if (!users.length) return console.log('⚠️ No subscribers to notify.')

  for (const id of users) {
    try {
      const media = buildMediaGroup(product)
      await bot.api.sendMediaGroup(id, media)

      const keyboard = new InlineKeyboard().text('Запостить', `post:${product.productId}`)
      await bot.api.sendMessage(id, `${htmlToTelegramMarkdown('<i>' + product.name + '</i>')}\n👆 Запостить в канал`, {
        reply_markup: keyboard,
        parse_mode: 'MarkdownV2'
      })
    } catch (err) {
      console.error('sendMessage error:', err)
    }
  }
}

bot.callbackQuery(/^post:(\d+)/, async ctx => {
  if (!CHANNEL_ID) return ctx.answerCallbackQuery({ text: '❌ Channel ID not set' })

  const productId = Number(ctx.match?.[1])
  if (!productId) return ctx.answerCallbackQuery({ text: '⚠️ Invalid product ID' })

  await ctx.answerCallbackQuery({ text: '⏳ Fetching product...' })

  try {
    const product = await fetchFullProductInfo(productId)
    const media = buildMediaGroup(product)
    await bot.api.sendMediaGroup(CHANNEL_ID, media)
    await ctx.answerCallbackQuery({ text: '✅ Posted to channel!' })
  } catch (err) {
    console.error('post to channel error:', err)
    await ctx.answerCallbackQuery({ text: '❌ Failed to post' })
  }
})

export function startBot() {
  bot.start()
  console.log('🤖 Telegram bot running...')
}
