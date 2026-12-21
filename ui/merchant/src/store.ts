import { configureStore } from '@reduxjs/toolkit'
import { merchantApi } from './services/merchantApi.ts'

export const store = configureStore({
  reducer: {
    [merchantApi.reducerPath]: merchantApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(merchantApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
