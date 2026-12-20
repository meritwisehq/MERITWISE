"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export type ThemePreference = "light" | "dark" | "system";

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

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("light");
  const [resolved, setResolved] = useState<"light" | "dark">("light");

  const applyTheme = useCallback((pref: ThemePreference) => {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const nextResolved: "light" | "dark" =
      pref === "system" ? (prefersDark ? "dark" : "light") : pref;
    document.documentElement.setAttribute("data-theme", nextResolved);
    setResolved(nextResolved);
  }, []);

  useEffect(() => {
    const stored = (localStorage.getItem("mw-theme") as ThemePreference | null) ?? "light";
    setPreferenceState(stored);
    applyTheme(stored);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => {
      const current = (localStorage.getItem("mw-theme") as ThemePreference | null) ?? "light";
      if (current === "system") applyTheme("system");
    };
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, [applyTheme]);

  const setPreference = useCallback(
    (pref: ThemePreference) => {
      setPreferenceState(pref);
      localStorage.setItem("mw-theme", pref);
      applyTheme(pref);
    },
    [applyTheme]
  );

  const cycleTheme = useCallback(() => {
    const order: ThemePreference[] = ["light", "dark", "system"];
    const next = order[(order.indexOf(preference) + 1) % order.length] ?? "light";
    setPreference(next);
  }, [preference, setPreference]);

  return (
    <ThemeContext.Provider value={{ preference, resolved, setPreference, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
