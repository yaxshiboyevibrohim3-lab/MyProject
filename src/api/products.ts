import { api } from './client'
import type { Product, ProductsResponse } from '../types/product'

export type SortBy = 'title' | 'price' | 'stock'
export type SortOrder = 'asc' | 'desc'

export async function fetchProducts(params: {
  limit: number
  skip: number
  sortBy?: SortBy
  order?: SortOrder
}) {
  const { limit, skip, sortBy, order } = params
  const res = await api.get<ProductsResponse>('/products', {
    params: {
      limit,
      skip,
      ...(sortBy ? { sortBy } : null),
      ...(order ? { order } : null),
    },
  })
  return res.data
}

export async function fetchProductById(id: number) {
  const res = await api.get<Product>(`/products/${id}`)
  return res.data
}

