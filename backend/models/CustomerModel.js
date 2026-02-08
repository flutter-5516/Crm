import mongoose from "mongoose";

const CustomerSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },

    customerId: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },

    alternatePhone: String,
    email: String,

    address: String,
    gstNumber: String,

    type: {
      type: String,
      enum: ["retail", "wholesale", "vip"],
      default: "retail",
    },

    creditLimit: {
      type: Number,
      default: 0,
    },
    outstandingBalance: {
      type: Number,
      default: 0,
    },

    tags: [String],
    notes: String,

    totalOrders: { type: Number, default: 0 },
    totalPurchaseValue: { type: Number, default: 0 },
    lastPurchaseAt: Date,
  },
  {
    timeStamp: true,
  },
);

//Inside one shop, the same phone number and email cannot be added twice.
//But the same phone number CAN exist in different shops.
CustomerSchema.index({ shop: 1, phone: 1 }, { unique: true });
CustomerSchema.index({ shop: 1, email: 1 });

export const Customer = mongoose.model("Customer", CustomerSchema);
