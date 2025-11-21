
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './services/store';
import Splash from './pages/Splash';
import Onboarding from './pages/Onboarding';
import AuthPage from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import History from './pages/History';
import { LayoutDashboard, PieChart, User, History as HistoryIcon } from 'lucide-react';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children?: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-gray-900 dark:text-white">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};

// Navigation Bar Component
const NavBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 px-2 py-3 grid grid-cols-5 items-end z-50 pb-safe transition-colors duration-300">
      <button 
        onClick={() => navigate('/dashboard')}
        className={`flex flex-col items-center space-y-1 pb-1 ${isActive('/dashboard') ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`}
      >
        <LayoutDashboard size={24} strokeWidth={isActive('/dashboard') ? 2.5 : 2} />
        <span className="text-[10px] font-medium">Home</span>
      </button>

      <button 
        onClick={() => navigate('/history')}
        className={`flex flex-col items-center space-y-1 pb-1 ${isActive('/history') ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`}
      >
        <HistoryIcon size={24} strokeWidth={isActive('/history') ? 2.5 : 2} />
        <span className="text-[10px] font-medium">History</span>
      </button>
      
      <div className="relative -top-6 flex justify-center">
        <button 
          onClick={() => navigate('/dashboard?add=true')}
          className="bg-indigo-600 text-white p-4 rounded-full shadow-lg shadow-indigo-200 dark:shadow-none hover:scale-105 transition-transform"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
      </div>

      <button 
        onClick={() => navigate('/analytics')}
        className={`flex flex-col items-center space-y-1 pb-1 ${isActive('/analytics') ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`}
      >
        <PieChart size={24} strokeWidth={isActive('/analytics') ? 2.5 : 2} />
        <span className="text-[10px] font-medium">Stats</span>
      </button>

      <button 
        onClick={() => navigate('/profile')}
        className={`flex flex-col items-center space-y-1 pb-1 ${isActive('/profile') ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`}
      >
        <User size={24} strokeWidth={isActive('/profile') ? 2.5 : 2} />
        <span className="text-[10px] font-medium">Profile</span>
      </button>
    </div>
  );
};

const AppLayout = ({ children }: { children?: React.ReactNode }) => {
  const { user } = useAuth();
  const location = useLocation();
  const showNav = user && location.pathname !== '/splash' && location.pathname !== '/onboarding' && location.pathname !== '/auth';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 max-w-md mx-auto shadow-2xl relative overflow-hidden transition-colors duration-300">
      <main className={`h-full overflow-y-auto ${showNav ? 'pb-24' : ''}`}>
        {children}
      </main>
      {showNav && <NavBar />}
    </div>
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/splash" replace />} />
      <Route path="/splash" element={<Splash />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/history" 
        element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/analytics" 
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/profile" 
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
};

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <AppLayout>
          <AppRoutes />
        </AppLayout>
      </AuthProvider>
    </HashRouter>
  );
}