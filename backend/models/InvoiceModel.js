import mongoose from "mongoose";

const InvoiceModel = mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },

    invoiceNumber: { 
      type: String, 
      required: true 
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    type: {
      type: String,
      enum: ["invoice", "estimate", "proforma", "credit_note"],
      default: "invoice",
    },

    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        quantity: Number,
        price: Number,
        gstRate: Number,
        gstAmount: Number,
        discount: Number,
        total: Number,
      },
    ],

    subtotal: Number,
    gstTotal: Number,
    discountTotal: Number,
    grandTotal: Number,

    paidAmount: { 
      type: Number, 
      default: 0 
    },
    dueAmount: Number,

    paymentStatus: {
      type: String,
      enum: ["paid", "partial", "unpaid", "overdue"],
      default: "unpaid",
    },

    dueDate: Date,
  },
  { timestamps: true },
);

//Inside one shop, the same invoice number cannot exist twice.
//Different shops can have the same invoice number

InvoiceModel.index({ shop: 1, invoiceNumber: 1 }, { unique: true });

export const Invoice = mongoose.model("Invoice", InvoiceModel);
