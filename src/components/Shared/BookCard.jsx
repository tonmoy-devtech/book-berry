import toast from "react-hot-toast";
import { FaCartPlus } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { useCart } from "../Context/cart";
import BookCover from "./BookCover";

// One book in a list: cover, title, author, price, Details and Add to cart buttons.
const BookCard = ({ book }) => {
  const { _id, title, author, price, image_url, stock } = book;
  const { addItem, openCart } = useCart();
  const soldOut = stock?.status === "out_of_stock";

  const handleAdd = () => {
    if (addItem(book, 1)) {
      toast.success(
        (t) => (
          <span>
            Added <b>{title}</b> to cart ·{" "}
            <button type="button" className="link font-semibold text-[#00897B]" onClick={() => { toast.dismiss(t.id); openCart(); }}>
              View cart
            </button>
          </span>
        ),
        { id: `cart-${_id}` }
      );
    } else {
      toast.error(soldOut ? "This book is out of stock." : "You already have all available copies in your cart.", { id: `cart-${_id}` });
    }
  };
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
      <div className="mt-auto flex items-center gap-2 pt-3">
        <Link to={`/books/${_id}`} className="btn btn-sm hover:bg-warning bg-[#00897B] text-white border-none">
          Details
        </Link>
        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className="btn btn-sm btn-square btn-outline border-[#00897B] text-[#00897B] hover:border-[#00897B] hover:bg-[#00897B] hover:text-white"
          aria-label={`Add ${title} to cart`}
          title={soldOut ? "Out of stock" : "Add to cart"}
        >
          <FaCartPlus />
        </button>
      </div>
    </div>
  );
};

// Same footprint as <BookCard/>, shown while books load so the page doesn't jump when they arrive
// (which also lets Back restore the right scroll position).
const Bar = ({ h, w }) => (
  <span className={`flex ${h} w-full items-center justify-center`}>
    <span className={`h-3.5 ${w} rounded bg-base-300`} />
  </span>
);

export const BookCardSkeleton = () => (
  <div className="flex h-full animate-pulse flex-col items-center motion-reduce:animate-none" aria-hidden="true">
    <span className="block aspect-[2/3] w-full max-w-[180px] rounded-md bg-base-300" />
    <span className="mt-3 block w-full"><Bar h="h-6" w="w-3/4 max-w-[150px]" /></span>
    <Bar h="h-5" w="w-1/2 max-w-[100px]" />
    <span className="mt-1 block w-full"><Bar h="h-5" w="w-10" /></span>
    <span className="mt-auto flex gap-2 pt-3">
      <span className="block h-8 w-[68px] rounded-lg bg-base-300" />
      <span className="block h-8 w-8 rounded-lg bg-base-300" />
    </span>
  </div>
);

export default BookCard;
