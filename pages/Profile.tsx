
import React, { useState } from 'react';
import { useAuth } from '../services/store';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, LogOut, CreditCard, Save, Edit2, Moon, Sun } from 'lucide-react';

export default function Profile() {
  const { user, logout, updateSalary, isDarkMode, toggleTheme } = useAuth();
  const navigate = useNavigate();
  
  const [isEditingSalary, setIsEditingSalary] = useState(false);
  const [salaryInput, setSalaryInput] = useState(user?.salary?.toString() || '0');

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const handleSaveSalary = async () => {
    if (!salaryInput) return;
    await updateSalary(parseFloat(salaryInput));
    setIsEditingSalary(false);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-32 transition-colors duration-300">
      {/* Header Background */}
      <div className="bg-indigo-600 dark:bg-indigo-900 h-48 rounded-b-[3rem] relative shadow-lg shadow-indigo-200 dark:shadow-none transition-colors duration-300">
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
          <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full p-1 shadow-xl">
            <div className="w-full h-full bg-indigo-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {user?.displayName ? getInitials(user.displayName) : <User size={40} />}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16 px-6">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{user?.displayName || 'User'}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Member since {new Date().getFullYear()}</p>
        </div>

        <div className="space-y-4">
          {/* Contact Info */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors duration-300">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Contact Information</h3>
            
            <div className="flex items-center space-x-4 mb-4">
              <div className="bg-indigo-50 dark:bg-indigo-900/50 p-2 rounded-lg text-indigo-600 dark:text-indigo-400">
                <Mail size={20} />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs text-gray-400 dark:text-gray-500">Email</p>
                <p className="font-medium text-gray-800 dark:text-gray-200 truncate">{user?.email || 'Not linked'}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="bg-purple-50 dark:bg-purple-900/50 p-2 rounded-lg text-purple-600 dark:text-purple-400">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-gray-500">Mobile</p>
                <p className="font-medium text-gray-800 dark:text-gray-200">{user?.phoneNumber || 'Not linked'}</p>
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors duration-300">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">App Settings</h3>
            
            {/* Dark Mode Toggle */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-gray-700 text-yellow-400' : 'bg-orange-50 text-orange-500'}`}>
                  {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
                </div>
                <div>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Appearance</p>
                  <p className="font-medium text-gray-800 dark:text-gray-200">Dark Mode</p>
                </div>
              </div>
              
              <button 
                onClick={toggleTheme}
                className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors duration-300 ${isDarkMode ? 'bg-indigo-600' : 'bg-gray-300'}`}
              >
                <div 
                  className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-300 ${isDarkMode ? 'translate-x-5' : ''}`} 
                />
              </button>
            </div>

            {/* Financial Settings */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Financial Settings</h3>
              {!isEditingSalary && (
                <button onClick={() => setIsEditingSalary(true)} className="text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center">
                  <Edit2 size={12} className="mr-1" /> Edit
                </button>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <div className="bg-emerald-50 dark:bg-emerald-900/50 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
                <CreditCard size={20} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-400 dark:text-gray-500">Monthly Income</p>
                {isEditingSalary ? (
                  <div className="flex items-center space-x-2 mt-1">
                    <input
                      type="number"
                      value={salaryInput}
                      onChange={(e) => setSalaryInput(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-indigo-500 outline-none font-bold text-gray-800 dark:text-white"
                      autoFocus
                    />
                    <button onClick={handleSaveSalary} className="bg-indigo-600 text-white p-1.5 rounded-lg">
                      <Save size={16} />
                    </button>
                  </div>
                ) : (
                  <p className="font-bold text-gray-800 dark:text-gray-200 text-lg">₹{user?.salary?.toLocaleString('en-IN')}</p>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <button 
            onClick={handleLogout}
            className="w-full bg-red-50 dark:bg-red-900/20 text-red-500 py-4 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
          
          <div className="text-center pt-4">
            <p className="text-xs text-gray-300 dark:text-gray-600">Version 1.0.0 • SmartExpense Pro</p>
          </div>
        </div>
      </div>
    </div>
  );
}