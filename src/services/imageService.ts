import { post } from './apiClient'

export async function getProductImages(productId: number): Promise<string[]> {
  const body = { productId }

  const data = await post<any>('/catalog.productImage.list', body)
  const images = data?.result?.productImages ?? []

  // extract only detailUrl
  return images.map((img: any) => img.detailUrl).filter(Boolean)
}
