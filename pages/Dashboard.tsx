
import React, { useState, useMemo } from 'react';
import { useAuth } from '../services/store';
import { Category, Expense } from '../types';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../constants';
import { Plus, Calendar, Trash2, Edit2, TrendingDown, Wallet, Sparkles } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

export default function Dashboard() {
  const { user, expenses, addExpense, updateExpense, deleteExpense, updateSalary } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Local State
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSalary, setEditingSalary] = useState(false);
  const [salaryInput, setSalaryInput] = useState(user?.salary?.toString() || '0');

  // Add/Edit Expense Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState<Category>(Category.Food);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Filter Logic
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });
  }, [expenses, selectedMonth, selectedYear]);

  const totalSpent = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const balance = (user?.salary || 0) - totalSpent;

  // Handle Save (Add or Update)
  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    
    if (editingId && user) {
      await updateExpense({
        id: editingId,
        userId: user.uid,
        amount: parseFloat(amount),
        category: cat,
        note: note || cat,
        date: new Date(date).toISOString()
      });
    } else {
      await addExpense({
        amount: parseFloat(amount),
        category: cat,
        note: note || cat,
        date: new Date(date).toISOString()
      });
    }
    closeModal();
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingId(null);
    setSearchParams({}); // clear url param
    setAmount('');
    setNote('');
    setCat(Category.Food);
    setDate(new Date().toISOString().split('T')[0]);
  };

  // Sync modal with URL (supports ?add=true or ?editId=xyz)
  React.useEffect(() => {
    const editIdParam = searchParams.get('editId');
    const addParam = searchParams.get('add');

    if (editIdParam) {
      const exp = expenses.find(e => e.id === editIdParam);
      if (exp) {
        setEditingId(exp.id);
        setAmount(exp.amount.toString());
        setCat(exp.category);
        setNote(exp.note);
        setDate(exp.date.split('T')[0]);
        setShowAddModal(true);
      }
    } else if (addParam === 'true') {
      setEditingId(null);
      setAmount('');
      setNote('');
      setCat(Category.Food);
      setDate(new Date().toISOString().split('T')[0]);
      setShowAddModal(true);
    } else {
      setShowAddModal(false);
    }
  }, [searchParams, expenses]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleSalaryUpdate = () => {
    updateSalary(parseFloat(salaryInput));
    setEditingSalary(false);
  };

  const openEditModal = (expense: Expense) => {
    setSearchParams({ editId: expense.id });
  };

  // Get first name safely
  const firstName = user?.displayName ? user.displayName.split(' ')[0] : 'User';

  return (
    <div className="p-6 pb-32 transition-colors duration-300">
      {/* Greeting & Filters */}
      <div className="flex justify-between items-end mb-6 mt-2">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Hi, {firstName}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Here's your spending overview</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-2 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="bg-transparent font-semibold text-gray-700 dark:text-gray-200 outline-none text-sm"
          >
            {months.map((m, i) => <option key={i} value={i} className="dark:bg-gray-800">{m.substring(0, 3)}</option>)}
          </select>
        </div>
      </div>

      {/* Salary / Balance Card */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200 dark:shadow-none mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
        
        <div className="flex flex-col space-y-4 relative z-10">
          <div className="flex justify-between items-start">
             <div>
               <p className="text-indigo-100 text-xs font-medium uppercase tracking-wider mb-1">Total Balance</p>
               <h2 className="text-3xl font-bold">₹{balance.toLocaleString('en-IN')}</h2>
             </div>
             <div className="text-right">
               <p className="text-indigo-100 text-xs font-medium uppercase tracking-wider mb-1">Monthly Income</p>
               {editingSalary ? (
                 <div className="flex items-center space-x-2">
                   <input 
                     type="number" 
                     value={salaryInput} 
                     onChange={e => setSalaryInput(e.target.value)}
                     className="w-20 text-black rounded px-1 text-sm"
                     autoFocus
                   />
                   <button onClick={handleSalaryUpdate} className="bg-white text-indigo-600 p-1 rounded text-xs font-bold">OK</button>
                 </div>
               ) : (
                 <div onClick={() => {setEditingSalary(true); setSalaryInput(user?.salary?.toString() || '0')}} className="flex items-center justify-end space-x-1 cursor-pointer">
                   <h3 className="text-xl font-semibold">₹{user?.salary?.toLocaleString('en-IN') || 0}</h3>
                   <Edit2 size={12} className="opacity-70" />
                 </div>
               )}
             </div>
          </div>
          
          <div className="flex items-center justify-between pt-2 border-t border-indigo-400 border-opacity-30">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-white bg-opacity-20 rounded-lg">
                <TrendingDown size={16} />
              </div>
              <div>
                <p className="text-xs text-indigo-100">Spent</p>
                <p className="font-semibold text-sm">₹{totalSpent.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <div className="text-xs text-indigo-200 bg-indigo-800 bg-opacity-30 px-2 py-1 rounded-lg">
              {filteredExpenses.length} transactions
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights Teaser */}
      {filteredExpenses.length > 0 && (
        <div className="mb-6 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 p-4 rounded-xl flex items-start space-x-3">
          <Sparkles className="text-indigo-500 dark:text-indigo-300 flex-shrink-0 mt-1" size={20} />
          <div>
            <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-200">AI Insight</h3>
            <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-1">
              You've spent {(totalSpent / (user?.salary || 1) * 100).toFixed(0)}% of your salary. Check Analytics for more details!
            </p>
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Transactions</h3>
        {filteredExpenses.length === 0 ? (
          <div className="text-center py-10 text-gray-400 dark:text-gray-500">
            <Wallet size={48} className="mx-auto mb-2 opacity-20" />
            <p>No expenses this month.</p>
            <button onClick={() => setSearchParams({ add: 'true' })} className="text-indigo-500 dark:text-indigo-400 font-semibold mt-2">Add First Expense</button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredExpenses.map(expense => (
              <div key={expense.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm flex items-center justify-between transition-colors">
                <div className="flex items-center space-x-4">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
                    style={{ backgroundColor: `${CATEGORY_COLORS[expense.category]}20` }}
                  >
                    {CATEGORY_ICONS[expense.category]}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 dark:text-white">{expense.category}</h4>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{expense.note} • {new Date(expense.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <p className="font-bold text-gray-800 dark:text-gray-200 text-lg">-₹{expense.amount.toLocaleString('en-IN')}</p>
                  <div className="flex space-x-3 mt-1">
                    <button 
                      onClick={() => openEditModal(expense)}
                      className="text-xs text-indigo-400 opacity-70 hover:opacity-100 flex items-center"
                    >
                      <Edit2 size={12} className="mr-1" /> Edit
                    </button>
                    <button 
                      onClick={() => deleteExpense(expense.id)}
                      className="text-xs text-red-400 opacity-50 hover:opacity-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center animate-in fade-in backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-t-3xl sm:rounded-2xl p-6 animate-in slide-in-from-bottom duration-300 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">{editingId ? 'Edit Expense' : 'Add Expense'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">✕</button>
            </div>
            <form onSubmit={handleSaveExpense}>
              <div className="mb-4">
                <label className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Amount</label>
                <div className="flex items-center border-b-2 border-gray-200 dark:border-gray-700 focus-within:border-indigo-500 py-2">
                  <span className="text-2xl font-bold text-gray-400 mr-2">₹</span>
                  <input 
                    type="number" 
                    placeholder="0" 
                    className="w-full text-3xl font-bold outline-none text-gray-800 dark:text-white bg-transparent"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    autoFocus
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase mb-2 block">Category</label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.values(Category).map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setCat(c)}
                      className={`flex flex-col items-center p-2 rounded-xl border transition-colors ${cat === c ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : 'border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-700'}`}
                    >
                      <span className="text-xl mb-1">{CATEGORY_ICONS[c]}</span>
                      <span className="text-[10px] font-medium">{c}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex space-x-4 mb-6">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase mb-1 block">Date</label>
                  <input 
                    type="date" 
                    className="w-full bg-gray-50 dark:bg-gray-700 dark:text-white rounded-lg p-3 text-sm outline-none"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                  />
                </div>
                <div className="flex-[2]">
                  <label className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase mb-1 block">Note</label>
                  <input 
                    type="text" 
                    placeholder="What is this for?" 
                    className="w-full bg-gray-50 dark:bg-gray-700 dark:text-white rounded-lg p-3 text-sm outline-none"
                    value={note}
                    onChange={e => setNote(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-indigo-200 dark:shadow-none active:scale-95 transition-all">
                {editingId ? 'Update Expense' : 'Save Expense'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
