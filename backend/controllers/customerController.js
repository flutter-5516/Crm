import TryCatch from "../utils/TryCatch.js";
import { Customer } from "../models/CustomerModel.js";
import Counter from "../models/CounterModel.js";

const getNextCustomerId = async (shopId) => {
  const counter = await Counter.findOneAndUpdate(
    { shop: shopId, key: "customer" },
    { $inc: { seq: 1 } },
    {
      new: true,
      upsert: true,
    }
  );

  return `CUST-${String(counter.seq).padStart(4, "0")}`;
};

export const createCustomer = TryCatch(async (req, res) => {
  const shopId = req.user.shop;

  const customerId = await getNextCustomerId(shopId);
  const customer = await Customer.create({
    ...req.body,
    customerId,
    shop: shopId,
  });

  res.status(201).json({
    success: true,
    message: "Customer created successfully",
    data: customer,
  });
});

export const getCustomer = TryCatch(async (req, res) => {
  const shop = req.user.shop;
  const customers = await Customer.find({
    shop
  });

  res.json({
    data: customers,
  });
});

export const getSingleCustomer = TryCatch(async (req, res) => {
  const customer = await Customer.findOne({
    _id: req.params.id,
    shop: req.user.shop,
  });

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: "Customer not found",
    });
  }

  res.json({
    success: true,
    data: customer,
  });
});

export const updateCustomer = TryCatch(async (req, res) => {
  await Customer.findOneAndUpdate(
    {
      _id: req.params.id,
      shop: req.user.shop,
    },
    req.body,
    {
      new: true,
      runValidators: true,
    },
  );

  res.json({
    success: true,
  });
});

export const deleteCustomer = TryCatch(async (req, res) => {
  await Customer.findOneAndDelete({
    _id: req.params.id,
    shop: req.user.shop,
  });

  res.json({
    success: true,
    message: "Customer deleted successfully",
  });
});

export const searchCustomer = TryCatch(async (req, res) => {
  const shopId = req.user.shop;
  const { q = "", page = 1, limit = 10 } = req.query;

  if (!q.trim()) {
    return res.status(400).json({
      success: false,
      message: "Search query is required",
    });
  }

  const query = {
    shop: shopId,
    $or: [
      { name: { $regex: q, $options: "i" } },
      { phone: { $regex: q } },
      { email: { $regex: q, $options: "i" } },
    ],
  };

  const customers = await Customer.find(query)
    .limit(Number(limit))
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 })
    .select("name phone email outstandingBalance");

  const total = await Customer.countDocuments(query);

  res.json({
    success: true,
    data: customers,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
    },
  });
});
