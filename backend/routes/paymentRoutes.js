import express from "express";
import { createPayment, getCustomerPaymentHistory, getAllPayments } from "../controllers/paymentController.js";
import { isAuth } from "../MiddleWares/isAuth.js";

const router = express.Router();

router.post("/add", isAuth, createPayment);
router.get("/all", isAuth, getAllPayments);
router.get("/invoice/:invoiceId", isAuth, getCustomerPaymentHistory);

export default router;
