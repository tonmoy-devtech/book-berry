import { lazy, Suspense } from "react";
import PageLoader from "../Shared/PageLoader";

// Dashboard code (incl. MUI and SweetAlert) is only downloaded when a dashboard page is opened.
export const DashboardLayout = lazy(() => import("../Layout/DashboardLayout"));
export const Dashboard = lazy(() => import("../Pages/Dashboard/Dashboard"));
export const AddProducts = lazy(() => import("../Pages/Dashboard/AddProducts"));
export const UpdateProducts = lazy(() => import("../Pages/Dashboard/UpdateProducts"));
export const AllProducts = lazy(() => import("../Pages/Dashboard/AllProducts"));
export const Users = lazy(() => import("../Pages/Dashboard/Users"));

export const LazyPage = ({ children }) => <Suspense fallback={<PageLoader />}>{children}</Suspense>;
