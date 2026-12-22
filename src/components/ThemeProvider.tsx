"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
});

const THEME_STORAGE_KEY = "theme";

export function ThemeProvider({
  children,
  theme: serverTheme,
}: {
  children: ReactNode;
  theme?: Theme;
}) {
  // Initialize from server-rendered theme prop (cookie value). This matches
  // the SSR'd data-theme attribute on <html>, preventing hydration mismatch.
  const [theme, setTheme] = useState<Theme>(() => serverTheme ?? "light");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setThemeValue = (next: Theme) => {
    setTheme(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      document.cookie = `theme=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.dataset.theme = next;
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme: setThemeValue }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
