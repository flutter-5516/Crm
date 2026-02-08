import React, { useEffect, useState } from 'react';
import { Mail, Phone, MoreVertical, Plus, Search, Edit, Trash2, X } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import CreateCustomer from './CreateCustomer';

const Customers = () => {
  const { customers, getCustomers, addCustomer, updateCustomer, deleteCustomer, searchCustomer, loading } = useCustomer();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', address: '' });

  useEffect(() => {
    getCustomers();
  }, []);

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim().length > 0) {
      try {
        await searchCustomer(query);
      } catch (err) {
        console.error(err);
      }
    } else {
      await getCustomers();
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addCustomer(formData);
      setShowAddModal(false);
      setFormData({ name: '', phone: '', email: '', address: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await updateCustomer(selectedCustomer._id, formData);
      setShowEditModal(false);
      setSelectedCustomer(null);
      setFormData({ name: '', phone: '', email: '', address: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      await deleteCustomer(id);
    }
  };

  const openEditModal = (customer) => {
    setSelectedCustomer(customer);
    setFormData({ name: customer.name, phone: customer.phone, email: customer.email || '', address: customer.address || '' });
    setShowEditModal(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Customers</h1>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={searchQuery}
              onChange={handleSearch}
              className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono text-sm"
            />
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-cyan-600 dark:bg-cyan-500 text-white px-4 py-2 rounded-lg hover:bg-cyan-700 dark:hover:bg-cyan-600 dark:hover:glow-cyan transition-all font-medium flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </button>
        </div>
      </div>
      
      {loading ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading...</div>
      ) : customers.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">No customers found</div>
      ) : (
        <div className="bg-white dark:bg-black rounded-lg shadow dark:shadow-none border border-gray-200 dark:border-gray-800 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase font-mono">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {customers.map(customer => (
                <tr key={customer._id} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-cyan-600 dark:bg-cyan-500 flex items-center justify-center text-white font-semibold">
                        {customer.name.charAt(0)}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{customer.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      {customer.email && (
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 font-mono">
                          <Mail className="h-4 w-4 mr-2" />
                          {customer.email}
                        </div>
                      )}
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 font-mono">
                        <Phone className="h-4 w-4 mr-2" />
                        {customer.phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEditModal(customer)} className="text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300">
                        <Edit className="h-5 w-5" />
                      </button>
                      <button onClick={() => handleDelete(customer._id)} className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300">
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-950 rounded-xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{showAddModal ? 'Add Customer' : 'Edit Customer'}</h2>
              <button onClick={() => { setShowAddModal(false); setShowEditModal(false); }} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={showAddModal ? handleAdd : handleEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Name</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone</label>
                <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address</label>
                <textarea value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} rows={3} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100" />
              </div>
              <button type="submit" disabled={loading} className="w-full bg-cyan-600 dark:bg-cyan-500 text-white py-2 rounded-lg hover:bg-cyan-700 dark:hover:bg-cyan-600 dark:hover:glow-cyan transition-all font-medium disabled:opacity-50">
                {loading ? 'Saving...' : showAddModal ? 'Add Customer' : 'Update Customer'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
