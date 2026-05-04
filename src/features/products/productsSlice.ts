import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Product } from '../../types/product'
import { fetchProductById, fetchProducts, type SortBy, type SortOrder } from '../../api/products'

type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed'
const MAX_PRODUCTS_COUNT = 30
const getRemainingCount = (skip: number) => Math.max(0, MAX_PRODUCTS_COUNT - skip)
const clampTotal = (total: number) => Math.min(total, MAX_PRODUCTS_COUNT)

type ProductsState = {
  items: Product[]
  total: number
  limit: number
  skip: number
  sortBy: SortBy
  order: SortOrder
  status: LoadStatus
  error: string | null

  productById: Record<number, Product | undefined>
  productStatusById: Record<number, LoadStatus | undefined>
  productErrorById: Record<number, string | undefined>
}

const initialState: ProductsState = {
  items: [],
  total: 0,
  limit: 12,
  skip: 0,
  sortBy: 'title',
  order: 'asc',
  status: 'idle',
  error: null,

  productById: {},
  productStatusById: {},
  productErrorById: {},
}

export const loadProducts = createAsyncThunk(
  'products/loadProducts',
  async (params: { limit: number; skip: number; sortBy: SortBy; order: SortOrder }, thunkApi) => {
    try {
      return await fetchProducts({
        ...params,
        limit: Math.min(params.limit, getRemainingCount(params.skip)),
      })
    } catch (e) {
      return thunkApi.rejectWithValue(
        e instanceof Error ? e.message : 'Не удалось загрузить список товаров',
      )
    }
  },
)

export const loadProductById = createAsyncThunk(
  'products/loadProductById',
  async (id: number, thunkApi) => {
    try {
      return await fetchProductById(id)
    } catch (e) {
      return thunkApi.rejectWithValue(
        e instanceof Error ? e.message : 'Не удалось загрузить товар',
      )
    }
  },
)

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSkip(state, action: PayloadAction<number>) {
      const maxSkip = Math.max(0, MAX_PRODUCTS_COUNT - state.limit)
      state.skip = Math.min(action.payload, maxSkip)
    },
    setSort(state, action: PayloadAction<{ sortBy: SortBy; order: SortOrder }>) {
      state.sortBy = action.payload.sortBy
      state.order = action.payload.order
      state.skip = 0
    },
    setLimit(state, action: PayloadAction<number>) {
      state.limit = action.payload
      state.skip = 0
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload.products.slice(0, getRemainingCount(action.payload.skip))
        state.total = clampTotal(action.payload.total)
        state.limit = action.payload.limit
        state.skip = action.payload.skip
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error =
          (action.payload as string | undefined) ??
          action.error.message ??
          'Не удалось загрузить список товаров'
      })
      .addCase(loadProductById.pending, (state, action) => {
        state.productStatusById[action.meta.arg] = 'loading'
        state.productErrorById[action.meta.arg] = undefined
      })
      .addCase(loadProductById.fulfilled, (state, action) => {
        state.productById[action.payload.id] = action.payload
        state.productStatusById[action.payload.id] = 'succeeded'
      })
      .addCase(loadProductById.rejected, (state, action) => {
        const id = action.meta.arg
        state.productStatusById[id] = 'failed'
        state.productErrorById[id] =
          (action.payload as string | undefined) ??
          action.error.message ??
          'Не удалось загрузить товар'
      })
  },
})

export const { setSkip, setSort, setLimit } = productsSlice.actions
export default productsSlice.reducer

