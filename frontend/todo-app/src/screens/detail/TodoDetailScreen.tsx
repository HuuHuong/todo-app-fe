import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { todoActions } from "@redux/redux-action";
import { appActions } from "@redux/redux-slice";
import type { RootState } from "@redux/stores/all-reducer";
import type { Todo } from "@types";
import "./TodoDetailScreen.css";

export function TodoDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const todoFromStore = useSelector((state: RootState) =>
    state.app.todos.find((t) => t.id === Number(id)),
  );

  const [todo, setTodo] = useState<Todo | null>(todoFromStore ?? null);
  const [title, setTitle] = useState(todoFromStore?.title ?? "");
  const [description, setDescription] = useState(
    todoFromStore?.description ?? "",
  );
  const [isCompleted, setIsCompleted] = useState(
    todoFromStore?.isCompleted ?? false,
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);

  /* If todo wasn't in store, fetch it */
  useEffect(() => {
    if (!todoFromStore && id) {
      dispatch(
        todoActions.getData({
          onSuccess: (data: Todo[]) => {
            dispatch(appActions.setTodos(data));
            const found = data.find((t) => t.id === Number(id));
            if (found) {
              setTodo(found);
              setTitle(found.title);
              setDescription(found.description ?? "");
              setIsCompleted(found.isCompleted);
            } else {
              setNotFound(true);
            }
          },
          onError: () => setNotFound(true),
        }),
      );
    }
  }, [dispatch, id, todoFromStore]);

  /* Sync if store updates externally */
  useEffect(() => {
    if (todoFromStore) {
      setTodo(todoFromStore);
    }
  }, [todoFromStore]);

  const isDirty =
    title !== (todo?.title ?? "") ||
    description !== (todo?.description ?? "") ||
    isCompleted !== (todo?.isCompleted ?? false);

  const handleSave = () => {
    if (!todo || !title.trim() || saving) return;
    setSaving(true);
    dispatch(
      todoActions.updateData({
        id: todo.id,
        data: {
          title: title.trim(),
          description: description.trim() || undefined,
          isCompleted,
        },
        onSuccess: (updated: Todo) => {
          dispatch(appActions.updateTodo(updated));
          setTodo(updated);
          setSaving(false);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        },
        onError: () => setSaving(false),
      }),
    );
  };

  const handleDelete = () => {
    if (!todo || deleting) return;
    setDeleting(true);
    dispatch(
      todoActions.deleteData({
        id: todo.id,
        onSuccess: () => {
          dispatch(appActions.removeTodo(todo.id));
          navigate("/", { replace: true });
        },
        onError: () => setDeleting(false),
      }),
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "s") {
      e.preventDefault();
      handleSave();
    }
  };

  /* ── Not Found ── */
  if (notFound) {
    return (
      <div className="detail detail--center">
        <div className="detail__404">
          <span className="detail__404-icon">○</span>
          <h2 className="detail__404-title">Task not found</h2>
          <p className="detail__404-sub">
            This task may have been deleted or doesn't exist.
          </p>
          <Link to="/" className="btn-primary">
            ← Back to tasks
          </Link>
        </div>
      </div>
    );
  }

  /* ── Loading ── */
  if (!todo) {
    return (
      <div className="detail">
        <nav className="detail__nav">
          <Link to="/" className="btn-secondary" id="btn-back">
            ← Back
          </Link>
        </nav>
        <div className="detail__main">
          <div className="detail__skeleton detail__skeleton--title" />
          <div className="detail__skeleton detail__skeleton--body" />
          <div className="detail__skeleton detail__skeleton--body detail__skeleton--short" />
        </div>
      </div>
    );
  }

  return (
    <div className="detail" onKeyDown={handleKeyDown}>
      {/* ── Nav ── */}
      <nav className="detail__nav" id="detail-nav">
        <Link to="/" className="btn-secondary" id="btn-back">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M9 2L4 7l5 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back
        </Link>

        <div className="detail__nav-status">
          {saved && <span className="detail__saved-badge">✓ Saved</span>}
          {isDirty && !saving && (
            <span className="detail__unsaved-badge">Unsaved changes</span>
          )}
        </div>
      </nav>

      <div className="detail__main">
        {/* ── Banner card ── */}
        <div
          className={`detail__banner ${isCompleted ? "detail__banner--done" : "detail__banner--violet"}`}
        >
          <p className="detail__banner-eyebrow">
            {isCompleted ? "✓ Completed" : "In Progress"}
          </p>
          <p className="detail__banner-title">Task Details</p>
          <p className="detail__banner-meta">
            Created{" "}
            {new Date(todo.createdAt).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        {/* ── Form ── */}
        <div className="detail__form">
          {/* Completion toggle */}
          <div className="detail__field">
            <label className="detail__label">Status</label>
            <button
              id="btn-toggle-status"
              className={`detail__status-toggle ${isCompleted ? "detail__status-toggle--done" : ""}`}
              onClick={() => setIsCompleted((v) => !v)}
            >
              <span className="detail__status-check">
                {isCompleted && (
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path
                      d="M1 4l3 3 5-6"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              <span>{isCompleted ? "Completed" : "Mark as complete"}</span>
            </button>
          </div>

          {/* Title */}
          <div className="detail__field">
            <label className="detail__label" htmlFor="input-title">
              Title
            </label>
            <input
              ref={titleRef}
              id="input-title"
              className="detail__input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title…"
            />
          </div>

          {/* Description */}
          <div className="detail__field">
            <label className="detail__label" htmlFor="input-description">
              Description{" "}
              <span className="detail__label-opt">(optional)</span>
            </label>
            <textarea
              id="input-description"
              className="detail__textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more context…"
              rows={4}
            />
          </div>
        </div>

        {/* ── Actions ── */}
        <div className="detail__actions">
          <button
            id="btn-save"
            className={`btn-primary ${saving ? "btn--loading" : ""}`}
            onClick={handleSave}
            disabled={saving || !isDirty || !title.trim()}
          >
            {saving ? <span className="spinner" /> : null}
            {saving ? "Saving…" : saved ? "✓ Saved" : "Save Changes"}
          </button>

          <button
            id="btn-delete"
            className={`btn-danger ${deleting ? "btn--loading" : ""}`}
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? <span className="spinner" /> : null}
            {deleting ? "Deleting…" : "Delete Task"}
          </button>
        </div>

        <p className="detail__shortcut-hint">
          Press <kbd>⌘S</kbd> to save quickly
        </p>
      </div>
    </div>
  );
}
