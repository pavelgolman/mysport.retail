import type { Category, Paginated } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export type CategoryPayload = {
  name: string
  parent_id?: number | null
  main_media_id?: number | null
}

export const categoriesApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getCategories: build.query<Paginated<Category>, { storeId: number; page?: number; limit?: number; q?: string }>({
      query: ({ storeId, ...params }) => ({ url: `/stores/${storeId}/categories`, params }),
      providesTags: ['Categories'],
    }),
    getCategory: build.query<Category, { storeId: number; id: number | string }>({
      query: ({ storeId, id }) => `/stores/${storeId}/categories/${id}`,
      providesTags: ['Categories'],
    }),
    createCategory: build.mutation<Category, CategoryPayload & { storeId: number }>({
      query: ({ storeId, ...body }) => ({ url: `/stores/${storeId}/categories`, method: 'POST', body }),
      invalidatesTags: ['Categories'],
    }),
    updateCategory: build.mutation<Category, CategoryPayload & { storeId: number; id: number }>({
      query: ({ storeId, id, ...body }) => ({ url: `/stores/${storeId}/categories/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Categories'],
    }),
    deleteCategory: build.mutation<void, { storeId: number; id: number }>({
      query: ({ storeId, id }) => ({ url: `/stores/${storeId}/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Categories'],
    }),
    uploadCategoryPhoto: build.mutation<Category, { storeId: number; id: number; file: File }>({
      query: ({ storeId, id, file }) => {
        const body = new FormData()
        body.append('photo', file)
        return { url: `/stores/${storeId}/categories/${id}/photos`, method: 'POST', body }
      },
      invalidatesTags: ['Categories'],
    }),
    deleteCategoryPhoto: build.mutation<Category, { storeId: number; id: number; photoId: number }>({
      query: ({ storeId, id, photoId }) => ({
        url: `/stores/${storeId}/categories/${id}/photos/${photoId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Categories'],
    }),
  }),
})

export const {
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useUploadCategoryPhotoMutation,
  useDeleteCategoryPhotoMutation,
} = categoriesApi
