import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { LogIn, Store } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = React.useState({ email: '', password: '' });
  const { login, loading, isAuthenticated } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login({ email: formData.email, password: formData.password });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-950 rounded-xl shadow-lg dark:shadow-cyan-500/10 border border-gray-200 dark:border-gray-800 p-8 w-full max-w-md">
        <div className="flex items-center justify-center mb-6">
          <div className="h-12 w-12 bg-cyan-600 dark:bg-cyan-500 rounded-lg flex items-center justify-center dark:glow-cyan">
            <Store className="h-7 w-7 text-white" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center mb-2 text-gray-900 dark:text-gray-100">Welcome Back</h2>
        <p className="text-center text-gray-500 dark:text-gray-400 mb-6 font-mono text-sm">Login to your CRM</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:border-cyan-500 dark:focus:border-cyan-400 focus:outline-none text-gray-900 dark:text-gray-100 font-mono"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-600 dark:bg-cyan-500 text-white py-2 rounded-lg hover:bg-cyan-700 dark:hover:bg-cyan-600 dark:hover:glow-cyan transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <LogIn className="h-5 w-5" />
            {loading ? 'Processing...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/register')}
            className="text-cyan-600 dark:text-cyan-400 hover:underline text-sm"
          >
            Don't have an account? Register Shop
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
