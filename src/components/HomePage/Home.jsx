import { useBooks } from "../../api/booksStore";
import About from "../Pages/About";
import Feedback from "../Pages/Feedback";
import Services from "../Pages/Services";
import Banner from "./Banner";

import Books from "./BooksItems/Books";
import Gallery from "./Gallery";

// Shown in the library slot if the API request fails.
const BooksPlaceholder = ({ children }) => (
    <div className="pt-6 md:pt-10 text-center">
        <h2 className="text-lg lg:text-3xl 2xl:text-[36px] font-semibold text-[#00897B] mt-8 md:mt-16">Our Library </h2>
        <div className="py-12">{children}</div>
    </div>
);

const Home = () => {
    const { books, error } = useBooks();
    return (
        <div>
           <section>
            <Banner/>
           </section>
           <section>
            {books ? (
                <Books data={books}/>
            ) : error ? (
                <BooksPlaceholder><p className="text-red-600">{error.message || "Could not load books."}</p></BooksPlaceholder>
            ) : (
                <Books loading/>
            )}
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
