import { useEffect, useSyncExternalStore } from "react";
import { apiFetch } from "./client";

// The book list, shared by every page (home slider, All Books, cart, dashboard).
// - Shown instantly from the last copy saved in this browser, then refreshed in the background.
// - Fetched once per page visit, not once per page: moving between pages reuses it.
const CACHE_KEY = "books-cache-v1";
const FRESH_FOR_MS = 30 * 1000;

const readCache = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY));
    return Array.isArray(saved?.books) ? saved.books : null;
  } catch {
    return null;
  }
};

const writeCache = (books) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ books, savedAt: Date.now() }));
  } catch {
    /* storage full or blocked: the in-memory copy still works */
  }
};

let state = { books: readCache(), error: null, loading: false };
let fetchedAt = 0;
let inflight = null;
const listeners = new Set();

const setState = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
};

/**
 * Loads the list unless a fresh copy is already here. `force` skips both the freshness check
 * and any shared cache on the way (used right after books or stock changed).
 */
export function refreshBooks({ force = false } = {}) {
  if (inflight && !force) return inflight;
  if (!force && state.books && Date.now() - fetchedAt < FRESH_FOR_MS) return Promise.resolve(state.books);

  setState({ loading: true });
  const request = apiFetch(force ? `/books?t=${Date.now()}` : "/books", { token: null })
    .then((books) => {
      const list = Array.isArray(books) ? books : [];
      fetchedAt = Date.now();
      writeCache(list);
      if (inflight === request) setState({ books: list, error: null, loading: false });
      return list;
    })
    .catch((error) => {
      if (inflight === request) setState({ error, loading: false });
      throw error;
    })
    .finally(() => {
      if (inflight === request) inflight = null;
    });
  inflight = request;
  return request;
}

// Change the cached list right away (e.g. a deleted book disappears before the refetch returns).
export function updateBooks(update) {
  if (!state.books) return;
  const books = update(state.books);
  writeCache(books);
  setState({ books });
}

// Fresh stock for some books (after an order), without waiting for a refetch.
export function applyStock(stockById) {
  updateBooks((books) => books.map((b) => (stockById[b._id] ? { ...b, stock: stockById[b._id] } : b)));
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => state;

// The list copy of one book (no description), if it is already here.
export const getCachedBook = (id) => state.books?.find((b) => b._id === id) || null;

// For route loaders: start the request as soon as navigation starts, without blocking it.
export const prefetchBooksLoader = () => {
  refreshBooks().catch(() => {});
  return null;
};

/** { books, error, loading } — `books` is null until the first copy (cached or fetched) arrives. */
export function useBooks() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot);
  useEffect(() => {
    refreshBooks().catch(() => {});
  }, []);
  return snapshot;
}
