import { useEffect } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { refreshBooks, useBooks } from "../../../api/booksStore";
import Product from "./Product";

const AllProducts = () => {
  const { books, error, loading } = useBooks();

  // Admins always see the database as it is now (skips any cached copy of the list).
  useEffect(() => {
    refreshBooks({ force: true }).catch((err) => toast.error(err.message, { id: "books-error" }));
  }, []);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 md:mb-8">
        <div>
          <h2 className="text-xl font-semibold text-[#00897B] lg:text-3xl">All Books</h2>
          {books && (
            <p className="text-sm opacity-70">
              {books.length} book{books.length === 1 ? "" : "s"} · {books.reduce((n, b) => n + (b.stock?.quantity || 0), 0)} copies in stock
              {loading && <span className="loading loading-spinner loading-xs ml-2 align-middle" />}
            </p>
          )}
        </div>
        <Link to="/dashboard/add-products" className="btn btn-sm border-none bg-[#00897B] text-white hover:bg-[#00695C]">
          + Add book
        </Link>
      </div>

      {!books && error ? (
        <p className="py-16 text-center text-error">{error.message}</p>
      ) : !books ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl bg-base-200 motion-reduce:animate-none" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <p className="py-16 text-center opacity-70">No books yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {books.map((book) => (
            <Product key={book._id} product={book} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AllProducts;
