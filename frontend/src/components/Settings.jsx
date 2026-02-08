import React from 'react';
import { useUser } from '../context/UserContext';
import { useShop } from '../context/ShopContext';
import { Store, User, Mail, Phone } from 'lucide-react';

const Settings = () => {
  const { user } = useUser();
  const { shop } = useShop();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Settings</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-950 rounded-xl shadow-sm dark:shadow-none border border-gray-200 dark:border-gray-800 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 bg-cyan-600 dark:bg-cyan-500 rounded-lg flex items-center justify-center dark:glow-cyan">
              <Store className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Shop Information</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-500 dark:text-gray-400">Shop Name</label>
              <p className="text-gray-900 dark:text-gray-100 font-medium">{shop?.shopname || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500 dark:text-gray-400">Owner Name</label>
              <p className="text-gray-900 dark:text-gray-100 font-medium">{shop?.ownerName || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500 dark:text-gray-400">Business Category</label>
              <p className="text-gray-900 dark:text-gray-100 font-medium capitalize">{shop?.businessCategory || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500 dark:text-gray-400">Address</label>
              <p className="text-gray-900 dark:text-gray-100 font-medium">
                {shop?.address ? `${shop.address.street}, ${shop.address.city}, ${shop.address.state} - ${shop.address.pincode}` : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-950 rounded-xl shadow-sm dark:shadow-none border border-gray-200 dark:border-gray-800 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 bg-cyan-600 dark:bg-cyan-500 rounded-lg flex items-center justify-center dark:glow-cyan">
              <User className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">User Profile</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-500 dark:text-gray-400">Name</label>
              <p className="text-gray-900 dark:text-gray-100 font-medium">{user?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500 dark:text-gray-400">Role</label>
              <p className="text-gray-900 dark:text-gray-100 font-medium capitalize">{user?.role || 'N/A'}</p>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              <p className="text-gray-900 dark:text-gray-100 font-mono text-sm">{user?.email || 'N/A'}</p>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              <p className="text-gray-900 dark:text-gray-100 font-mono text-sm">{user?.phone || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
