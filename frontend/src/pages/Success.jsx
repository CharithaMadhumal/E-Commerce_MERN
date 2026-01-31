// src/pages/Success.jsx
import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';

const Success = () => {
    const location = useLocation();
    const orderId = location.state?.orderId || "N/A";

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-md">
                <FaCheckCircle className="text-green-500 text-7xl mx-auto mb-6" />
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Payment Successful!</h1>
                <p className="text-gray-500 mb-6">Thank you for your purchase. Your order is being processed.</p>

                <div className="bg-gray-100 p-4 rounded-lg mb-8">
                    <span className="text-sm text-gray-400 block uppercase tracking-wide">Order ID</span>
                    <span className="text-lg font-mono font-bold text-gray-700">{orderId}</span>
                </div>

                <Link to="/shop" className="block w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition">
                    Continue Shopping
                </Link>
            </div>
        </div>
    );
};

export default Success;