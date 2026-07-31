import { useAppContext } from '../context/AppContext';
import { X, Wallet, ShieldCheck, PieChart } from 'lucide-react';

export function WalletSummaryModal() {
  const { isWalletModalOpen, setWalletModalOpen, transactions, formatCurrency, creditCards } = useAppContext();

  if (!isWalletModalOpen) return null;

  const cashBalance = transactions.filter(t => !t.account || t.account === 'cash').reduce((acc, curr) => acc + curr.amount, 0);
  const totalDebt = creditCards.reduce((acc, curr) => acc + curr.balance, 0);
  const netWorth = cashBalance - totalDebt;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm px-4">
      <div className="bg-surface-container rounded-3xl w-full max-w-md p-6 border border-outline-variant/30 shadow-2xl animate-fade-in relative">
        <button 
          onClick={() => setWalletModalOpen(false)}
          className="absolute right-4 top-4 p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-primary/10 rounded-2xl">
            <Wallet className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-on-surface">Wallet Summary</h2>
            <p className="text-xs text-on-surface-variant">Your total financial snapshot</p>
          </div>
        </div>
        
        <div className="space-y-4 mb-6">
          <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 flex justify-between items-center">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1">Cash Balance</p>
              <p className="text-xl font-bold text-on-surface font-numeric">{formatCurrency(cashBalance)}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary-container/20 flex items-center justify-center text-primary">
              <PieChart className="w-5 h-5" />
            </div>
          </div>
          
          <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 flex justify-between items-center">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1">Total Debt</p>
              <p className="text-xl font-bold text-error font-numeric">{formatCurrency(totalDebt)}</p>
            </div>
          </div>
        </div>

        <div className="bg-primary-container/10 p-5 rounded-2xl border border-primary/20 mb-6 text-center">
          <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Net Worth</p>
          <p className="text-3xl font-bold text-primary font-numeric">{formatCurrency(netWorth)}</p>
        </div>

        <div className="flex items-center justify-center gap-2 pt-2 opacity-50">
          <ShieldCheck className="w-4 h-4 text-on-surface-variant" />
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Local Data Vault</span>
        </div>
      </div>
    </div>
  );
}
