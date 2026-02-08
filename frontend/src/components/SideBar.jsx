import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, Package, CreditCard, FileText, Settings, Store } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const SideBar = () => {
  const { shop } = useShop();
  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/customers', icon: Users, label: 'Customers' },
    { path: '/products', icon: Package, label: 'Products' },
    { path: '/invoice', icon: CreditCard, label: 'Invoice' },
    { path: '/reports', icon: FileText, label: 'Reports' },
    { path: '/settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <div className="w-64 bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800 h-full flex flex-col">
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-cyan-600 dark:bg-cyan-500 rounded-lg flex items-center justify-center dark:glow-cyan">
            <Store className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg text-gray-900 dark:text-gray-100">{shop?.shopname || 'My Shop'}</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">CRM System</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
                isActive
                  ? 'bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 font-medium dark:glow-cyan border-l-2 border-cyan-500'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900'
              }`
            }
          >
            <item.icon className="h-5 w-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default SideBar;
