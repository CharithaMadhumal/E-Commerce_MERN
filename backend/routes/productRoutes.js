import express from 'express';
import { addProduct, deleteProduct, getProducts, updateProduct, upload } from '../controllers/productController.js';

const productRouter = express.Router();

productRouter.get('/', getProducts);
productRouter.post('/', (req, res, next) => {
    upload.single("image")(req, res, (err) => {
        if (err) {
            console.error("Upload Error:", err);
            return res.status(500).json({ success: false, message: "Image Upload Failed", error: err.message });
        }
        next();
    });
}, addProduct);
productRouter.put('/:id', updateProduct);
productRouter.delete('/:id', deleteProduct);

export default productRouter;