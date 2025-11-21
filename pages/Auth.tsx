
import React, { useState } from 'react';
import { useAuth } from '../services/store';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User, Smartphone } from 'lucide-react';
import { isDemoMode } from '../services/firebase';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      alert("Login Failed. Please check your credentials.");
    }
    setLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signup(email, password, name, phone);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert("Signup Failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center p-6 transition-colors duration-300">
      <div className="neumorphic p-8 w-full max-w-md mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2 transition-colors">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 transition-colors">{isLogin ? 'Login to manage your expenses' : 'Start your financial journey'}</p>

        <form onSubmit={isLogin ? handleLogin : handleSignup}>
          {!isLogin && (
            <>
              <div className="mb-4 relative">
                <User className="absolute left-4 top-3.5 text-gray-400" size={20} />
                <input 
                  type="text" placeholder="Full Name" 
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white border-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500 outline-none transition-all"
                  value={name} onChange={e => setName(e.target.value)}
                  required
                />
              </div>
              <div className="mb-4 relative">
                <Smartphone className="absolute left-4 top-3.5 text-gray-400" size={20} />
                <input 
                  type="tel" placeholder="Mobile Number" 
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white border-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500 outline-none transition-all"
                  value={phone} onChange={e => setPhone(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="mb-4 relative">
            <Mail className="absolute left-4 top-3.5 text-gray-400" size={20} />
            <input 
              type="email" placeholder="Email Address" 
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white border-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500 outline-none transition-all"
              value={email} onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-6 relative">
            <Lock className="absolute left-4 top-3.5 text-gray-400" size={20} />
            <input 
              type="password" placeholder="Password" 
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white border-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500 outline-none transition-all"
              value={password} onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {isLogin && (
             <div className="flex justify-end mb-6">
               <button type="button" className="text-sm text-indigo-500 dark:text-indigo-400 font-medium">Forgot Password?</button>
             </div>
          )}

          <button 
            type="submit"
            className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 active:scale-95 transition-all"
            disabled={loading}
          >
            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Create Account')}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button 
              onClick={() => { setIsLogin(!isLogin); }} 
              className="text-indigo-600 dark:text-indigo-400 font-bold ml-1"
            >
              {isLogin ? 'Sign Up' : 'Login'}
            </button>
          </p>
        </div>
        
        {isDemoMode && (
           <div className="mt-6 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-lg text-xs text-amber-700 dark:text-amber-400 text-center">
             ⚠️ Demo Mode: No API Keys found. Data will be saved locally.
           </div>
        )}
      </div>
    </div>
  );
}