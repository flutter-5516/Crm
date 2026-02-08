import React, { useState, useRef, useEffect } from 'react'
import { Bell, Search, Plus, User, LogOut, Settings, UserCircle, Sun, Moon, AlertTriangle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { useShop } from '../context/ShopContext';
import { useProduct } from '../context/ProductContext';
import { useCustomer } from '../context/CustomerContext';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const { isDark, setIsDark } = useTheme();
  const { user, logout } = useUser();
  const { shop } = useShop();
  const { lowStockProducts, getLowStockProducts, searchProducts } = useProduct();
  const { searchCustomer } = useCustomer();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ customers: [], products: [] });
  const notificationRef = useRef(null);
  const userMenuRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    getLowStockProducts();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setShowSearchResults(false);
      return;
    }

    try {
      const [customerRes, productRes] = await Promise.all([
        searchCustomer(query, 1, 5),
        searchProducts(query)
      ]);
      setSearchResults({
        customers: customerRes.data || [],
        products: productRes.data || []
      });
      setShowSearchResults(true);
    } catch (err) {
      console.error(err);
    }
  };

  const notifications = [
    ...lowStockProducts.map(product => ({
      id: `low-stock-${product._id}`,
      message: `Low stock alert: ${product.name}`,
      time: 'Stock alert',
      type: 'warning'
    }))
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="relative w-96" ref={searchRef}>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search customers, products..."
            className="pl-10 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none w-full p-2 rounded-lg text-gray-900 dark:text-gray-100 font-mono text-sm"
          />
          {showSearchResults && (searchResults.customers.length > 0 || searchResults.products.length > 0) && (
            <div className="absolute top-full mt-2 w-full bg-white dark:bg-black rounded-lg shadow-lg dark:shadow-cyan-500/10 border border-gray-200 dark:border-gray-800 z-50 max-h-96 overflow-y-auto">
              {searchResults.customers.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Customers</p>
                  </div>
                  {searchResults.customers.map((customer) => (
                    <div
                      key={customer._id}
                      onClick={() => {
                        navigate('/customers');
                        setShowSearchResults(false);
                        setSearchQuery('');
                      }}
                      className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer border-b border-gray-200 dark:border-gray-800"
                    >
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{customer.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{customer.phone}</p>
                    </div>
                  ))}
                </div>
              )}
              {searchResults.products.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Products</p>
                  </div>
                  {searchResults.products.map((product) => (
                    <div
                      key={product._id}
                      onClick={() => {
                        navigate('/products');
                        setShowSearchResults(false);
                        setSearchQuery('');
                      }}
                      className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer border-b border-gray-200 dark:border-gray-800"
                    >
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{product.name}</p>
                      <div className="flex justify-between items-center mt-1">
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{product.sku}</p>
                        <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">₹{product.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/invoice')}
            className="gap-2 bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-600 dark:hover:glow-cyan px-4 py-2 rounded-lg flex items-center text-white font-medium transition-all"
          >
            <Plus className="h-4 w-4" />
            New Order
          </button>
          
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-gray-700" />}
          </button>
        </div>

        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"
          >
            <Bell className="h-5 w-5 text-gray-700 dark:text-gray-300" />
            {lowStockProducts.length > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-black rounded-lg shadow-lg dark:shadow-cyan-500/10 border border-gray-200 dark:border-gray-800 z-50">
              <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">Notifications</h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400">No notifications</div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-900 border-b border-gray-200 dark:border-gray-800 cursor-pointer">
                      <div className="flex items-start gap-2">
                        {notif.type === 'warning' && <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />}
                        <div className="flex-1">
                          <p className="text-sm text-gray-900 dark:text-gray-100">{notif.message}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-mono">{notif.time}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-2 text-center border-t border-gray-200 dark:border-gray-800">
                <button className="text-sm text-cyan-600 dark:text-cyan-400 hover:underline">View all</button>
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"
          >
            <User className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-black rounded-lg shadow-lg dark:shadow-cyan-500/10 border border-gray-200 dark:border-gray-800 z-50">
              <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                <p className="font-semibold text-gray-900 dark:text-gray-100">{user?.name || 'User'}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">{user?.email || 'user@example.com'}</p>
              </div>
              <div className="py-2">
                <button className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-900 flex items-center gap-2 text-gray-700 dark:text-gray-300">
                  <UserCircle className="h-4 w-4" />
                  Profile
                </button>
                <button
                  onClick={() => {
                    navigate('/settings');
                    setShowUserMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-900 flex items-center gap-2 text-gray-700 dark:text-gray-300"
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </button>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-800 py-2">
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-900 flex items-center gap-2 text-red-600 dark:text-red-400"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
