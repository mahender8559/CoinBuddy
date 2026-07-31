import { useState, useEffect, FormEvent } from 'react';
import { useAppContext } from '../context/AppContext';
import { X, CreditCard } from 'lucide-react';
import { CreditCardInfo } from '../types';

export function PayCardModal() {
  const { payCardModalState, setPayCardModalState, creditCards, payCreditCard, formatCurrency } = useAppContext();
  const [amount, setAmount] = useState('');
  
  const selectedCard = creditCards.find(c => c.id === payCardModalState.cardId);

  useEffect(() => {
    if (selectedCard) {
      setAmount(selectedCard.dueAmount.toString());
    }
  }, [selectedCard]);

  if (!payCardModalState.isOpen || !selectedCard) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    payCreditCard(selectedCard.id, Number(amount) || 0);
    setPayCardModalState({ isOpen: false, cardId: null });
    setAmount('');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm px-4">
      <div className="bg-surface-container rounded-3xl w-full max-w-md p-6 border border-outline-variant/30 shadow-2xl animate-fade-in relative">
        <button 
          onClick={() => setPayCardModalState({ isOpen: false, cardId: null })}
          className="absolute right-4 top-4 p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-primary-container/20 rounded-2xl text-primary">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-on-surface">Pay Credit Card</h2>
            <p className="text-xs text-on-surface-variant">{selectedCard.name}</p>
          </div>
        </div>

        <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-on-surface-variant">Outstanding Balance</span>
            <span className="text-sm font-bold text-on-surface font-numeric">{formatCurrency(selectedCard.balance)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-on-surface-variant">Due Amount</span>
            <span className="text-sm font-bold text-on-surface font-numeric">{formatCurrency(selectedCard.dueAmount)}</span>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Payment Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-numeric">
                {formatCurrency(0).replace(/[0-9.,]/g, '').trim()}
              </span>
              <input 
                type="number"
                step="0.01"
                required
                max={selectedCard.balance}
                value={amount}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setAmount(isNaN(val) ? '' : e.target.value);
                }}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl py-3 pl-10 pr-4 text-on-surface font-numeric focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                placeholder="0.00"
              />
            </div>
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => setAmount(selectedCard.dueAmount.toString())}
                className="text-xs bg-surface-container-high hover:bg-surface-variant px-3 py-1 rounded-full text-on-surface transition-colors"
              >
                Due Amount
              </button>
              <button
                type="button"
                onClick={() => setAmount(selectedCard.balance.toString())}
                className="text-xs bg-surface-container-high hover:bg-surface-variant px-3 py-1 rounded-full text-on-surface transition-colors"
              >
                Full Balance
              </button>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-primary hover:bg-primary/90 text-on-primary font-bold py-3.5 rounded-xl transition-colors mt-2"
          >
            Confirm Payment
          </button>
        </form>
      </div>
    </div>
  );
}
