import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "../../../api/client";
import Product from "./Product";


const AllProducts = () => {
    const [products,setProducts]=useState([]);
    const [loading, setLoading] = useState(false)
    useEffect(()=>{
        setLoading(true)
        apiFetch("/books", { token: null })
        .then((data)=>setProducts(data))
        .catch((error)=>{
            console.error(error);
            toast.error(error.message);
        })
        .finally(()=>{
            setLoading(false)
        })
    },[]);
    return (
        <div>
            <h2 className="text-center pb-4 md:pb-8 text-xl lg:text-3xl text-[#00897B] font-semibold">All Books Items</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-16  md:gap-10">

                {
                   !loading ? Array.isArray(products) &&  products.map((product)=><Product product={product}  key={product._id} setProducts={setProducts}/>) : 'loading'
                }
            </div>
         
            
        </div>
    );
};

export default AllProducts;