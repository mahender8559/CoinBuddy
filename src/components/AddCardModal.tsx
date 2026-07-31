import { useState, FormEvent } from 'react';
import { useAppContext } from '../context/AppContext';
import { X } from 'lucide-react';

export function AddCardModal() {
  const { isAddCardModalOpen, setAddCardModalOpen, addCreditCard } = useAppContext();
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [dueAmount, setDueAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [billingCycleDay, setBillingCycleDay] = useState('1');
  const [limit, setLimit] = useState('');

  if (!isAddCardModalOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name || !balance || !dueDate || !limit) return;

    addCreditCard({
      name,
      balance: Math.abs(Number(balance) || 0),
      dueAmount: Math.abs(Number(dueAmount) || 0),
      dueDate,
      billingCycleDay: parseInt(billingCycleDay, 10) || 1,
      limit: Math.abs(Number(limit) || 0)
    });
    
    setAddCardModalOpen(false);
    setName('');
    setBalance('');
    setDueAmount('');
    setDueDate('');
    setBillingCycleDay('1');
    setLimit('');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm px-4">
      <div className="bg-surface-container rounded-3xl w-full max-w-md p-6 border border-outline-variant/30 shadow-2xl animate-fade-in relative">
        <button 
          onClick={() => setAddCardModalOpen(false)}
          className="absolute right-4 top-4 p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        
        <h2 className="text-xl font-bold text-on-surface mb-6">Add Credit Card</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Card Name</label>
            <input 
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl py-3 px-4 text-on-surface focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
              placeholder="e.g. Infinite Silver"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Credit Limit</label>
            <input 
              type="number"
              step="0.01"
              required
              value={limit}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setLimit(isNaN(val) ? '' : e.target.value);
              }}
              className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl py-3 px-4 text-on-surface font-numeric focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
              placeholder="e.g. 5000"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Current Balance</label>
              <input 
                type="number"
                step="0.01"
                required
                value={balance}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setBalance(isNaN(val) ? '' : e.target.value);
                }}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl py-3 px-4 text-on-surface font-numeric focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Due Amount</label>
              <input 
                type="number"
                step="0.01"
                value={dueAmount}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setDueAmount(isNaN(val) ? '' : e.target.value);
                }}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl py-3 px-4 text-on-surface font-numeric focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Next Due Date</label>
              <input 
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl py-3 px-4 text-on-surface focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Billing Cycle Day</label>
              <input 
                type="number"
                min="1"
                max="31"
                required
                value={billingCycleDay}
                onChange={(e) => setBillingCycleDay(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl py-3 px-4 text-on-surface font-numeric focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                placeholder="e.g. 15"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-primary hover:bg-primary/90 text-on-primary font-bold py-3.5 rounded-xl transition-colors mt-2"
          >
            Add Card
          </button>
        </form>
      </div>
    </div>
  );
}
