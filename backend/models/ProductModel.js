import mongoose from "mongoose";

const ProductSchema = mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },
    sku: {
      type: String,
      required: true,
    },

    barcode: String,
    category: String,
    brand: String,

    unit: {
      type: String,
      default: "piece",
    },

    costPrice: {
      type: Number,
      required: true,
    },
    sellingPrice: {
      type: Number,
      required: true,
    },
    mrp: Number,

    gstRate: {
      type: Number,
      enum: [0, 5, 18, 28],
      default: 0,
    },

    stockQty: {
      type: Number,
      default: 0,
    },
    minStockLevel: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true },
);

//Same SKU cannot exist inside the same shop
//Same SKU  can exist in different shops

ProductSchema.index({ shop: 1, sku: 1 }, { unique: true });

export const Product = mongoose.model("Product", ProductSchema);
