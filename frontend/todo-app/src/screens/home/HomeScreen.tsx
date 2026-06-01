import { Link } from "react-router-dom";
import type { TodoFilter } from "@types";
import { useFunctions } from "./useFunctions";
import "./HomeScreen.css";
import { formatDate } from "@common/date";

export function HomeScreen() {
  const {
    arrayTodo,
    loading,
    filter,
    inputValue,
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
    setFilter,
    setInputValue,
  } = useFunctions();

  return (
    <div className="home">
      {/* ── Top Nav ── */}
      <nav className="home__nav" id="top-nav">
        <div className="home__nav-inner">
          <span className="home__nav-logo">
            <span className="home__nav-logo-dot" />
            Todos
          </span>

          <div className="home__nav-filters">
            {(["all", "active", "completed"] as TodoFilter[]).map((f) => (
              <button
                key={f}
                id={`nav-filter-${f}`}
                className={`home__nav-tab ${filter === f ? "home__nav-tab--active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
                {f === "active" && activeCount > 0 && (
                  <span className="home__nav-badge">{activeCount}</span>
                )}
              </button>
            ))}
          </div>

          <button
            id="btn-new-task"
            className="btn-primary"
            onClick={() => inputRef.current?.focus()}
          >
            + New Task
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <header className="home__hero">
        <div className="home__hero-text">
          <p className="home__hero-eyebrow">Task Manager</p>
          <h1 className="home__hero-title">
            Your tasks,
            <br />
            beautifully
            <br />
            organized.
          </h1>
          <p className="home__hero-sub">
            Capture every idea. Stay on top of what matters.
          </p>
        </div>

        <div className="home__hero-cards">
          <div className="spotlight-card spotlight-card--violet">
            <p className="spotlight-card__label">Active tasks</p>
            <p className="spotlight-card__count">{activeCount}</p>
            <p className="spotlight-card__hint">Keep going →</p>
          </div>
          <div className="spotlight-card spotlight-card--magenta">
            <p className="spotlight-card__label">Completed</p>
            <p className="spotlight-card__count">{completedCount}</p>
            <p className="spotlight-card__hint">Nice work ✦</p>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="home__main">
        {/* Add Input */}
        <div className="home__add-row" id="add-todo-section">
          <input
            ref={inputRef}
            id="input-new-todo"
            className="home__input"
            type="text"
            placeholder="What needs to be done?"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={addingTodo}
          />
          <button
            id="btn-add-todo"
            className={`btn-primary home__add-btn ${addingTodo ? "btn--loading" : ""}`}
            onClick={handleAdd}
            disabled={addingTodo || !inputValue.trim()}
          >
            {addingTodo ? (
              <span className="spinner" />
            ) : (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 1v14M1 8h14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
            Add
          </button>
        </div>

        {/* Filter Tabs (mobile) */}
        <div className="home__filter-tabs">
          {(["all", "active", "completed"] as TodoFilter[]).map((f) => (
            <button
              key={f}
              id={`tab-filter-${f}`}
              className={`home__filter-tab ${filter === f ? "home__filter-tab--active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f !== "all" && (
                <span className="home__filter-count">
                  {f === "active" ? activeCount : completedCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Todo List */}
        <section className="home__list" id="todo-list">
          {loading && arrayTodo.length === 0 ? (
            <div className="home__empty">
              <div className="home__skeleton" />
              <div className="home__skeleton home__skeleton--short" />
              <div className="home__skeleton" />
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="home__empty">
              <div className="home__empty-icon">
                {filter === "completed" ? "✓" : "○"}
              </div>
              <p className="home__empty-title">
                {filter === "completed"
                  ? "No completed tasks yet"
                  : filter === "active"
                    ? "All tasks are done!"
                    : "No tasks yet"}
              </p>
              <p className="home__empty-sub">
                {filter === "all"
                  ? "Add your first task above to get started."
                  : "Switch filter to see other tasks."}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo, i) => (
              <div
                key={todo.id}
                id={`todo-item-${todo.id}`}
                className={`todo-card ${todo.isCompleted ? "todo-card--done" : ""} ${deletingId === todo.id ? "todo-card--deleting" : ""}`}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                {/* Checkbox */}
                <button
                  id={`btn-toggle-${todo.id}`}
                  className={`todo-card__check ${todo.isCompleted ? "todo-card__check--done" : ""} ${togglingId === todo.id ? "todo-card__check--spinning" : ""}`}
                  onClick={() => handleToggle(todo)}
                  aria-label={
                    todo.isCompleted ? "Mark incomplete" : "Mark complete"
                  }
                >
                  {todo.isCompleted && (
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
                </button>

                {/* Content */}
                <div className="todo-card__body">
                  <p className="todo-card__title">{todo.title}</p>
                  {todo.description && (
                    <p className="todo-card__desc">{todo.description}</p>
                  )}
                  <p className="todo-card__meta">
                    {formatDate(Number(todo.createdAt))}
                  </p>
                </div>

                {/* Actions */}
                <div className="todo-card__actions">
                  <Link
                    id={`btn-edit-${todo.id}`}
                    to={`/todo/${todo.id}`}
                    className="btn-icon"
                    title="Edit"
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M9.5 1.5l3 3-8 8H1.5v-3l8-8z"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Link>
                  <button
                    id={`btn-delete-${todo.id}`}
                    className={`btn-icon btn-icon--danger ${deletingId === todo.id ? "btn-icon--loading" : ""}`}
                    onClick={() => handleDelete(todo.id)}
                    title="Delete"
                  >
                    {deletingId === todo.id ? (
                      <span className="spinner spinner--sm" />
                    ) : (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                      >
                        <path
                          d="M2 4h10M5 4V2.5h4V4M5.5 6.5v4M8.5 6.5v4M3 4l.7 7.5h6.6L11 4"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {/* Footer summary */}
        {arrayTodo.length > 0 && (
          <p className="home__summary">
            {activeCount} task{activeCount !== 1 ? "s" : ""} remaining
            {completedCount > 0 && ` · ${completedCount} completed`}
          </p>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="home__footer">
        <p>Todos — keep it simple.</p>
      </footer>
    </div>
  );
}
