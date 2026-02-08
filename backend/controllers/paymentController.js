import mongoose from "mongoose";
import Payment from "../models/PaymentModel.js";
import { Invoice } from "../models/InvoiceModel.js";
import { Customer } from "../models/CustomerModel.js";
import Counter from "../models/CounterModel.js";
import TryCatch from "../utils/TryCatch.js";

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

export const createPayment = TryCatch(async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const shopId = req.user.shop;
    const { orderId, customer, amount, mode, transactionId } = req.body;

    if (!amount || amount <= 0) {
      throw new Error("Payment amount must be greater than zero");
    }

    const invoice = await Invoice.findOne({
      _id: orderId,
      shop: shopId,
    }).session(session);

    if (!invoice) {
      throw new Error("Invoice not found");
    }

    if (amount > invoice.dueAmount) {
      throw new Error("Payment exceeds due amount");
    }

    const receiptNumber = await generateReceiptNumber(shopId, session);

    const payment = await Payment.create(
      [
        {
          shop: shopId,
          order: invoice._id,
          customer: customer || invoice.customer,
          receiptNumber,
          amount,
          mode,
          transactionId,
        },
      ],
      { session },
    );

    invoice.paidAmount += amount;
    invoice.dueAmount -= amount;
    invoice.paymentStatus = invoice.dueAmount === 0 ? "paid" : "partial";

    await invoice.save({ session });

    await Customer.findOneAndUpdate(
      {
        _id: invoice.customer,
        shop: shopId,
      },
      {
        $inc: { outstandingBalance: -amount },
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      data: payment[0],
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

export const getAllPayments = TryCatch(async (req, res) => {
  const shopId = req.user.shop;
  const { page = 1, limit = 50 } = req.query;

  const payments = await Payment.find({ shop: shopId })
    .populate({
      path: "order",
      select: "invoiceNumber grandTotal paymentStatus",
    })
    .populate({
      path: "customer",
      select: "name email phone",
    })
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip((page - 1) * limit);

  const total = await Payment.countDocuments({ shop: shopId });

  res.json({
    success: true,
    data: payments,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getCustomerPaymentHistory = TryCatch(async (req, res) => {
  const shopId = req.user.shop;
  const { customerId, invoiceId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  const query = {
    shop: shopId,
  };

  if (customerId) {
    query.customer = customerId;
  }

  if (invoiceId) {
    query.order = invoiceId;
  }

  const payments = await Payment.find(query)
    .populate({
      path: "order",
      select: "invoiceNumber grandTotal paymentStatus",
    })
    .populate({
      path: "customer",
      select: "name email phone",
    })
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip((page - 1) * limit);

  const total = await Payment.countDocuments(query);

  res.json({
    success: true,
    data: payments,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  });
});
