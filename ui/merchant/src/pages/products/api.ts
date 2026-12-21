import type { Paginated, Product } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export type ProductPayload = {
  name: string
  description?: string | null
  is_active?: boolean
  category_ids?: number[]
  main_media_id?: number | null
}

export const productsApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getProducts: build.query<Paginated<Product>, { storeId: number; page?: number; limit?: number; q?: string }>({
      query: ({ storeId, ...params }) => ({ url: `/stores/${storeId}/products`, params }),
      providesTags: ['Products'],
    }),
    getProduct: build.query<Product, { storeId: number; id: number | string }>({
      query: ({ storeId, id }) => `/stores/${storeId}/products/${id}`,
      providesTags: ['Products'],
    }),
    createProduct: build.mutation<Product, ProductPayload & { storeId: number }>({
      query: ({ storeId, ...body }) => ({ url: `/stores/${storeId}/products`, method: 'POST', body }),
      invalidatesTags: ['Products'],
    }),
    updateProduct: build.mutation<Product, ProductPayload & { storeId: number; id: number }>({
      query: ({ storeId, id, ...body }) => ({ url: `/stores/${storeId}/products/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Products'],
    }),
    deleteProduct: build.mutation<void, { storeId: number; id: number }>({
      query: ({ storeId, id }) => ({ url: `/stores/${storeId}/products/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Products'],
    }),
    uploadProductPhoto: build.mutation<Product, { storeId: number; id: number; file: File }>({
      query: ({ storeId, id, file }) => {
        const body = new FormData()
        body.append('photo', file)
        return { url: `/stores/${storeId}/products/${id}/photos`, method: 'POST', body }
      },
      invalidatesTags: ['Products'],
    }),
    deleteProductPhoto: build.mutation<Product, { storeId: number; id: number; photoId: number }>({
      query: ({ storeId, id, photoId }) => ({
        url: `/stores/${storeId}/products/${id}/photos/${photoId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Products'],
    }),
  }),
})

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useUploadProductPhotoMutation,
  useDeleteProductPhotoMutation,
} = productsApi
