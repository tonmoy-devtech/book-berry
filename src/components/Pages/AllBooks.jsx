import { Suspense, useMemo, useState } from "react";
import { Await, useAsyncError, useLoaderData } from "react-router-dom";
import BookCard, { BookCardSkeleton } from "../Shared/BookCard";

const BookGrid = ({ books }) => {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("All");

  const subjects = useMemo(
    () => ["All", ...new Set(books.map((b) => b.subject).filter(Boolean))],
    [books]
  );

  const visible = books.filter((b) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || [b.title, b.author].some((v) => String(v || "").toLowerCase().includes(q));
    return matchesQuery && (subject === "All" || b.subject === subject);
  });

  return (
    <>
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-8">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title or author"
          className="input input-bordered w-full md:max-w-sm"
          aria-label="Search books"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by subject">
          {subjects.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSubject(s)}
              className={`btn btn-sm ${subject === s ? "bg-[#00897B] text-white border-[#00897B] hover:bg-[#00897B]" : "btn-ghost border border-base-300"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm opacity-70 mb-4">
        Showing {visible.length} of {books.length} book{books.length === 1 ? "" : "s"}
      </p>

      {visible.length === 0 ? (
        <p className="text-center py-16 opacity-70">No books match your search.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
          {visible.map((book) => (
            <BookCard key={book._id} book={book} />
          ))}
        </div>
      )}
    </>
  );
};

// How many cards the skeleton draws: the last count we showed, so coming Back to this page
// reserves the same height and the scroll position can be restored.
let lastBookCount = 10;

// Same layout as <BookGrid/> so nothing jumps when the books arrive.
const GridSkeleton = () => (
  <div role="status">
    <span className="sr-only">Loading books…</span>
    <div className="mb-8 h-12 w-full animate-pulse rounded-lg bg-base-300 motion-reduce:animate-none md:max-w-sm" />
    <div className="mb-4 h-5" />
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
      {Array.from({ length: lastBookCount }, (_, i) => (
        <BookCardSkeleton key={i} />
      ))}
    </div>
  </div>
);

const LoadError = () => {
  const error = useAsyncError();
  return <p className="text-center text-red-600 py-16">{error?.message || "Could not load books."}</p>;
};

const AllBooks = () => {
  const { books } = useLoaderData();
  return (
    <div className="py-8 md:py-12">
      <h1 className="text-2xl lg:text-4xl font-semibold text-[#00897B] text-center">All Books</h1>
      <p className="text-center opacity-70 mt-2 mb-8 md:mb-12">Browse the whole Book Berry collection</p>
      <Suspense fallback={<GridSkeleton />}>
        <Await resolve={books} errorElement={<LoadError />}>
          {(data) => {
            const list = Array.isArray(data) ? data : [];
            if (list.length) lastBookCount = list.length;
            return <BookGrid books={list} />;
          }}
        </Await>
      </Suspense>
    </div>
  );
};

export default AllBooks;
