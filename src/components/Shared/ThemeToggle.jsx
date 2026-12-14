import { useEffect, useState } from "react";
import { FaMoon, FaSun } from "react-icons/fa6";

const STORAGE_KEY = "theme";

// Saved choice first, then the operating-system preference.
// (index.html applies the same rule before React loads, so there is no flash.)
const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* storage blocked: fall through to the system preference */
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const DEFAULT_CLASS = "btn btn-ghost btn-circle text-xl text-[#00897B] hover:text-warning ml-2 md:ml-4";

const ThemeToggle = ({ className = DEFAULT_CLASS }) => {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={className}
      aria-label={label}
      title={label}
    >
      {isDark ? <FaSun /> : <FaMoon />}
    </button>
  );
};

export default ThemeToggle;
