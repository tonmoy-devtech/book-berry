import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaBagShopping, FaCartShopping, FaTrashCan, FaXmark } from "react-icons/fa6";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ensureAuthToken } from "../../api/auth";
import { applyStock, refreshBooks, useBooks } from "../../api/booksStore";
import { apiFetch } from "../../api/client";
import { AuthContext } from "../Context/AuthProvider";
import { MAX_PER_BOOK, maxQuantityFor, useCart } from "../Context/cart";
import { alert, escapeHtml } from "../utilities/alert";
import BookCover from "./BookCover";
import QuantityStepper from "./QuantityStepper";

const money = (n) => `${Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}$`;

const CartLine = ({ item, liveBook, onClose }) => {
  const { setQuantity, removeItem } = useCart();
  // Stock from the latest book list; falls back to the per-order cap until the list is here.
  const max = liveBook ? maxQuantityFor(liveBook) : MAX_PER_BOOK;
  const problem =
    liveBook === null
      ? "No longer available"
      : max === 0
        ? "Out of stock"
        : item.quantity > max
          ? `Only ${max} available`
          : "";

  return (
    <li className="flex gap-3 py-4">
      <Link to={`/books/${item._id}`} onClick={onClose} className="w-16 shrink-0">
        <BookCover src={item.image_url} title={item.title} author={item.author} className="w-16 rounded" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/books/${item._id}`} onClick={onClose} className="min-w-0">
            <p className="truncate font-semibold hover:text-[#00897B]" title={item.title}>{item.title}</p>
            {item.author && <p className="truncate text-xs opacity-60">{item.author}</p>}
          </Link>
          <button
            type="button"
            onClick={() => removeItem(item._id)}
            className="btn btn-ghost btn-xs btn-square text-error"
            aria-label={`Remove ${item.title} from cart`}
            title="Remove"
          >
            <FaTrashCan />
          </button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper
            value={item.quantity}
            onChange={(q) => setQuantity(item._id, q)}
            min={1}
            max={Math.max(1, max, item.quantity > max ? item.quantity : 0)}
          />
          <span className="font-semibold">{money(item.price * item.quantity)}</span>
        </div>
        {problem && <p className="mt-1 text-xs font-semibold text-error">{problem}</p>}
      </div>
    </li>
  );
};

const CartDrawer = () => {
  const { items, count, subtotal, isOpen, closeCart, clearCart } = useCart();
  const { books } = useBooks();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [checkingOut, setCheckingOut] = useState(false);

  // Close on navigation and on Escape; stop the page behind from scrolling while open.
  useEffect(() => closeCart(), [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    refreshBooks().catch(() => {}); // up-to-date stock for the lines below
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [isOpen, closeCart]);

  // undefined = not known yet, null = the book was removed from the shop.
  const liveBookFor = (id) => (books ? books.find((b) => b._id === id) || null : undefined);
  const hasProblem = items.some((item) => {
    const live = liveBookFor(item._id);
    return live === null || (live && item.quantity > maxQuantityFor(live));
  });

  const handleCheckout = async () => {
    if (!user) {
      closeCart();
      toast("Please log in to check out.");
      navigate("/login", { state: { from: location } });
      return;
    }
    const lines = items.map((i) => `${i.quantity} × ${escapeHtml(i.title)}`).join("<br/>");
    const confirm = await alert({
      title: "Place this order?",
      html: `${lines}<br/><br/>Total: <b>${money(subtotal)}</b>`,
      showCancelButton: true,
      confirmButtonText: "Place order",
    });
    if (!confirm.isConfirmed) return;

    setCheckingOut(true);
    try {
      await ensureAuthToken(user);
      const { order, stock } = await apiFetch("/orders/checkout", {
        method: "POST",
        body: { items: items.map((i) => ({ bookId: i._id, quantity: i.quantity })) },
      });
      applyStock(stock);
      clearCart();
      closeCart();
      refreshBooks({ force: true }).catch(() => {});
      alert({
        icon: "success",
        title: "Order confirmed!",
        html: `${order.quantity} book${order.quantity === 1 ? "" : "s"} · Total <b>${money(order.total)}</b><br/><small>Order #${String(order._id).slice(-8).toUpperCase()}</small>`,
      });
    } catch (error) {
      if (error.status === 401) {
        closeCart();
        toast.error("Your session expired. Please log in again.");
        navigate("/login", { state: { from: location } });
      } else {
        toast.error(error.message);
        refreshBooks({ force: true }).catch(() => {});
      }
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="Close cart"
        tabIndex={isOpen ? 0 : -1}
        onClick={closeCart}
        className={`fixed inset-0 z-[60] cursor-default bg-black/40 backdrop-blur-[1px] transition-opacity duration-300 motion-reduce:transition-none ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
        inert={isOpen ? undefined : ""}
        className={`fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col bg-base-100 text-base-content shadow-2xl transition-transform duration-300 motion-reduce:transition-none ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-base-300 px-5 py-4">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <FaCartShopping className="text-[#00897B]" /> Your cart
            {count > 0 && <span className="badge badge-sm border-none bg-[#00897B] text-white">{count}</span>}
          </h2>
          <button type="button" onClick={closeCart} className="btn btn-ghost btn-sm btn-circle text-lg" aria-label="Close cart">
            <FaXmark />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <FaCartShopping className="text-5xl opacity-20" />
            <p className="font-semibold">Your cart is empty</p>
            <p className="text-sm opacity-70">Find something good to read and add it here.</p>
            <Link to="/books" onClick={closeCart} className="btn btn-sm mt-2 border-none bg-[#00897B] text-white hover:bg-[#00695C]">
              Browse books
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-base-300 overflow-y-auto px-5">
              {items.map((item) => (
                <CartLine key={item._id} item={item} liveBook={liveBookFor(item._id)} onClose={closeCart} />
              ))}
            </ul>
            <footer className="border-t border-base-300 bg-base-200/50 px-5 py-4">
              <div className="flex items-center justify-between text-lg">
                <span className="opacity-80">Subtotal</span>
                <span className="font-bold">{money(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs opacity-60">No payment is taken — orders are confirmed right away.</p>
              {hasProblem && (
                <p className="mt-2 text-sm font-semibold text-error">Fix the highlighted items before checking out.</p>
              )}
              <button
                type="button"
                onClick={handleCheckout}
                disabled={checkingOut || hasProblem}
                className="btn mt-3 w-full border-none bg-[#00897B] text-white hover:bg-[#00695C]"
              >
                {checkingOut ? <span className="loading loading-spinner loading-sm" /> : <FaBagShopping />}
                {checkingOut ? "Placing order…" : "Checkout"}
              </button>
              <button type="button" onClick={clearCart} disabled={checkingOut} className="btn btn-ghost btn-sm mt-2 w-full">
                Clear cart
              </button>
            </footer>
          </>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
