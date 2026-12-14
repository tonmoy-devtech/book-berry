import { createBrowserRouter, Navigate } from "react-router-dom";
import { prefetchBooksLoader } from "../../api/booksStore";
import { apiLoader } from "../../api/client";
import { bookDetailsLoader } from "../../api/loaders";
import ErrorPage from "../ErrorPage/ErrorPage";
import BookDetails from "../HomePage/BooksItems/BookDetails";
import Home from "../HomePage/Home";
import MainLayout from "../Layout/MainLayout";
import About from "../Pages/About";
import AllBooks from "../Pages/AllBooks";
import Feedback from "../Pages/Feedback";
import Login from "../Pages/Login";
import Services from "../Pages/Services";
import SignUp from "../Pages/SignUp";
import AdminRoute from "./AdminRoute";
import { AddProducts, AllProducts, Dashboard, DashboardLayout, LazyPage, UpdateProducts, Users } from "./lazyPages";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: [
      // Book lists render from the shared cache at once; the loader only starts a refresh.
      { path: "/", element: <Home />, loader: prefetchBooksLoader },
      { path: "/home", element: <Home />, loader: prefetchBooksLoader },
      { path: "/about", element: <About /> },
      { path: "/services", element: <Services /> },
      { path: "/books", element: <AllBooks />, loader: prefetchBooksLoader },
      { path: "/books/:id", element: <BookDetails />, loader: bookDetailsLoader },
      { path: "/feedback", element: <Feedback /> },
      { path: "/login", element: <Login /> },
      { path: "/signUp", element: <SignUp /> },
    ],
  },
  {
    // Admins only: AdminRoute sends visitors to /login and non-admin users back to the shop.
    path: "/dashboard",
    element: (
      <AdminRoute>
        <LazyPage>
          <DashboardLayout />
        </LazyPage>
      </AdminRoute>
    ),
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Navigate to="/dashboard/all-products" replace /> },
      { path: "/dashboard/user", element: <LazyPage><Dashboard /></LazyPage> },
      { path: "/dashboard/add-products", element: <LazyPage><AddProducts /></LazyPage> },
      {
        path: "/dashboard/update/:id",
        element: <LazyPage><UpdateProducts /></LazyPage>,
        loader: (args) => apiLoader(`/books/${encodeURIComponent(args.params.id)}`)(args),
      },
      { path: "/dashboard/all-products", element: <LazyPage><AllProducts /></LazyPage> },
      { path: "/dashboard/users", element: <LazyPage><Users /></LazyPage> },
    ],
  },
]);
