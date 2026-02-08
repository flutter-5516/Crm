import React, { useState, useEffect } from "react";
import { X, Plus, Trash2, UserPlus } from "lucide-react";
import { useCustomer } from "../context/CustomerContext";
import { useProduct } from "../context/ProductContext";
import CreateCustomer from "./CreateCustomer";

const CreateInvoice = ({ onClose, onSuccess }) => {
  const { customers, getCustomers, addCustomer } = useCustomer();
  const { products, getProducts } = useProduct();

  const today = new Date().toISOString().split("T")[0];

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [formData, setFormData] = useState({
    customer: "",
    items: [
      {
        product: "",
        quantity: '',
        price: 0,
        gstRate: 0,
        discount: 0,
        maxStock: 0,
      },
    ],
    dueDate: today,
    paidAmount: 0,
    paymentMode: "cash",
  });

  useEffect(() => {
    getCustomers();
    getProducts();
  }, []);

  const handleCreateCustomer = async (customerData) => {
    const result = await addCustomer(customerData);
    setShowCustomerModal(false);
    await getCustomers();
    if (result?.data?._id) {
      setFormData((prev) => ({ ...prev, customer: result.data._id }));
    }
  };

  const handleProductChange = (index, productId) => {
    const product = products.find((p) => p._id === productId);
    if (!product) return;

    const items = [...formData.items];
    items[index] = {
      ...items[index],
      product: productId,
      price: product.sellingPrice,
      gstRate: product.gstRate || 0,
      maxStock: product.stockQty,
    };
    setFormData({ ...formData, items });
  };

  const handleItemChange = (index, field, value) => {
    const items = [...formData.items];
    items[index][field] = value;
    setFormData({ ...formData, items });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          product: "",
          quantity: 1,
          price: 0,
          gstRate: 0,
          discount: 0,
          maxStock: 0,
        },
      ],
    }));
  };

  const removeItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let gstTotal = 0;
    let discountTotal = 0;

    formData.items.forEach((item) => {
      if (!item.product) return;

      const itemSubtotal = item.price * item.quantity;
      const itemDiscount = Math.min(item.discount || 0, itemSubtotal);
      const afterDiscount = itemSubtotal - itemDiscount;
      const gstAmount = (afterDiscount * item.gstRate) / 100;

      subtotal += itemSubtotal;
      discountTotal += itemDiscount;
      gstTotal += gstAmount;
    });

    return {
      subtotal,
      gstTotal,
      discountTotal,
      grandTotal: subtotal - discountTotal + gstTotal,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const totals = calculateTotals();

    await onSuccess({
      customer: formData.customer,
      ...totals,
      items: formData.items,
      paidAmount: formData.paidAmount,
      dueDate: formData.dueDate || null,
      paymentMode: formData.paymentMode,
    });
  };

  const { subtotal, gstTotal, discountTotal, grandTotal } =
    calculateTotals();

  return (
    <>
      {showCustomerModal && (
        <CreateCustomer
          onClose={() => setShowCustomerModal(false)}
          onSuccess={handleCreateCustomer}
        />
      )}

      <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-950 w-full max-w-4xl rounded-xl border border-gray-200 dark:border-gray-800 max-h-[90vh] overflow-y-auto">

          {/* Header */}
          <div className="sticky top-0 z-10 bg-white dark:bg-gray-950 border-b px-6 py-4 flex justify-between items-center">
            <h2 className="text-xl font-semibold">Create Invoice</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">

            {/* Customer & Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border">
                <div className="flex justify-between items-center mb-2">
                  <label className="font-medium">Customer *</label>
                  <button
                    type="button"
                    onClick={() => setShowCustomerModal(true)}
                    className="text-cyan-600 flex items-center gap-1 text-sm"
                  >
                    <UserPlus size={16} /> New
                  </button>
                </div>
                <select
                  required
                  value={formData.customer}
                  onChange={(e) =>
                    setFormData({ ...formData, customer: e.target.value })
                  }
                  className="w-full input"
                >
                  <option value="">Select Customer</option>
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border">
                <label className="font-medium mb-2 block">Due Date</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) =>
                    setFormData({ ...formData, dueDate: e.target.value })
                  }
                  className="w-full input"
                />
              </div>
            </div>

            {/* Items */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Items</h3>
                <button
                  type="button"
                  onClick={addItem}
                  className="text-cyan-600 flex items-center gap-1 text-sm"
                >
                  <Plus size={16} /> Add Item
                </button>
              </div>

              {formData.items.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-12 gap-3 p-4 border rounded-xl bg-white dark:bg-gray-950"
                >
                  <div className="col-span-12 md:col-span-4">
                    <select
                      value={item.product}
                      onChange={(e) =>
                        handleProductChange(index, e.target.value)
                      }
                      className="w-full input"
                    >
                      <option value="">Select Product</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(
                          index,
                          "quantity",
                          Math.min(
                            item.maxStock || Infinity,
                            Math.max(1, Number(e.target.value))
                          )
                        )
                      }
                      className="w-full input"
                    />
                    {item.maxStock > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        Stock: {item.maxStock}
                      </p>
                    )}
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <input
                      readOnly
                      value={item.price}
                      className="w-full input cursor-not-allowed"
                    />
                  </div>

                  <div className="col-span-6 md:col-span-1">
                    <input
                      readOnly
                      value={`${item.gstRate}%`}
                      className="w-full input cursor-not-allowed"
                    />
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <input
                      type="number"
                      value={item.discount}
                      onChange={(e) =>
                        handleItemChange(
                          index,
                          "discount",
                          Math.min(
                            Number(e.target.value) || 0,
                            item.price * item.quantity
                          )
                        )
                      }
                      className="w-full input"
                      placeholder="Discount"
                    />
                  </div>

                  <div className="col-span-12 md:col-span-1 flex justify-end">
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-red-500 p-2 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="bg-gray-50 dark:bg-gray-900 p-5 rounded-xl border space-y-2">
              <Row label="Subtotal" value={subtotal} />
              <Row label="Discount" value={-discountTotal} />
              <Row label="GST Total" value={gstTotal} />
              <hr />
              <Row label="Grand Total" value={grandTotal} bold />
              <Row
                label="Due Amount"
                value={grandTotal - formData.paidAmount}
                danger
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white py-2.5 rounded-lg font-medium">
                Create Invoice
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 border rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

const Row = ({ label, value, bold, danger }) => (
  <div
    className={`flex justify-between ${
      bold ? "font-semibold" : ""
    } ${danger ? "text-red-500" : ""}`}
  >
    <span>{label}</span>
    <span>₹{value.toFixed(2)}</span>
  </div>
);

export default CreateInvoice;
