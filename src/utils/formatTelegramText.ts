import telegramifyMarkdown from 'telegramify-markdown'
import TurndownService from 'turndown'

const turndown = new TurndownService()

/**
 * Enhances raw HTML before converting to Markdown.
 * - turns <span style="font-weight: 700;">text</span> into <b>text</b>
 *   (so Markdown and Telegram Markdown keep it bold)
 */
export function addPazazz(html: string): string {
  // Normalize attribute spacing/casing and replace spans with <b> tags
  const withBold = html.replace(
    /<span[^>]*style=["'][^"']*font-weight\s*:\s*700[^"']*["'][^>]*>(.*?)<\/span>/gi,
    '<b>$1</b>'
  )

  return withBold
}

/**
 * Converts raw HTML -> Markdown -> Telegram MarkdownV2 string
 */

export function htmlToTelegramMarkdown(html: string): string {
  const enhanced = addPazazz(html)
  const markdown = turndown.turndown(enhanced)
  const telegramMarkdown = telegramifyMarkdown(markdown, 'escape')
  return telegramMarkdown
}


/**
 * Removes everything below (and including) the "Для тех, кто ищет" section.
 * Works on raw Bitrix HTML strings.
 */
export function trimDescription(html: string): string {
  // case-insensitive match for "Для тех, кто ищет"
  const pattern = /<[^>]*>[^<]*для\s+тех,\s+кто\s+ищет[^<]*(.|\n)*/i
  return html.replace(pattern, '').trim()
}
