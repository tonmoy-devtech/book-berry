import { Suspense, useContext, useState } from "react";
import toast from "react-hot-toast";
import { FaBagShopping, FaCartPlus } from "react-icons/fa6";
import { Await, Link, useAsyncError, useLoaderData, useLocation, useNavigate } from "react-router-dom";
import { ensureAuthToken } from "../../../api/auth";
import { applyStock } from "../../../api/booksStore";
import { apiFetch } from "../../../api/client";
import { AuthContext } from "../../Context/AuthProvider";
import { useCart } from "../../Context/cart";
import BookCover from "../../Shared/BookCover";
import QuantityStepper from "../../Shared/QuantityStepper";
import StockBadge from "../../Shared/StockBadge";
import { alert, escapeHtml } from "../../utilities/alert";

const money = (n) => `${Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}$`;

const BookDetails = ({ book, loadingMore = false }) => {
  const { _id, title, subject, author, description, image_url, pages, price, language } = book;
  const { user } = useContext(AuthContext);
  const { addItem, openCart, quantityOf } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [stock, setStock] = useState(book.stock);
  const [quantity, setQuantity] = useState(1);
  const [buying, setBuying] = useState(false);

  const soldOut = !stock || stock.quantity <= 0;
  const maxQty = Math.max(1, stock?.maxPerOrder || 1);
  const total = (Number(price) || 0) * quantity;

  const updateStock = (fresh) => {
    setStock(fresh);
    applyStock({ [_id]: fresh });
  };

  const refreshStock = () =>
    apiFetch(`/books/${_id}`, { token: null })
      .then((fresh) => {
        updateStock(fresh.stock);
        setQuantity((q) => Math.min(q, Math.max(1, fresh.stock.maxPerOrder)));
      })
      .catch(() => {});

  const handleBuyNow = async () => {
    if (!user) {
      toast("Please log in to buy this book.");
      navigate("/login", { state: { from: location } });
      return;
    }
    const confirm = await alert({
      title: "Confirm your order",
      html: `<b>${quantity} × ${escapeHtml(title)}</b><br/>Total: <b>${money(total)}</b>`,
      showCancelButton: true,
      confirmButtonText: "Place order",
    });
    if (!confirm.isConfirmed) return;

    setBuying(true);
    try {
      await ensureAuthToken(user);
      const { order, stock: newStock } = await apiFetch(`/books/${_id}/purchase`, {
        method: "POST",
        body: { quantity },
      });
      updateStock(newStock);
      setQuantity(1);
      alert({
        icon: "success",
        title: "Order confirmed!",
        html: `${order.quantity} × ${escapeHtml(order.title)}<br/>Total: <b>${money(order.total)}</b><br/><small>Order #${String(order._id).slice(-8).toUpperCase()}</small>`,
      });
    } catch (error) {
      if (error.status === 401) {
        toast.error("Your session expired. Please log in again.");
        navigate("/login", { state: { from: location } });
      } else {
        toast.error(error.message);
        if (error.status === 409) refreshStock();
      }
    } finally {
      setBuying(false);
    }
  };


  const inCart = quantityOf(_id);
  const handleAddToCart = () => {
    const added = addItem({ ...book, stock }, quantity);
    if (added) {
      toast.success(`Added ${added} × ${title} to cart`, { id: `cart-${_id}` });
      setQuantity(1);
      openCart();
    } else {
      toast.error("You already have all available copies in your cart.", { id: `cart-${_id}` });
    }
  };

  return (
    <div className="mx-auto max-w-5xl py-6 md:py-12">
      {/* breadcrumb */}
      <div className="text-sm breadcrumbs mb-4 md:mb-8 opacity-80">
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/books">Books</Link></li>
          <li className="truncate max-w-[180px] md:max-w-none">{title}</li>
        </ul>
      </div>

      <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-14">
        {/* cover with soft glow */}
        <div className="relative mx-auto w-52 sm:w-60 lg:w-72">
          <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-[#00897B]/30 via-[#880769]/15 to-transparent blur-2xl" />
          <BookCover src={image_url} title={title} author={author} eager className="relative rounded-xl shadow-2xl ring-1 ring-black/5" />
          {soldOut && (
            <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow">
              Sold out
            </span>
          )}
        </div>

        {/* info + purchase */}
        <div className="w-full">
          {subject && (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00897B]">{subject}</p>
          )}
          <h1 className="mt-2 text-3xl font-bold leading-tight lg:text-4xl">{title}</h1>
          {author && (
            <p className="mt-1 opacity-75">
              by <span className="font-medium text-base-content">{author}</span>
            </p>
          )}
          <div className="rating rating-xs mt-3" aria-label="Rate this book">
            {[1, 2, 3, 4, 5].map((n) => (
              <input key={n} type="radio" name={`rating-${_id}`} className="mask mask-star-2 bg-orange-400" aria-label={`${n} star`} />
            ))}
          </div>

          {/* price + stock */}
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-3xl font-bold">{money(price)}</span>
            <StockBadge stock={stock} showCount />
          </div>

          {/* quantity + buy */}
          <div className="mt-6 rounded-2xl border border-base-300 bg-base-200/50 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-3">
              <QuantityStepper value={quantity} onChange={setQuantity} min={1} max={maxQty} disabled={soldOut || buying} />
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={soldOut || buying}
                className="btn min-w-[150px] flex-1 border-none bg-[#00897B] px-6 text-white shadow-md shadow-[#00897B]/25 hover:bg-[#00695C] sm:flex-none"
              >
                {buying ? <span className="loading loading-spinner loading-sm" /> : <FaBagShopping />}
                {soldOut ? "Out of stock" : buying ? "Placing order…" : "Buy now"}
              </button>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={soldOut || buying}
                className="btn min-w-[150px] flex-1 btn-outline border-[#00897B] text-[#00897B] hover:border-[#00897B] hover:bg-[#00897B] hover:text-white sm:flex-none"
              >
                <FaCartPlus /> Add to cart
              </button>
            </div>
            {inCart > 0 && (
              <p className="mt-3 text-sm">
                <span className="opacity-75">{inCart} in your cart · </span>
                <button type="button" onClick={openCart} className="link font-semibold text-[#00897B]">View cart</button>
              </p>
            )}
            {!soldOut && (
              <p className="mt-3 text-sm opacity-75">
                Subtotal <span className="font-semibold text-base-content">{money(total)}</span>
                {stock?.maxPerOrder < stock?.quantity && <span> · up to {stock.maxPerOrder} per order</span>}
              </p>
            )}
          </div>

          {/* specs */}
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
            {[
              ["Pages", pages],
              ["Language", language],
              ["Subject", subject],
              ["Author", author],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs uppercase tracking-wider opacity-60">{label}</dt>
                <dd className="truncate font-medium" title={String(value ?? "")}>{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {loadingMore ? (
        <section className="mt-12 border-t border-base-300 pt-8 md:mt-14" aria-busy="true">
          <h2 className="text-2xl font-semibold mb-3">About this book</h2>
          <div className="space-y-2 animate-pulse motion-reduce:animate-none">
            <div className="h-4 w-full rounded bg-base-300" />
            <div className="h-4 w-11/12 rounded bg-base-300" />
            <div className="h-4 w-2/3 rounded bg-base-300" />
          </div>
        </section>
      ) : (
        description && (
          <section className="mt-12 border-t border-base-300 pt-8 md:mt-14">
            <h2 className="text-2xl font-semibold mb-3">About this book</h2>
            <p className="leading-relaxed opacity-90">{description}</p>
          </section>
        )
      )}
    </div>
  );
};

const DetailsError = () => {
  const error = useAsyncError();
  return (
    <div className="py-24 text-center">
      <p className="text-red-600">{error?.status === 404 ? "This book could not be found." : error?.message || "Could not load this book."}</p>
      <Link to="/books" className="btn btn-sm mt-4">Back to all books</Link>
    </div>
  );
};

const BookDetailsPage = () => {
  const data = useLoaderData();
  if (!data?.preview) return <BookDetails key={data._id} book={data} />;
  return (
    <Suspense fallback={<BookDetails key={data.preview._id} book={data.preview} loadingMore />}>
      <Await resolve={data.book} errorElement={<DetailsError />}>
        {(book) => <BookDetails key={book._id} book={book} />}
      </Await>
    </Suspense>
  );
};

export default BookDetailsPage;
