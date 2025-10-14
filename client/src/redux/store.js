import { configureStore } from "@reduxjs/toolkit"
import authReducer from "./slices/authSlice"
import productReducer from "./slices/productSlice"
import categoryReducer from "./slices/categorySlice"
import farmerReducer from "./slices/farmerSlice"
import userReducer from "./slices/userSlice"
import aiReducer from "./slices/aiSlice"
import notificationReducer from "./slices/notificationSlice"
import languageReducer from "./slices/languageSlice"

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    categories: categoryReducer,
    farmers: farmerReducer,
    users: userReducer,
    ai: aiReducer,
    notifications: notificationReducer,
    language: languageReducer,
  },
})
