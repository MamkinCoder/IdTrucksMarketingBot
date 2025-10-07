import { post } from './apiClient'

export async function getPriceByProductId(
  productId: number
): Promise<number | null> {
  const body = {
    select: ['id', 'productId', 'catalogGroupId', 'price', 'currency'],
    filter: { productId },
    order: { id: 'ASC' }
  }

  const data = await post<any>('/catalog.price.list', body)
  const price = data?.result?.prices?.[0]?.price
  return price ? Number(price) : null
}
