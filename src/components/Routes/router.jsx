import { createBrowserRouter } from "react-router-dom";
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
import { apiLoader, deferredApiLoader } from "../../api/client";
import { AddProducts, AllProducts, Dashboard, DashboardLayout, LazyPage, UpdateProducts } from "./lazyPages";
import PrivateRoute from "./PrivateRoute";


export const router=createBrowserRouter([
    {
        path:'/',
        element:<MainLayout/>,
        errorElement:<ErrorPage/>,
        children:[
            {
                path:'/',
                element:<Home/>,
                loader:deferredApiLoader('books','/books')
            },
            {
                path:'/home',
                element:<Home/>,
                loader:deferredApiLoader('books','/books')
            },
            {
                path:'/about',
                element:<About/>
            },
            {
                path:'/services',
                element:<Services/>
            },
            {
                path:'/books',
                element:<AllBooks/>,
                loader:deferredApiLoader('books','/books')
            },
            {
                path:'/books/:id',
                element:<BookDetails/>,
                loader:(args)=>apiLoader(`/books/${encodeURIComponent(args.params.id)}`)(args)
            },
            {
                path:'/feedback',
                element:<Feedback/>
            },
            {
                path:'/login',
                element:<Login/>
            },
            {
                path:'/signUp',
                element:<SignUp/>
            },
        ]
    },
    {
        path:'/dashboard',
        element:<PrivateRoute><LazyPage><DashboardLayout/></LazyPage></PrivateRoute>,
        errorElement:<ErrorPage/>,
        children:[
            {
                path:'/dashboard/user',
                element:<PrivateRoute><LazyPage><Dashboard/></LazyPage></PrivateRoute>,
                
            },
            {
                path:'/dashboard/add-products',
                element:<PrivateRoute><LazyPage><AddProducts/></LazyPage></PrivateRoute>
            },
            {
                path:'/dashboard/update/:id',
                element:<PrivateRoute><LazyPage><UpdateProducts/></LazyPage></PrivateRoute>,
                loader:(args)=>apiLoader(`/books/${encodeURIComponent(args.params.id)}`)(args)
            },
            {
                path:'/dashboard/all-products',
                element:<PrivateRoute><LazyPage><AllProducts/></LazyPage></PrivateRoute>
            }
        ]
    }
])