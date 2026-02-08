import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const ShopContext = createContext();

export const ShopContextProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [shop, setShop] = useState(() => {
    const storedShop = localStorage.getItem('shop');
    if (storedShop) {
      try {
        return JSON.parse(storedShop);
      } catch (err) {
        console.error('Error parsing shop data:', err);
        localStorage.removeItem('shop');
        return null;
      }
    }
    return null;
  });

  const Register_Shop = async (formdata) => {
    setLoading(true);
    try {
      const { data } = await axios.post("/api/shop/register", formdata, {
        withCredentials: true,
      });
      toast.success("Shop registered successfully!");
      setShop(data.data.shop);
      localStorage.setItem('shop', JSON.stringify(data.data.shop));
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error registering shop");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <ShopContext.Provider value={{ Register_Shop, shop, loading }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);

