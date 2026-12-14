import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminNavbar from "../Dashboard/AdminNavbar";
import Sidebar from "../Dashboard/Sidebar";
import useMediaQuery from "../utilities/useMediaQuery";

// Colours come from daisyUI theme tokens (base-100/200/300, base-content), so the whole
// dashboard follows the light/dark toggle like the rest of the site.
const DashboardLayout = () => {
  const isBetweenMdAndLg = useMediaQuery("(min-width: 1024px) and (max-width: 1300px)");
  const [display, setDisplay] = useState(false); // mobile sidebar open
  const [minimize, setMinimize] = useState(false); // desktop sidebar collapsed to icons
  const { pathname } = useLocation();

  useEffect(() => setMinimize(isBetweenMdAndLg), [isBetweenMdAndLg]);
  useEffect(() => setDisplay(false), [pathname]);

  return (
    <div className="flex h-screen flex-col bg-base-200 text-base-content">
      <AdminNavbar
        handleMenu={() => setDisplay((d) => !d)}
        display={display}
        handleMinimize={() => setMinimize((m) => !m)}
        minimize={minimize}
      />
      <div className="relative flex flex-1 overflow-hidden">
        {display && (
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 z-40 cursor-default bg-black/40 lg:hidden"
            onClick={() => setDisplay(false)}
          />
        )}
        <Sidebar display={display} minimize={minimize} />
        <main className="dash-bg flex-1 bg-base-100 p-4 md:p-6 lg:rounded-tl-2xl lg:border-l lg:border-t lg:border-base-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
