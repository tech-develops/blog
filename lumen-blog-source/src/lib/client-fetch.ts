"use client";

/**
 * Thin wrapper around fetch that handles relative API calls.
 * In sandbox mode requests use plain relative paths (Caddy handles routing).
 */
export async function dbFetch(input: string, init?: RequestInit): Promise<Response> {
  return fetch(input, {
    ...init,
    headers: {
      ...(init?.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(init?.headers || {}),
    },
    credentials: "include",
  });
}
