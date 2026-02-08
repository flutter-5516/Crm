import React, { useEffect, useState } from 'react';
import { Edit, Trash2, Plus, Search, X } from 'lucide-react';
import { useProduct } from '../context/ProductContext';
import { useUser } from '../context/UserContext';

const Products = () => {
  const { products, getProducts, addProduct, updateProduct, deleteProduct, searchProducts, loading } = useProduct();
  const { user } = useUser();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({ 
    name: '', 
    sku: '', 
    category: '',
    brand: '',
    unit: 'piece',
    costPrice: 0, 
    sellingPrice: 0,
    gstRate: 0,
    stockQty: 0, 
    minStockLevel: 5
  });

  const isOwner = user?.role === 'owner';

  useEffect(() => {
    getProducts();
  }, []);

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim().length > 0) {
      try {
        await searchProducts(query);
      } catch (err) {
        console.error(err);
      }
    } else {
      await getProducts();
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addProduct(formData);
      setShowAddModal(false);
      setFormData({ name: '', sku: '',  category: '', brand: '', unit: 'piece', costPrice: 0, sellingPrice: 0, gstRate: 0, stockQty: 0, minStockLevel: 5 });
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await updateProduct(selectedProduct._id, formData);
      setShowEditModal(false);
      setSelectedProduct(null);
      setFormData({ name: '', sku: '',  category: '', brand: '', unit: 'piece', costPrice: 0, sellingPrice: 0, gstRate: 0, stockQty: 0, minStockLevel: 5 });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await deleteProduct(id);
    }
  };

  const openEditModal = (product) => {
    setSelectedProduct(product);
    setFormData({ 
      name: product.name, 
      sku: product.sku,
      category: product.category || '',
      brand: product.brand || '',
      unit: product.unit || 'piece',
      costPrice: product.costPrice, 
      sellingPrice: product.sellingPrice,
      gstRate: product.gstRate || 0,
      stockQty: product.stockQty, 
      minStockLevel: product.minStockLevel || 5
    });
    setShowEditModal(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Products</h1>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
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
            Add Product
          </button>
        </div>
      </div>
      
      {loading ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">No products found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map(product => (
            <div key={product._id} className="bg-white dark:bg-gray-950 rounded-xl shadow-sm dark:shadow-none border border-gray-200 dark:border-gray-800 p-4 hover:shadow-md dark:hover:border-cyan-500/50 transition-all">
              <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-gray-100">{product.name}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-2 font-mono">{product.category || 'General'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-mono">SKU: {product.sku}</p>
              <div className="flex justify-between items-center mb-3">
                <span className="text-xl font-bold text-gray-900 dark:text-gray-100 font-mono">₹{product.sellingPrice}</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  product.stockQty > product.minStockLevel ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-400' :
                  product.stockQty > 0 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-400' :
                  'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400'
                }`}>
                  {product.stockQty > product.minStockLevel ? 'In Stock' : product.stockQty > 0 ? 'Low Stock' : 'Out of Stock'}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 font-mono">Stock: {product.stockQty}</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => openEditModal(product)}
                  className="flex-1 bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 py-2 rounded-lg hover:bg-cyan-100 dark:hover:bg-cyan-900 flex items-center justify-center gap-2 border border-cyan-200 dark:border-cyan-800 transition-all"
                >
                  <Edit className="h-4 w-4" />
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(product._id)}
                  className="flex-1 bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 py-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900 flex items-center justify-center gap-2 border border-red-200 dark:border-red-800 transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-950 rounded-xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{showAddModal ? 'Add Product' : 'Edit Product'}</h2>
              <button onClick={() => { 
                setShowAddModal(false); 
                setShowEditModal(false); 
                setFormData({ name: '', sku: '',  category: '', brand: '', unit: 'piece', costPrice: 0, sellingPrice: 0, mrp: 0, gstRate: 0, stockQty: 0, minStockLevel: 5 });
              }} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={showAddModal ? handleAdd : handleEdit} className="space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Name *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">SKU *</label>
                <input type="text" value={formData.sku} onChange={(e) => setFormData({...formData, sku: e.target.value})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                  <input type="text" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Brand</label>
                  <input type="text" value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Unit</label>
                <select value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100">
                  <option value="piece">Piece</option>
                  <option value="kg">Kilogram</option>
                  <option value="liter">Liter</option>
                  <option value="meter">Meter</option>
                  <option value="meter">Other</option>
                </select>
              </div>
              {isOwner && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cost Price *</label>
                  <input type="number" step="0.01" value={formData.costPrice} onChange={(e) => setFormData({...formData, costPrice: Number(e.target.value)})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono" required />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Selling Price *</label>
                <input type="number" step="0.01" value={formData.sellingPrice} onChange={(e) => setFormData({...formData, sellingPrice: Number(e.target.value)})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">GST Rate (%)</label>
                <select value={formData.gstRate} onChange={(e) => setFormData({...formData, gstRate: Number(e.target.value)})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100">
                  <option value={0}>0%</option>
                  <option value={5}>5%</option>
                  <option value={18}>18%</option>
                  <option value={28}>28%</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Stock Quantity *</label>
                  <input type="number" value={formData.stockQty} onChange={(e) => setFormData({...formData, stockQty: Number(e.target.value)})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Min Stock Level *</label>
                  <input type="number" value={formData.minStockLevel} onChange={(e) => setFormData({...formData, minStockLevel: Number(e.target.value)})} className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono" required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-cyan-600 dark:bg-cyan-500 text-white py-2 rounded-lg hover:bg-cyan-700 dark:hover:bg-cyan-600 dark:hover:glow-cyan transition-all font-medium disabled:opacity-50">
                {loading ? 'Saving...' : showAddModal ? 'Add Product' : 'Update Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
