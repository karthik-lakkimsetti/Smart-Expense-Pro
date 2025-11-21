import { Category } from './types';

// NOTE: In a real production app, you would put your real Firebase config here.
// If these are empty, the app will fall back to "Demo Mode" using localStorage.
export const FIREBASE_CONFIG = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "",
  authDomain: "smartexpense-pro.firebaseapp.com",
  projectId: "smartexpense-pro",
  storageBucket: "smartexpense-pro.appspot.com",
  messagingSenderId: "00000000000",
  appId: "1:00000000000:web:00000000000000"
};

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.Food]: '#FF6B6B',
  [Category.Transport]: '#4ECDC4',
  [Category.Shopping]: '#FFE66D',
  [Category.Bills]: '#FF9F43',
  [Category.Entertainment]: '#A29BFE',
  [Category.Health]: '#FD79A8',
  [Category.Other]: '#B2BEC3',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  [Category.Food]: '🍔',
  [Category.Transport]: '🚗',
  [Category.Shopping]: '🛍️',
  [Category.Bills]: '🧾',
  [Category.Entertainment]: '🎬',
  [Category.Health]: '💊',
  [Category.Other]: '📦',
};

export const DEMO_DELAY = 800; // Simulate network delay