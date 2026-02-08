import { createContext, useContext, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const PaymentContext = createContext();

export const PaymentProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState([]);

  const addPayment = async (paymentData) => {
    setLoading(true);
    try {
      const { data } = await axios.post("/api/payment/add", paymentData, {
        withCredentials: true,
      });
      toast.success("Payment recorded successfully!");
      setPayments([...payments, data]);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error recording payment");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getPayments = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/payment/all", {
        withCredentials: true,
      });
      setPayments(data);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error fetching payments");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getInvoicePayments = async (invoiceId) => {
    try {
      const { data } = await axios.get(`/api/payment/invoice/${invoiceId}`, {
        withCredentials: true,
      });
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error fetching invoice payments");
      throw err;
    }
  };

  return (
    <PaymentContext.Provider value={{ addPayment, getPayments, getInvoicePayments, payments, loading }}>
      {children}
    </PaymentContext.Provider>
  );
};

export const usePayment = () => useContext(PaymentContext);
