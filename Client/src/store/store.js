import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import todoReducer from "./todoSlice";
import expenseReducer from "./expenseSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    todo: todoReducer,
    expense: expenseReducer,
  },
});

export default store;
    