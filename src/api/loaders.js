import { defer } from "react-router-dom";
import { getCachedBook } from "./booksStore";
import { apiFetch, apiLoader } from "./client";

/**
 * Route loader. When the book is already in the cached list (the usual case: the visitor came
 * from a book card) the page opens instantly with that copy and the full record (description,
 * current stock) is filled in when it arrives. Otherwise it waits for the API as before.
 */
export const bookDetailsLoader = (args) => {
  const { params, request } = args;
  const preview = getCachedBook(params.id);
  if (!preview) return apiLoader(`/books/${encodeURIComponent(params.id)}`)(args);
  return defer({
    preview,
    book: apiFetch(`/books/${encodeURIComponent(params.id)}`, { signal: request.signal, token: null }),
  });
};
