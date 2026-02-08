import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch (err) {
        console.error('Error parsing user data:', err);
        localStorage.removeItem('user');
        return null;
      }
    }
    return null;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!(localStorage.getItem('user') && localStorage.getItem('shop'));
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedShop = localStorage.getItem('shop');
    if (storedUser && storedShop) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  const register = async (userData) => {
    setLoading(true);
    try {
      const { data } = await axios.post("/api/shop/register", userData, {
        withCredentials: true,
      });
      toast.success("Shop registered successfully!");
      const userInfo = data.data.user;
      const shopInfo = data.data.shop;
      setUser(userInfo);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(userInfo));
      localStorage.setItem('shop', JSON.stringify(shopInfo));
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Error registering shop");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    setLoading(true);
    try {
      const { data } = await axios.post("/api/user/login", credentials, {
        withCredentials: true,
      });
      toast.success("Login successful!");
      const userInfo = data.user;
      setUser(userInfo);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(userInfo));
      if (userInfo.shop) {
        localStorage.setItem('shop', JSON.stringify(userInfo.shop));
      }
      return data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Error logging in";
      toast.error(errorMsg);
      console.error('Login error:', err.response?.data);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await axios.post("/api/user/logout", {}, { withCredentials: true });
      toast.success("Logged out successfully!");
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('user');
      localStorage.removeItem('shop');
    } catch (err) {
      toast.error(err.response?.data?.message || "Error logging out");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <UserContext.Provider value={{ register, login, logout, user, isAuthenticated, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
