import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, CreditCardInfo, Category } from '../types';

interface AppContextType {
  theme: 'light' | 'dark';
  colorPalette: string;
  setColorPalette: (color: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  currency: string;
  setCurrency: (curr: string) => void;
  formatCurrency: (amount: number) => string;
  getCurrencySymbol: () => string;
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, tx: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  editingTransaction: Transaction | null;
  setEditingTransaction: (tx: Transaction | null) => void;
  autoRecur: boolean;
  setAutoRecur: (val: boolean) => void;
  biometric: boolean;
  setBiometric: (val: boolean) => void;
  isAddModalOpen: boolean;
  setAddModalOpen: (val: boolean) => void;
  isUnlocked: boolean;
  setUnlocked: (val: boolean) => void;
  passcode: string | null;
  setPasscode: (val: string | null) => void;
  isManageCategoriesOpen: boolean;
  setManageCategoriesOpen: (val: boolean) => void;
  isAddCardModalOpen: boolean;
  setAddCardModalOpen: (val: boolean) => void;
  isWalletModalOpen: boolean;
  setWalletModalOpen: (val: boolean) => void;
  payCardModalState: {isOpen: boolean, cardId: string | null};
  setPayCardModalState: (val: {isOpen: boolean, cardId: string | null}) => void;
  creditCards: CreditCardInfo[];
  addCreditCard: (card: Omit<CreditCardInfo, 'id'>) => void;
  payCreditCard: (cardId: string, amount: number) => void;
  deleteCreditCard: (cardId: string) => void;
  categories: Category[];
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Omit<Category, 'id'>) => void;
  deleteCategory: (id: string) => void;
  savingsGoal: number;
  setSavingsGoal: (val: number) => void;
  profile: { name: string; email: string; avatar: string; offlineReady: boolean };
  setProfile: (val: { name: string; email: string; avatar: string; offlineReady: boolean }) => void;
  monthCycleDay: number;
  setMonthCycleDay: (val: number) => void;
  isDateInCurrentCycle: (dateString: string) => boolean;
  getCycleDetails: (dateString: string) => { month: number, year: number, key: string };
  clearAllData: () => void;
  resetToDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [colorPalette, setColorPalette] = useState('blue');
  const [currency, setCurrency] = useState('INR');
  const [savingsGoal, setSavingsGoal] = useState(5000);
  const [autoRecur, setAutoRecur] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [passcode, setPasscode] = useState<string | null>(null);
  const [isUnlocked, setUnlocked] = useState(false);
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [isManageCategoriesOpen, setManageCategoriesOpen] = useState(false);
  const [isAddCardModalOpen, setAddCardModalOpen] = useState(false);
  const [isWalletModalOpen, setWalletModalOpen] = useState(false);
  const [payCardModalState, setPayCardModalState] = useState<{isOpen: boolean, cardId: string | null}>({isOpen: false, cardId: null});
  
  // Try to load initial state from localStorage
  const loadInitialState = <T,>(key: string, defaultVal: T): T => {
    try {
      const saved = localStorage.getItem('monthly-tracker-state');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed[key] !== undefined) return parsed[key];
      }
    } catch (e) {}
    return defaultVal;
  };

  const [profile, setProfile] = useState<{ name: string; email: string; avatar: string; offlineReady: boolean }>(loadInitialState('profile', {
    name: 'Financial Sovereign',
    email: 'sovereign@vault.vellum',
    avatar: '',
    offlineReady: true
  }));

  const [transactions, setTransactions] = useState<Transaction[]>(loadInitialState('transactions', [
    { id: '1', title: 'Whole Foods Market', subtitle: 'Today • 12:45 PM', amount: -142.50, date: new Date().toISOString(), category: '#food', icon: 'Utensils', type: 'expense', account: 'cash' },
    { id: '2', title: 'Uber Trip', subtitle: 'Yesterday • 08:30 PM', amount: -24.90, date: new Date().toISOString(), category: '#transport', icon: 'Car', type: 'expense', account: 'cash' },
    { id: '3', title: 'Tech Corp Salary', subtitle: '2 days ago', amount: 4800.00, date: new Date().toISOString(), category: '#income', icon: 'Briefcase', type: 'income', account: 'cash' },
    { id: '4', title: 'Cloud Electric', subtitle: 'Nov 28, 2023', amount: -89.00, date: new Date().toISOString(), category: '#utilities', icon: 'Zap', type: 'expense', account: 'cash' },
  ]));

  const [creditCards, setCreditCards] = useState<CreditCardInfo[]>(loadInitialState('creditCards', [
    { id: '1', name: 'Infinite Silver', balance: 4281.40, dueAmount: 85.00, dueDate: '2023-11-18', billingCycleDay: 1, limit: 10000 }
  ]));

  const [categories, setCategories] = useState<Category[]>(loadInitialState('categories', [
    { id: '1', name: 'Housing', icon: 'Home', budget: 1800, tags: ['#rent', '#utilities'], group: 'Essential' },
    { id: '2', name: 'Food & Dining', icon: 'Utensils', budget: 600, tags: ['#groceries', '#eatout'], group: 'Essential' },
    { id: '3', name: 'Transportation', icon: 'Car', budget: 400, tags: ['#fuel', '#maintenance'], group: 'Essential' },
    { id: '4', name: 'Entertainment', icon: 'Briefcase', budget: 250, tags: ['#streaming', '#events'], group: 'Leisure' },
    { id: '5', name: 'Health', icon: 'Zap', budget: 300, tags: ['#gym', '#medical'], group: 'Savings' },
    { id: '6', name: 'Shopping', icon: 'ShoppingBag', budget: 200, tags: ['#clothing'], group: 'Leisure' },
  ]));

  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [monthCycleDay, setMonthCycleDay] = useState(1);

  const getCycleDetails = (dateString: string) => {
    const txDate = new Date(dateString);
    let year = txDate.getFullYear();
    let month = txDate.getMonth();
    let day = txDate.getDate();
    
    if (day >= monthCycleDay && monthCycleDay > 1) {
      month += 1;
      if (month > 11) {
        month = 0;
        year++;
      }
    }
    return { month, year, key: `${year}-${month}` };
  };

  const isDateInCurrentCycle = (dateString: string) => {
    const current = getCycleDetails(new Date().toISOString());
    const txDetails = getCycleDetails(dateString);
    return current.key === txDetails.key;
  };

  // Rehydrate basic settings
  useEffect(() => {
    try {
      const saved = localStorage.getItem('monthly-tracker-state');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.theme) setTheme(parsed.theme);
        if (parsed.colorPalette) setColorPalette(parsed.colorPalette);
        if (parsed.currency) setCurrency(parsed.currency);
        if (parsed.savingsGoal !== undefined) setSavingsGoal(parsed.savingsGoal);
        if (parsed.autoRecur !== undefined) setAutoRecur(parsed.autoRecur);
        if (parsed.biometric !== undefined) setBiometric(parsed.biometric);
        if (parsed.passcode !== undefined) setPasscode(parsed.passcode);
        if (parsed.monthCycleDay !== undefined) setMonthCycleDay(parsed.monthCycleDay);
      }
    } catch (e) {}
  }, []);

  // Persist state to localStorage on any change
  useEffect(() => {
    const state = {
      theme, colorPalette, currency, savingsGoal, autoRecur, biometric, passcode, monthCycleDay,
      transactions, creditCards, categories, profile
    };
    localStorage.setItem('monthly-tracker-state', JSON.stringify(state));
  }, [theme, colorPalette, currency, savingsGoal, autoRecur, biometric, passcode, monthCycleDay, transactions, creditCards, categories, profile]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    // Remove old theme classes
    document.documentElement.classList.remove('theme-blue', 'theme-green', 'theme-purple', 'theme-orange', 'theme-pink');
    
    // Add new theme class
    document.documentElement.classList.add(`theme-${colorPalette}`);
  }, [theme, colorPalette]);

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    setTransactions([{ ...tx, id: Math.random().toString() }, ...transactions]);
    
    if (tx.type === 'expense' && tx.account && tx.account !== 'cash') {
      setCreditCards(cards => cards.map(c => {
        if (c.id === tx.account) {
          const txDate = new Date(tx.date);
          const isBeforeCycle = txDate.getDate() < c.billingCycleDay;
          return {
            ...c,
            balance: c.balance + Math.abs(tx.amount),
            dueAmount: isBeforeCycle ? c.dueAmount + Math.abs(tx.amount) : c.dueAmount
          };
        }
        return c;
      }));
    }
  };

  const updateTransaction = (id: string, tx: Omit<Transaction, 'id'>) => {
    // Basic update - doesn't handle reversing old credit card balance if changed
    setTransactions(txs => txs.map(t => t.id === id ? { ...t, ...tx } : t));
  };

  const addCreditCard = (card: Omit<CreditCardInfo, 'id'>) => {
    setCreditCards([{ ...card, id: Math.random().toString() }, ...creditCards]);
  };

  const payCreditCard = (cardId: string, amount: number) => {
    setCreditCards(cards => cards.map(c => 
      c.id === cardId ? { 
        ...c, 
        balance: Math.max(0, c.balance - amount),
        dueAmount: Math.max(0, c.dueAmount - amount)
      } : c
    ));
    
    // Log transaction for the payment
    const card = creditCards.find(c => c.id === cardId);
    if (card) {
      addTransaction({
        title: `Payment: ${card.name}`,
        subtitle: `Today • ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        amount: -amount,
        date: new Date().toISOString(),
        category: '#payment',
        icon: 'Banknote',
        type: 'expense',
        account: 'cash'
      });
    }
  };

  const deleteTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (tx) {
      if (tx.type === 'expense' && tx.account && tx.account !== 'cash') {
        // Reverse credit card balance
        setCreditCards(cards => cards.map(c => {
          if (c.id === tx.account) {
            const txDate = new Date(tx.date);
            const isBeforeCycle = txDate.getDate() < c.billingCycleDay;
            return {
              ...c,
              balance: Math.max(0, c.balance - Math.abs(tx.amount)),
              dueAmount: isBeforeCycle ? Math.max(0, c.dueAmount - Math.abs(tx.amount)) : c.dueAmount
            };
          }
          return c;
        }));
      }
    }
    setTransactions(txs => txs.filter(t => t.id !== id));
  };

  const deleteCreditCard = (cardId: string) => {
    setCreditCards(cards => cards.filter(c => c.id !== cardId));
  };

  const addCategory = (category: Omit<Category, 'id'>) => {
    setCategories([{ ...category, id: Math.random().toString() }, ...categories]);
  };

  const updateCategory = (id: string, category: Omit<Category, 'id'>) => {
    setCategories(cats => cats.map(c => c.id === id ? { ...c, ...category } : c));
  };

  const deleteCategory = (id: string) => {
    setCategories(cats => cats.filter(c => c.id !== id));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getCurrencySymbol = () => {
    return (0).toLocaleString('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).replace(/\d/g, '').trim();
  };

  const clearAllData = () => {
    const defaultCats: Category[] = [
      { id: '1', name: 'Housing', icon: 'Home', budget: 0, tags: ['#rent', '#utilities'], group: 'Essential' },
      { id: '2', name: 'Food & Dining', icon: 'Utensils', budget: 0, tags: ['#groceries', '#eatout'], group: 'Essential' },
      { id: '3', name: 'Transportation', icon: 'Car', budget: 0, tags: ['#fuel', '#maintenance'], group: 'Essential' },
      { id: '4', name: 'Entertainment', icon: 'Briefcase', budget: 0, tags: ['#streaming', '#events'], group: 'Leisure' },
      { id: '5', name: 'Health', icon: 'Zap', budget: 0, tags: ['#gym', '#medical'], group: 'Savings' },
      { id: '6', name: 'Shopping', icon: 'ShoppingBag', budget: 0, tags: ['#clothing'], group: 'Leisure' },
    ];
    const defaultProf = {
      name: 'Financial Sovereign',
      email: 'sovereign@vault.vellum',
      avatar: '',
      offlineReady: true
    };

    setTransactions([]);
    setCreditCards([]);
    setSavingsGoal(0);
    setPasscode(null);
    setBiometric(false);
    setProfile(defaultProf);
    setCategories(defaultCats);

    const emptyState = {
      theme,
      colorPalette,
      currency,
      savingsGoal: 0,
      autoRecur: true,
      biometric: false,
      passcode: null,
      monthCycleDay: 1,
      transactions: [],
      creditCards: [],
      categories: defaultCats,
      profile: defaultProf
    };

    try {
      localStorage.setItem('monthly-tracker-state', JSON.stringify(emptyState));
    } catch (e) {}
  };

  const resetToDemoData = () => {
    try {
      localStorage.removeItem('monthly-tracker-state');
    } catch (e) {}
    window.location.reload();
  };

  return (
    <AppContext.Provider value={{
      theme, setTheme, colorPalette, setColorPalette, currency, setCurrency, formatCurrency, getCurrencySymbol, 
      transactions, addTransaction, updateTransaction, deleteTransaction, editingTransaction, setEditingTransaction, autoRecur, setAutoRecur, 
      biometric, setBiometric, passcode, setPasscode, isUnlocked, setUnlocked, isAddModalOpen, setAddModalOpen,
      isManageCategoriesOpen, setManageCategoriesOpen,
      isAddCardModalOpen, setAddCardModalOpen, creditCards, addCreditCard, payCreditCard, deleteCreditCard,
      isWalletModalOpen, setWalletModalOpen,
      payCardModalState, setPayCardModalState,
      categories, addCategory, updateCategory, deleteCategory,
      savingsGoal, setSavingsGoal, profile, setProfile,
      monthCycleDay, setMonthCycleDay, isDateInCurrentCycle, getCycleDetails,
      clearAllData, resetToDemoData
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}
