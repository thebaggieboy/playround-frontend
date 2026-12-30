import { combineReducers, configureStore } from "@reduxjs/toolkit"
import userSlice from "./user/userSlice"
import tokenSlice from "./token/tokenSlice"
import userActiveEmailSlice from "./user/userActiveEmail"
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist"
import storage from "redux-persist/lib/storage"

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["user", "token", "user_email"],
}

const rootReducer = combineReducers({
  user: userSlice,
  user_email: userActiveEmailSlice,
  token: tokenSlice,
})

const persistedReducer = persistReducer(persistConfig, rootReducer)

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: process.env.NODE_ENV !== "production",
})

export const persistor = persistStore(store)

export default store
