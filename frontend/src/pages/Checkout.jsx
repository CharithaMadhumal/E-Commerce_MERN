import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { processPayment } from "../Api";
import { FaCheckCircle, FaCreditCard, FaLock, FaStripe } from "react-icons/fa";
import { loadStripe } from "@stripe/stripe-js";

const Checkout = ({ cartItems = [] }) => {
    const navigate = useNavigate();
    const location = useLocation();

    // 1. Get Totals: Try location state first (from Cart page), otherwise calculate from props
    const stateTotal = location.state?.totalPrice;
    const propTotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);

    const cartTotal = stateTotal || propTotal || 0;
    const shippingFee = 350;
    const grandTotal = cartTotal + shippingFee;

    const [method, setMethod] = useState('stripe'); // Default to Stripe
    const [loading, setLoading] = useState(false);

    // Security Check: Redirect if cart is empty
    useEffect(() => {
        if (cartTotal === 0) {
            navigate('/shop');
        }
    }, [cartTotal, navigate]);

    const handlePayment = async () => {
        // 1. Get user data from local storage
        const storedUser = localStorage.getItem('user');

        // 2. SAFETY CHECK: If no user is found, redirect them
        if (!storedUser) {
            alert("Please log in to proceed with the payment.");
            navigate('/login');
            return; // This stops the code from reaching line 47 and crashing
        }

        // 3. If we are here, it's safe to parse
        const user = JSON.parse(storedUser);

        // 4. Double check if the _id actually exists in the object
        if (!user._id) {
            console.error("User object found but _id is missing:", user);
            alert("User session error. Please log in again.");
            return;
        }

        const orderData = {
            userId: user._id,
            products: cartItems.map(item => ({
                _id: item._id,
                title: item.title,
                price: item.price, // MAKE SURE THIS IS PRESENT
                qty: item.qty
            })),
            totalAmount: grandTotal,
            paymentMethod: method
        };

        try {
            const { data } = await processPayment(orderData);
            
            console.log("Response from Backend:", data); // Check if data.url is here!

            if (data.url) {
                // This is the critical line that actually opens the Stripe checkout page
                window.location.href = data.url; 
            } else if (data.paymentDetails?.url) {
                // This handles your other gateways (Koko/InitPay)
                window.location.href = data.paymentDetails.url;
            } else {
                alert("Payment URL not found. Check console.");
            }

        } catch (error) {
            console.error("Payment Error:", error);
            alert("Payment failed to initialize. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Order Summary */}
                <div className="bg-white p-6 rounded-xl shadow-lg h-fit">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Order Summary</h2>
                    <div className="space-y-3 border-b pb-4 mb-4">
                        <div className="flex justify-between text-gray-600">
                            <span>Subtotal</span>
                            <span className="font-semibold">LKR {cartTotal}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                            <span>Shipping</span>
                            <span>LKR {shippingFee}</span>
                        </div>
                    </div>
                    <div className="flex justify-between text-2xl font-bold text-indigo-600">
                        <span>Total</span>
                        <span>LKR {grandTotal}</span>
                    </div>
                </div>

                {/* Payment Methods */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h2 className="text-xl font-bold mb-6 text-gray-800">Select Payment Method</h2>

                    <div className="space-y-4">
                        {/* Stripe */}
                        <div
                            onClick={() => setMethod('stripe')}
                            className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition ${method === 'stripe' ? 'border-indigo-600 bg-indigo-50 shadow-inner' : 'border-gray-100 hover:border-indigo-200'}`}
                        >
                            <div className="flex items-center gap-3">
                                <FaStripe size={40} className="text-indigo-600" />
                                <div>
                                    <h3 className="font-bold text-gray-900 text-sm">Pay with Stripe</h3>
                                    <p className="text-xs text-gray-500">Credit/Debit Card (Secure)</p>
                                </div>
                            </div>
                            {method === 'stripe' && <FaCheckCircle className="text-indigo-600" />}
                        </div>

                        {/* Koko Pay */}
                        <div
                            onClick={() => setMethod('koko')}
                            className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition ${method === 'koko' ? 'border-indigo-600 bg-indigo-50 shadow-inner' : 'border-gray-100 hover:border-indigo-200'}`}
                        >
                            <div className="flex items-center gap-3">
                                <div className="bg-black text-white text-[10px] font-bold px-2 py-1 rounded">KOKO</div>
                                <div>
                                    <h3 className="font-bold text-gray-900 text-sm">Koko Pay Later</h3>
                                    <p className="text-xs text-gray-500">3 Interest-free installments</p>
                                </div>
                            </div>
                            {method === 'koko' && <FaCheckCircle className="text-indigo-600" />}
                        </div>
                    </div>

                    <button
                        onClick={handlePayment}
                        disabled={loading || cartTotal === 0}
                        className="w-full mt-8 bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition flex items-center justify-center gap-2 shadow-lg disabled:bg-gray-400"
                    >
                        {loading ? 'Processing...' : (
                            <>
                                <FaLock size={14} /> Pay LKR {grandTotal}
                            </>
                        )}
                    </button>
                    <p className="text-xs text-center text-gray-400 mt-4">
                        Payments are active and secured by Stripe.
                    </p>
                </div>

            </div>
        </div>
    );
};

export default Checkout;