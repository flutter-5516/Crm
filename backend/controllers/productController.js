import { Product } from "../models/ProductModel.js";
import TryCatch from "../utils/TryCatch.js";

export const createProduct = TryCatch(async (req, res) => {
  try {
    const shopId = req.user.shop;

    const existingProduct = await Product.findOne({
      shop: shopId,
      sku: req.body.sku,
    });

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: "SKU already exists in this shop",
      });
    }

    const product = await Product.create({
      ...req.body,
      shop: shopId,
    });

    res.status(201).json({
      success: true,
      message: "Product created",
      data: product,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Product with this SKU already exists",
      });
    }

    throw err;
  }
});

export const getProducts = TryCatch(async (req, res) => {
  const products = await Product.find({ shop: req.user.shop }).sort({
    createdAt: -1,
  });

  res.json({ success: true, data: products });
});

export const updateStock = TryCatch(async (req, res) => {
  const { qty } = req.body;

  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, shop: req.user.shop },
    { $inc: { stockQty: qty } },
    { new: true },
  );

  if (!product) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found" });
  }

  res.json({
    success: true,
    message: "Stock updated",
    data: product,
  });
});

export const getProductById = TryCatch(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    shop: req.user.shop,
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  res.json({
    success: true,
    data: product,
  });
});

export const updateProduct = TryCatch(async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, shop: req.user.shop },
    req.body,
    { new: true, runValidators: true },
  );

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  res.json({
    success: true,
    message: "Product updated successfully",
    data: product,
  });
});

export const deleteProduct = TryCatch(async (req, res) => {
  const product = await Product.findOneAndDelete(
    { _id: req.params.id, shop: req.user.shop },
    { new: true },
  );

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  res.json({
    success: true,
    message: "Product deleted successfully",
  });
});

export const searchProducts = TryCatch(async (req, res) => {
  const { q } = req.query;
  const products = await Product.find({
    shop: req.user.shop,
    isActive: true,
    $or: [
      { name: new RegExp(q, "i") },
      { sku: new RegExp(q, "i") },
      { barcode: new RegExp(q, "i") },
    ],
  }).limit(20);

  res.json({
    success: true,
    data: products,
    q,
  });
});

export const getLowStockProducts = TryCatch(async (req, res) => {
  const products = await Product.find({
    shop: req.user.shop,
    isActive: true,
    $expr: {
      $lte: ["$stockQty", "$minStockLevel"],
    },
  });

  res.json({
    success: true,
    data: products,
  });
});
