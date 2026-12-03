"use client"

import { getIdToken } from "@/lib/auth"

/**
 * Authenticated fetch wrapper that attaches a fresh Firebase ID token as a
 * bearer header. Throws when there is no signed-in user.
 */
export async function apiFetch(
  input: RequestInfo,
  init: RequestInit = {},
): Promise<Response> {
  const token = await getIdToken(true)
  if (!token) throw new Error("Not signed in")
  const headers = new Headers(init.headers)
  headers.set("authorization", `Bearer ${token}`)
  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json")
  }
  return fetch(input, { ...init, headers })
}