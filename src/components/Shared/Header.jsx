import { useContext, useEffect, useState } from "react";
import {
  FaArrowRightFromBracket,
  FaBars,
  FaBookOpen,
  FaCartShopping,
  FaCircleInfo,
  FaCommentDots,
  FaGauge,
  FaHandHoldingHeart,
  FaHouse,
  FaRegUser,
  FaXmark,
} from "react-icons/fa6";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthProvider";
import { useCart } from "../Context/cart";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { to: "/home", label: "Home", icon: FaHouse, match: ["/", "/home"] },
  { to: "/books", label: "Books", icon: FaBookOpen },
  { to: "/about", label: "About", icon: FaCircleInfo },
  { to: "/services", label: "Services", icon: FaHandHoldingHeart },
  { to: "/feedback", label: "Feedback", icon: FaCommentDots },
];

const isActive = (pathname, { to, match }) =>
  (match || [to]).some((p) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(`${p}/`)));

const Avatar = ({ user, size = "w-9 h-9" }) =>
  user?.photoURL ? (
    <img src={user.photoURL} alt="Your profile" className={`${size} rounded-full object-cover ring-2 ring-[#00897B]/40`} />
  ) : (
    <span className={`${size} grid place-items-center rounded-full bg-base-200 text-base-content/70`}>
      <FaRegUser />
    </span>
  );

// Navbar cart button: opens the cart sidebar; the badge shows how many books are in it.
const CartButton = () => {
  const { count, openCart } = useCart();
  const label = count ? `Open cart, ${count} item${count === 1 ? "" : "s"}` : "Open cart";
  return (
    <button
      type="button"
      onClick={openCart}
      className="btn btn-ghost btn-circle relative text-xl text-[#00897B] hover:text-warning ml-1 md:ml-3"
      aria-label={label}
      title="Cart"
    >
      <FaCartShopping />
      {count > 0 && (
        <span
          key={count}
          className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-warning px-1 text-[11px] font-bold leading-none text-black shadow animate-[cart-pop_250ms_ease-out] motion-reduce:animate-none"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
};

const Header = () => {
  const { user, logOut, isAdmin } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Close the mobile menu after navigating, and on Escape.
  useEffect(() => setIsOpen(false), [pathname]);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const handleLogout = () => {
    setIsOpen(false);
    logOut()
      .then(() => navigate("/login"))
      .catch((error) => console.error(error));
  };

  const desktopLink = (active) =>
    `text-base lg:text-lg font-semibold transition-colors hover:text-warning ${
      active ? "text-[#00897B] underline decoration-2 underline-offset-8" : "text-[#00897B]/85"
    }`;

  return (
    <header className="relative z-40">
      <div className="navbar bg-base-100 py-4 md:py-6">
        <div className="flex-1">
          <Link to="/" className="text-3xl md:text-4xl font-bold italic font-mono text-[#00897B] hover:text-warning">
            BookBerry
          </Link>
        </div>

        {/* Desktop menu */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className={desktopLink(isActive(pathname, link))}>
              {link.label}
            </Link>
          ))}
          {user?.uid ? (
            <>
              {isAdmin && (
                <Link to="/dashboard" className={desktopLink(pathname.startsWith("/dashboard"))}>
                  Dashboard
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="rounded-xl bg-[#00897B] px-4 py-1.5 font-semibold text-white hover:bg-warning"
              >
                Log Out
              </button>
              <Avatar user={user} size="w-10 h-10" />
            </>
          ) : (
            <>
              <Link to="/login" className={desktopLink(pathname === "/login")}>
                Login
              </Link>
              <Link to="/signUp" className={desktopLink(pathname === "/signUp")}>
                SignUp
              </Link>
            </>
          )}
        </nav>

        <CartButton />
        <ThemeToggle />

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          className="btn btn-ghost btn-circle text-xl md:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          {isOpen ? <FaXmark /> : <FaBars />}
        </button>
      </div>

      {/* Mobile menu: backdrop + card */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 cursor-default bg-black/30 backdrop-blur-[1px] md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        className={`absolute inset-x-0 top-full z-50 origin-top rounded-2xl border border-base-300 bg-base-100 p-2 shadow-2xl transition duration-200 motion-reduce:transition-none md:hidden ${
          isOpen ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-2 scale-95 opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-1">
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link);
            const Icon = link.icon;
            return (
              <li key={link.to}>
                <Link
                  to={link.to}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition-colors ${
                    active ? "bg-[#00897B]/10 text-[#00897B]" : "hover:bg-base-200"
                  }`}
                >
                  <Icon className={`text-lg ${active ? "text-[#00897B]" : "opacity-60"}`} />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-2 border-t border-base-300 p-2 pt-3">
          {user?.uid ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3 px-2 pb-1">
                <Avatar user={user} />
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {user.displayName || "Reader"}
                    {isAdmin && <span className="badge badge-sm ml-2 border-none bg-[#00897B] text-white">Admin</span>}
                  </p>
                  <p className="truncate text-xs opacity-60">{user.email}</p>
                </div>
              </div>
              <div className={`grid gap-2 ${isAdmin ? "grid-cols-2" : "grid-cols-1"}`}>
                {isAdmin && (
                  <Link to="/dashboard" className="btn btn-sm h-10 btn-outline border-base-300">
                    <FaGauge /> Dashboard
                  </Link>
                )}
                <button onClick={handleLogout} className="btn btn-sm h-10 border-none bg-[#00897B] text-white hover:bg-[#00695C]">
                  <FaArrowRightFromBracket /> Log out
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link to="/login" className="btn btn-sm h-10 btn-outline border-base-300">
                Log in
              </Link>
              <Link to="/signUp" className="btn btn-sm h-10 border-none bg-[#00897B] text-white hover:bg-[#00695C]">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
