import { Outlet, ScrollRestoration } from "react-router-dom";
import CartDrawer from "../Shared/CartDrawer";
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
            <CartDrawer/>
            {/* New pages open at the top; Back/Forward restore where you were. */}
            <ScrollRestoration/>
        </div>
    );
};

export default MainLayout;
