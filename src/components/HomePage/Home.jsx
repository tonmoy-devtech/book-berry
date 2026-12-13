/* eslint-disable react/prop-types */
import { Suspense } from "react";
import { Await, useAsyncError, useLoaderData } from "react-router-dom";
import About from "../Pages/About";
import Feedback from "../Pages/Feedback";
import Services from "../Pages/Services";
import Banner from "./Banner";

import Books from "./BooksItems/Books";
import Gallery from "./Gallery";

// Shown in the library slot while the API responds (the rest of the page is already visible).
const BooksPlaceholder = ({ children }) => (
    <div className="pt-6 md:pt-10 text-center">
        <h2 className="text-lg lg:text-3xl 2xl:text-[36px] font-semibold text-[#00897B] mt-8 md:mt-16">Our Library </h2>
        <div className="py-12">{children}</div>
    </div>
);

const BooksError = () => {
    const error = useAsyncError();
    return <BooksPlaceholder><p className="text-red-600">{error?.message || "Could not load books."}</p></BooksPlaceholder>;
};

const Home = () => {
    const { books } = useLoaderData();
    return (
        <div>
           <section>
            <Banner/>
           </section>
           <section>
            <Suspense fallback={<BooksPlaceholder><progress className="progress w-56"></progress></BooksPlaceholder>}>
                <Await resolve={books} errorElement={<BooksError/>}>
                    {(data) => <Books data={data}/>}
                </Await>
            </Suspense>
           </section>
           <section>
            <About/>
           </section>
           <section>
            <Services/>
           </section>
           <section>
            <Gallery/>
           </section>
           <section>
            <Feedback/>
           </section>

        </div>
    );
};

export default Home;
