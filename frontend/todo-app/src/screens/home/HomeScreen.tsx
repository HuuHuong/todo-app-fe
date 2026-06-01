import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import type { TodoFilter } from "@types";
import { useFunctions } from "./useFunctions";
import { formatDate } from "@common/date";

export function HomeScreen() {
  const {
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
    setFilter,
    setInputValue,
    setDescriptionValue,
  } = useFunctions();

  // Animation configurations
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 120, damping: 15 }
    },
    exit: { opacity: 0, scale: 0.96, y: -10, transition: { duration: 0.15 } }
  };

  const formVariants = {
    hidden: { opacity: 0, y: -15 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 90, damping: 14 }
    }
  };

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto flex flex-col justify-between">
      <div className="flex-1">
        {/* Top Header */}
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-500 shadow-md shadow-violet-500/50" />
            <h1 className="text-xl font-bold tracking-tight text-white font-sans">
              TaskFlow
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 text-xs font-semibold rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">
              {activeCount} active
            </div>
            <div className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {completedCount} completed
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="mb-12 text-left">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 mb-3 tracking-tight">
            Your tasks, beautifully structured.
          </h2>
          <p className="text-gray-400 text-base font-light">
            An elegant space to capture ideas, organize items, and track progress.
          </p>
        </div>

        {/* Input Form Card with Title and Description */}
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={formVariants as any}
          className="glass rounded-2xl p-6 mb-10 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500" />
          
          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="title-input" className="sr-only">Task Title</label>
              <input
                ref={inputRef}
                id="title-input"
                className="w-full bg-transparent text-white placeholder-gray-500 text-lg font-medium focus:outline-none border-b border-gray-800/80 focus:border-violet-500/70 pb-2.5 transition-all"
                type="text"
                placeholder="What needs to be done?"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={addingTodo}
              />
            </div>
            
            <div>
              <label htmlFor="description-input" className="sr-only">Task Description</label>
              <textarea
                id="description-input"
                className="w-full bg-transparent text-gray-300 placeholder-gray-600 text-sm focus:outline-none resize-none h-20 pt-1 leading-relaxed"
                placeholder="Add description or context... (optional)"
                value={descriptionValue}
                onChange={(e) => setDescriptionValue(e.target.value)}
                disabled={addingTodo}
              />
            </div>

            <div className="flex justify-end pt-3 border-t border-gray-900/60">
              <button
                onClick={handleAdd}
                disabled={addingTodo || !inputValue.trim()}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all duration-300 ${
                  addingTodo || !inputValue.trim()
                    ? "bg-gray-900/60 text-gray-600 border border-gray-800/40 cursor-not-allowed"
                    : "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-500/20 active:scale-95 cursor-pointer border border-transparent"
                }`}
              >
                {addingTodo ? (
                  <>
                    <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="stroke-current">
                      <path d="M8 1v14M1 8h14" strokeWidth="2.5" strokeLinecap="round"/>
                    </svg>
                    Add Task
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 mb-8 pb-1 overflow-x-auto">
          {(["all", "active", "completed"] as TodoFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 border cursor-pointer ${
                filter === f
                  ? "bg-white text-gray-950 border-white shadow-lg"
                  : "bg-transparent text-gray-400 border-gray-800/60 hover:text-white hover:border-gray-700"
              }`}
            >
              {f}
              {f === "active" && activeCount > 0 && (
                <span className={`ml-2 px-1.5 py-0.5 rounded-md text-[9px] font-bold ${filter === f ? "bg-gray-950 text-white" : "bg-gray-800 text-gray-400"}`}>
                  {activeCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Todo List */}
        <section>
          {loading && arrayTodo.length === 0 ? (
            // Skeleton Loading State
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass rounded-xl p-5 animate-pulse flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="h-5 w-5 rounded-md bg-gray-950/60" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-gray-950/60 rounded w-1/3" />
                      <div className="h-3 bg-gray-950/60 rounded w-1/2" />
                    </div>
                  </div>
                  <div className="h-8 w-8 bg-gray-950/60 rounded-lg" />
                </div>
              ))}
            </div>
          ) : filteredTodos.length === 0 ? (
            // Empty State
            <motion.div 
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass rounded-2xl p-12 text-center flex flex-col items-center justify-center border-dashed border-gray-800"
            >
              <div className="h-14 w-14 rounded-2xl bg-gray-950/40 flex items-center justify-center text-lg text-gray-500 mb-4 border border-gray-800/60">
                {filter === "completed" ? "✓" : "○"}
              </div>
              <h3 className="text-base font-semibold text-white mb-1.5">
                {filter === "completed"
                  ? "No completed tasks yet"
                  : filter === "active"
                    ? "All caught up!"
                    : "No tasks inside this folder"}
              </h3>
              <p className="text-gray-500 text-xs max-w-xs font-light leading-relaxed">
                {filter === "all"
                  ? "Begin by creating a title and description above to kickstart your workflow."
                  : "Toggle your filters to see tasks with other progress statuses."}
              </p>
            </motion.div>
          ) : (
            // Animated list using Framer Motion
            <motion.div
              variants={containerVariants as any}
              initial="hidden"
              animate="show"
              className="space-y-3"
            >
              <AnimatePresence mode="popLayout">
                {filteredTodos.map((todo) => (
                  <motion.div
                    key={todo.id}
                    layout
                    variants={itemVariants as any}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    className={`glass glass-hover rounded-xl p-5 flex items-start gap-4 transition-all duration-300 ${
                      todo.isCompleted ? "opacity-50 border-emerald-500/5 bg-gray-950/20" : ""
                    }`}
                  >
                    {/* Styled Checkbox Button */}
                    <button
                      onClick={() => handleToggle(todo)}
                      className={`flex-shrink-0 mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center transition-all duration-300 cursor-pointer ${
                        todo.isCompleted
                          ? "bg-emerald-500 border-emerald-400 text-gray-950 scale-105"
                          : togglingId === todo.id
                            ? "border-violet-500"
                            : "border-gray-700/80 hover:border-violet-500 bg-gray-950/50"
                      }`}
                      disabled={togglingId === todo.id}
                      aria-label="Toggle Complete"
                    >
                      {todo.isCompleted ? (
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none" className="stroke-current">
                          <path d="M1 4l3 3 5-6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      ) : togglingId === todo.id ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-ping" />
                      ) : null}
                    </button>

                    {/* Content Area */}
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold text-sm sm:text-base tracking-tight text-white transition-all duration-200 ${
                        todo.isCompleted ? "line-through text-gray-500 font-normal" : ""
                      }`}>
                        {todo.title}
                      </p>
                      {todo.description && (
                        <p className={`text-xs sm:text-sm text-gray-400 mt-1 font-light leading-relaxed break-words ${
                          todo.isCompleted ? "line-through text-gray-600" : ""
                        }`}>
                          {todo.description}
                        </p>
                      )}
                      <p className="text-[10px] text-gray-500 font-bold tracking-wider uppercase mt-3">
                        {formatDate(Number(todo.createdAt))}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/todo/${todo.id}`}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-gray-900/50 transition-all active:scale-90"
                        title="Edit Details"
                      >
                        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" className="stroke-current">
                          <path d="M9.5 1.5l3 3-8 8H1.5v-3l8-8z" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </Link>
                      
                      <button
                        onClick={() => handleDelete(todo.id)}
                        disabled={deletingId === todo.id}
                        className={`p-1.5 rounded-lg text-gray-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all active:scale-90 cursor-pointer ${
                          deletingId === todo.id ? "animate-pulse" : ""
                        }`}
                        title="Remove Task"
                      >
                        {deletingId === todo.id ? (
                          <span className="h-3 w-3 border-2 border-rose-500/30 border-t-rose-500 rounded-full animate-spin block" />
                        ) : (
                          <svg width="13" height="13" viewBox="0 0 14 14" fill="none" className="stroke-current">
                            <path d="M2 4h10M5 4V2.5h4V4M5.5 6.5v4M8.5 6.5v4M3 4l.7 7.5h6.6L11 4" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      </div>

      {/* footer */}
      <footer className="mt-24 pt-6 border-t border-gray-900/60 text-center">
        <p className="text-[11px] text-gray-600 font-light tracking-wide">
          TaskFlow — keep it simple, beautiful, and fluid.
        </p>
      </footer>
    </div>
  );
}
