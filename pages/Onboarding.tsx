
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, PieChart, TrendingUp, ShieldCheck } from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    title: "Track daily expenses easily",
    desc: "Log every transaction in seconds and categorize them automatically.",
    icon: <TrendingUp size={64} className="text-indigo-500" />,
    bg: "bg-blue-50 dark:bg-blue-900/20"
  },
  {
    id: 2,
    title: "Understand spending patterns",
    desc: "Visualize where your money goes with beautiful and interactive charts.",
    icon: <PieChart size={64} className="text-purple-500" />,
    bg: "bg-purple-50 dark:bg-purple-900/20"
  },
  {
    id: 3,
    title: "Financial Assistant AI",
    desc: "Get smart insights and saving tips powered by Google Gemini.",
    icon: <ShieldCheck size={64} className="text-emerald-500" />,
    bg: "bg-emerald-50 dark:bg-emerald-900/20"
  }
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const finishOnboarding = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    navigate('/auth');
  };

  const next = () => {
    if (current < SLIDES.length - 1) setCurrent(current + 1);
    else finishOnboarding();
  };

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-900 transition-colors duration-300">
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className={`p-10 rounded-full ${SLIDES[current].bg} mb-8 transition-colors duration-500`}>
          {SLIDES[current].icon}
        </div>
        <h2 className="text-2xl font-bold text-center text-gray-800 dark:text-white mb-4 h-16 transition-colors">{SLIDES[current].title}</h2>
        <p className="text-center text-gray-500 dark:text-gray-400 leading-relaxed h-20 transition-colors">
          {SLIDES[current].desc}
        </p>
      </div>

      <div className="p-8 w-full">
        <div className="flex justify-center space-x-2 mb-8">
          {SLIDES.map((_, idx) => (
            <div key={idx} className={`h-2 rounded-full transition-all duration-300 ${idx === current ? 'w-8 bg-indigo-600' : 'w-2 bg-gray-300 dark:bg-gray-700'}`} />
          ))}
        </div>

        <div className="flex justify-between items-center">
          <button onClick={finishOnboarding} className="text-gray-400 dark:text-gray-500 font-medium text-sm px-4 py-2">
            Skip
          </button>
          <button 
            onClick={next}
            className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none active:scale-95 transition-all"
          >
            <span>{current === SLIDES.length - 1 ? 'Get Started' : 'Next'}</span>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}