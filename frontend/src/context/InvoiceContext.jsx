import { createContext, useContext, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const InvoiceContext = createContext();

export const InvoiceProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [invoices, setInvoices] = useState([]);

  const createInvoice = async (invoiceData) => {
    setLoading(true);
    try {
      const { data } = await axios.post("/api/invoice/", invoiceData, {
        withCredentials: true,
      });
      toast.success("Invoice created successfully!");
      setInvoices([data.data, ...invoices]);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error creating invoice");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getInvoices = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/invoice/", {
        withCredentials: true,
      });
      setInvoices(data.data || data);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error fetching invoices");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <InvoiceContext.Provider value={{ createInvoice, getInvoices, invoices, loading }}>
      {children}
    </InvoiceContext.Provider>
  );
};

export const useInvoice = () => useContext(InvoiceContext);
