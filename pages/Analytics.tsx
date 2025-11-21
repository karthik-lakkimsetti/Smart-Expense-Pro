
import React, { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../services/store';
import { getFinancialInsights } from '../services/geminiService';
import { CATEGORY_COLORS } from '../constants';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Sparkles, AlertCircle } from 'lucide-react';

export default function Analytics() {
  const { user, expenses } = useAuth();
  const [activeTab, setActiveTab] = useState<'category' | 'daily' | 'trend'>('category');
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const filteredExpenses = expenses; // Can add filtering here later

  // 1. Category Data for Pie Chart
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredExpenses.forEach(e => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return Object.keys(map).map(k => ({ name: k, value: map[k] }));
  }, [filteredExpenses]);

  // 2. Daily Data for Bar Chart
  const dailyData = useMemo(() => {
    const map: Record<string, number> = {};
    // Get last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      map[key] = 0;
    }
    filteredExpenses.forEach(e => {
      const key = e.date.split('T')[0];
      if (map[key] !== undefined) map[key] += e.amount;
    });
    return Object.keys(map).map(k => ({ name: k.substring(5), value: map[k] }));
  }, [filteredExpenses]);

  // Fetch AI Insights
  const handleGetInsights = async () => {
    setLoadingAi(true);
    const text = await getFinancialInsights(expenses, user?.salary || 0);
    setAiInsight(text);
    setLoadingAi(false);
  };

  const renderChart = () => {
    if (filteredExpenses.length === 0) return <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-600">No data available</div>;

    if (activeTab === 'category') {
      return (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  // @ts-ignore
                  <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#8884d8'} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} 
                contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-4">
             {categoryData.map(d => (
               <div key={d.name} className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                  {/* @ts-ignore */}
                 <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: CATEGORY_COLORS[d.name] }}></div>
                 {d.name}: ₹{d.value.toLocaleString('en-IN')}
               </div>
             ))}
          </div>
        </div>
      );
    }

    if (activeTab === 'daily') {
        return (
            <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailyData}>
                        <XAxis dataKey="name" fontSize={10} stroke="#9ca3af" />
                        <Tooltip 
                          formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} 
                          contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                        />
                        <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        );
    }

    if (activeTab === 'trend') {
        // Mock trend data logic or reuse daily
        return (
            <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-gray-700" />
                        <XAxis dataKey="name" fontSize={10} stroke="#9ca3af" />
                        <Tooltip 
                          formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                          contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                        />
                        <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} dot={{r: 4}} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        );
    }
  };

  return (
    <div className="p-6 pb-24 min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Analytics</h2>

      {/* Tabs */}
      <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-6 transition-colors">
        {['Category', 'Daily', 'Trend'].map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t.toLowerCase() as any)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === t.toLowerCase() ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Chart Container */}
      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-lg rounded-2xl p-4 mb-8 transition-colors duration-300">
         {renderChart()}
      </div>

      {/* AI Section */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-2xl p-6 text-white relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-indigo-500 rounded-full blur-3xl opacity-30"></div>
          
          <div className="flex items-center space-x-2 mb-4 relative z-10">
             <Sparkles className="text-yellow-300" />
             <h3 className="font-bold text-lg">Gemini AI Insights</h3>
          </div>

          {aiInsight ? (
            <div className="bg-white bg-opacity-10 p-4 rounded-xl backdrop-blur-sm relative z-10 animate-in fade-in">
               <p className="text-sm leading-relaxed opacity-90 whitespace-pre-line">{aiInsight}</p>
               <button onClick={() => setAiInsight(null)} className="mt-3 text-xs text-indigo-300 hover:text-white">Refresh</button>
            </div>
          ) : (
            <div className="relative z-10">
               <p className="text-sm opacity-70 mb-4">Get personalized advice on your spending habits powered by Google Gemini.</p>
               <button 
                 onClick={handleGetInsights}
                 disabled={loadingAi}
                 className="w-full bg-white text-indigo-900 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors disabled:opacity-70"
               >
                 {loadingAi ? 'Analyzing...' : 'Analyze My Spending'}
               </button>
            </div>
          )}
      </div>
    </div>
  );
}