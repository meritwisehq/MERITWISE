"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export type ThemePreference = "light" | "dark";

interface ThemeContextValue {
  preference: ThemePreference;
  resolved: "light" | "dark";
  setPreference: (pref: ThemePreference) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  preference: "light",
  resolved: "light",
  setPreference: () => {},
  cycleTheme: () => {},
});

function normalizeTheme(value: string | null): ThemePreference {
  return value === "dark" ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("light");

  const applyTheme = useCallback((pref: ThemePreference) => {
    document.documentElement.setAttribute("data-theme", pref);
  }, []);

  useEffect(() => {
    const stored = normalizeTheme(localStorage.getItem("mw-theme"));
    setPreferenceState(stored);
    applyTheme(stored);
  }, [applyTheme]);

  const setPreference = useCallback(
    (pref: ThemePreference) => {
      const next = normalizeTheme(pref);
      setPreferenceState(next);
      localStorage.setItem("mw-theme", next);
      applyTheme(next);
    },
    [applyTheme]
  );

  const cycleTheme = useCallback(() => {
    setPreference(preference === "dark" ? "light" : "dark");
  }, [preference, setPreference]);

  return (
    <ThemeContext.Provider
      value={{ preference, resolved: preference, setPreference, cycleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
