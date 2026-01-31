import express from 'express';
import { createOrder, processPayment } from '../controllers/paymentController.js';


const paymentRouter = express.Router();

paymentRouter.post('/createOrder', createOrder);
paymentRouter.post('/processPayment',processPayment);

export default paymentRouter;
