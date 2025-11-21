import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet } from 'lucide-react';

export default function Splash() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      // Check if user has seen onboarding before?
      const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
      if (hasSeenOnboarding) {
        navigate('/auth');
      } else {
        navigate('/onboarding');
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
      <div className={`transform transition-all duration-1000 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <div className="bg-white p-4 rounded-2xl shadow-2xl mb-4 mx-auto w-20 h-20 flex items-center justify-center">
          <Wallet size={40} className="text-indigo-600" />
        </div>
        <h1 className="text-3xl font-bold tracking-wide text-center">SmartExpense<br/><span className="font-light text-indigo-200">Pro</span></h1>
      </div>
    </div>
  );
}