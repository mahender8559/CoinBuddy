import { Plus, Wifi, CreditCard, Banknote, CheckCircle2, HardDrive, Calendar, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export function Cards() {
  const { formatCurrency, creditCards, setAddCardModalOpen, setPayCardModalState, deleteCreditCard } = useAppContext();
  
  const totalDebt = creditCards.reduce((acc, curr) => acc + curr.balance, 0);
  const totalDueAmount = creditCards.reduce((acc, curr) => acc + curr.dueAmount, 0);
  const nextDueDate = creditCards.length > 0 
    ? creditCards.map(c => new Date(c.dueDate)).sort((a, b) => a.getTime() - b.getTime())[0]
    : null;

  return (
    <div className="space-y-6 pb-24 md:pb-0 animate-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-start gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-on-surface mb-1">Credit Cards</h2>
          <p className="text-sm text-on-surface-variant">Manage your accounts and upcoming payments</p>
        </div>
        <button 
          onClick={() => setAddCardModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-on-primary px-4 py-2.5 rounded-xl flex items-center gap-2 font-medium shrink-0 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Card
        </button>
      </div>

      {creditCards.length === 0 ? (
        <div className="bg-surface-container-low rounded-3xl p-12 text-center border border-outline-variant/30 mt-6 flex flex-col items-center">
          <CreditCard className="w-16 h-16 text-on-surface-variant opacity-50 mb-4" />
          <h3 className="text-lg font-semibold text-on-surface">No Credit Cards</h3>
          <p className="text-on-surface-variant text-sm mt-2 max-w-xs">Add a credit card to track your balance and upcoming due dates.</p>
          <button 
            onClick={() => setAddCardModalOpen(true)}
            className="mt-6 bg-surface-container-high hover:bg-surface-variant text-on-surface px-6 py-2.5 rounded-xl font-medium transition-colors"
          >
            Add your first card
          </button>
        </div>
      ) : (
        <>
          {/* Featured Card */}
          <div className="bg-primary-container text-on-primary-container rounded-3xl p-6 relative overflow-hidden shadow-lg border border-primary-container/50 hover:border-primary/50 transition-colors mt-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest opacity-80 mb-1">Preferred Rewards</p>
                <h3 className="text-lg font-bold">{creditCards[0].name}</h3>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => deleteCreditCard(creditCards[0].id)}
                  className="p-1.5 hover:bg-on-primary-container/10 rounded-full transition-colors opacity-80 hover:opacity-100 text-error hover:text-error"
                  title="Delete Card"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
                <Wifi className="w-6 h-6 opacity-80 rotate-90" />
              </div>
            </div>
            
            <div className="mb-8">
              <p className="text-sm opacity-80 mb-1">Outstanding Balance</p>
              <div className="flex items-end justify-between">
                <p className="text-4xl font-bold font-numeric tracking-tight">{formatCurrency(creditCards[0].balance)}</p>
                {creditCards[0].limit && (
                  <p className="text-sm opacity-80 font-numeric mb-1">Limit: {formatCurrency(creditCards[0].limit)}</p>
                )}
              </div>
              {creditCards[0].limit && (
                <div className="w-full bg-on-primary-container/20 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="bg-on-primary-container h-full rounded-full transition-all" 
                    style={{ width: `${Math.min((creditCards[0].balance / creditCards[0].limit) * 100, 100)}%` }}
                  ></div>
                </div>
              )}
            </div>

            <div className="border-t border-on-primary-container/10 pt-4 flex justify-between items-end">
              <div>
                <p className="text-xs opacity-80 mb-1">Due Amount</p>
                <p className="text-lg font-medium font-numeric">{formatCurrency(creditCards[0].dueAmount)}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs opacity-80 mb-1">Due Date</p>
                  <div className="bg-on-primary-container text-primary-container px-3 py-1 rounded-full text-sm font-bold">
                    {new Date(creditCards[0].dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </div>
                </div>
                <button
                  onClick={() => setPayCardModalState({isOpen: true, cardId: creditCards[0].id})}
                  className="bg-on-primary-container text-primary-container px-4 py-2 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity"
                >
                  Pay
                </button>
              </div>
            </div>
          </div>

          {/* All Accounts */}
          {creditCards.length > 1 && (
            <div className="pt-4">
              <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-4 ml-1">Other Accounts</h3>
              <div className="bg-surface-container rounded-2xl border border-outline-variant/30 overflow-hidden divide-y divide-outline-variant/20">
                {creditCards.slice(1).map(card => (
                  <div key={card.id} className="flex items-center justify-between p-4 hover:bg-surface-container-high transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-surface-container-highest flex items-center justify-center shrink-0">
                        <CreditCard className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-on-surface">{card.name}</p>
                        <p className="text-xs text-on-surface-variant mt-0.5">Due: {new Date(card.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} (Cycle: {card.billingCycleDay})</p>
                        {card.limit && (
                          <div className="w-full max-w-[150px] bg-surface-container-highest h-1 rounded-full mt-2 overflow-hidden">
                            <div 
                              className="bg-primary h-full rounded-full transition-all" 
                              style={{ width: `${Math.min((card.balance / card.limit) * 100, 100)}%` }}
                            ></div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium text-on-surface font-numeric">{formatCurrency(card.balance)}</p>
                        {card.limit && <p className="text-[10px] text-on-surface-variant font-numeric mt-0.5">Limit: {formatCurrency(card.limit)}</p>}
                        <p className="text-xs text-on-surface-variant font-numeric mt-0.5">Due: {formatCurrency(card.dueAmount)}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => setPayCardModalState({isOpen: true, cardId: card.id})}
                          className="bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors"
                        >
                          Pay
                        </button>
                        <button
                          onClick={() => deleteCreditCard(card.id)}
                          className="text-error/80 hover:text-error hover:bg-error/10 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary Bento */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container-low rounded-2xl p-5 border border-outline-variant/30">
              <p className="text-xs font-medium text-on-surface-variant mb-3">Total Debt</p>
              <p className="text-2xl font-bold font-numeric text-error mb-4">{formatCurrency(totalDebt)}</p>
              <div className="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden">
                <div className="bg-error h-full w-[60%] rounded-full"></div>
              </div>
            </div>
            
            <div className="bg-surface-container-low rounded-2xl p-5 border border-outline-variant/30 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-on-surface-variant mb-3">Next Due</p>
                <p className="text-2xl font-bold font-numeric text-primary mb-4">{formatCurrency(totalDueAmount)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-on-surface-variant" />
                <span className="text-[10px] font-bold text-on-surface uppercase tracking-widest">
                  {nextDueDate ? nextDueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Footer Note */}
      <div className="flex items-center justify-center gap-2 pt-8 pb-4 opacity-50">
        <HardDrive className="w-3.5 h-3.5 text-on-surface-variant" />
        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Local Storage Encryption Active</span>
      </div>
    </div>
  );
}
