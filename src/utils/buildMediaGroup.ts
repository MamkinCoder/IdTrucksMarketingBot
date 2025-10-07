import type { InputMediaPhoto } from 'grammy/types'
import { htmlToTelegramMarkdown } from '../utils/formatTelegramText'

export function buildMediaGroup(product: {
  name: string
  price?: number | null
  detailText: string
  images?: string[]
}) {
  const formattedPrice = product.price ? new Intl.NumberFormat('ru-RU').format(product.price) + ' ₽' : 'Цена не указана'

  const text = htmlToTelegramMarkdown(`<b>${product.name}</b><br/><br/>💰 ${formattedPrice}\n\n${product.detailText}`)

  const media: InputMediaPhoto[] = (product.images ?? []).slice(0, 10).map((url, i) => ({
    type: 'photo',
    media: url,
    ...(i === 0 ? { caption: text, parse_mode: 'MarkdownV2' } : {})
  }))

  return media
}
