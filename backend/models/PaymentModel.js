import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Invoice",
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
    },

    receiptNumber: {
      type: String,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    mode: {
      type: String,
      enum: ["cash", "upi", "card", "bank", "cheque", "credit"],
    },

    transactionId: String,
    chequeDetails: {
      number: String,
      bank: String,
      clearanceStatus: String,
    },
    status: {
      type: String,
      enum: ["received", "pending", "failed"],
      default: "received",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Payment", PaymentSchema);
