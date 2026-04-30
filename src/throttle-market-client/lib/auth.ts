"use client";

import { clearTokens, isLoggedIn } from "./api";

export function requireAuth(redirectTo = "/login") {
  if (typeof window === "undefined") return;
  if (!isLoggedIn()) {
    window.location.replace(redirectTo);
  }
}

export function redirectIfAuthed(redirectTo = "/map") {
  if (typeof window === "undefined") return;
  if (isLoggedIn()) {
    window.location.replace(redirectTo);
  }
}

export function signOut() {
  clearTokens();
  window.location.href = "/login";
}
