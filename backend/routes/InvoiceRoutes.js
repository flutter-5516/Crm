import express from "express";
import { createOrder, getInvoices } from "../controllers/invoiceController.js";
import { isAuth } from "../MiddleWares/isAuth.js";

const router = express.Router();
router.post("/", isAuth, createOrder);
router.get("/", isAuth, getInvoices);

export default router;
