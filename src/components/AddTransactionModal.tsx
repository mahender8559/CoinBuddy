import { useState, FormEvent, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { X, Utensils, Car, Briefcase, Zap, Home, ShoppingBag, Banknote, Plus, ShieldCheck, Layers, ChevronUp, ChevronDown, Calendar as CalendarIcon, Edit3, Lock, CreditCard, Landmark, Check } from 'lucide-react';
import { icons } from '../icons';


export function AddTransactionModal() {
  const { isAddModalOpen, setAddModalOpen, addTransaction, updateTransaction, editingTransaction, setEditingTransaction, formatCurrency, getCurrencySymbol, creditCards, categories, setManageCategoriesOpen } = useAppContext();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [account, setAccount] = useState('cash');
  
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [isRecurring, setIsRecurring] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Set fields if editing
  useEffect(() => {
    if (editingTransaction && isAddModalOpen) {
      setTitle(editingTransaction.title);
      setAmount(Math.abs(editingTransaction.amount).toString());
      setType(editingTransaction.type);
      setAccount(editingTransaction.account || 'cash');
      setIsRecurring(editingTransaction.isRecurring || false);
      setDate(new Date(editingTransaction.date).toISOString().split('T')[0]);
      
      const catObj = categories.find(c => `#${c.name.toLowerCase().replace(/\s+/g, '')}` === editingTransaction.category);
      if (catObj) setCategoryId(catObj.id);
    } else if (isAddModalOpen) {
      setTitle('');
      setAmount('');
      setType('expense');
      setAccount('cash');
      setIsRecurring(false);
      setDate(new Date().toISOString().split('T')[0]);
      setCategoryId(categories[0]?.id || '');
    }
  }, [editingTransaction, isAddModalOpen, categories]);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isAddModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isAddModalOpen]);

  if (!isAddModalOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!amount) return;

    const categoryObj = categories.find(c => c.id === categoryId);
    const categoryName = categoryObj?.name || 'General';
    const iconName = categoryObj?.icon || 'ShoppingBag';
    const finalTitle = title.trim() || categoryName;

    const newTx = {
      title: finalTitle,
      subtitle: `${new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`,
      amount: type === 'expense' ? -Math.abs(Number(amount) || 0) : Math.abs(Number(amount) || 0),
      date: new Date(date).toISOString(),
      category: `#${categoryName.toLowerCase().replace(/\s+/g, '')}`,
      icon: iconName,
      type,
      account: type === 'income' ? 'cash' : account,
      isRecurring
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, newTx);
      setEditingTransaction(null);
    } else {
      addTransaction(newTx);
    }
    
    setAddModalOpen(false);
    setTitle('');
    setAmount('');
    setAccount('cash');
    setIsRecurring(false);
    setDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background animate-slide-up pb-safe">
      <div className="flex items-center justify-between p-4 border-b border-outline-variant/30">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold text-on-surface">{editingTransaction ? 'Edit Transaction' : 'Log Transaction'}</h2>
        </div>
        <button 
          onClick={() => {
            setAddModalOpen(false);
            setEditingTransaction(null);
          }}
          className="p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-full transition-colors"
        >
          <Layers className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-4 space-y-6">
          
          <div className="flex gap-2 p-1 bg-surface-container-low rounded-2xl border border-outline-variant/30">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${type === 'expense' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'}`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${type === 'income' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'}`}
            >
              Income
            </button>
          </div>

          <div className="flex flex-col items-center justify-center py-6">
            <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-4">AMOUNT</span>
            <div className="flex items-center justify-center gap-3">
              <span className="text-4xl md:text-5xl font-bold text-primary">{getCurrencySymbol()}</span>
              <input 
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setAmount(isNaN(val) ? '' : e.target.value);
                }}
                className="bg-transparent text-5xl md:text-6xl font-numeric font-bold text-on-surface focus:outline-none w-48 text-center placeholder:text-on-surface-variant/30"
                placeholder="0.00"
              />
              <div className="flex flex-col gap-1">
                <button type="button" onClick={() => setAmount(prev => (Number(prev || 0) + 1).toFixed(2))} className="bg-surface-container-high hover:bg-surface-variant p-1 rounded text-on-surface">
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setAmount(prev => Math.max(0, Number(prev || 0) - 1).toFixed(2))} className="bg-surface-container-high hover:bg-surface-variant p-1 rounded text-on-surface">
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-xs text-on-surface-variant">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Encrypted on-device only</span>
            </div>
          </div>

          <div className="bg-surface-container-low rounded-2xl border border-outline-variant/30 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">CATEGORY</h3>
              <span 
                className="text-sm font-semibold text-primary cursor-pointer hover:underline"
                onClick={() => {
                  setAddModalOpen(false);
                  setManageCategoriesOpen(true);
                }}
              >
                Edit
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {categories.map(c => {
                const Icon = icons[c.icon as keyof typeof icons] || ShoppingBag;
                const isSelected = categoryId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryId(c.id)}
                    className={`flex flex-col items-center justify-center gap-2 min-w-[90px] p-4 rounded-2xl transition-all ${isSelected ? 'bg-primary/20 border-primary/50 text-primary border' : 'bg-surface-container border border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'}`}
                  >
                    <Icon className="w-6 h-6" />
                    <span className="text-xs font-semibold">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {type === 'expense' && (
            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/30 p-5">
              <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-4">PAYMENT METHOD</h3>
              <div className="flex gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => setAccount('cash')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all ${account === 'cash' ? 'bg-primary/10 border-primary text-primary' : 'border-outline-variant/30 text-on-surface-variant hover:text-on-surface hover:bg-surface-container'}`}
                >
                  <Banknote className="w-4 h-4" />
                  <span className="text-sm font-semibold">Cash</span>
                </button>
                {creditCards.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setAccount(c.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all ${account === c.id ? 'bg-primary/10 border-primary text-primary' : 'border-outline-variant/30 text-on-surface-variant hover:text-on-surface hover:bg-surface-container'}`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span className="text-sm font-semibold">{c.name}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAccount('bank')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all ${account === 'bank' ? 'bg-primary/10 border-primary text-primary' : 'border-outline-variant/30 text-on-surface-variant hover:text-on-surface hover:bg-surface-container'}`}
                >
                  <Landmark className="w-4 h-4" />
                  <span className="text-sm font-semibold">Bank</span>
                </button>
              </div>
            </div>
          )}

          <div className="bg-surface-container-low rounded-2xl border border-outline-variant/30 p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-on-surface">Recurring</h3>
                <p className="text-xs text-on-surface-variant">Set monthly schedule</p>
              </div>
            </div>
            <button 
              type="button"
              onClick={() => setIsRecurring(!isRecurring)}
              className="shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none" style={{ backgroundColor: isRecurring ? 'var(--primary)' : 'var(--surface-container-highest)' }}
            >
              <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${isRecurring ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/30 p-5 relative">
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-3">DATE</label>
              <div className="flex flex-col gap-1 relative">
                <span className="text-base font-semibold text-on-surface">{new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                <input 
                  type="date" 
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </div>
              <CalendarIcon className="w-5 h-5 text-on-surface-variant absolute right-5 bottom-5 pointer-events-none" />
            </div>

            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/30 p-5 relative">
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-3">NOTES</label>
              <input 
                type="text" 
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Optional..."
                className="w-full bg-transparent text-base font-semibold text-on-surface focus:outline-none placeholder:text-on-surface-variant/50"
              />
              <Edit3 className="w-5 h-5 text-on-surface-variant absolute right-5 bottom-5 pointer-events-none" />
            </div>
          </div>

          <div className="pt-4 space-y-4">
            <button 
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-on-primary font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-2 text-lg"
            >
              <Lock className="w-5 h-5" /> Save Transaction
            </button>
            <p className="text-center text-xs text-on-surface-variant">Saved instantly to your secure local ledger.</p>
          </div>
        </form>
      </div>
    </div>
  );
}
