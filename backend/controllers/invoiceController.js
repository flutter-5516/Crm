import TryCatch from "../utils/TryCatch.js";
import { Invoice } from "../models/InvoiceModel.js";
import { Product } from "../models/ProductModel.js";
import { Customer } from "../models/CustomerModel.js";
import Payment from "../models/PaymentModel.js";
import Counter from "../models/CounterModel.js";
import mongoose from "mongoose";

const generateInvoiceNumber = async (shopId) => {
  const counter = await Counter.findOneAndUpdate(
    { shop: shopId, key: "invoice" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true },
  );

  const now = new Date();
  const yy = now.getFullYear().toString().slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");

  return `INV${yy}${mm}-${String(counter.seq).padStart(4, "0")}`;
};

const generateReceiptNumber = async (shopId, session) => {
  const counter = await Counter.findOneAndUpdate(
    { shop: shopId, key: "receipt" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, session },
  );

  const now = new Date();
  const yy = now.getFullYear().toString().slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");

  return `RCP${yy}${mm}-${String(counter.seq).padStart(4, "0")}`;
};
export const createOrder = TryCatch(async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const shopId = req.user.shop;
    const userId = req.user._id;

    const {
      customer,
      items,
      subtotal,
      gstTotal,
      discountTotal,
      grandTotal,
      paidAmount = 0,
      dueDate,
      paymentMode,
    } = req.body;

    const invoiceNumber = await generateInvoiceNumber(shopId, session);

    const invoice = await Invoice.create(
      [
        {
          shop: shopId,
          invoiceNumber,
          customer,
          items,
          subtotal,
          gstTotal,
          discountTotal,
          grandTotal,
          paidAmount,
          dueAmount: grandTotal - paidAmount,
          paymentStatus:
            paidAmount >= grandTotal
              ? "paid"
              : paidAmount > 0
                ? "partial"
                : "unpaid",
          dueDate,
          createdBy: userId,
        },
      ],
      { session },
    );

    for (const item of items) {
      const product = await Product.findOneAndUpdate(
        {
          _id: item.product,
          shop: shopId,
          stockQty: { $gte: item.quantity },
        },
        {
          $inc: { stockQty: -item.quantity },
        },
        { new: true, session },
      );

      if (!product) {
        throw new Error("Insufficient stock for one or more products");
      }
    }

    const customerDoc = await Customer.findOneAndUpdate(
      { _id: customer, shop: shopId },
      {
        $inc: {
          outstandingBalance: grandTotal - paidAmount,
          totalOrders: 1,
          totalPurchaseValue: grandTotal,
        },
        lastPurchaseAt: new Date(),
      },
      { new: true, session },
    );

    if (!customerDoc) {
      throw new Error("Customer not found");
    }

    const receiptNumber = await generateReceiptNumber(shopId, session);

    if (paidAmount > 0) {
      await Payment.create(
        [
          {
            shop: shopId,
            order: invoice[0]._id,
            customer,
            receiptNumber,
            amount: paidAmount,
            mode: paymentMode || "cash",
          },
        ],
        { session },
      );
    }

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: "Invoice created successfully",
      data: invoice[0],
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export const getInvoices = TryCatch(async (req, res) => {
  const invoices = await Invoice.find({ shop: req.user.shop })
    .populate("customer", "name phone")
    .sort({ createdAt: -1 });

  res.json({
    data: invoices,
  });
});
