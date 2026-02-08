import mongoose from "mongoose";
const shopSchema = new mongoose.Schema({
  shopname: {
    type: String,
    required: true,
  },

  ownerName: {
    type: String,
    required: true,
  },

  phone: {
    type: String,
    required: true,
    unique: true,
  },

  email: { type: String },

  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
  },

  businessCategory: {
    type: String,
    enum: [
      "retail",
      "wholesale",
      "grocery",
      "electronics",
      "clothing",
      "other",
    ],
  },

  gstNumber: { type: String },

  settings: {
    invoicePrefix: { type: String, default: "INV" },
    currency: { type: String, default: "INR" },
    timezone: { type: String, default: "IST" },
  },
});

export const Shop = mongoose.model("Shop", shopSchema);
