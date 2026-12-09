"use client";

import { useEffect, useState } from "react";

type Todo = {
  id: string;
  text: string;
  done: boolean;
};

type Filter = "all" | "active" | "done";

const STORAGE_KEY = "todos";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [loaded, setLoaded] = useState(false);

  // Load saved todos once, in the browser.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setTodos(JSON.parse(saved));
    } catch {
      // ignore broken data
    }
    setLoaded(true);
  }, []);

  // Save whenever todos change (after the first load).
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, loaded]);

  function addTodo(e: React.FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setTodos([...todos, { id: crypto.randomUUID(), text: value, done: false }]);
    setText("");
  }

  function toggleTodo(id: string) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function deleteTodo(id: string) {
    setTodos(todos.filter((t) => t.id !== id));
  }

  function clearDone() {
    setTodos(todos.filter((t) => !t.done));
  }

  const visible = todos.filter((t) =>
    filter === "active" ? !t.done : filter === "done" ? t.done : true
  );
  const remaining = todos.filter((t) => !t.done).length;

  return (
    <main className="flex flex-1 justify-center bg-zinc-100 px-4 py-16 dark:bg-zinc-950">
      <div className="w-full max-w-md">
        <h1 className="mb-6 text-center text-4xl font-bold text-zinc-800 dark:text-zinc-100">
          My Todos
        </h1>

        <form onSubmit={addTodo} className="mb-4 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Add
          </button>
        </form>

        <div className="mb-3 flex gap-2">
          {(["all", "active", "done"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1 text-sm capitalize ${
                filter === f
                  ? "bg-blue-600 text-white"
                  : "bg-white text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <ul className="divide-y divide-zinc-200 overflow-hidden rounded-lg bg-white shadow dark:divide-zinc-800 dark:bg-zinc-900">
          {visible.length === 0 && (
            <li className="px-4 py-6 text-center text-zinc-400">
              {loaded ? "Nothing here yet." : "Loading…"}
            </li>
          )}
          {visible.map((todo) => (
            <li key={todo.id} className="group flex items-center gap-3 px-4 py-3">
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => toggleTodo(todo.id)}
                className="h-5 w-5 cursor-pointer accent-blue-600"
              />
              <span
                className={`flex-1 ${
                  todo.done
                    ? "text-zinc-400 line-through"
                    : "text-zinc-800 dark:text-zinc-100"
                }`}
              >
                {todo.text}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                aria-label={`Delete ${todo.text}`}
                className="text-zinc-400 opacity-0 transition group-hover:opacity-100 hover:text-red-500"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>

        {todos.length > 0 && (
          <div className="mt-3 flex items-center justify-between text-sm text-zinc-500">
            <span>
              {remaining} item{remaining === 1 ? "" : "s"} left
            </span>
            <button onClick={clearDone} className="hover:text-red-500">
              Clear completed
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
