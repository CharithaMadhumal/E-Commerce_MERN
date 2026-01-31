import Order from "../models/Order.js";
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const processPayment = async (req, res) => {
    try {
        const { userId, products, totalAmount, paymentMethod } = req.body;

        // 1. Data Validation Check
        if (!products || products.length === 0) {
            return res.status(400).json({ message: "No products in order" });
        }

        // 2. Create and Save the Order to MongoDB
        const newOrder = new Order({
            userId,
            products: products.map(p => ({
                productId: p._id || p.productId,
                quantity: p.qty || p.quantity || 1
            })),
            totalAmount,
            paymentMethod,
            paymentStatus: 'pending'
        });

        const savedOrder = await newOrder.save();
        console.log("Order successfully saved to DB:", savedOrder._id);

        // 3. Handle Stripe Redirect
        if (paymentMethod === 'stripe' || paymentMethod === 'card') {

            const lineItems = products.map((product) => {
                // FIX: Ensure price is a valid number. Default to 0 if missing.
                const unitPrice = Number(product.price) || 0;

                // Debugging: If price is 0, it means your frontend isn't sending it!
                if (unitPrice === 0) {
                    console.warn(`Warning: Product "${product.title}" has a price of 0 or undefined.`);
                }

                return {
                    price_data: {
                        currency: 'lkr',
                        product_data: {
                            name: product.title || "Product Purchase",
                        },
                        // unit_amount MUST be an integer. 
                        unit_amount: Math.round(unitPrice * 100),
                    },
                    quantity: Number(product.qty || product.quantity || 1),
                };
            });

            const session = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                line_items: lineItems,
                mode: 'payment',
                success_url: `http://localhost:5173/success?orderId=${savedOrder._id}`,
                cancel_url: `http://localhost:5173/checkout`,
            });

            return res.status(200).json({
                message: "Stripe Session Created",
                url: session.url
            });

        } else {
            // 4. Logic for Koko / InitPay / Others
            let gatewayUrl = "";
            if (paymentMethod === 'koko') {
                gatewayUrl = "https://koko-gateway.com/pay";
            } else if (paymentMethod === 'initpay') {
                gatewayUrl = "https://initpay.com/process";
            } else {
                gatewayUrl = "http://localhost:5173/success";
            }

            return res.status(200).json({
                message: "Order Created, proceed to payment",
                paymentDetails: {
                    url: gatewayUrl,
                    orderId: savedOrder._id
                }
            });
        }

    } catch (error) {
        console.error("Payment Process Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const createOrder = processPayment;