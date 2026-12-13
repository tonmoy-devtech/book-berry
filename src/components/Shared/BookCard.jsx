/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import BookCover from "./BookCover";

// One book in a list: cover, title, author, price and a Details button.
const BookCard = ({ book }) => {
  const { _id, title, author, price, image_url, stock } = book;
  return (
    <div className="group flex h-full flex-col items-center text-center">
      <Link to={`/books/${_id}`} className="relative block w-full max-w-[180px]" aria-label={`Details of ${title}`}>
        <BookCover
          src={image_url}
          title={title}
          author={author}
          zoomOnHover
          className="w-full transition-shadow duration-300 group-hover:shadow-xl"
        />
        {stock?.status === "out_of_stock" && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
            Sold out
          </span>
        )}
        {stock?.status === "low_stock" && (
          <span className="absolute left-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
            Only {stock.quantity} left
          </span>
        )}
      </Link>
      <h3 className="mt-3 w-full max-w-[200px] truncate text-base font-semibold text-[#00897B]" title={title}>
        {title}
      </h3>
      {author && <p className="w-full max-w-[200px] truncate text-sm opacity-70">{author}</p>}
      {price !== undefined && price !== "" && <p className="mt-1 text-sm font-semibold">{price}$</p>}
      <Link to={`/books/${_id}`} className="mt-auto pt-3">
        <span className="btn btn-sm hover:bg-warning bg-[#00897B] text-white border-none">Details</span>
      </Link>
    </div>
  );
};

export default BookCard;
