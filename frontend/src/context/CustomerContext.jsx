import { createContext, useContext, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const CustomerContext = createContext();

export const CustomerProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);

  const addCustomer = async (customerData) => {
    setLoading(true);
    try {
      const { data } = await axios.post("/api/customer/create", customerData, {
        withCredentials: true,
      });
      toast.success("Customer added successfully!");
      setCustomers([...customers, data.data]);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error adding customer");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getCustomers = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/customer/", {
        withCredentials: true,
      });
      setCustomers(data.data || data);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error fetching customers");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getSingleCustomer = async (id) => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/customer/${id}`, {
        withCredentials: true,
      });
      return data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error fetching customer");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCustomer = async (id, customerData) => {
    setLoading(true);
    try {
      const { data } = await axios.put(`/api/customer/${id}`, customerData, {
        withCredentials: true,
      });
      toast.success("Customer updated successfully!");
      setCustomers(customers.map(c => c._id === id ? { ...c, ...customerData } : c));
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error updating customer");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteCustomer = async (id) => {
    setLoading(true);
    try {
      const { data } = await axios.delete(`/api/customer/${id}`, {
        withCredentials: true,
      });
      toast.success("Customer deleted successfully!");
      setCustomers(customers.filter(c => c._id !== id));
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error deleting customer");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const searchCustomer = async (query, page = 1, limit = 10) => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/customer/search?q=${query}&page=${page}&limit=${limit}`, {
        withCredentials: true,
      });
      setCustomers(data.data || []);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error searching customers");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerContext.Provider value={{ 
      addCustomer, 
      getCustomers, 
      getSingleCustomer,
      updateCustomer,
      deleteCustomer,
      searchCustomer,
      customers, 
      loading 
    }}>
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomer = () => useContext(CustomerContext);
