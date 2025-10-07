import { post } from './apiClient'

const I_BLOCK_ID = 17

export async function getOfferIdByParent(
  parentId: number
): Promise<number | null> {
  const body = {
    select: ['id', 'iblockId', 'name', 'active', 'available', 'parentId'],
    filter: {
      iblockId: I_BLOCK_ID,
      '>id': 1,
      parentId
    },
    order: { id: 'desc' }
  }

  const data = await post<any>('/catalog.product.offer.list', body)
  const offer = data?.result?.offers?.[0]
  if (!offer) return null

  return Number(offer.id)
}
