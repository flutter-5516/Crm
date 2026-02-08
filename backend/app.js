import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { connectDb } from "./config/mongoose.js";
import userRoutes from "./routes/UserRoutes.js";
import shopRoutes from "./routes/shopRoutes.js";
import CustomerRoutes from "./routes/CustomerRoutes.js";
import InvoiceRoutes from "./routes/InvoiceRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import productRoutes from "./routes/productRoutes.js";
const app = express();

// Load .env file into process.env
dotenv.config();
const port = process.env.PORT;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/user", userRoutes);
app.use("/api/shop", shopRoutes);
app.use("/api/product", productRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/invoice", InvoiceRoutes);
app.use("/api/customer", CustomerRoutes);

app.get("/", (req, res) => {
  res.send("Server is running!");
});

app.post("/q", (req, res) => {
  res.send("err");
});
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
  connectDb();
});
