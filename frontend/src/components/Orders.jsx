import React, { useEffect, useState } from "react";
import { useInvoice } from "../context/InvoiceContext";
import { usePayment } from "../context/PaymentContext";
import { Plus, X, Eye } from "lucide-react";
import CreateInvoice from "./CreateInvoice";

const Orders = () => {
  const { invoices, getInvoices, createInvoice, loading } = useInvoice();
  const { addPayment, getInvoicePayments } = usePayment();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showPaymentsModal, setShowPaymentsModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [invoicePayments, setInvoicePayments] = useState([]);
  const [paymentData, setPaymentData] = useState({
    paymentAmount: 0,
    paymentMode: 'cash',
    transactionId: ''
  });

  useEffect(() => {
    getInvoices();
  }, []);

  const handleCreateInvoice = async (invoiceData) => {
    try {
      await createInvoice(invoiceData);
      setShowCreateModal(false);
      await getInvoices();
    } catch (err) {
      console.error(err);
    }
  };

  const openPaymentModal = (invoice) => {
    setSelectedInvoice(invoice);
    setPaymentData({
      paymentAmount: invoice.dueAmount,
      paymentMode: 'cash',
      transactionId: ''
    });
    setShowPaymentModal(true);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      await addPayment({
        orderId: selectedInvoice._id,
        customer: selectedInvoice.customer._id,
        amount: paymentData.paymentAmount,
        mode: paymentData.paymentMode,
        transactionId: paymentData.transactionId
      });
      setShowPaymentModal(false);
      setSelectedInvoice(null);
      await getInvoices();
    } catch (err) {
      console.error(err);
    }
  };

  const viewPaymentHistory = async (invoice) => {
    try {
      const response = await getInvoicePayments(invoice._id);
      setInvoicePayments(response.data || []);
      setSelectedInvoice(invoice);
      setShowPaymentsModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Invoices</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="h-5 w-5" />
          New Invoice
        </button>
      </div>

      {showCreateModal && (
        <CreateInvoice
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateInvoice}
        />
      )}

      {showPaymentModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-950 rounded-xl max-w-md w-full border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-200 dark:border-gray-800 p-6 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Record Payment</h2>
              <button onClick={() => setShowPaymentModal(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handlePayment} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Invoice #</label>
                <p className="text-lg font-mono text-gray-900 dark:text-gray-100">#{selectedInvoice.invoiceNumber}</p>
              </div>
              
              <div>
                <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Customer</label>
                <p className="text-gray-900 dark:text-gray-100">{selectedInvoice.customer?.name}</p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Total Amount:</span>
                  <span className="font-mono text-gray-900 dark:text-gray-100">₹{selectedInvoice.grandTotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Paid Amount:</span>
                  <span className="font-mono text-green-600 dark:text-green-400">₹{selectedInvoice.paidAmount}</span>
                </div>
                <div className="flex justify-between text-sm font-bold border-t border-gray-200 dark:border-gray-800 pt-2">
                  <span className="text-gray-900 dark:text-gray-100">Due Amount:</span>
                  <span className="font-mono text-red-600 dark:text-red-400">₹{selectedInvoice.dueAmount}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Payment Amount</label>
                <input
                  type="number"
                  required
                  min="1"
                  max={selectedInvoice.dueAmount}
                  value={paymentData.paymentAmount}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentAmount: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Payment Mode</label>
                <select
                  value={paymentData.paymentMode}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentMode: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="upi">UPI</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>

              {paymentData.paymentMode !== 'cash' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Transaction ID</label>
                  <input
                    type="text"
                    value={paymentData.transactionId}
                    onChange={(e) => setPaymentData({ ...paymentData, transactionId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Record Payment"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-6 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPaymentsModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-950 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-800">
            <div className="sticky top-0 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 p-6 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Payment History</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Invoice #{selectedInvoice.invoiceNumber}</p>
              </div>
              <button onClick={() => setShowPaymentsModal(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg mb-4">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Total Amount:</span>
                    <p className="font-mono font-bold text-gray-900 dark:text-gray-100">₹{selectedInvoice.grandTotal}</p>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Paid Amount:</span>
                    <p className="font-mono font-bold text-green-600 dark:text-green-400">₹{selectedInvoice.paidAmount}</p>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Due Amount:</span>
                    <p className="font-mono font-bold text-red-600 dark:text-red-400">₹{selectedInvoice.dueAmount}</p>
                  </div>
                </div>
              </div>

              {invoicePayments.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No payments recorded yet
                </div>
              ) : (
                <div className="space-y-3">
                  {invoicePayments.map((payment) => (
                    <div key={payment._id} className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-900">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-mono text-sm text-cyan-600 dark:text-cyan-400">Receipt #{payment.receiptNumber}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {new Date(payment.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold font-mono text-gray-900 dark:text-gray-100">₹{payment.amount}</p>
                          <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400 capitalize">
                            {payment.mode}
                          </span>
                        </div>
                      </div>
                      {payment.transactionId && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                          Transaction ID: <span className="font-mono">{payment.transactionId}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {loading && invoices.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Loading...
        </div>
      ) : invoices.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No Invoice found
        </div>
      ) : (
        <div className="bg-white dark:bg-black rounded-lg shadow dark:shadow-none border border-gray-200 dark:border-gray-800 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">
                  Invoice #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">
                  Grand Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">
                  Paid Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">
                  Due Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {invoices.map((invoice) => (
                <tr
                  key={invoice._id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-900"
                >
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 font-mono">
                    {new Date(invoice.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-mono text-gray-900 dark:text-gray-100">
                    #{invoice.invoiceNumber}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                    {invoice.customer?.name || "N/A"}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100 font-mono">
                    ₹{invoice.grandTotal}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100 font-mono">
                    ₹{invoice.paidAmount}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        invoice.paymentStatus === "paid"
                          ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-400"
                          : invoice.paymentStatus === "partial"
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-400"
                            : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400"
                      }`}
                    >
                      {invoice.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100 font-mono">
                    ₹{invoice.dueAmount}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {invoice.paymentStatus !== 'paid' && invoice.dueAmount > 0 && (
                        <button
                          onClick={() => openPaymentModal(invoice)}
                          className="text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 text-sm font-medium"
                        >
                          Pay Now
                        </button>
                      )}
                      {invoice.paidAmount > 0 && (
                        <button
                          onClick={() => viewPaymentHistory(invoice)}
                          className="flex items-center gap-1 text-gray-600 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 text-sm font-medium"
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Orders;
