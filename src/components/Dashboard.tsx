import { TrendingUp, Sparkles, ShieldCheck, ArrowDownRight, ArrowUpRight, Plus, PiggyBank, Bell, PlusSquare, Utensils, Car, Briefcase, Zap, CreditCard, ShoppingBag, Banknote, Home, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { motion } from 'motion/react';
import { AnimatedNumber } from './AnimatedNumber';
import { icons } from '../icons';


export function Dashboard() {
  const { transactions, formatCurrency, setAddModalOpen, creditCards, deleteTransaction, savingsGoal, categories, profile, setEditingTransaction, isDateInCurrentCycle } = useAppContext();

  const cashBalance = transactions.filter(t => !t.account || t.account === 'cash').reduce((acc, curr) => acc + curr.amount, 0);
  const totalDebt = creditCards.reduce((acc, curr) => acc + curr.balance, 0);
  const totalBalance = cashBalance - totalDebt;
  
  const currentMonthTxs = transactions.filter(t => isDateInCurrentCycle(t.date));
  
  const income = currentMonthTxs.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const expenses = currentMonthTxs
    .filter(t => {
      if (t.type !== 'expense') return false;
      const catObj = categories.find(c => `#${c.name.toLowerCase().replace(/\s+/g, '')}` === t.category || c.id === t.category);
      return catObj?.group !== 'Savings';
    })
    .reduce((acc, curr) => acc + Math.abs(curr.amount), 0);
  
  const totalMonthlyBudget = categories.filter(c => c.group !== "Savings").reduce((acc, c) => acc + (c.budget || 0), 0);
  const budgetProgress = totalMonthlyBudget > 0 ? (expenses / totalMonthlyBudget) * 100 : 0;
  const budgetStatus = budgetProgress <= 100 ? 'ON TRACK' : 'OVER BUDGET';

  const totalDueAmount = creditCards.reduce((acc, curr) => acc + curr.dueAmount, 0);
  const totalLimit = creditCards.reduce((acc, curr) => acc + curr.limit, 0);

  const totalCombinedSavings = transactions
    .filter(t => {
      const catObj = categories.find(c => `#${c.name.toLowerCase().replace(/\s+/g, '')}` === t.category || c.id === t.category);
      return catObj?.group === 'Savings';
    })
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  
  const currentMonthSavings = currentMonthTxs
    .filter(t => {
      const catObj = categories.find(c => `#${c.name.toLowerCase().replace(/\s+/g, '')}` === t.category || c.id === t.category);
      return catObj?.group === 'Savings';
    })
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  const prevTotalSavings = totalCombinedSavings - currentMonthSavings;
  const savingsTrendPercent = prevTotalSavings !== 0 ? (currentMonthSavings / Math.abs(prevTotalSavings)) * 100 : (currentMonthSavings > 0 ? 100 : 0);
  const isSavingsPositive = savingsTrendPercent >= 0;
  const formattedSavingsPercent = (isSavingsPositive ? '+' : '') + savingsTrendPercent.toFixed(1) + '%';

  const nextDueDate = creditCards.length > 0 
    ? creditCards.map(c => new Date(c.dueDate)).sort((a, b) => a.getTime() - b.getTime())[0]
    : null;

  // Trend logic
  const priorTxs = transactions.filter(t => !isDateInCurrentCycle(t.date));
  const hasPriorData = priorTxs.length > 0;

  const netCurrentMonth = currentMonthTxs.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0);
  const prevTotal = totalBalance - netCurrentMonth;
  const trendPercent = prevTotal !== 0 ? (netCurrentMonth / Math.abs(prevTotal)) * 100 : 0;
  const isPositive = trendPercent >= 0;
  const formattedPercent = (isPositive ? '+' : '') + trendPercent.toFixed(1) + '%';

  const firstName = profile?.name?.split(' ')[0] || 'there';
  let trendMessage = "";
  if (trendPercent > 5) {
    trendMessage = `Great job, ${firstName}! Your wealth is growing.`;
  } else if (trendPercent > 0) {
    trendMessage = `Steady progress this month, ${firstName}.`;
  } else if (trendPercent > -5) {
    trendMessage = `A slight dip, ${firstName}, but you're on track.`;
  } else {
    trendMessage = `Let's review your spending, ${firstName}, to bounce back.`;
  }

  // Savings Goal calculations
  const savingsProgress = savingsGoal > 0 ? Math.min(100, Math.round(Math.max(0, totalBalance) / savingsGoal * 100)) : 0;

  // Next recurring billing
  const recurringTxs = transactions.filter(t => t.isRecurring);
  const nextRecurring = recurringTxs.length > 0 ? recurringTxs[0] : null;

  return (
    <div className="space-y-6 animate-fade-in pb-24 md:pb-0">
      {/* Total Balance */}
      <section className="relative rounded-2xl p-6 bg-surface-container-low border border-outline-variant/50 shadow-lg">
        <div className="relative z-10">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Total Balance</p>
              <h2 className="text-4xl md:text-5xl text-primary font-numeric font-bold"><AnimatedNumber value={totalBalance} format={formatCurrency} /></h2>
            </div>
            {hasPriorData && (
              <div className={`bg-${isPositive ? 'primary' : 'error'}/10 p-2 rounded-lg`}>
                <TrendingUp className={`w-6 h-6 ${isPositive ? 'text-primary' : 'text-error'} ${isPositive ? '' : 'transform rotate-180'}`} />
              </div>
            )}
          </div>
          {hasPriorData && (
            <div className="mt-6 flex items-center gap-3">
              <div className={`flex items-center gap-1 ${isPositive ? 'text-primary' : 'text-error'} text-sm font-numeric font-medium`}>
                <TrendingUp className={`w-4 h-4 ${isPositive ? '' : 'transform rotate-180'}`} />
                {formattedPercent} this month
              </div>
              <div className="w-1 h-1 rounded-full bg-on-surface-variant"></div>
              <span className="text-sm text-on-surface-variant">{trendMessage}</span>
            </div>
          )}
        </div>
      </section>

      {/* Income/Expense */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl p-5 bg-surface-container border border-outline-variant/30 flex items-center justify-between hover:border-primary/50 transition-colors cursor-pointer">
          <div>
            <p className="text-sm text-on-surface-variant mb-1">Income</p>
            <p className="text-2xl text-primary font-numeric font-semibold">+<AnimatedNumber value={income} format={formatCurrency} /></p>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <ArrowDownRight className="w-6 h-6 text-primary" />
          </div>
        </div>
        <div className="rounded-2xl p-5 bg-surface-container border border-outline-variant/30 flex items-center justify-between hover:border-tertiary-container/50 transition-colors cursor-pointer">
          <div>
            <p className="text-sm text-on-surface-variant mb-1">Expenses</p>
            <p className="text-2xl text-tertiary-container font-numeric font-semibold"><AnimatedNumber value={expenses} format={formatCurrency} /></p>
          </div>
          <div className="w-12 h-12 rounded-full bg-tertiary-container/10 flex items-center justify-center">
            <ArrowUpRight className="w-6 h-6 text-tertiary-container" />
          </div>
        </div>
      </section>

      {/* Total Combined Savings */}
      <section className="bg-surface-container rounded-3xl p-6 border border-outline-variant/30 relative">
        <div className="flex justify-between items-start mb-6">
          <div className="relative z-10">
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">TOTAL COMBINED SAVINGS</p>
            <h2 className="text-4xl text-emerald-500 font-numeric font-bold"><AnimatedNumber value={totalCombinedSavings} format={formatCurrency} /></h2>
            <div className="mt-4 flex items-center gap-2">
              <div className="text-xs text-on-surface-variant">
                {hasPriorData && prevTotalSavings > 0 && (<p className={`flex items-center gap-1 ${isSavingsPositive ? 'text-emerald-500' : 'text-error'} font-medium`}><Sparkles className="w-3 h-3" /> {formattedSavingsPercent} this month</p>)}
              </div>
            </div>
          </div>
          <div className="relative z-10 bg-emerald-500/10 p-4 rounded-2xl">
             <ShieldCheck className="w-8 h-8 text-emerald-500" />
          </div>
        </div>
        
        <div className="relative z-10 space-y-4 pt-4 border-t border-outline-variant/20">
          {categories.filter(c => c.group === 'Savings').map(c => {
            const catTag = `#${c.name.toLowerCase().replace(/\s+/g, '')}`;
            const currentAmount = transactions.filter(t => t.type === 'expense' && (t.category === catTag || t.category === c.id)).reduce((acc, t) => acc + Math.abs(t.amount), 0);
            const target = c.budget || 0;
            const percent = target > 0 ? Math.min(100, (currentAmount / target) * 100) : 0;
            
            return (
              <div key={c.id}>
                <div className="flex justify-between items-end mb-2">
                  <span className="text-sm font-semibold text-on-surface">{c.name}</span>
                  <span className="text-sm font-numeric text-on-surface-variant"><AnimatedNumber value={currentAmount} format={formatCurrency} /> / <AnimatedNumber value={target} format={formatCurrency} /></span>
                </div>
                <div className="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden">
                  <motion.div className="bg-emerald-500 h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 1.5, ease: "easeOut" }}></motion.div>
                </div>
              </div>
            );
          })}
          {categories.filter(c => c.group === 'Savings').length === 0 && (
            <div className="text-sm text-on-surface-variant text-center py-2">No savings goals set.</div>
          )}
        </div>
        <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
          <ShieldCheck className="w-64 h-64 text-emerald-500 -mb-16 -mr-16" />
        </div>
      </section>

      {/* Credit Card Overview */}
      <motion.section 
        initial={{ opacity: 0, rotateX: 90 }}
        animate={{ opacity: 1, rotateX: 0 }}
        transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
        className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/30 relative group"
        style={{ perspective: 1000 }}
      >
        <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity">
          <svg width="140" height="140" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="-mb-8 -mr-8"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
        </div>
        <h4 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-6">Credit Card Overview</h4>
        <div className="flex justify-between items-end mb-1">
          <p className="text-sm text-on-surface-variant">Total Outstanding</p>
          <p className="text-xs text-on-surface-variant">Limit: <AnimatedNumber value={totalLimit} format={formatCurrency} /></p>
        </div>
        <p className="text-3xl font-bold font-numeric text-on-surface mb-4"><AnimatedNumber value={totalDebt} format={formatCurrency} /></p>
        
        {totalLimit > 0 && (
          <div className="w-full bg-surface-container-highest h-1.5 rounded-full mb-8 overflow-hidden relative z-10">
            <motion.div className="bg-primary h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${Math.min((totalDebt / totalLimit) * 100, 100)}%` }} transition={{ duration: 1.5, ease: "easeOut" }}></motion.div>
          </div>
        )}
        
        <div className="border-t border-outline-variant/20 pt-4 flex justify-between items-end relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider">Total Due Amount</p>
              {nextDueDate && nextDueDate.getTime() - new Date().getTime() < 7 * 24 * 60 * 60 * 1000 && (
                 <span className="bg-error/20 text-error px-2 py-0.5 rounded text-[9px] font-bold uppercase flex items-center gap-1">
                   <Bell className="w-3 h-3" /> Due Soon
                 </span>
              )}
            </div>
            <p className="text-sm text-on-surface font-medium">
              <AnimatedNumber value={totalDueAmount} format={formatCurrency} /> • Due {nextDueDate ? nextDueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'N/A'}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Budget Vs Actual */}
      <section className="bg-surface-container rounded-2xl p-6 border border-outline-variant/30 relative">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">BUDGET VS ACTUAL</h3>
          <span className={`px-3 py-1 ${budgetProgress <= 100 ? 'bg-primary/20 text-primary' : 'bg-error/20 text-error'} text-[10px] font-bold rounded-full uppercase tracking-wider`}>{budgetStatus}</span>
        </div>
        <div className="flex justify-between items-end mb-3">
          <div>
            <p className="text-xs text-on-surface-variant mb-1">Monthly Budget</p>
            <p className="text-xl font-bold font-numeric text-on-surface"><AnimatedNumber value={totalMonthlyBudget} format={formatCurrency} /></p>
          </div>
          <div className="text-right">
            <p className="text-xs text-on-surface-variant mb-1">Actual Spent</p>
            <p className="text-xl font-bold font-numeric text-secondary"><AnimatedNumber value={expenses} format={formatCurrency} /></p>
          </div>
        </div>
        <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden flex relative">
          <motion.div className="bg-primary h-full rounded-full"
           initial={{ width: 0 }}
           animate={{ width: `${Math.min(100, budgetProgress)}%` }}
           transition={{ duration: 1.5, ease: "easeOut" }}></motion.div>
          {budgetProgress > 100 && (
             <motion.div className="bg-error h-full rounded-full"
             initial={{ width: 0 }}
             animate={{ width: `${Math.min(100, budgetProgress - 100)}%` }}
             transition={{ duration: 1.5, ease: "easeOut" }}></motion.div>
          )}
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-[10px] text-on-surface-variant font-mono"><AnimatedNumber value={budgetProgress} format={(val) => Math.round(val) + '%'} /></span>
          <span className="text-[10px] text-on-surface-variant font-mono uppercase tracking-wider">BUDGET LIMIT</span>
        </div>
      </section>

      {/* Secondary Grid */}
      <section className="grid grid-cols-1 gap-4">
        <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/30">
          <h4 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-4">Recurring Payments</h4>
          <div className="space-y-4">
            {recurringTxs.length > 0 ? (
              recurringTxs.map(tx => {
                const RIcon = icons[tx.icon as keyof typeof icons] || Bell;
                const nextDate = new Date(tx.date);
                nextDate.setMonth(nextDate.getMonth() + 1);
                const nextDateString = nextDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                return (
                  <div key={tx.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container transition-colors">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-secondary-container/20 flex items-center justify-center text-secondary">
                      <RIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <p className="text-sm font-semibold text-on-surface truncate pr-2">{tx.title}</p>
                        <p className="text-sm font-bold text-on-surface font-numeric shrink-0"><AnimatedNumber value={tx.amount} format={formatCurrency} /></p>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-xs text-on-surface-variant truncate pr-2">Next payment on {nextDateString}</p>
                        <p className="text-[10px] bg-secondary/10 text-secondary px-2 py-0.5 rounded uppercase font-bold tracking-wider shrink-0">{tx.subtitle || 'Recurring'}</p>
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="text-sm text-on-surface-variant h-24 flex flex-col items-center justify-center text-center">
                <Bell className="w-8 h-8 text-outline-variant/50 mb-2" />
                No recurring payments
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Transactions */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xl font-semibold text-on-surface">Recent Transactions</h3>
          <button className="text-sm text-primary hover:underline">View All</button>
        </div>
        <div className="bg-surface-container rounded-2xl border border-outline-variant/30 overflow-hidden divide-y divide-outline-variant/20">
          {transactions.slice(0, 4).map((tx) => {
            const Icon = icons[tx.icon as keyof typeof icons] || ShoppingBag;
            const isIncome = tx.type === 'income';
            return (
              <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-surface-container-high transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isIncome ? 'bg-primary-container/20 text-primary' : 'bg-secondary-container/20 text-secondary'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-on-surface font-numeric">{tx.title}</p>
                    <p className="text-xs text-on-surface-variant">{tx.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className={`font-semibold font-numeric ${isIncome ? 'text-primary' : 'text-on-surface'}`}>
                      {isIncome ? '+' : ''}<AnimatedNumber value={tx.amount} format={formatCurrency} />
                    </p>
                    <span className="text-[10px] bg-surface-variant px-2 py-0.5 rounded text-on-surface-variant uppercase font-bold tracking-wider">{typeof tx.category === 'string' ? tx.category.replace(/^#/, '') : tx.category}</span>
                  </div>
                  <div className="flex gap-1 shrink-0 hidden md:flex opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // set editing logic here (which we will add)
                        setEditingTransaction(tx);
                        setAddModalOpen(true);
                      }}
                      className="p-1.5 hover:bg-surface-variant text-on-surface-variant rounded-lg transition-all"
                      title="Edit Transaction"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTransaction(tx.id);
                      }}
                      className="p-1.5 hover:bg-error/10 text-error rounded-lg transition-all"
                      title="Delete Transaction"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {transactions.length === 0 && (
            <div className="p-8 text-center text-on-surface-variant">
              No recent transactions
            </div>
          )}
        </div>
      </section>

      {/* FAB */}
      <button 
        onClick={() => setAddModalOpen(true)}
        className="fixed bottom-20 right-6 md:bottom-8 md:right-8 w-14 h-14 bg-primary text-on-primary rounded-2xl shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-40"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
