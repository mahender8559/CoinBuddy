import { useMemo } from 'react';
import { ShieldCheck, Utensils, ArrowUpRight, TrendingDown, Lightbulb, PiggyBank, Briefcase, Car, Zap, ShoppingBag, Banknote, Home } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { motion } from 'motion/react';
import { AnimatedNumber } from './AnimatedNumber';
import { icons } from '../icons';


export function Insights() {
  const { transactions, formatCurrency, categories, profile, getCycleDetails, isDateInCurrentCycle } = useAppContext();

  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    const titlesByCategory: Record<string, Set<string>> = {};

    transactions.filter(t => {
      if (t.type !== 'expense' || !isDateInCurrentCycle(t.date)) return false;
      const catObj = categories.find(c => `#${c.name.toLowerCase().replace(/\s+/g, '')}` === t.category || c.id === t.category);
      return catObj?.group !== 'Savings';
    }).forEach(tx => {
      totals[tx.category] = (totals[tx.category] || 0) + Math.abs(tx.amount);
      if (!titlesByCategory[tx.category]) {
        titlesByCategory[tx.category] = new Set();
      }
      titlesByCategory[tx.category].add(tx.title);
    });

    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, total]) => ({ 
        category: cat, 
        total, 
        uniqueSpots: titlesByCategory[cat]?.size || 0 
      }));
  }, [transactions]);

  const totalSpent = categoryTotals.reduce((acc, curr) => acc + curr.total, 0);
  const top4 = categoryTotals.slice(0, 4);
  const topCategoryInfo = top4.length > 0 ? top4[0] : null;

  const getCategoryDetails = (catIdentifier: string) => {
    const matchedCategory = categories.find(c => `#${c.name.toLowerCase().replace(/\s+/g, '')}` === catIdentifier || c.id === catIdentifier);
    return {
      name: matchedCategory ? matchedCategory.name : catIdentifier.replace('#', ''),
      iconName: matchedCategory?.icon as keyof typeof icons || 'ShoppingBag'
    };
  };

  const monthlyTrends = useMemo(() => {
    const trends = [];
    const now = new Date();
    
    const monthlyTotals: Record<string, number> = {};
    transactions.filter(t => {
      if (t.type !== 'expense') return false;
      const catObj = categories.find(c => `#${c.name.toLowerCase().replace(/\s+/g, '')}` === t.category || c.id === t.category);
      return catObj?.group !== 'Savings';
    }).forEach(t => {
      const cycle = getCycleDetails(t.date);
      monthlyTotals[cycle.key] = (monthlyTotals[cycle.key] || 0) + Math.abs(t.amount);
    });

    const totalBudget = categories.filter(c => c.group !== "Savings").reduce((sum, cat) => sum + (cat.budget || 0), 0) || 2000;
    
    const currentCycle = getCycleDetails(now.toISOString());

    for (let i = 5; i >= 0; i--) {
      let m = currentCycle.month - i;
      let y = currentCycle.year;
      while (m < 0) {
        m += 12;
        y -= 1;
      }
      
      const key = `${y}-${m}`;
      const amount = monthlyTotals[key] || 0;
      
      const d = new Date(y, m, 1);
      
      trends.push({
        m: d.toLocaleString('default', { month: 'short' }),
        rawTotal: amount,
        budget: totalBudget,
        empty: amount === 0,
        isCurrent: i === 0,
      });
    }

    const maxAmount = Math.max(...trends.map(t => Math.max(t.rawTotal, t.budget)), 1);

    return trends.map(t => ({
      m: t.m,
      h: `${Math.max(5, Math.round((t.rawTotal / maxAmount) * 100))}%`,
      budgetH: `${Math.round((t.budget / maxAmount) * 100)}%`,
      v: t.rawTotal > 0 ? formatCurrency(t.rawTotal) : '',
      budget: t.budget,
      a: t.isCurrent,
      empty: t.empty
    }));
  }, [transactions, formatCurrency, categories]);

  const smartTips = useMemo(() => {
    const firstName = profile?.name?.split(' ')[0] || 'there';
    const tips = [];
    if (topCategoryInfo) {
      const { name } = getCategoryDetails(topCategoryInfo.category);
      tips.push({
        icon: TrendingDown,
        color: 'primary',
        title: `High Spending in ${name}`,
        desc: `Hey ${firstName}, you've spent ${formatCurrency(topCategoryInfo.total)} on ${name}. Consider setting a budget to track this.`
      });
    }

    const recurringTxs = transactions.filter(t => t.type === 'expense' && (t.title.toLowerCase().includes('subscription') || t.title.toLowerCase().includes('netflix') || t.title.toLowerCase().includes('spotify')));
    if (recurringTxs.length > 0) {
      tips.push({
        icon: Lightbulb,
        color: 'secondary',
        title: 'Subscription Alert',
        desc: `Found ${recurringTxs.length} potential subscriptions, ${firstName}. Total: ${formatCurrency(recurringTxs.reduce((acc, t) => acc + Math.abs(t.amount), 0))}.`
      });
    } else {
      tips.push({
        icon: Lightbulb,
        color: 'secondary',
        title: 'Review Recent Purchases',
        desc: `Keeping an eye on smaller purchases can help reduce your overall monthly spending, ${firstName}.`
      });
    }
    
    tips.push({
      icon: PiggyBank,
      color: 'tertiary',
      title: 'Savings Potential',
      desc: `Setting aside ${formatCurrency(20)}/week could fund an extra ${formatCurrency(80)} to your savings goal by next month, ${firstName}.`
    });

    return tips;
  }, [topCategoryInfo, transactions, formatCurrency, categories, profile]);

  const chartColors = ['#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9', '#f43f5e'];
  const dotClasses = ['bg-[#8b5cf6]', 'bg-[#10b981]', 'bg-[#f59e0b]', 'bg-[#ec4899]', 'bg-[#0ea5e9]', 'bg-[#f43f5e]'];

  return (
    <div className="space-y-8 pb-24 md:pb-0 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Financial Overview</p>
          <h2 className="text-2xl font-semibold text-on-surface">Analytics Insights</h2>
        </div>
        <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-xl border border-outline-variant/30">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span className="text-xs font-medium text-on-surface-variant">Data stored locally on this device</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Spending by Category */}
        <div className="lg:col-span-7 bg-surface-container-low border border-outline-variant/30 rounded-2xl p-6 relative overflow-hidden">
          <h3 className="text-xl font-semibold text-on-surface mb-6">Category Overview</h3>
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="relative w-48 h-48 shrink-0">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="var(--color-surface-container)" strokeWidth="12" />
                {(() => {
                  let currentRotation = 0;
                  return top4.map((cat, i) => {
                    const percentage = totalSpent > 0 ? cat.total / totalSpent : 0;
                    const segmentLength = percentage * 251.2;
                    const dashOffset = 251.2 - segmentLength;
                    
                    const element = (
                      <motion.circle
                        key={i}
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke={chartColors[i] || '#94a3b8'}
                        strokeWidth="12"
                        strokeDasharray="251.2"
                        initial={{ strokeDashoffset: 251.2 }}
                        animate={{ strokeDashoffset: dashOffset }}
                        transition={{ duration: 1.5, ease: "easeOut", delay: 0.1 * i }}
                        transform={`rotate(${currentRotation} 50 50)`}
                        className="transition-all duration-1000 ease-out"
                      />
                    );
                    currentRotation += percentage * 360;
                    return element;
                  });
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs font-semibold text-on-surface-variant">Total Spent</span>
                <span className="text-2xl font-bold text-primary font-numeric mt-1"><AnimatedNumber value={totalSpent} format={formatCurrency} /></span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
              {top4.length > 0 ? (
                top4.map((cat, i) => (
                  <CategoryStat 
                    key={cat.category}
                    dot={dotClasses[i] || 'bg-outline-variant'} 
                    label={getCategoryDetails(cat.category).name} 
                    amount={formatCurrency(cat.total)}
                    percentage={totalSpent > 0 ? ((cat.total / totalSpent) * 100).toFixed(1) + '%' : '0%'}
                  />
                ))
              ) : (
                <div className="col-span-2 text-center text-on-surface-variant text-sm py-4">
                  No expense data available
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Top Category */}
        <div className="lg:col-span-5 bg-surface-container border border-outline-variant/30 rounded-2xl p-6 flex flex-col justify-between hover:border-primary/50 transition-colors">
          {topCategoryInfo ? (
            <>
              <div>
                <div className="flex justify-between items-start mb-4">
                  {(() => {
                    const { iconName } = getCategoryDetails(topCategoryInfo.category);
                    const TopIcon = icons[iconName] || ShoppingBag;
                    return <TopIcon className="w-10 h-10 text-primary" />;
                  })()}
                  <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">Top Category</span>
                </div>
                <h4 className="text-xl font-semibold text-on-surface mb-1">{getCategoryDetails(topCategoryInfo.category).name}</h4>
                <p className="text-sm text-on-surface-variant">You've visited {topCategoryInfo.uniqueSpots} different spots this month.</p>
              </div>
              <div className="mt-8">
                <div className="flex items-end gap-3 mb-3">
                  <span className="text-3xl font-bold text-on-surface font-numeric"><AnimatedNumber value={topCategoryInfo.total} format={formatCurrency} /></span>
                </div>
                <div className="w-full h-2 bg-surface-dim rounded-full overflow-hidden">
                  <motion.div className="bg-primary h-full rounded-full" initial={{ width: '0%' }} animate={{ width: `${Math.min(100, (topCategoryInfo.total / totalSpent) * 100)}%` }} transition={{ duration: 1.5, ease: "easeOut" }}></motion.div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-on-surface-variant">
              <ShoppingBag className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-sm">Start spending to see your top category.</p>
            </div>
          )}
        </div>

        {/* Monthly Trend */}
        <div className="lg:col-span-8 bg-surface-container-low border border-outline-variant/30 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-semibold text-on-surface">Monthly Trend</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-secondary/50"></div>
                <span className="text-xs text-on-surface-variant">Planned</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary"></div>
                <span className="text-xs text-on-surface-variant">Actual</span>
              </div>
            </div>
          </div>
          <div className="flex items-end justify-between h-48 gap-2">
            {monthlyTrends.map((d, i) => (
              <div key={i} className="flex flex-col items-center flex-1 gap-3">
                <div className={`w-full ${d.empty && d.budget === 0 ? 'bg-surface-container/50' : 'bg-transparent'} rounded-t-lg relative group flex items-end justify-center h-32 gap-1`}>
                  <div className="w-1/2 h-full relative">
                    <motion.div className="absolute bottom-0 w-full bg-secondary/40 rounded-t-lg" initial={{ height: '0%' }} animate={{ height: d.budgetH }} transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 * i }}></motion.div>
                  </div>
                  <div className="w-1/2 h-full relative">
                    {!d.empty && (
                      <motion.div className="absolute bottom-0 w-full bg-primary rounded-t-lg opacity-90" initial={{ height: '0%' }} animate={{ height: d.h }} transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 * i + 0.2 }}></motion.div>
                    )}
                  </div>
                  {(d.v || d.budget > 0) && (
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-on-surface text-background px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 flex flex-col items-center shadow-lg">
                      <span className="font-bold text-primary-container">Actual: {d.v || formatCurrency(0)}</span>
                      <span className="text-secondary-container text-[9px]">Planned: {formatCurrency(d.budget)}</span>
                    </div>
                  )}
                </div>
                <span className={`text-xs ${d.a ? 'font-bold text-primary border-b-2 border-primary pb-1' : 'text-on-surface-variant font-medium'}`}>{d.m}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Smart Tips */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <h3 className="text-xl font-semibold text-on-surface mb-2 px-1">Smart Tips</h3>
          
          {smartTips.map((tip, i) => (
            <TipCard 
              key={i}
              icon={tip.icon} 
              color={tip.color} 
              title={tip.title} 
              desc={tip.desc} 
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CategoryStat({ dot, label, amount, percentage }: any) {
  return (
    <div className="p-3 bg-surface-container rounded-xl border border-outline-variant/30 flex flex-col justify-center">
      <div className="flex items-center gap-2 mb-1.5 justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${dot}`}></div>
          <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider truncate max-w-[80px]">{label}</span>
        </div>
        {percentage && <span className="text-[10px] font-bold text-primary">{percentage}</span>}
      </div>
      <span className="font-bold text-on-surface font-numeric">{amount}</span>
    </div>
  );
}

function TipCard({ icon: Icon, color, title, desc }: any) {
  const colorMap: Record<string, any> = {
    primary: { border: 'border-l-primary', bg: 'bg-primary/10', icon: 'text-primary' },
    secondary: { border: 'border-l-secondary', bg: 'bg-secondary/10', icon: 'text-secondary' },
    tertiary: { border: 'border-l-tertiary', bg: 'bg-tertiary/10', icon: 'text-tertiary' },
  };
  const c = colorMap[color] || colorMap.primary;

  return (
    <div className={`bg-surface-container-low border-l-4 ${c.border} rounded-r-xl p-4 flex gap-4 items-start shadow-sm hover:translate-x-1 transition-transform cursor-pointer`}>
      <div className={`p-2 rounded-lg shrink-0 ${c.bg}`}>
        <Icon className={`w-5 h-5 ${c.icon}`} />
      </div>
      <div>
        <h4 className="font-semibold text-on-surface mb-1 text-sm">{title}</h4>
        <p className="text-xs text-on-surface-variant leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
