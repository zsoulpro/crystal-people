"use client";
import { useMemo, useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function useUser() {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("user") || "",
    () => "loading"
  );
  return useMemo(() => {
    if (raw === "loading") return undefined; // still checking
    return raw ? JSON.parse(raw) : null;     // null = not logged in
  }, [raw]);
}