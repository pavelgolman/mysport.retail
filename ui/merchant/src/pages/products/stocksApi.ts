import type { ProductStock } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export type ProductStockPayload = {
  warehouse_id: number
  color?: string | null
  size?: string | null
  price: number
  quantity: number
  sold: number
}

export const stocksApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getProductStocks: build.query<{ data: ProductStock[] }, { storeId: number; productId: number }>({
      query: ({ storeId, productId }) => `/stores/${storeId}/products/${productId}/stocks`,
      providesTags: ['Stocks'],
    }),
    createProductStock: build.mutation<ProductStock, ProductStockPayload & { storeId: number; productId: number }>({
      query: ({ storeId, productId, ...body }) => ({
        url: `/stores/${storeId}/products/${productId}/stocks`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Stocks', 'Products'],
    }),
    updateProductStock: build.mutation<
      ProductStock,
      ProductStockPayload & { storeId: number; productId: number; id: number }
    >({
      query: ({ storeId, productId, id, ...body }) => ({
        url: `/stores/${storeId}/products/${productId}/stocks/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Stocks'],
    }),
    deleteProductStock: build.mutation<void, { storeId: number; productId: number; id: number }>({
      query: ({ storeId, productId, id }) => ({
        url: `/stores/${storeId}/products/${productId}/stocks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Stocks', 'Products'],
    }),
  }),
})

export const {
  useGetProductStocksQuery,
  useCreateProductStockMutation,
  useUpdateProductStockMutation,
  useDeleteProductStockMutation,
} = stocksApi
