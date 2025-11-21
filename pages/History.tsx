
import React, { useState, useMemo } from 'react';
import { useAuth } from '../services/store';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../constants';
import { Search, Trash2, Calendar, Edit2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function History() {
  const { expenses, deleteExpense } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  // Group expenses by Month Year
  const groupedExpenses = useMemo(() => {
    const filtered = expenses.filter(e => 
      e.note.toLowerCase().includes(searchTerm.toLowerCase()) || 
      e.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const groups: Record<string, typeof expenses> = {};
    
    filtered.forEach(expense => {
      const date = new Date(expense.date);
      const key = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!groups[key]) groups[key] = [];
      groups[key].push(expense);
    });

    return groups;
  }, [expenses, searchTerm]);

  return (
    <div className="p-6 pb-32 min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">History</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">View all your past transactions</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Search transactions..." 
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white dark:bg-gray-800 text-gray-800 dark:text-white shadow-sm border-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500 outline-none transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Timeline List */}
      <div className="space-y-8">
        {Object.keys(groupedExpenses).length === 0 ? (
          <div className="text-center py-10 opacity-50">
            <Calendar size={48} className="mx-auto mb-2 text-gray-400" />
            <p className="text-gray-500 dark:text-gray-400">No transactions found</p>
          </div>
        ) : (
          Object.keys(groupedExpenses).map(monthKey => (
            <div key={monthKey} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3 ml-1 sticky top-0 bg-gray-50 dark:bg-gray-900 py-2 z-10">
                {monthKey}
              </h3>
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors duration-300">
                {groupedExpenses[monthKey].map((expense, index) => (
                  <div 
                    key={expense.id} 
                    className={`p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${index !== groupedExpenses[monthKey].length - 1 ? 'border-b border-gray-50 dark:border-gray-700' : ''}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                        style={{ backgroundColor: `${CATEGORY_COLORS[expense.category]}20` }}
                      >
                        {CATEGORY_ICONS[expense.category]}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 dark:text-white text-sm">{expense.category}</h4>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{expense.note} • {new Date(expense.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="font-bold text-gray-800 dark:text-gray-200 text-sm mb-1">-₹{expense.amount.toLocaleString('en-IN')}</span>
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => navigate(`/dashboard?editId=${expense.id}`)}
                          className="text-gray-300 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => {
                            if(window.confirm('Delete this expense?')) deleteExpense(expense.id);
                          }}
                          className="text-gray-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}