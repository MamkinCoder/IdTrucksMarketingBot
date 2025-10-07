import { notifyAll } from './bot'
import { log } from './logger'
import { getProductImages } from './services/imageService'
import { getOfferIdByParent } from './services/offerService'
import { getPriceByProductId } from './services/priceService'
import { getProductById } from './services/productService'

const PORT = Number(process.env.PORT || 3001)

export async function handleProductWebhook(id: string) {
  try {
    const product = await getProductById(Number(id))
    if (!product) {
      console.log(`❌ No product found for ID ${id}`)
      return
    }

    if (product) {
      const offerId = await getOfferIdByParent(product.id)
      if (!offerId) {
        console.log('⚠️  No offer found for product:', product.id)
        return { ...product, price: null, images: [] }
      }
      const [price, images] = await Promise.all([getPriceByProductId(offerId), getProductImages(offerId)])

      await notifyAll({
        name: product.name,
        price: price,
        detailText: product.detailText,
        images,
        productId: id
      })
    }
  } catch (err) {
    console.error('fetch product failed:', err)
  }
}

export default function startServer() {
  const server = Bun.serve({
    port: PORT,
    fetch: async (req: Request) => {
      try {
        const url = new URL(req.url)
        const headers: Record<string, string> = {}
        req.headers.forEach((v, k) => (headers[k] = v))

        const body = await req.text()
        const params = new URLSearchParams(body)

        const parsed: Record<string, string> = {}
        for (const [k, v] of params.entries()) parsed[k] = v

        const id = parsed['data[FIELDS][ID]']

        if (id) {
          console.log(`📦 Webhook product ID: ${id}`)
          handleProductWebhook(id)
        } else console.log('⚠️  No ID found in request')

        const entry = {
          ts: new Date().toISOString(),
          method: req.method,
          url: `${url.pathname}${url.search}`,
          headers,
          parsed,
          rawBody: body
        }

        await log(JSON.stringify(entry))
        return new Response('ok\n', {
          status: 200,
          headers: { 'Content-Type': 'text/plain' }
        })
      } catch (err) {
        console.error('request error:', err)
        return new Response('error\n', {
          status: 500,
          headers: { 'Content-Type': 'text/plain' }
        })
      }
    }
  })

  return server
}
