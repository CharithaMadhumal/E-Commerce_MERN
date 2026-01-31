import React from "react";
import { Link } from "react-router-dom";
import { FaShoppingCart, FaUserShield } from 'react-icons/fa';


const Navbar = () => {

    return (

        <nav className="bg-pink-700 shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4 py-6  flex justify-between items-center text-xl">
                <Link to="/" className="text-2xl font-bold text-white">
                    Luxe<span className="text-yellow-300">Store</span>
                </Link>

                <div className="hidden md:flex space-x-6 font-semibold ">
                    <Link to="/" className="text-white hover:text-yellow-300">Home</Link>
                    <Link to="/shop?category=Ladies" className="text-white hover:text-yellow-300">Ladies</Link>
                    <Link to="/shop?category=Gents" className="text-white hover:text-yellow-300">Genets</Link>
                    <Link to="/register" className="text-white hover:text-yellow-300">Login/Register</Link>
                </div>

                <div className="flex items-center space-x-4">
                    <Link to="/admin" className="text-white hover:text-yellow-300">
                        <FaUserShield size={20} />
                    </Link>
                    <Link to="/checkout" className="text-white hover:text-yellow-300 relative">
                        <FaShoppingCart size={20}/>
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-1">2</span>

                    </Link>
                </div>
            </div>
        </nav>
    )
}

export default Navbar;