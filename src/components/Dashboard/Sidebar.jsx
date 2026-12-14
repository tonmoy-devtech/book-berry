import { FaBookMedical, FaBookOpen, FaHouse, FaUserGear, FaUsers } from "react-icons/fa6";
import { NavLink } from "react-router-dom";

const LINKS = [
  { to: "/", label: "Visit Site", icon: FaHouse, end: true },
  { to: "/dashboard/all-products", label: "Books", icon: FaBookOpen },
  { to: "/dashboard/add-products", label: "Add Book", icon: FaBookMedical },
  { to: "/dashboard/users", label: "Users", icon: FaUsers },
  { to: "/dashboard/user", label: "My Profile", icon: FaUserGear },
];

const Sidebar = ({ display, minimize }) => (
  <aside
    className={`absolute inset-y-0 left-0 z-50 shrink-0 overflow-y-auto border-r border-base-300 bg-base-200 transition-all duration-300 motion-reduce:transition-none lg:static lg:translate-x-0 lg:border-r-0 ${
      display ? "translate-x-0 shadow-2xl" : "-translate-x-full"
    } ${minimize ? "w-64 lg:w-[76px]" : "w-64"}`}
  >
    <nav aria-label="Dashboard">
      <ul className="flex flex-col gap-1 p-3">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              title={minimize ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-2.5 font-medium transition-colors ${
                  isActive ? "bg-[#00897B] text-white shadow" : "text-base-content/80 hover:bg-base-300 hover:text-base-content"
                }`
              }
            >
              <Icon className="shrink-0 text-lg" />
              <span className={`whitespace-nowrap transition-opacity duration-200 ${minimize ? "lg:sr-only" : ""}`}>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  </aside>
);

export default Sidebar;
