import { SLICE_NAME } from "@config/types";
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Todo } from "@types";

interface AppState {
  todos: Todo[];
  loading: boolean;
  selectedTodo: Todo | null;
}

const initialAppState: AppState = {
  todos: [],
  loading: false,
  selectedTodo: null,
};

const appSlice = createSlice({
  name: SLICE_NAME.APP,
  initialState: initialAppState,
  reducers: {
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setTodos(state, action: PayloadAction<Todo[]>) {
      state.todos = action.payload;
    },
    setSelectedTodo(state, action: PayloadAction<Todo | null>) {
      state.selectedTodo = action.payload;
    },
    addTodo(state, action: PayloadAction<Todo>) {
      state.todos.unshift(action.payload);
    },
    updateTodo(state, action: PayloadAction<Todo>) {
      const idx = state.todos.findIndex((t) => t.id === action.payload.id);
      if (idx !== -1) state.todos[idx] = action.payload;
      if (state.selectedTodo?.id === action.payload.id) {
        state.selectedTodo = action.payload;
      }
    },
    removeTodo(state, action: PayloadAction<number>) {
      state.todos = state.todos.filter((t) => t.id !== action.payload);
      if (state.selectedTodo?.id === action.payload) {
        state.selectedTodo = null;
      }
    },
  },
});

export const { reducer: appReducer, actions: appActions } = appSlice;
