import { getProductImages } from './imageService'
import { getOfferIdByParent } from './offerService'
import { getPriceByProductId } from './priceService'
import { getProductById } from './productService'

export async function fetchFullProductInfo(id: number): Promise<{
  name: string
  price: number | null
  detailText: string
  images: string[]
}> {
  const product = await getProductById(id)
  if (!product) throw new Error(`❌ No product found for ID ${id}`)

  const offerId = await getOfferIdByParent(product.id)
  if (!offerId) throw new Error(`⚠️ No offer found for product ${product.id}`)

  console.log(`🧩 Found offer ID: ${offerId} — fetching price & images...`)

  const [price, images] = await Promise.all([getPriceByProductId(offerId), getProductImages(offerId)])

  console.log(`💰 Price: ${price ? price + ' RUB' : '—'}`)
  console.log(`🖼️  Images: ${images.length} found`)
  images.slice(0, 3).forEach((url, i) => console.log(`   📸 [${i + 1}] ${url}`))

  return {
    name: product.name,
    price,
    detailText: product.detailText,
    images
  }
}
