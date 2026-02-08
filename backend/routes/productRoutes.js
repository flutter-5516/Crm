import express from "express";
import {
  createProduct,
  deleteProduct,
  getLowStockProducts,
  getProductById,
  getProducts,
  searchProducts,
  updateProduct,
  updateStock,
} from "../controllers/productController.js";
import { isAuth } from "../MiddleWares/isAuth.js";

const router = express.Router();

router.post("/create", isAuth, createProduct);
router.get("/search", isAuth, searchProducts);
router.get("/alert", isAuth, getLowStockProducts);
router.get("/", isAuth, getProducts);
router.get("/:id", isAuth, getProductById);
router.put("/update/:id", isAuth, updateStock);
router.put("/up/:id", isAuth, updateProduct);
router.delete("/:id", isAuth, deleteProduct);

export default router;
