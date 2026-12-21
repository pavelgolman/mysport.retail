import type { Paginated, Warehouse } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export type WarehousePayload = {
  name: string
  address: string
}

export const warehousesApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getWarehouses: build.query<Paginated<Warehouse>, { storeId: number; page?: number; limit?: number; q?: string }>({
      query: ({ storeId, ...params }) => ({ url: `/stores/${storeId}/warehouses`, params }),
      providesTags: ['Warehouses'],
    }),
    getWarehouse: build.query<Warehouse, { storeId: number; id: number | string }>({
      query: ({ storeId, id }) => `/stores/${storeId}/warehouses/${id}`,
      providesTags: ['Warehouses'],
    }),
    createWarehouse: build.mutation<Warehouse, WarehousePayload & { storeId: number }>({
      query: ({ storeId, ...body }) => ({ url: `/stores/${storeId}/warehouses`, method: 'POST', body }),
      invalidatesTags: ['Warehouses'],
    }),
    updateWarehouse: build.mutation<Warehouse, WarehousePayload & { storeId: number; id: number }>({
      query: ({ storeId, id, ...body }) => ({ url: `/stores/${storeId}/warehouses/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Warehouses'],
    }),
    deleteWarehouse: build.mutation<void, { storeId: number; id: number }>({
      query: ({ storeId, id }) => ({ url: `/stores/${storeId}/warehouses/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Warehouses'],
    }),
    uploadWarehouseLogo: build.mutation<Warehouse, { storeId: number; id: number; file: File }>({
      query: ({ storeId, id, file }) => {
        const body = new FormData()
        body.append('logo', file)
        return { url: `/stores/${storeId}/warehouses/${id}/logo`, method: 'POST', body }
      },
      invalidatesTags: ['Warehouses'],
    }),
    deleteWarehouseLogo: build.mutation<Warehouse, { storeId: number; id: number }>({
      query: ({ storeId, id }) => ({ url: `/stores/${storeId}/warehouses/${id}/logo`, method: 'DELETE' }),
      invalidatesTags: ['Warehouses'],
    }),
  }),
})

export const {
  useGetWarehousesQuery,
  useGetWarehouseQuery,
  useCreateWarehouseMutation,
  useUpdateWarehouseMutation,
  useDeleteWarehouseMutation,
  useUploadWarehouseLogoMutation,
  useDeleteWarehouseLogoMutation,
} = warehousesApi
