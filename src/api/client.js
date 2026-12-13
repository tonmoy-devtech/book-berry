import { defer } from "react-router-dom";

// Single place that knows where the backend lives and how to call it.
// Set VITE_API_BASE_URL in .env (local) or in the Vercel project settings (production).
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");

export const ACCESS_TOKEN_KEY = "access-token";

export const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN_KEY);

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * fetch() wrapper: prefixes the API base URL, sends JSON, attaches the access token
 * (unless `token` is given or set to null), and throws ApiError on non-2xx responses.
 */
export async function apiFetch(path, { method = "GET", body, token, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const bearer = token === undefined ? getAccessToken() : token;
  if (bearer) headers.Authorization = `Bearer ${bearer}`;

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Cannot reach the server. Please try again later.", 0);
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const message = (isJson && data?.message) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data;
}

// For react-router loaders that should NOT block rendering: the page shows right away
// and the data arrives through <Await resolve={data[key]}>.
export const deferredApiLoader = (key, path) => ({ request }) =>
  defer({ [key]: apiFetch(path, { signal: request.signal, token: null }) });

// For react-router loaders: errors become route errors that <ErrorPage/> renders.
export const apiLoader = (path) => async ({ request }) => {
  try {
    return await apiFetch(path, { signal: request.signal, token: null });
  } catch (error) {
    if (error instanceof ApiError) {
      throw new Response(error.message, { status: error.status || 503, statusText: error.message });
    }
    throw error;
  }
};
