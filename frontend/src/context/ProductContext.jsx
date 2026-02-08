import { createContext, useContext, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  const addProduct = async (productData) => {
    setLoading(true);
    try {
      const { data } = await axios.post("/api/product/create", productData, {
        withCredentials: true,
      });
      toast.success("Product added successfully!");
      setProducts([data.data, ...products]);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error adding product");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getProducts = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/product/", {
        withCredentials: true,
      });
      setProducts(data.data || data);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error fetching products");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateProduct = async (id, productData) => {
    setLoading(true);
    try {
      const { data } = await axios.put(`/api/product/up/${id}`, productData, {
        withCredentials: true,
      });
      toast.success("Product updated successfully!");
      setProducts(products.map(p => p._id === id ? data.data : p));
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error updating product");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (id, qty) => {
    setLoading(true);
    try {
      const { data } = await axios.put(`/api/product/update/${id}`, { qty }, {
        withCredentials: true,
      });
      toast.success("Stock updated successfully!");
      setProducts(products.map(p => p._id === id ? data.data : p));
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error updating stock");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id) => {
    setLoading(true);
    try {
      const { data } = await axios.delete(`/api/product/${id}`, {
        withCredentials: true,
      });
      toast.success("Product deleted successfully!");
      setProducts(products.filter(p => p._id !== id));
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error deleting product");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const searchProducts = async (query) => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/product/search?q=${query}`, {
        withCredentials: true,
      });
      setProducts(data.data || []);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error searching products");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getLowStockProducts = async () => {
    try {
      const { data } = await axios.get("/api/product/alert", {
        withCredentials: true,
      });
      setLowStockProducts(data.data || []);
      return data;
    } catch (err) {
      console.error("Error fetching low stock products", err);
      throw err;
    }
  };

  return (
    <ProductContext.Provider value={{ 
      addProduct, 
      getProducts, 
      updateProduct,
      updateStock,
      deleteProduct,
      searchProducts,
      getLowStockProducts,
      products,
      lowStockProducts,
      loading 
    }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProduct = () => useContext(ProductContext);
