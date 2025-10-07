import { notifyAll } from '../bot'
import { post } from './apiClient'

const I_BLOCK_ID = 15

export interface BitrixProduct {
  id: number
  name: string
  detailText: string
}

export async function getProductById(
  id: number
): Promise<BitrixProduct | null> {
  const body = {
    select: ['id', 'iblockId', 'name', 'detailText'],
    filter: { iblockId: I_BLOCK_ID, id },
    order: { id: 'desc' }
  }

  const data = await post<any>('/catalog.product.list', body)
  const product = data?.result?.products?.[0]
  if (!product) return null

  return {
    id: product.id,
    name: product.name,
    detailText: product.detailText
  }
}
