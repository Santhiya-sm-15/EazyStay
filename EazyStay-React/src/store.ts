import { configureStore } from "@reduxjs/toolkit";
import contentReducer from "./features/home/slices/homeSlice";
import authReducer from "./features/auth/slices/authSlice"

export const store = configureStore({
    reducer: {
        content: contentReducer,
        auth: authReducer,
    }
})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;