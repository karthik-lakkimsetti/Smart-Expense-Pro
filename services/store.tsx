
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Expense, Category } from '../types';
import { isDemoMode, auth, db } from './firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc, setDoc, updateDoc } from 'firebase/firestore';
import { DEMO_DELAY } from '../constants';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  expenses: Expense[];
  isDarkMode: boolean;
  toggleTheme: () => void;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string, phone: string) => Promise<void>;
  logout: () => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'userId'>) => Promise<void>;
  updateExpense: (expense: Expense) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  updateSalary: (amount: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children?: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // --- THEME MANAGEMENT ---
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const newMode = !prev;
      if (newMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
      return newMode;
    });
  };

  // --- DEMO MODE HELPERS ---
  const getDemoUser = () => {
    const u = localStorage.getItem('demo_user');
    return u ? JSON.parse(u) : null;
  };
  const getDemoExpenses = () => {
    const e = localStorage.getItem('demo_expenses');
    return e ? JSON.parse(e) : [];
  };

  // Initialize Auth State
  useEffect(() => {
    if (isDemoMode) {
      const u = getDemoUser();
      setUser(u);
      if (u) setExpenses(getDemoExpenses());
      setLoading(false);
    } else {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: any) => {
        if (firebaseUser) {
           // Fetch user salary profile
           setUser({
             uid: firebaseUser.uid,
             email: firebaseUser.email,
             displayName: firebaseUser.displayName,
             phoneNumber: firebaseUser.phoneNumber,
             salary: 5000 // Default or fetched
           });
           // Fetch expenses
           await fetchExpenses(firebaseUser.uid);
        } else {
          setUser(null);
          setExpenses([]);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, []);

  const fetchExpenses = async (uid: string) => {
    if(isDemoMode) return;
    try {
      const q = query(collection(db, 'expenses'), where('userId', '==', uid));
      const querySnapshot = await getDocs(q);
      const loaded: Expense[] = [];
      querySnapshot.forEach((doc: any) => {
        loaded.push({ id: doc.id, ...doc.data() } as Expense);
      });
      setExpenses(loaded.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (e) {
      console.error("Error fetching expenses", e);
    }
  };

  const login = async (email: string, pass: string) => {
    if (isDemoMode) {
      await new Promise(r => setTimeout(r, DEMO_DELAY));
      const u = { uid: 'demo-123', email, displayName: 'Demo User', phoneNumber: '1234567890', salary: 5000 };
      localStorage.setItem('demo_user', JSON.stringify(u));
      setUser(u);
      // Load dummy expenses if empty
      const existing = getDemoExpenses();
      if (existing.length === 0) {
        const dummies: Expense[] = [
           { id: '1', userId: 'demo-123', amount: 45, category: Category.Food, date: new Date().toISOString(), note: 'Lunch' },
           { id: '2', userId: 'demo-123', amount: 120, category: Category.Shopping, date: new Date().toISOString(), note: 'New Shoes' }
        ];
        localStorage.setItem('demo_expenses', JSON.stringify(dummies));
        setExpenses(dummies);
      } else {
        setExpenses(existing);
      }
    } else {
      await signInWithEmailAndPassword(auth, email, pass);
    }
  };

  const signup = async (email: string, pass: string, name: string, phone: string) => {
    if (isDemoMode) {
      await new Promise(r => setTimeout(r, DEMO_DELAY));
      const u = { uid: 'demo-' + Date.now(), email, displayName: name, phoneNumber: phone, salary: 0 };
      localStorage.setItem('demo_user', JSON.stringify(u));
      setUser(u);
      setExpenses([]);
    } else {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(cred.user, { displayName: name });
      // Save extra fields to Firestore
      await setDoc(doc(db, 'users', cred.user.uid), {
        email,
        displayName: name,
        phoneNumber: phone,
        salary: 0,
        uid: cred.user.uid
      });
    }
  };

  const logout = async () => {
    if (isDemoMode) {
      localStorage.removeItem('demo_user');
      setUser(null);
      setExpenses([]);
    } else {
      await signOut(auth);
    }
  };

  const addExpense = async (expenseData: Omit<Expense, 'id' | 'userId'>) => {
    if (!user) return;
    const newExpense = { ...expenseData, userId: user.uid };
    
    if (isDemoMode) {
      const e = { ...newExpense, id: Math.random().toString(36).substr(2, 9) };
      const updated = [e, ...expenses];
      setExpenses(updated);
      localStorage.setItem('demo_expenses', JSON.stringify(updated));
    } else {
      const docRef = await addDoc(collection(db, 'expenses'), newExpense);
      setExpenses(prev => [{ ...newExpense, id: docRef.id }, ...prev]);
    }
  };

  const updateExpense = async (updatedExpense: Expense) => {
    if (!user) return;
    
    if (isDemoMode) {
      const updatedList = expenses.map(e => e.id === updatedExpense.id ? updatedExpense : e);
      setExpenses(updatedList);
      localStorage.setItem('demo_expenses', JSON.stringify(updatedList));
    } else {
      const { id, ...data } = updatedExpense;
      // @ts-ignore
      await updateDoc(doc(db, 'expenses', id), data);
      setExpenses(prev => prev.map(e => e.id === id ? updatedExpense : e));
    }
  };

  const deleteExpense = async (id: string) => {
    if (isDemoMode) {
      const updated = expenses.filter(e => e.id !== id);
      setExpenses(updated);
      localStorage.setItem('demo_expenses', JSON.stringify(updated));
    } else {
      await deleteDoc(doc(db, 'expenses', id));
      setExpenses(prev => prev.filter(e => e.id !== id));
    }
  };

  const updateSalary = async (amount: number) => {
    if (!user) return;
    const updatedUser = { ...user, salary: amount };
    setUser(updatedUser);
    
    if (isDemoMode) {
      localStorage.setItem('demo_user', JSON.stringify(updatedUser));
    } else {
      // In real app update firestore user doc
      // await updateDoc(doc(db, 'users', user.uid), { salary: amount });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, expenses, isDarkMode, toggleTheme, login, signup, logout, addExpense, updateExpense, deleteExpense, updateSalary }}>
      {children}
    </AuthContext.Provider>
  );
};