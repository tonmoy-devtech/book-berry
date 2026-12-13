import { Outlet, ScrollRestoration } from "react-router-dom";
import Footer from "../Shared/Footer";
import Header from "../Shared/Header";

const MainLayout = () => {
    return (
        <div>
            <div className="px-[5%]">
                <Header/>
                <Outlet/>
            </div>
            <Footer/>
            {/* New pages open at the top; Back/Forward restore where you were. */}
            <ScrollRestoration/>
        </div>
    );
};

export default MainLayout;
