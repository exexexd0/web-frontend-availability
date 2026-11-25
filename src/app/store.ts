import { configureStore } from "@reduxjs/toolkit";
import componentsReducer from "../entities/component/model/componentsSlice";
import userReducer from "../entities/user/model/userSlice";

export const store = configureStore({
  reducer: {
    user: userReducer,
    components: componentsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
