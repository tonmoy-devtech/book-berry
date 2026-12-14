import { useContext } from "react";
import { FaArrowRightFromBracket, FaBars, FaBarsStaggered, FaRegUser, FaXmark } from "react-icons/fa6";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthProvider";
import ThemeToggle from "../Shared/ThemeToggle";

const iconButton = "btn btn-ghost btn-circle text-xl text-white hover:bg-white/15";

const AdminNavbar = ({ handleMenu, display, handleMinimize, minimize }) => {
  const { user, logOut } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () =>
    logOut()
      .then(() => navigate("/login"))
      .catch((error) => console.error(error));

  return (
    <nav className="flex h-16 shrink-0 items-center justify-between bg-[#00897B] px-3 text-white shadow md:px-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleMinimize}
          className={`${iconButton} hidden lg:inline-flex`}
          aria-label={minimize ? "Expand sidebar" : "Collapse sidebar"}
          title={minimize ? "Expand sidebar" : "Collapse sidebar"}
        >
          <FaBarsStaggered className={`transition-transform duration-300 ${minimize ? "rotate-180" : ""}`} />
        </button>
        <Link to="/" className="text-xl font-bold italic font-mono md:text-2xl">
          BookBerry
        </Link>
        <span className="badge border-none bg-white/20 text-white">Admin</span>
      </div>

      <div className="flex items-center gap-1 md:gap-2">
        <ThemeToggle className={iconButton} />
        <div className="hidden items-center gap-2 md:flex">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-white/40" />
          ) : (
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/20">
              <FaRegUser />
            </span>
          )}
          <span className="max-w-[160px] truncate text-sm font-medium" title={user?.email}>
            {user?.displayName || user?.email}
          </span>
        </div>
        <button type="button" onClick={handleLogout} className={iconButton} aria-label="Log out" title="Log out">
          <FaArrowRightFromBracket />
        </button>
        <button
          type="button"
          onClick={handleMenu}
          className={`${iconButton} lg:hidden`}
          aria-label={display ? "Close menu" : "Open menu"}
          aria-expanded={display}
        >
          {display ? <FaXmark /> : <FaBars />}
        </button>
      </div>
    </nav>
  );
};

export default AdminNavbar;
