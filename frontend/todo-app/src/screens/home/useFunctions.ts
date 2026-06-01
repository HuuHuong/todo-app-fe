import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { todoActions } from "@redux/redux-action";
import { appActions } from "@redux/redux-slice";
import type { RootState } from "@redux/stores/all-reducer";
import type { Todo, TodoFilter } from "@types";
import { useEventCallback } from "@common/hooks";

export function useFunctions() {
  const dispatch = useDispatch();
  const { loading } = useSelector((state: RootState) => state.app);

  const [arrayTodo, setArrayTodo] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<TodoFilter>("all");
  const [inputValue, setInputValue] = useState("");
  const [descriptionValue, setDescriptionValue] = useState("");
  const [addingTodo, setAddingTodo] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch initial todos
  useEffect(() => {
    dispatch(
      todoActions.getData({
        onSuccess: (data: Todo[]) => {
          setArrayTodo(data);
          dispatch(appActions.setTodos(data));
        },
      }),
    );
  }, [dispatch]);

  // Sync with redux in case a todo is modified on the detail screen
  const reduxTodos = useSelector((state: RootState) => state.app.todos);
  useEffect(() => {
    if (reduxTodos.length > 0) {
      setArrayTodo(reduxTodos);
    }
  }, [reduxTodos]);

  // useMemo for filtering logic
  const filteredTodos = useMemo(() => {
    return arrayTodo.filter((t) => {
      if (filter === "active") return !t.isCompleted;
      if (filter === "completed") return t.isCompleted;
      return true;
    });
  }, [arrayTodo, filter]);

  // useMemo for computing counts
  const activeCount = useMemo(() => {
    return arrayTodo.filter((t) => !t.isCompleted).length;
  }, [arrayTodo]);

  const completedCount = useMemo(() => {
    return arrayTodo.filter((t) => t.isCompleted).length;
  }, [arrayTodo]);

  // useEventCallback for adding a task
  const handleAdd = useEventCallback(() => {
    const title = inputValue.trim();
    const description = descriptionValue.trim();
    if (!title || addingTodo) return;
    setAddingTodo(true);
    dispatch(
      todoActions.createData({
        data: {
          title,
          description: description || undefined,
        },
        onSuccess: (todo: Todo) => {
          setArrayTodo((prev) => [todo, ...prev]);
          dispatch(appActions.addTodo(todo));
          setInputValue("");
          setDescriptionValue("");
          setAddingTodo(false);
        },
        onError: () => setAddingTodo(false),
      }),
    );
  });

  // useEventCallback for keydown (enter key submits title)
  const handleKeyDown = useEventCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      handleAdd();
    }
  });

  // useEventCallback for toggling a task completion status
  const handleToggle = useEventCallback((todo: Todo) => {
    if (togglingId === todo.id) return;
    setTogglingId(todo.id);
    dispatch(
      todoActions.updateData({
        id: todo.id,
        data: {
          title: todo.title,
          description: todo.description ?? undefined,
          isCompleted: !todo.isCompleted,
        },
        onSuccess: (updated: Todo) => {
          dispatch(appActions.updateTodo(updated));
          setArrayTodo((prev) =>
            prev.map((t) => (t.id === updated.id ? updated : t)),
          );
          setTogglingId(null);
        },
        onError: () => setTogglingId(null),
      }),
    );
  });

  // useEventCallback for deleting a task
  const handleDelete = useEventCallback((id: number) => {
    if (deletingId === id) return;
    setDeletingId(id);
    dispatch(
      todoActions.deleteData({
        id,
        onSuccess: () => {
          dispatch(appActions.removeTodo(id));
          setArrayTodo((prev) => prev.filter((t) => t.id !== id));
          setDeletingId(null);
        },
        onError: () => setDeletingId(null),
      }),
    );
  });

  const handleFilterChange = useEventCallback((newFilter: TodoFilter) => {
    setFilter(newFilter);
  });

  const handleInputChange = useEventCallback((value: string) => {
    setInputValue(value);
  });

  const handleDescriptionChange = useEventCallback((value: string) => {
    setDescriptionValue(value);
  });

  return {
    arrayTodo,
    loading,
    filter,
    inputValue,
    descriptionValue,
    addingTodo,
    deletingId,
    togglingId,
    inputRef,
    filteredTodos,
    activeCount,
    completedCount,
    handleAdd,
    handleKeyDown,
    handleToggle,
    handleDelete,
    setFilter: handleFilterChange,
    setInputValue: handleInputChange,
    setDescriptionValue: handleDescriptionChange,
  };
}
