import Product from '../models/Product.js'
import cloudinary from '../utils/cloudinary.js';
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from 'multer';

export const getProducts = async (req, res) => {

    try {

        const { category } = req.query;
        let query = {};

        if (category) {
            query.category = category;
        }

        const products = await Product.find(query);
        res.json(products);

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
}

export const addProduct = async (req, res) => {
    try {
        console.log("Add Product Request Body:", req.body);
        console.log("Add Product Request File:", req.file);
        const {
            title,
            price,
            category,
            description,
            isOffer,
            discountPercentage
        } = req.body;

        // Validate image upload
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Image is required"
            });
        }

        const product = new Product({
            title,
            price,
            category,
            description,
            image: req.file.path, // ✅ STRING
            isOffer,
            discountPercentage
        });

        const savedProduct = await product.save();

        res.status(201).json({
            success: true,
            product: savedProduct,
            message: "Product added successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const upload = multer({
    storage: new CloudinaryStorage({
        cloudinary,
        params: {
            folder: "ecom-thumbnails",
            allowed_formats: ["jpg", "png", "jpeg"],
            transformation: [{ width: 600, height: 400, crop: "fill" }]
        }
    })
})

export const updateProduct = async (req, res) => {

    try {
        const updateProducts = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.status(200).json({ success: true, updateProducts, Message: "Updated Products" });


    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
}

export const deleteProduct = async (req, res) => {
    try {

        await Product.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, Message: "Product deleted" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
}