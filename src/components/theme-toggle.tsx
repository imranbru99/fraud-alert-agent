"use client";

import { useEffect, useState } from "react";

const KEY = "holdcard-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={theme === "dark"}
      className="border border-black bg-white px-3 py-1.5 text-sm font-medium text-black dark:border-[#ff3b30] dark:bg-black dark:text-white"
    >
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
